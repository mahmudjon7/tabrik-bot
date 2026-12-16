/** Tiny synthesized sound effects (no audio files needed). All calls are safe on the server. */

type AudioContextCtor = typeof AudioContext;

let sharedContext: AudioContext | null = null;
let unlockInstalled = false;

function getCtor(): AudioContextCtor | null {
  if (typeof window === "undefined") return null;
  try {
    const win = window as typeof window & { webkitAudioContext?: AudioContextCtor };
    return window.AudioContext ?? win.webkitAudioContext ?? null;
  } catch {
    return null;
  }
}

function getAudioContext(): AudioContext | null {
  if (typeof window === "undefined") return null;
  try {
    if (!sharedContext) {
      const Ctor = getCtor();
      if (!Ctor) return null;
      sharedContext = new Ctor();
    }
    return sharedContext;
  } catch {
    return null;
  }
}

/**
 * Resume the shared context. Mobile browsers only allow this from a user gesture,
 * so callers must wait for the promise before scheduling any sound.
 */
function resumeContext(ctx: AudioContext): Promise<void> {
  if (ctx.state === "running") return Promise.resolve();
  try {
    return ctx
      .resume()
      .then(() => undefined)
      .catch(() => undefined);
  } catch {
    return Promise.resolve();
  }
}

/** iOS/Safari unlock trick: play a 1-sample silent buffer inside the first user gesture. */
function primeContext(ctx: AudioContext): void {
  try {
    const buffer = ctx.createBuffer(1, 1, 22050);
    const source = ctx.createBufferSource();
    source.buffer = buffer;
    source.connect(ctx.destination);
    source.start(0);
  } catch {
    /* ignore */
  }
}

/**
 * Unlock Web Audio on the very first interaction anywhere on the page, so the
 * first balloon tap / envelope tap already has a running context on phones.
 */
function installUnlock(): void {
  if (unlockInstalled || typeof window === "undefined") return;
  unlockInstalled = true;
  const unlock = () => {
    const ctx = getAudioContext();
    if (!ctx) return;
    if (ctx.state === "running") {
      primeContext(ctx);
      return;
    }
    void resumeContext(ctx).then(() => primeContext(ctx));
  };
  // Capture phase listeners run before React's handlers, inside the same gesture.
  (["pointerdown", "touchstart", "touchend", "keydown", "click"] as const).forEach((eventName) => {
    window.addEventListener(eventName, unlock, { capture: true, passive: true });
  });
}

installUnlock();

/** Runs the sound builder once the context is actually running. */
function withRunningContext(build: (ctx: AudioContext, now: number) => void): void {
  const ctx = getAudioContext();
  if (!ctx) return;
  const start = () => {
    if (ctx.state !== "running") return;
    try {
      build(ctx, ctx.currentTime + 0.005);
    } catch {
      /* sound is decorative only */
    }
  };
  if (ctx.state === "running") {
    start();
    return;
  }
  void resumeContext(ctx).then(start);
}

function makeNoiseBuffer(ctx: AudioContext, seconds: number, curve: number): AudioBuffer {
  const frames = Math.max(1, Math.floor(ctx.sampleRate * seconds));
  const buffer = ctx.createBuffer(1, frames, ctx.sampleRate);
  const data = buffer.getChannelData(0);
  for (let i = 0; i < frames; i += 1) {
    const t = i / frames;
    data[i] = (Math.random() * 2 - 1) * Math.pow(1 - t, curve);
  }
  return buffer;
}

/**
 * Balloon pop: bright snap + airy body + a mid-range pitch-dropping "thump".
 * Tuned to stay clearly audible on phone speakers (mid frequencies, healthy gain).
 */
