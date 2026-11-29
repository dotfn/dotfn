/// <reference lib="webworker" />
/**
 * "Preguntale a Nico" worker: everything runs on the visitor's device.
 * Loads the prebuilt index, the multilingual embedder (WASM, q8) and, when the
 * device allows it, a small instruct model on WebGPU (q4f16). Weights are cached
 * by Transformers.js in the Cache API, so later visits start from disk.
 * Nothing is sent to any server other than the model files download.
 */
import {
  pipeline,
  TextStreamer,
  InterruptableStoppingCriteria,
  env, type FeatureExtractionPipeline, type TextGenerationPipeline } from '@huggingface/transformers';
import {
  MAX_NEW_TOKENS,
  SEMANTIC_THRESHOLD,
  buildMessages,
  finalAnswer,
  shouldStop,
  decide,
  decodeVectors,
  detectLang,
  searchWithContext,
  lexicalSearch,
  rescueWithKeywords,
  detectSmallTalk,
  isFollowUp,
  isInjection,
  isTaskRequest,
  stripSmallTalk,
  semanticSearch,
  type AssistantIndex,
  type Lang,
  type PrevTurn,
} from '@/lib/assistant/core';
import { ASSISTANT_LLM, type WorkerIn, type WorkerOut } from '@/lib/assistant/protocol';

env.allowLocalModels = false;
env.useBrowserCache = true;

const ctx = self as unknown as DedicatedWorkerGlobalScope;
const post = (msg: WorkerOut) => ctx.postMessage(msg);

let index: AssistantIndex | null = null;
let vectors: Float32Array | null = null;
let embedder: FeatureExtractionPipeline | null = null;
let generator: TextGenerationPipeline | null = null;
let preparing: Promise<void> | null = null;

function progressTracker(stage: 'embed' | 'llm') {
  const files = new Map<string, { loaded: number; total: number }>();
  return (p: { status: string; file?: string; loaded?: number; total?: number }) => {
    if (p.status !== 'progress' || !p.file || !p.total) return;
    files.set(p.file, { loaded: p.loaded ?? 0, total: p.total });
    let loaded = 0;
    let total = 0;
    files.forEach((f) => {
      loaded += f.loaded;
      total += f.total;
    });
    post({ type: 'progress', stage, loaded, total });
  };
}

async function prepare(withLlm: boolean) {
  const t0 = performance.now();
  if (!index) {
    const res = await fetch('/assistant/index.json');
    index = (await res.json()) as AssistantIndex;
    vectors = decodeVectors(index);
  }
  if (!embedder) {
    embedder = (await pipeline('feature-extraction', index.model, {
      dtype: index.dtype as 'q8',
      device: 'wasm',
      progress_callback: progressTracker('embed'),
    })) as FeatureExtractionPipeline;
    post({ type: 'ready', stage: 'embed', ms: Math.round(performance.now() - t0) });
  }
  if (withLlm && !generator) {
    const t1 = performance.now();
    generator = (await pipeline('text-generation', ASSISTANT_LLM.id, {
      dtype: ASSISTANT_LLM.dtype,
      device: 'webgpu',
      progress_callback: progressTracker('llm'),
    })) as TextGenerationPipeline;
    // Warm-up: compiles WebGPU shaders so the first real answer starts fast.
    await generator([{ role: 'user', content: 'Hola' }], { max_new_tokens: 1, do_sample: false });
    post({ type: 'ready', stage: 'llm', ms: Math.round(performance.now() - t1) });
  }
}

async function ask(id: number, query: string, siteLang: Lang, prev?: PrevTurn) {
  if (!index || !vectors || !embedder) {
    post({ type: 'error', id, message: 'not-ready' });
    return;
  }
  const lang = detectLang(query, siteLang);
  // Small talk and injections are decided on the words alone: no embedding, no model.
  if (detectSmallTalk(query) || isInjection(query) || isTaskRequest(query)) {
    post({ type: 'result', id, lang, decision: decide(query, [], SEMANTIC_THRESHOLD), generating: false });
    return;
  }
  const retrieval = stripSmallTalk(query);
  const idx = index;
  const vec = vectors;
  const model = embedder;
  const embedded = new Map<string, Float32Array>();
  for (const q of prev ? [retrieval, `${prev.query} ${retrieval}`] : [retrieval]) {
    const out = await model(q, { pooling: 'mean', normalize: true });
    embedded.set(q, out.data as Float32Array);
  }
  const hits = searchWithContext(
    retrieval,
    prev,
    (q) =>
      rescueWithKeywords(
        semanticSearch(embedded.get(q) as Float32Array, idx, vec),
        lexicalSearch(q, idx.entries),
        SEMANTIC_THRESHOLD,
      ),
    SEMANTIC_THRESHOLD,
  );
  const decision = decide(query, hits, SEMANTIC_THRESHOLD, 'semantic', Boolean(prev) && isFollowUp(retrieval));
  post({ type: 'result', id, lang, decision, generating: decision.status === 'answer' && !!generator });
  if (decision.status !== 'answer' || !generator) return;

  const start = performance.now();
  let first: number | null = null;
  let generated = '';
  const stopper = new InterruptableStoppingCriteria();
  const streamer = new TextStreamer(generator.tokenizer, {
    skip_prompt: true,
    skip_special_tokens: true,
    callback_function: (text: string) => {
      if (first === null) first = Math.round(performance.now() - start);
      generated += text;
      // 1 to 3 sentences: stop the model as soon as it starts a new paragraph or a 4th sentence.
      if (shouldStop(generated)) stopper.interrupt();
      post({ type: 'token', id, text });
    },
  });
  await generator(buildMessages(query, lang, decision.context, prev), {
    max_new_tokens: MAX_NEW_TOKENS,
    do_sample: false,
    repetition_penalty: 1.1,
    streamer,
    stopping_criteria: [stopper],
  });
  const final = finalAnswer(generated, query, decision, lang);
  post({
    type: 'done',
    id,
    ttftMs: first ?? 0,
    totalMs: Math.round(performance.now() - start),
    // Ungrounded generations are replaced by the curated answer of the top source.
    ...final,
  });
}

ctx.onmessage = (event: MessageEvent<WorkerIn>) => {
  const msg = event.data;
  if (msg.type === 'prepare') {
    preparing ??= prepare(msg.llm).catch((error: unknown) => {
      preparing = null;
      post({ type: 'error', message: error instanceof Error ? error.message : String(error) });
    });
    return;
  }
  if (msg.type === 'ask') {
    void ask(msg.id, msg.query, msg.siteLang, msg.prev).catch((error: unknown) =>
      post({ type: 'error', id: msg.id, message: error instanceof Error ? error.message : String(error) }),
    );
  }
};
