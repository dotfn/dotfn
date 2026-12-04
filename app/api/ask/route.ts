/**
 * POST /api/ask — "Preguntale a Nico" answered by Gemini from Nico's brief.
 *
 * Body: { question: string, history?: { q: string, a: string }[], lang?: 'es' | 'en' }
 * Response: text/plain, streamed. Headers:
 *   x-ask-mode: model | curated | unavailable   (how the text was produced)
 *   x-ask-source: URI-encoded JSON Source        (the site section it points to, if any)
 *
 * When Gemini fails before the first token (no key, 429 quota, 503 overloaded, timeout,
 * network) or the visitor hits the rate limit, the reply is the closest curated answer
 * from qa.json, or a short "couldn't answer, write to Nico" with contact handoff.
 * The API key is read from GEMINI_API_KEY and never logged or sent to the browser.
 */
import { ENTRIES, systemPrompt } from '@/lib/assistant/brief';
import {
  MAX_HISTORY_CHARS,
  MAX_HISTORY_TURNS,
  MAX_QUESTION_CHARS,
  UNAVAILABLE_REPLY,
  bestEntry,
  detectLang,
  toSource,
  type Lang,
  type Source,
} from '@/lib/assistant/core';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';
export const maxDuration = 30;

const GEMINI_URL = 'https://generativelanguage.googleapis.com/v1beta/openai/chat/completions';
const MODEL = process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite';
/** No first token within this time: answer from the curated set instead. */
const FIRST_TOKEN_MS = 9000;
/** Hard stop for the whole generation. */
const TOTAL_MS = 25000;

// ── Rate limit: per IP, in memory (per server instance; no paid services) ──
// Defaults 8 a minute and 60 an hour; ASK_RATE_PER_MIN / ASK_RATE_PER_HOUR override them
// (the eval raises them locally).
const WINDOWS = [
  { ms: 60_000, max: Number(process.env.ASK_RATE_PER_MIN) || 8 },
  { ms: 60 * 60_000, max: Number(process.env.ASK_RATE_PER_HOUR) || 60 },
];
const hits = new Map<string, number[]>();

function limited(ip: string, now = Date.now()): boolean {
  const longest = WINDOWS[WINDOWS.length - 1].ms;
  const list = (hits.get(ip) ?? []).filter((t) => now - t < longest);
  const over = WINDOWS.some((w) => list.filter((t) => now - t < w.ms).length >= w.max);
  if (!over) list.push(now);
  hits.set(ip, list);
  if (hits.size > 5000) {
    for (const [key, times] of hits) if (!times.some((t) => now - t < longest)) hits.delete(key);
  }
  return over;
}

function clientIp(req: Request): string {
  const fwd = req.headers.get('x-forwarded-for');
  return (fwd?.split(',')[0] || req.headers.get('x-real-ip') || 'local').trim();
}

// ── Helpers ──
const encoder = new TextEncoder();

function textResponse(text: string, mode: 'model' | 'curated' | 'unavailable', source: Source | null, status = 200) {
  return new Response(text, { status, headers: headersFor(mode, source) });
}

function headersFor(mode: string, source: Source | null): HeadersInit {
  return {
    'content-type': 'text/plain; charset=utf-8',
    'cache-control': 'no-store',
    'x-ask-mode': mode,
    ...(source ? { 'x-ask-source': encodeURIComponent(JSON.stringify(source)) } : {}),
  };
}

/** Curated answer for the question, or the "write to Nico" message. */
function fallback(question: string, lang: Lang) {
  const entry = bestEntry(question, ENTRIES);
  return entry
    ? textResponse(entry.a[lang], 'curated', toSource(entry))
    : textResponse(UNAVAILABLE_REPLY[lang], 'unavailable', null);
}

interface Turn {
  q: string;
  a: string;
}

function parseBody(raw: unknown): { question: string; history: Turn[]; lang: Lang } | null {
  if (!raw || typeof raw !== 'object') return null;
  const body = raw as Record<string, unknown>;
  if (typeof body.question !== 'string') return null;
  const question = body.question.trim().slice(0, MAX_QUESTION_CHARS);
  if (!question) return null;
  const history = Array.isArray(body.history)
    ? body.history
        .filter((t): t is Turn => !!t && typeof t === 'object' && typeof (t as Turn).q === 'string' && typeof (t as Turn).a === 'string')
        .slice(-MAX_HISTORY_TURNS)
        .map((t) => ({ q: t.q.slice(0, MAX_QUESTION_CHARS), a: t.a.slice(0, MAX_HISTORY_CHARS) }))
    : [];
  const siteLang: Lang = body.lang === 'en' ? 'en' : 'es';
  return { question, history, lang: detectLang(question, siteLang) };
}