export function playPopSound(): void {
  try {
    if (typeof navigator !== "undefined" && typeof navigator.vibrate === "function") {
      navigator.vibrate(14);
    }
  } catch {
    /* vibration is optional */
  }

  withRunningContext((ctx, now) => {
    const master = ctx.createGain();
    master.gain.setValueAtTime(0.95, now);

    const compressor = ctx.createDynamicsCompressor();
    compressor.threshold.setValueAtTime(-16, now);
    compressor.knee.setValueAtTime(16, now);
    compressor.ratio.setValueAtTime(5, now);
    compressor.attack.setValueAtTime(0.002, now);
    compressor.release.setValueAtTime(0.12, now);
    master.connect(compressor);
    compressor.connect(ctx.destination);

    // 1. Sharp high-frequency snap ("p!").
    const snapLength = 0.085;
    const snap = ctx.createBufferSource();
    snap.buffer = makeNoiseBuffer(ctx, snapLength, 1.35);
    const snapFilter = ctx.createBiquadFilter();
    snapFilter.type = "bandpass";
    snapFilter.frequency.setValueAtTime(2100, now);
    snapFilter.Q.setValueAtTime(0.7, now);
    const snapGain = ctx.createGain();
    snapGain.gain.setValueAtTime(1, now);
    snapGain.gain.exponentialRampToValueAtTime(0.001, now + snapLength);
    snap.connect(snapFilter);
    snapFilter.connect(snapGain);
    snapGain.connect(master);
    snap.start(now);

    // 2. Short airy burst that gives the pop some body.
    const bodyLength = 0.18;
    const body = ctx.createBufferSource();
    body.buffer = makeNoiseBuffer(ctx, bodyLength, 1.9);
    const bodyFilter = ctx.createBiquadFilter();
    bodyFilter.type = "bandpass";
    bodyFilter.frequency.setValueAtTime(820, now);
    bodyFilter.Q.setValueAtTime(0.6, now);
    const bodyGain = ctx.createGain();
    bodyGain.gain.setValueAtTime(0.85, now);
    bodyGain.gain.exponentialRampToValueAtTime(0.001, now + bodyLength);
    body.connect(bodyFilter);
    bodyFilter.connect(bodyGain);
    bodyGain.connect(master);
    body.start(now);

    // 3. Mid-range triangle sweep — audible even on small phone speakers.
    const pitch = 1 + (Math.random() - 0.5) * 0.12;
    const osc = ctx.createOscillator();
    osc.type = "triangle";
    osc.frequency.setValueAtTime(560 * pitch, now);
    osc.frequency.exponentialRampToValueAtTime(150 * pitch, now + 0.11);
    const oscGain = ctx.createGain();
    oscGain.gain.setValueAtTime(0.0001, now);
    oscGain.gain.exponentialRampToValueAtTime(0.62, now + 0.006);
    oscGain.gain.exponentialRampToValueAtTime(0.001, now + 0.16);
    osc.connect(oscGain);
    oscGain.connect(master);
    osc.start(now);
    osc.stop(now + 0.18);
  });
}

/** Soft two-note chime for blossoming roses, letters and confirmed plans. */
export function playChimeSound(): void {
  withRunningContext((ctx, now) => {
    const master = ctx.createGain();
    master.gain.setValueAtTime(1, now);
    master.connect(ctx.destination);

    const notes = [880, 1318.5];
    notes.forEach((frequency, index) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      const start = now + index * 0.09;
      osc.frequency.setValueAtTime(frequency, start);
      const oscGain = ctx.createGain();
      oscGain.gain.setValueAtTime(0.0001, start);
      oscGain.gain.exponentialRampToValueAtTime(0.24, start + 0.02);
      oscGain.gain.exponentialRampToValueAtTime(0.0001, start + 0.7);
      osc.connect(oscGain);
      oscGain.connect(master);
      osc.start(start);
      osc.stop(start + 0.72);
    });
  });
}

/* ---------- Kirish sahnalari va tug'ilgan kun uchun ovozlar ---------- */

function tone(ctx: AudioContext, out: AudioNode, frequency: number, at: number, length: number, volume: number, type: OscillatorType = "sine"): void {
  const osc = ctx.createOscillator();
  const gain = ctx.createGain();
  osc.type = type;
  osc.frequency.setValueAtTime(frequency, at);
  gain.gain.setValueAtTime(0.0001, at);
  gain.gain.exponentialRampToValueAtTime(volume, at + 0.012);
  gain.gain.exponentialRampToValueAtTime(0.0001, at + length);
  osc.connect(gain);
  gain.connect(out);
  osc.start(at);
  osc.stop(at + length + 0.02);
}

function noise(seconds: number, from: number, to: number, volume: number, q = 0.8): void {
  withRunningContext((ctx, now) => {
    const source = ctx.createBufferSource();
    source.buffer = makeNoiseBuffer(ctx, seconds, 0.6);
    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.Q.setValueAtTime(q, now);
    filter.frequency.setValueAtTime(from, now);
    filter.frequency.exponentialRampToValueAtTime(to, now + seconds);
    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + seconds * 0.3);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + seconds);
    source.connect(filter);
    filter.connect(gain);
    gain.connect(ctx.destination);
    source.start(now);
  });
}

const PENTATONIC = [523.25, 587.33, 659.25, 783.99, 880, 1046.5, 1174.66, 1318.5, 1567.98];

/** Tortish davomida pog'onama-pog'ona ko'tariladigan yumshoq nota. */
export function playStep(index: number): void {
  withRunningContext((ctx, now) => tone(ctx, ctx.destination, PENTATONIC[Math.abs(index) % PENTATONIC.length], now, 0.5, 0.12));
}

/** Sehrli akkord: narsa o'z joyiga tushganda. */
export function playMagic(): void {
  withRunningContext((ctx, now) => {
    [523.25, 659.25, 783.99, 1046.5, 1318.5, 1567.98].forEach((f, i) => tone(ctx, ctx.destination, f, now + i * 0.075, 1.6, 0.13));
  });
}

export const playWhoosh = () => noise(1.1, 300, 1500, 0.3);
export const playPaper = () => noise(0.32, 2400, 4200, 0.22, 1.2);
export const playBlow = () => noise(0.45, 900, 350, 0.4, 0.6);
export const playTick = () => noise(0.04, 2600, 1800, 0.35, 3);

