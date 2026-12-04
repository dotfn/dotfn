/**
 * Opt-in synthesized interface audio via Web Audio API (zero audio assets).
 * Off by default; choice is persisted in localStorage.
 *
 * Vocabulary distilled from Nicolás's projects:
 * - Master soft lowpass + DynamicsCompressor: brewmenu/web/src/scripts/sound.ts:38-48
 * - Soft low-pass square tick & two-note confirmation blip: dotfn-library/src/lib/hoverSound.ts:114-162
 * - Mechanical bandpass noise + low sine thunk: lumus-control/src/features/hero/clickSound.ts:10-35
 */

const STORAGE_KEY = 'dotfn-sound-enabled';

const listeners = new Set<() => void>();
let enabled = false;
let initialized = false;
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;

function readInitial(): boolean {
  if (initialized || typeof window === 'undefined') return enabled;
  initialized = true;
  try {
    enabled = window.localStorage.getItem(STORAGE_KEY) === 'on';
  } catch {
    enabled = false;
  }
  return enabled;
}

function ensureAudio(): { ac: AudioContext; out: GainNode } | null {
  if (typeof window === 'undefined') return null;
  if (!ctx) {
    const AudioCtor =
      window.AudioContext ??
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtor) return null;
    ctx = new AudioCtor();

    const comp = ctx.createDynamicsCompressor();
    comp.threshold.value = -20;
    comp.ratio.value = 6;

    const ceiling = ctx.createBiquadFilter();
    ceiling.type = 'lowpass';
    ceiling.frequency.value = 6400;
    ceiling.Q.value = 0.5;

    master = ctx.createGain();
    master.gain.value = 0.7;
    master.connect(ceiling).connect(comp).connect(ctx.destination);

    // Precompute 60ms of decaying white noise for mechanical clicks
    const len = Math.floor(ctx.sampleRate * 0.04);
    noiseBuffer = ctx.createBuffer(1, len, ctx.sampleRate);
    const data = noiseBuffer.getChannelData(0);
    for (let i = 0; i < len; i += 1) {
      data[i] = (Math.random() * 2 - 1) * Math.pow(1 - i / len, 3);
    }
  }
  if (!master) return null;
  return { ac: ctx, out: master };
}

function prefersReducedMotion(): boolean {
  if (typeof window === 'undefined') return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

export function isSoundEnabled(): boolean {
  return readInitial();
}

export function subscribeSound(cb: () => void): () => void {
  listeners.add(cb);
  return () => {
    listeners.delete(cb);
  };
}

export function setSoundEnabled(next: boolean): void {
  readInitial();
  enabled = next;
  try {
    window.localStorage.setItem(STORAGE_KEY, next ? 'on' : 'off');
  } catch {
    // Ignore private mode storage errors
  }

  if (next) {
    const audio = ensureAudio();
    if (audio) {
      if (audio.ac.state === 'suspended') {
        void audio.ac.resume().then(() => playSuccessInternal(audio.ac, audio.out), () => {});
      } else {
        playSuccessInternal(audio.ac, audio.out);
      }
    }
  } else if (ctx && ctx.state === 'running') {
    void ctx.suspend();
  }

  listeners.forEach((l) => l());
}

function withActiveAudio(fn: (ac: AudioContext, out: GainNode) => void): void {
  if (!readInitial() || prefersReducedMotion()) return;
  const audio = ensureAudio();
  if (!audio) return;
  if (audio.ac.state === 'suspended') {
    void audio.ac.resume().then(() => fn(audio.ac, audio.out), () => {});
    return;
  }
  if (audio.ac.state === 'running') {
    fn(audio.ac, audio.out);
  }
}

/** Soft low-pass single-note tick for step switches and subtle hover detents. */
export function playTick(): void {
  withActiveAudio((ac, out) => {
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(440, now);

    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1100;

    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.025, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.055);

    osc.connect(lp).connect(gain).connect(out);
    osc.start(now);
    osc.stop(now + 0.065);
  });
}

/** Tactile mechanical switch click for primary actions, toggles, and 3D stack pulse. */
export function playClick(): void {
  withActiveAudio((ac, out) => {
    const now = ac.currentTime;

    if (noiseBuffer) {
      const noise = ac.createBufferSource();
      noise.buffer = noiseBuffer;
      const band = ac.createBiquadFilter();
      band.type = 'bandpass';
      band.frequency.value = 2400;
      band.Q.value = 1.2;
      const noiseGain = ac.createGain();
      noiseGain.gain.value = 0.14;
      noise.connect(band).connect(noiseGain).connect(out);
      noise.start(now);
    }

    const thunk = ac.createOscillator();
    thunk.type = 'sine';
    thunk.frequency.setValueAtTime(190, now);
    thunk.frequency.exponentialRampToValueAtTime(72, now + 0.055);
    const thunkGain = ac.createGain();
    thunkGain.gain.setValueAtTime(0.11, now);
    thunkGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.065);
    thunk.connect(thunkGain).connect(out);
    thunk.start(now);
    thunk.stop(now + 0.075);
  });
}

function playSuccessInternal(ac: AudioContext, out: GainNode): void {
  const now = ac.currentTime;
  const osc = ac.createOscillator();
  osc.type = 'square';
  osc.frequency.setValueAtTime(520, now);
  osc.frequency.setValueAtTime(780, now + 0.045);

  const lp = ac.createBiquadFilter();
  lp.type = 'lowpass';
  lp.frequency.value = 1750;

  const gain = ac.createGain();
  gain.gain.setValueAtTime(0.0001, now);
  gain.gain.exponentialRampToValueAtTime(0.045, now + 0.006);
  gain.gain.setValueAtTime(0.045, now + 0.04);
  gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);

  osc.connect(lp).connect(gain).connect(out);
  osc.start(now);
  osc.stop(now + 0.13);
}

/** Two-note upward confirmation blip (copy email, enabling sound). */
export function playSuccess(): void {
  withActiveAudio(playSuccessInternal);
}