function userMessage(question: string, history: Turn[]): string {
  const past = history.length
    ? `<historial>\n${history.map((t) => `Visitante: ${t.q}\nAsistente: ${t.a}`).join('\n')}\n</historial>\n\n`
    : '';
  return `${past}<pregunta>\n${question}\n</pregunta>`;
}

/** Reads the OpenAI-compatible SSE stream and yields text deltas. */
async function* deltas(body: ReadableStream<Uint8Array>): AsyncGenerator<string> {
  const reader = body.getReader();
  const decoder = new TextDecoder();
  let buffer = '';
  try {
    while (true) {
      const { value, done } = await reader.read();
      if (done) break;
      buffer += decoder.decode(value, { stream: true });
      let nl: number;
      while ((nl = buffer.indexOf('\n')) >= 0) {
        const line = buffer.slice(0, nl).trim();
        buffer = buffer.slice(nl + 1);
        if (!line.startsWith('data:')) continue;
        const data = line.slice(5).trim();
        if (data === '[DONE]') return;
        try {
          const text = JSON.parse(data)?.choices?.[0]?.delta?.content;
          if (typeof text === 'string' && text) yield text;
        } catch {
          // a partial or non-JSON line: skip it
        }
      }
    }
  } finally {
    reader.releaseLock();
  }
}

/** Strips markdown the model may still add and keeps the answer short. */
function tidy(text: string): string {
  return text.replace(/\*\*|__|`/g, '').replace(/[ \t]+\n/g, '\n');
}

export async function POST(req: Request) {
  let parsed: ReturnType<typeof parseBody>;
  try {
    parsed = parseBody(await req.json());
  } catch {
    parsed = null;
  }
  if (!parsed) return new Response('Bad request', { status: 400 });
  const { question, history, lang } = parsed;

  if (limited(clientIp(req))) return fallback(question, lang);

  const key = process.env.GEMINI_API_KEY;
  if (!key) return fallback(question, lang);

  const controller = new AbortController();
  const totalTimer = setTimeout(() => controller.abort(), TOTAL_MS);
  const firstTimer = setTimeout(() => controller.abort(), FIRST_TOKEN_MS);
  req.signal.addEventListener('abort', () => controller.abort());

  let upstream: Response;
  try {
    upstream = await fetch(GEMINI_URL, {
      method: 'POST',
      headers: { authorization: `Bearer ${key}`, 'content-type': 'application/json' },
      body: JSON.stringify({
        model: MODEL,
        stream: true,
        temperature: 0.2,
        max_tokens: 220,
        messages: [
          { role: 'system', content: systemPrompt(lang) },
          { role: 'user', content: userMessage(question, history) },
        ],
      }),
      signal: controller.signal,
    });
  } catch (error) {
    clearTimeout(totalTimer);
    clearTimeout(firstTimer);
    console.warn('[ask] gemini request failed:', (error as Error).name);
    return fallback(question, lang);
  }

  if (!upstream.ok || !upstream.body) {
    clearTimeout(totalTimer);
    clearTimeout(firstTimer);
    console.warn('[ask] gemini status', upstream.status);
    return fallback(question, lang);
  }

  // Wait for the first token so a failure before it can still become a curated answer.
  const iterator = deltas(upstream.body);
  let first: IteratorResult<string>;
  try {
    first = await iterator.next();
  } catch (error) {
    clearTimeout(totalTimer);
    clearTimeout(firstTimer);
    console.warn('[ask] gemini stream failed before the first token:', (error as Error).name);
    return fallback(question, lang);
  }
  clearTimeout(firstTimer);
  if (first.done || !first.value.trim()) {
    clearTimeout(totalTimer);
    return fallback(question, lang);
  }

  // Source chip: the curated entry closest to the question (the browser drops it when the
  // finished answer turns out to be a refusal or an "I don't know").
  const entry = bestEntry(question, ENTRIES);
  const stream = new ReadableStream<Uint8Array>({
    async start(out) {
      out.enqueue(encoder.encode(tidy(first.value)));
      try {
        for await (const text of iterator) out.enqueue(encoder.encode(tidy(text)));
      } catch (error) {
        console.warn('[ask] gemini stream interrupted:', (error as Error).name);
      } finally {
        clearTimeout(totalTimer);
        out.close();
      }
    },
    cancel() {
      clearTimeout(totalTimer);
      controller.abort();
    },
  });

  return new Response(stream, { headers: headersFor('model', entry ? toSource(entry) : null) });
}
