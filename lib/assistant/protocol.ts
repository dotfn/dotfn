import type { Decision, Lang, PrevTurn } from './core';

/**
 * Model chosen by `scripts/eval-assistant.mjs` (smallest that passes ES and EN).
 * Sizes are the downloaded weights, shown to the visitor before and while loading.
 */
export const ASSISTANT_LLM = {
  id: 'onnx-community/LFM2-350M-ONNX',
  dtype: 'q4f16' as const,
  label: 'LFM2-350M',
  mb: 255,
};
// Measured in Chrome: embedder model_quantized.onnx (118 MB) + tokenizer.json (17 MB) + ONNX Runtime WASM (27 MB).
/**
 * Show model tokens as they arrive (true) or only after the answer passes the grounding
 * check (false). With small models most drafts fail the check, and streaming them would
 * flash invented text that is then replaced, so the default holds them back.
 */
export const STREAM_UNVERIFIED = false;

export const ASSISTANT_EMBEDDER_MB = 162;

export type WorkerIn =
  | { type: 'prepare'; llm: boolean }
  | { type: 'ask'; id: number; query: string; siteLang: Lang; prev?: PrevTurn };

export type WorkerOut =
  | { type: 'progress'; stage: 'embed' | 'llm'; loaded: number; total: number }
  | { type: 'ready'; stage: 'embed' | 'llm'; ms: number }
  | { type: 'result'; id: number; lang: Lang; decision: Decision; generating: boolean }
  | { type: 'token'; id: number; text: string }
  | { type: 'done'; id: number; ttftMs: number; totalMs: number; text: string; mode: 'llm' | 'curated' }
  | { type: 'error'; id?: number; message: string };

/**
 * What this device can run. Decided on intent, never on page load.
 * - 'full': WebGPU available, fine pointer (desktop), >= 4 GB RAM, fast connection -> prefetches embedder + LLM in worker.
 * - 'lexical': mobile, no WebGPU, saveData, 2G/3G, or low memory -> instant curated mode with 0 MB downloaded.
 */
export type AssistantTier = 'full' | 'lexical';

interface NetworkInformationLike {
  saveData?: boolean;
  effectiveType?: string;
}

export async function detectTier(): Promise<AssistantTier> {
  if (typeof window === 'undefined' || typeof navigator === 'undefined') return 'lexical';
  const nav = navigator as Navigator & {
    connection?: NetworkInformationLike;
    deviceMemory?: number;
    gpu?: { requestAdapter: () => Promise<unknown> };
  };
  const conn = nav.connection;
  const slow = Boolean(conn?.saveData) || ['slow-2g', '2g', '3g'].includes(conn?.effectiveType ?? '');
  const mobile =
    window.matchMedia('(pointer: coarse)').matches ||
    window.matchMedia('(max-width: 1023px)').matches;
  const lowMemory = typeof nav.deviceMemory === 'number' && nav.deviceMemory < 4;
  if (slow || mobile || lowMemory) return 'lexical';
  let webgpu = false;
  try {
    webgpu = Boolean(await nav.gpu?.requestAdapter());
  } catch {
    webgpu = false;
  }
  return webgpu ? 'full' : 'lexical';
}
