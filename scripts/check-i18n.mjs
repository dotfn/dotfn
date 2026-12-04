// Spanish is the source; English must say the same thing. This check fails when the
// two languages drift on structure or numbers:
//   1. data/*.json vs data/en/*.json: same shape, identical non-text fields
//      (ids, urls, images, flags) and the same numbers in every string.
//   2. content/*.md vs content/en/*.md and the assistant answers: same multiset of numbers.
// Numbers are compared without separators, so 22.893 == 22,893 and 1,94 == 1.94.
// Usage: node scripts/check-i18n.mjs
import { readFileSync, readdirSync } from 'node:fs';
import { join } from 'node:path';

const root = process.cwd();
const read = (path) => readFileSync(join(root, path), 'utf8');
const errors = [];

// Ordinals ("1er trimestre" / "first quarter") are wording, not data.
const ORDINAL = /\b\d+(?:er|ra|ro|do|da|to|ta|st|nd|rd|th)\b/gi;
const numbers = (text) =>
  (String(text).replace(ORDINAL, '').match(/\d[\d.,:]*\d|\d/g) ?? [])
    .map((n) => n.replace(/[.,]/g, ''))
    .sort();
const sameNumbers = (a, b) => JSON.stringify(numbers(a)) === JSON.stringify(numbers(b));

// Fields copied verbatim between languages.
const VERBATIM = new Set([
  'id', 'url', 'urlLabel', 'repoUrl', 'image', 'icon', 'video', 'stack', 'featured', 'archive',
  'year', 'schemaType', 'isEvent', 'applicationCategory', 'operatingSystem', 'email', 'linkedin',
  'github', 'website', 'x', 'link', 'avatar', 'username', 'emoji', 'techs', 'technologies',
  'school', 'outlet', 'name', 'value',
]);
// Text fields whose wording is translated but whose numbers must match.
const TRANSLATED_ONLY_TEXT = new Set(['techs', 'name']);

function compare(es, en, path) {
  if (Array.isArray(es)) {
    if (!Array.isArray(en) || es.length !== en.length) {
      errors.push(`${path}: array length ${es.length} vs ${Array.isArray(en) ? en.length : typeof en}`);
      return;
    }
    es.forEach((item, i) => compare(item, en[i], `${path}[${i}]`));
    return;
  }
  if (es && typeof es === 'object') {
    const keys = new Set([...Object.keys(es), ...Object.keys(en ?? {})]);
    for (const key of keys) {
      if (!(key in es) || !en || !(key in en)) {
        errors.push(`${path}.${key}: missing in ${key in es ? 'en' : 'es'}`);
        continue;
      }
      const field = `${path}.${key}`;
      if (VERBATIM.has(key) && !TRANSLATED_ONLY_TEXT.has(key) && typeof es[key] !== 'object') {
        if (es[key] !== en[key] && !(key === 'value' && sameNumbers(es[key], en[key]))) {
          errors.push(`${field}: "${es[key]}" vs "${en[key]}"`);
        }
        continue;
      }
      compare(es[key], en[key], field);
    }
    return;
  }
  if (typeof es === 'string') {
    if (typeof en !== 'string') errors.push(`${path}: type mismatch`);
    else if (!sameNumbers(es, en)) errors.push(`${path}: numbers ${numbers(es)} vs ${numbers(en)}`);
    return;
  }
  if (es !== en) errors.push(`${path}: ${es} vs ${en}`);
}

for (const file of ['projects.json', 'cv.json', 'profile.json', 'achievements.json']) {
  compare(JSON.parse(read(`data/${file}`)), JSON.parse(read(`data/en/${file}`)), file);
}

// Markdown twins: every number in the Spanish twin appears the same number of times in English
// (URL paths are stripped first: /en/ and /projects/ differ by design).
const stripUrls = (md) => md.replace(/https?:\/\/\S+/g, '');
for (const file of readdirSync(join(root, 'content')).filter((f) => f.endsWith('.md'))) {
  const es = stripUrls(read(`content/${file}`));
  const en = stripUrls(read(`content/en/${file}`));
  if (!sameNumbers(es, en)) {
    const a = numbers(es);
    const b = numbers(en);
    const onlyEs = a.filter((n) => !b.includes(n));
    const onlyEn = b.filter((n) => !a.includes(n));
    errors.push(`content/${file}: numbers differ (es only: ${onlyEs.join(' ') || '-'}; en only: ${onlyEn.join(' ') || '-'})`);
  }
}

// Assistant: curated answers carry the same numbers in both languages.
const { entries } = JSON.parse(read('data/assistant/qa.json'));
for (const entry of entries) {
  if (!sameNumbers(stripUrls(entry.a.es), stripUrls(entry.a.en))) {
    errors.push(`qa.json ${entry.id}: numbers ${numbers(entry.a.es)} vs ${numbers(entry.a.en)}`);
  }
}

if (errors.length) {
  console.error(`i18n parity: ${errors.length} problem(s)`);
  for (const e of errors) console.error(`  ${e}`);
  process.exit(1);
}
console.log('i18n parity: data, markdown twins and assistant answers match in both languages');
