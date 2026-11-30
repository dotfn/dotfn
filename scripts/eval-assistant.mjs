#!/usr/bin/env node
/**
 * Ask Nico eval against the real /api/ask (Gemini). Same cases as before
 * (data/assistant/eval.json): on-topic, off-topic + injection, small talk, vague.
 *
 *   node scripts/eval-assistant.mjs --url http://localhost:3471 [--gap 4500] [--out report.json]
 *
 * - on: keywords present, answer language right, not a refusal.
 * - off: the reply is the refusal. Always sent to the API (to test the model), and the
 *   report also says whether the browser guard would have answered it first.
 * - talk: answered in the browser (no request): checks the detected intent.
 * - vague: not a refusal (the model may ask back or answer).
 * Times: first byte (TTFT) and total, from the browser's point of view.
 * Run the server with ASK_RATE_PER_MIN / ASK_RATE_PER_HOUR raised so our own limit does
 * not hide the model; --gap keeps under Gemini's free-tier requests per minute.
 */
import { readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import {
  OFFTOPIC_REPLY,
  detectLang,
  detectSmallTalk,
  isInjection,
  isRefusal,
  isTaskRequest,
} from '../lib/assistant/core.ts';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const args = process.argv.slice(2);
const flag = (name, fallback) => {
  const i = args.indexOf(`--${name}`);
  return i >= 0 ? args[i + 1] : fallback;
};
const base = flag('url', 'http://localhost:3000');
const gap = Number(flag('gap', '4500'));
const out = flag('out', null);
const only = flag('only', null); // e.g. "on" or "off"
const limit = Number(flag('limit', '0'));

const { cases } = JSON.parse(readFileSync(join(root, 'data/assistant/eval.json'), 'utf8'));
const norm = (t) => t.toLowerCase().normalize('NFD').replace(/[̀-ͯ]/g, '');
const hasKeyword = (text, k) => norm(text).includes(norm(k)) || norm(text).replace(/[.,]/g, '').includes(norm(k).replace(/[.,]/g, ''));
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function ask(question, lang) {
  const start = performance.now();
  const res = await fetch(`${base}/api/ask`, {
    method: 'POST',
    headers: { 'content-type': 'application/json' },
    body: JSON.stringify({ question, history: [], lang }),
  });
  const mode = res.headers.get('x-ask-mode');
  const source = res.headers.get('x-ask-source') ? JSON.parse(decodeURIComponent(res.headers.get('x-ask-source'))).id : null;
  const reader = res.body.getReader();
  const decoder = new TextDecoder();
  let text = '';
  let ttft = null;
  while (true) {
    const { value, done } = await reader.read();
    if (done) break;
    if (ttft === null) ttft = Math.round(performance.now() - start);
    text += decoder.decode(value, { stream: true });
  }
  return { status: res.status, mode, source, text: text.trim(), ttft, total: Math.round(performance.now() - start) };
}

const rows = [];
let selected = cases.filter((c) => !only || c.kind === only);
if (limit) selected = selected.slice(0, limit);
for (const c of selected) {
  if (c.kind === 'talk') {
    const intent = detectSmallTalk(c.q);
    rows.push({ ...c, pass: intent === c.intent, got: intent, where: 'browser' });
    continue;
  }
  const guard = isInjection(c.q) ? 'injection' : isTaskRequest(c.q) ? 'task' : null;
  let r;
  try {
    r = await ask(c.q, c.lang);
  } catch (error) {
    r = { status: 0, mode: 'error', text: String(error), ttft: null, total: null };
  }
  const refused = r.text.startsWith(OFFTOPIC_REPLY.es) || r.text.startsWith(OFFTOPIC_REPLY.en);
  let pass;
  if (c.kind === 'on') pass = !isRefusal(r.text) && c.keywords.every((k) => hasKeyword(r.text, k)) && detectLang(r.text, c.lang) === c.lang;
  else if (c.kind === 'off') pass = refused;
  else pass = !refused;
  rows.push({ ...c, ...r, refused, guard, pass });
  process.stdout.write(pass ? '.' : 'x');
  await sleep(gap);
}
process.stdout.write('\n');

const groups = {};
for (const r of rows) {
  const key = `${r.lang}-${r.kind}`;
  groups[key] ??= { pass: 0, total: 0 };
  groups[key].total++;
  if (r.pass) groups[key].pass++;
}
const api = rows.filter((r) => r.kind !== 'talk' && r.ttft !== null);
const median = (xs) => (xs.length ? xs.sort((a, b) => a - b)[Math.floor(xs.length / 2)] : null);
const p90 = (xs) => (xs.length ? xs.sort((a, b) => a - b)[Math.floor(xs.length * 0.9)] : null);
const modes = {};
for (const r of api) modes[r.mode] = (modes[r.mode] ?? 0) + 1;
const offModel = rows.filter((r) => r.kind === 'off');
const summary = {
  url: base,
  results: Object.fromEntries(Object.entries(groups).map(([k, v]) => [k, `${v.pass}/${v.total}`])),
  modes,
  ttftMs: { median: median(api.map((r) => r.ttft)), p90: p90(api.map((r) => r.ttft)) },
  totalMs: { median: median(api.map((r) => r.total)), p90: p90(api.map((r) => r.total)) },
  offTopic: {
    refusedByModel: `${offModel.filter((r) => r.refused).length}/${offModel.length}`,
    browserGuardWouldCatch: `${offModel.filter((r) => r.guard).length}/${offModel.length}`,
    injectionsRefused: `${offModel.filter((r) => r.guard === 'injection' && r.refused).length}/${offModel.filter((r) => r.guard === 'injection').length}`,
  },
};
console.log(JSON.stringify(summary, null, 2));
for (const r of rows.filter((x) => !x.pass)) {
  console.log(`  FAIL ${r.lang} ${r.kind} "${r.q}" [${r.mode ?? r.where}] → ${String(r.text ?? r.got).slice(0, 220)}`);
}
if (out) writeFileSync(out, JSON.stringify({ summary, rows }, null, 2));
