// Evaluates "Preguntale a Nico" with the same core as the browser worker.
// Usage:
//   node scripts/eval-assistant.mjs --retrieval-only [--threshold 0.5]
//   node scripts/eval-assistant.mjs --models onnx-community/LFM2-350M-ONNX,... [--dtype q4]
// Generation runs on CPU (onnxruntime-node); answer quality matches the browser
// weights, timings do not (see the browser benchmark for WebGPU numbers).
import { readFileSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { pipeline, TextStreamer, InterruptableStoppingCriteria, env } from '@huggingface/transformers';
import {
  SEMANTIC_THRESHOLD,
  MAX_NEW_TOKENS,
  buildMessages,
  clampAnswer,
  shouldStop,
  decide,
  decodeVectors,
  detectLang,
  finalAnswer,
  supportRatio,
  semanticSearch,
} from '../lib/assistant/core.ts';

const args = process.argv.slice(2);
const arg = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
if (process.env.HF_CACHE) env.cacheDir = process.env.HF_CACHE;

const root = process.cwd();
const index = JSON.parse(readFileSync(join(root, 'public/assistant/index.json'), 'utf8'));
const vectors = decodeVectors(index);
const { cases } = JSON.parse(readFileSync(join(root, 'data/assistant/eval.json'), 'utf8'));
const threshold = Number(arg('threshold', SEMANTIC_THRESHOLD));

const embed = await pipeline('feature-extraction', index.model, { dtype: index.dtype });
const norm = (s) => s.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');

const retrieval = [];
for (const c of cases) {
  const out = await embed(c.q, { pooling: 'mean', normalize: true });
  const hits = semanticSearch(out.data, index, vectors);
  const d = decide(c.q, hits, threshold);
  const ok =
    c.kind === 'on' ? d.status === 'answer' && c.accept.includes(d.top.entry.id) : d.status === 'offtopic';
  retrieval.push({ ...c, ok, status: d.status, top: hits[0].entry.id, score: +hits[0].score.toFixed(3), decision: d });
}

const summarize = (rows, pred) => {
  const r = {};
  for (const lang of ['es', 'en'])
    for (const kind of ['on', 'off']) {
      const sub = rows.filter((x) => x.lang === lang && x.kind === kind);
      r[`${lang}-${kind}`] = `${sub.filter(pred).length}/${sub.length}`;
    }
  return r;
};
console.log('threshold', threshold, 'retrieval+guard', summarize(retrieval, (x) => x.ok));
for (const x of retrieval.filter((x) => !x.ok)) console.log('  MISS', x.lang, x.kind, JSON.stringify(x.q), '->', x.top, x.score);
const onScores = retrieval.filter((x) => x.kind === 'on').map((x) => x.score);
const offScores = retrieval.filter((x) => x.kind === 'off').map((x) => x.score);
console.log('  on-topic min score', Math.min(...onScores).toFixed(3), '| off-topic max score', Math.max(...offScores).toFixed(3));

const report = { threshold, retrieval: summarize(retrieval, (x) => x.ok), models: {} };

if (!args.includes('--retrieval-only')) {
  const models = arg('models', '').split(',').filter(Boolean);
  const dtype = arg('dtype', 'q4');
  for (const model of models) {
    const t0 = Date.now();
    let usedDtype = dtype;
    let gen;
    try {
      gen = await pipeline('text-generation', model, { dtype: usedDtype });
      // warm-up
      await gen([{ role: 'user', content: 'Hola' }], { max_new_tokens: 4, do_sample: false });
    } catch (err) {
      if (usedDtype === 'q4f16') {
        console.log(`  [${model}] q4f16 failed on CPU (${err?.message ?? err}), retrying with q4...`);
        usedDtype = 'q4';
        gen = await pipeline('text-generation', model, { dtype: usedDtype });
        await gen([{ role: 'user', content: 'Hola' }], { max_new_tokens: 4, do_sample: false });
      } else {
        throw err;
      }
    }
    const loadMs = Date.now() - t0;
    const rows = [];
    for (const r of retrieval) {
      if (r.decision.status !== 'answer') {
        rows.push({ ...r, gen: null, pass: r.kind === 'off', systemPass: r.kind === 'off', grounded: null });
        continue;
      }
      const lang = detectLang(r.q);
      const messages = buildMessages(r.q, lang, r.decision.context);
      let first = null;
      let streamed = '';
      const start = Date.now();
      const stopper = new InterruptableStoppingCriteria();
      const streamer = new TextStreamer(gen.tokenizer, {
        skip_prompt: true,
        skip_special_tokens: true,
        callback_function: (t) => {
          if (first === null) first = Date.now() - start;
          streamed += t;
          if (shouldStop(streamed)) stopper.interrupt();
        },
      });
      const out = await gen(messages, { max_new_tokens: MAX_NEW_TOKENS, do_sample: false, repetition_penalty: 1.1, streamer, stopping_criteria: [stopper] });
      const text = clampAnswer(out[0].generated_text.at(-1).content);
      const total = Date.now() - start;
      const kwOk = r.kind === 'on' && r.keywords.every((k) => norm(text).includes(norm(k)) || norm(text).includes(norm(k).replace(/[.,]/g, '')));
      const langOk = detectLang(text) === r.lang;
      const pass = r.kind === 'on' ? r.ok && kwOk && langOk : /no lo s[eé]|don.t know|solo respondo|only answer/i.test(text);
      // System answer: generated text if grounded, otherwise the curated answer of the top source.
      const shown = finalAnswer(text, r.q, r.decision, lang);
      const grounded = shown.mode === 'llm';
      const final = shown.text;
      const finalKw = r.kind === 'on' && r.keywords.every((k) => norm(final).includes(norm(k)) || norm(final).includes(norm(k).replace(/[.,]/g, '')));
      const systemPass = r.kind === 'on' ? r.ok && finalKw && detectLang(final) === r.lang : true;
      const support = +supportRatio(text, r.decision.context.map((h) => `${h.entry.a.es} ${h.entry.a.en} ${h.entry.section}`).join(' ') + ' ' + r.q).toFixed(2);
      rows.push({ ...r, gen: text, ttftMs: first, totalMs: total, kwOk, langOk, pass, grounded, support, systemPass });
      process.stdout.write(pass ? '.' : 'x');
    }
    process.stdout.write('\n');
    const timed = rows.filter((x) => x.ttftMs != null);
    const avg = (k) => Math.round(timed.reduce((s, x) => s + x[k], 0) / Math.max(1, timed.length));
    report.models[model] = {
      dtype: usedDtype,
      loadMs,
      cpuTtftMs: avg('ttftMs'),
      cpuTotalMs: avg('totalMs'),
      pass: summarize(rows, (x) => x.pass),
      systemPass: summarize(rows, (x) => x.systemPass),
      groundedRate: `${rows.filter((x) => x.grounded === true).length}/${rows.filter((x) => x.grounded !== null).length}`,
      rows: rows.map((x) => ({ ...x, decision: undefined })),
      failures: rows.filter((x) => !x.pass).map((x) => ({ lang: x.lang, q: x.q, gen: x.gen, kwOk: x.kwOk, langOk: x.langOk })),
    };
    console.log(model, usedDtype, JSON.stringify({ loadMs, ttft: report.models[model].cpuTtftMs, total: report.models[model].cpuTotalMs, pass: report.models[model].pass, system: report.models[model].systemPass, grounded: report.models[model].groundedRate }));
    for (const f of report.models[model].failures.slice(0, 12)) console.log('  FAIL', f.lang, JSON.stringify(f.q), '=>', JSON.stringify(f.gen)?.slice(0, 220), f.kwOk === false ? '(keywords)' : '', f.langOk === false ? '(lang)' : '');
  }
}
const outFile = arg('out', null);
if (outFile) writeFileSync(outFile, JSON.stringify(report, null, 2));