export function playDoor(): void {
  noise(1.3, 160, 90, 0.5, 1.4);
  withRunningContext((ctx, now) => tone(ctx, ctx.destination, 98, now, 1.2, 0.16, "triangle"));
}

export function playFirework(): void {
  noise(0.7, 1400, 180, 0.35, 0.5);
  withRunningContext((ctx, now) => {
    for (let i = 0; i < 5; i += 1) tone(ctx, ctx.destination, 1500 + Math.random() * 1800, now + 0.1 + i * 0.06, 0.25, 0.04);
  });
}

// "Happy Birthday" kuyi (xalq mulki): [chastota, davomiyligi]
const BIRTHDAY: [number, number][] = [
  [392, 0.75], [392, 0.25], [440, 1], [392, 1], [523.25, 1], [493.88, 1.7],
  [392, 0.75], [392, 0.25], [440, 1], [392, 1], [587.33, 1], [523.25, 1.7],
  [392, 0.75], [392, 0.25], [783.99, 1], [659.25, 1], [523.25, 1], [493.88, 1], [440, 1.6],
  [698.46, 0.75], [698.46, 0.25], [659.25, 1], [523.25, 1], [587.33, 1], [523.25, 2],
];
export const BIRTHDAY_LENGTH = BIRTHDAY.length;
const BEAT = 0.42;

let melodyOut: GainNode | null = null;
let melodyEnd = 0;

function musicBox(ctx: AudioContext, frequency: number, at: number, length: number): void {
  if (!melodyOut) {
    melodyOut = ctx.createGain();
    melodyOut.connect(ctx.destination);
  }
  tone(ctx, melodyOut, frequency * 2, at, Math.max(0.9, length * 1.8), 0.2);
  tone(ctx, melodyOut, frequency * 4, at, 0.45, 0.06);
  tone(ctx, melodyOut, frequency, at, Math.max(0.7, length), 0.08, "triangle");
}

/** Kuyning [from, from+count) notalarini navbat bilan chaladi; tez bosilsa notalar ustma-ust tushmaydi. */
export function playBirthdayPhrase(from: number, count: number): void {
  withRunningContext((ctx, now) => {
    let at = Math.max(now, melodyEnd);
    BIRTHDAY.slice(from, from + count).forEach(([frequency, beats]) => {
      musicBox(ctx, frequency, at, beats * BEAT);
      at += beats * BEAT;
    });
    melodyEnd = at;
  });
}

/** Bitta nota, darhol (gul pianinosi uchun). */
export function playBirthdayNote(index: number): void {
  withRunningContext((ctx, now) => musicBox(ctx, BIRTHDAY[index % BIRTHDAY.length][0], now, 0.5));
}

export const birthdayNoteMs = (index: number) => BIRTHDAY[index % BIRTHDAY.length][1] * BEAT * 1000;

/** Qo'shiq boshlanganda navbatdagi notalarni ohista o'chiradi. */
export function stopBirthdayMelody(): void {
  const out = melodyOut;
  const ctx = sharedContext;
  melodyOut = null;
  melodyEnd = 0;
  if (!out || !ctx) return;
  try {
    out.gain.setTargetAtTime(0, ctx.currentTime, 0.25);
    window.setTimeout(() => out.disconnect(), 1500);
  } catch {
    /* noop */
  }
}

/** Fondagi qo'shiqni vaqtincha pasaytirish (AudioPlayer tinglaydi). */
export function duckMusic(ms: number): void {
  window.dispatchEvent(new CustomEvent("bliss:duck", { detail: ms }));
}

let musicVolume = 1;
export const getMusicVolume = () => musicVolume;
/** Fondagi qo'shiq balandligi: sahnada sokin boshlanib, asta balandlashadi. */
export function setMusicVolume(value: number): void {
  musicVolume = Math.min(1, Math.max(0, value));
  if (typeof window !== "undefined") window.dispatchEvent(new Event("bliss:volume"));
}

/** Yurak urishi: "tuk-tuk". */
export function playHeartbeat(times = 2): void {
  withRunningContext((ctx, now) => {
    for (let i = 0; i < times; i += 1) {
      [0, 0.2].forEach((gap, k) => {
        const at = now + i * 0.95 + gap;
        tone(ctx, ctx.destination, k ? 62 : 74, at, 0.2, 0.7);
        tone(ctx, ctx.destination, k ? 124 : 148, at, 0.12, 0.22, "triangle");
      });
    }
  });
}

/** Yulduzlarga uchish: ko'tariluvchi shamol va yumshoq akkord. */
export function playWarp(): void {
  noise(3.4, 180, 2600, 0.22, 0.6);
  withRunningContext((ctx, now) => {
    [130.81, 196, 261.63, 329.63].forEach((f, i) => tone(ctx, ctx.destination, f, now + i * 0.28, 3.6, 0.09));
  });
}
