/**
 * Synthesized interface audio via Web Audio API (zero audio assets).
 * On by default; muting from the footer toggle is persisted in localStorage.
 * Nothing plays (or creates an AudioContext) before the visitor's first interaction.
 *
 * Vocabulary distilled from Nicolás's projects:
 * - Master soft lowpass + DynamicsCompressor: brewmenu/web/src/scripts/sound.ts:38-48
 * - Soft low-pass square tick & two-note confirmation blip: dotfn-library/src/lib/hoverSound.ts:114-162
 * - Mechanical bandpass noise + low sine thunk: lumus-control/src/features/hero/clickSound.ts:10-35
 */

// New key: values saved while sound was opt-in ('off' by default) must not mute it now.
const STORAGE_KEY = 'dotfn-sound';

const listeners = new Set<() => void>();
let enabled = true;
let initialized = false;
let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let noiseBuffer: AudioBuffer | null = null;

function readInitial(): boolean {
  if (initialized || typeof window === 'undefined') return enabled;
  initialized = true;
  try {
    enabled = window.localStorage.getItem(STORAGE_KEY) !== 'off';
  } catch {
    enabled = true;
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

/**
 * Browsers only let audio start after a user gesture. Before the first one (e.g. a hover
 * on the hero deck right after load) skip the cue instead of creating a blocked context
 * that would warn in the console and replay queued ticks later.
 */
function hasUserActivation(): boolean {
  if (typeof navigator === 'undefined') return false;
  const activation = (navigator as Navigator & { userActivation?: { hasBeenActive: boolean } })
    .userActivation;
  return activation ? activation.hasBeenActive : true;
}

/** Cue families. `ui` is every generic control sound; the others belong to one screen. */
export type SoundCue = 'ui' | 'search';

/**
 * A screen can make one family exclusive while it is mounted (the CV keeps only its search
 * cues: match, no match, step). `null` lets every cue play.
 */
let exclusiveCue: SoundCue | null = null;

export function setExclusiveSoundCue(cue: SoundCue | null): void {
  exclusiveCue = cue;
}

function withActiveAudio(fn: (ac: AudioContext, out: GainNode) => void, cue: SoundCue = 'ui'): void {
  if (exclusiveCue !== null && cue !== exclusiveCue) return;
  if (!readInitial() || prefersReducedMotion() || !hasUserActivation()) return;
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

// ── Search cues (CV find-in-page) ──

/** Matches found: a short, soft rising third (the answer is "yes, it's here"). */
export function playSearchHit(): void {
  withActiveAudio((ac, out) => {
    const now = ac.currentTime;
    [660, 830].forEach((freq, idx) => {
      const t0 = now + idx * 0.05;
      const osc = ac.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t0);
      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2200;
      const gain = ac.createGain();
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.04, t0 + 0.008);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.14);
      osc.connect(lp).connect(gain).connect(out);
      osc.start(t0);
      osc.stop(t0 + 0.16);
    });
  }, 'search');
}

/**
 * No matches, escalating while the visitor keeps trying: 1 is a quiet falling note, 2 adds a
 * second, firmer one, 3 is a short low "nope" buzz on top. Annoying on purpose, never shrill.
 */
export function playSearchMiss(level: 1 | 2 | 3 = 1): void {
  withActiveAudio((ac, out) => {
    const now = ac.currentTime;
    const note = (t0: number, from: number, to: number, peak: number, length: number) => {
      const osc = ac.createOscillator();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(from, t0);
      osc.frequency.exponentialRampToValueAtTime(to, t0 + length * 0.8);
      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 900;
      const gain = ac.createGain();
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(peak, t0 + 0.01);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + length);
      osc.connect(lp).connect(gain).connect(out);
      osc.start(t0);
      osc.stop(t0 + length + 0.02);
    };
    note(now, 320, 210, 0.07, 0.2);
    if (level >= 2) note(now + 0.11, 270, 170, 0.085, 0.22);
    if (level >= 3) {
      // Two short low buzz pulses: the unmistakable "still nothing".
      [0.24, 0.36].forEach((offset) => {
        const t0 = now + offset;
        const buzz = ac.createOscillator();
        buzz.type = 'sawtooth';
        buzz.frequency.setValueAtTime(150, t0);
        const lp = ac.createBiquadFilter();
        lp.type = 'lowpass';
        lp.frequency.value = 650;
        const gain = ac.createGain();
        gain.gain.setValueAtTime(0.0001, t0);
        gain.gain.exponentialRampToValueAtTime(0.06, t0 + 0.008);
        gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.09);
        buzz.connect(lp).connect(gain).connect(out);
        buzz.start(t0);
        buzz.stop(t0 + 0.1);
      });
    }
  }, 'search');
}

/** Next / previous result: a light detent, pitched up going forward and down going back. */
export function playSearchStep(direction: 1 | -1): void {
  withActiveAudio((ac, out) => {
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    osc.type = 'square';
    osc.frequency.setValueAtTime(direction > 0 ? 520 : 400, now);
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 1200;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.025, now + 0.005);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.06);
    osc.connect(lp).connect(gain).connect(out);
    osc.start(now);
    osc.stop(now + 0.07);
  }, 'search');
}

/** Hover teaser on the award chip: a quiet glint that rises, inviting the click. */
export function playAwardTease(): void {
  withActiveAudio((ac, out) => {
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1320, now);
    osc.frequency.exponentialRampToValueAtTime(1980, now + 0.12);
    const lp = ac.createBiquadFilter();
    lp.type = 'lowpass';
    lp.frequency.value = 3200;
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.022, now + 0.02);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.22);
    osc.connect(lp).connect(gain).connect(out);
    osc.start(now);
    osc.stop(now + 0.24);
  });
}

/** The award chip letting go of the cursor (gum snapping back): a short, soft pluck. */
export function playGumSnap(): void {
  withActiveAudio((ac, out) => {
    const now = ac.currentTime;
    const osc = ac.createOscillator();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(720, now);
    osc.frequency.exponentialRampToValueAtTime(260, now + 0.09);
    const gain = ac.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(0.07, now + 0.006);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.12);
    osc.connect(gain).connect(out);
    osc.start(now);
    osc.stop(now + 0.13);
  });
}

/** Delicate 3-note shimmering arpeggio for discovering hidden Easter eggs. */
export function playEasterEgg(): void {
  withActiveAudio((ac, out) => {
    const now = ac.currentTime;
    const notes = [880, 1108.73, 1318.51]; // A5 → C#6 → E6
    notes.forEach((freq, idx) => {
      const t0 = now + idx * 0.055;
      const osc = ac.createOscillator();
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, t0);

      const lp = ac.createBiquadFilter();
      lp.type = 'lowpass';
      lp.frequency.value = 2600;

      const gain = ac.createGain();
      gain.gain.setValueAtTime(0.0001, t0);
      gain.gain.exponentialRampToValueAtTime(0.036, t0 + 0.012);
      gain.gain.exponentialRampToValueAtTime(0.0001, t0 + 0.24);

      osc.connect(lp).connect(gain).connect(out);
      osc.start(t0);
      osc.stop(t0 + 0.26);
    });
  });
}
