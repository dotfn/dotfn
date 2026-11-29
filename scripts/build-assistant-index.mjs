// Builds public/assistant/index.json for "Preguntale a Nico" from data/assistant/qa.json.
// Every question variant and answer (ES + EN) is embedded with the same multilingual
// model the browser uses, normalized, and stored as int8 (value * 127, base64).
// Usage: node scripts/build-assistant-index.mjs   (downloads ~118 MB once into the HF cache)
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pipeline, env } from '@huggingface/transformers';

const MODEL = 'Xenova/paraphrase-multilingual-MiniLM-L12-v2';
const DTYPE = 'q8';
if (process.env.HF_CACHE) env.cacheDir = process.env.HF_CACHE;

const root = process.cwd();
const { entries } = JSON.parse(readFileSync(join(root, 'data/assistant/qa.json'), 'utf8'));

const texts = [];
const itemEntry = [];
entries.forEach((entry, i) => {
  for (const lang of ['es', 'en']) {
    for (const q of entry.q[lang]) {
      texts.push(q);
      itemEntry.push(i);
    }
    texts.push(entry.a[lang]);
    itemEntry.push(i);
  }
});

const embed = await pipeline('feature-extraction', MODEL, { dtype: DTYPE });
const out = await embed(texts, { pooling: 'mean', normalize: true });
const data = out.data; // Float32Array, items * dim
const dim = out.dims[1];
const bytes = new Uint8Array(data.length);
for (let i = 0; i < data.length; i += 1) {
  const v = Math.max(-127, Math.min(127, Math.round(data[i] * 127)));
  bytes[i] = v < 0 ? v + 256 : v;
}

const index = {
  model: MODEL,
  dtype: DTYPE,
  dim,
  entries,
  itemEntry,
  vectors: Buffer.from(bytes).toString('base64'),
};
const target = join(root, 'public/assistant/index.json');
writeFileSync(target, JSON.stringify(index));
console.log(`assistant index: ${entries.length} entries, ${itemEntry.length} items, ${dim}d -> ${target} (${(JSON.stringify(index).length / 1024).toFixed(0)} KB)`);
