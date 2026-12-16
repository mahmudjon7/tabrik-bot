// Musiqa fayllarsiz: Web Audio bilan chalinadi (mualliflik huquqidan xoli eski kuylar va oddiy ohanglar).

const N = (n: number) => 440 * 2 ** ((n - 69) / 12);
const NOTE: Record<string, number> = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
// "G4:1" ko'rinishi: nota+oktava : davomiylik (chorak = 1). "-" — pauza.
function parse(seq: string): { midi: number | null; dur: number }[] {
  return seq.trim().split(/\s+/).map((tok) => {
    const [n, d] = tok.split(':');
    const dur = parseFloat(d || '1');
    if (n === '-') return { midi: null, dur };
    const m = /^([A-G])(#|b)?(\d)$/.exec(n)!;
    const midi = 12 * (Number(m[3]) + 1) + NOTE[m[1]] + (m[2] === '#' ? 1 : m[2] === 'b' ? -1 : 0);
    return { midi, dur };
  });
}

export const TRACKS: Record<string, { title: string; tempo: number; wave: OscillatorType; pad: string[]; seq: string }> = {
  birthday: { title: 'Tug\'ilgan kun qo\'shig\'i', tempo: 104, wave: 'triangle', pad: ['C3', 'F3', 'C3', 'G3', 'C3', 'F3', 'C3', 'G3'],
    seq: 'G4:0.75 G4:0.25 A4:1 G4:1 C5:1 B4:2 G4:0.75 G4:0.25 A4:1 G4:1 D5:1 C5:2 G4:0.75 G4:0.25 G5:1 E5:1 C5:1 B4:1 A4:2 F5:0.75 F5:0.25 E5:1 C5:1 D5:1 C5:2 -:2' },
  wedding: { title: 'Nikoh marshi', tempo: 84, wave: 'sine', pad: ['C3', 'A2', 'F2', 'G2'],
    seq: 'C5:1.5 F5:0.5 F5:2 C5:1.5 G5:0.5 E5:2 C5:1.5 F5:0.5 A5:1.5 F5:0.5 D5:1.5 C5:0.5 A4:2 C5:1.5 F5:0.5 F5:2 C5:1.5 G5:0.5 E5:2 G5:1.5 C6:0.5 Bb5:1 A5:1 G5:1 F5:1 F5:2 -:2' },
  romantic: { title: 'Romantik pianino', tempo: 72, wave: 'sine', pad: ['A2', 'F2', 'C3', 'G2'],
    seq: 'E5:1 A5:1 C6:1 B5:1 A5:2 E5:2 F5:1 A5:1 C6:1 D6:1 C6:2 -:2 E5:1 G5:1 C6:1 B5:1 G5:2 D5:2 E5:1 G5:1 B5:1 A5:1 G5:3 -:1' },
  party: { title: 'Bayram ritmi', tempo: 124, wave: 'square', pad: ['A2', 'A2', 'F2', 'F2', 'C3', 'C3', 'G2', 'G2'],
    seq: 'A4:0.5 C5:0.5 E5:0.5 A5:0.5 G5:0.5 E5:0.5 C5:1 F4:0.5 A4:0.5 C5:0.5 F5:0.5 E5:0.5 C5:0.5 A4:1 C5:0.5 E5:0.5 G5:0.5 C6:0.5 B5:0.5 G5:0.5 E5:1 G4:0.5 B4:0.5 D5:0.5 G5:0.5 F5:0.5 D5:0.5 B4:1' },
  kids: { title: 'Quvnoq bolalar', tempo: 120, wave: 'triangle', pad: ['C3', 'G2', 'C3', 'G2'],
    seq: 'C5:1 C5:1 G5:1 G5:1 A5:1 A5:1 G5:2 F5:1 F5:1 E5:1 E5:1 D5:1 D5:1 C5:2 G5:1 G5:1 F5:1 F5:1 E5:1 E5:1 D5:2 G5:1 G5:1 F5:1 F5:1 E5:1 E5:1 D5:2' },
  dreamy: { title: 'Orzular', tempo: 80, wave: 'sine', pad: ['D3', 'Bb2', 'F2', 'C3'],
    seq: 'D5:0.5 F5:0.5 A5:0.5 D6:0.5 A5:0.5 F5:0.5 D5:1 Bb4:0.5 D5:0.5 F5:0.5 Bb5:0.5 F5:0.5 D5:0.5 Bb4:1 F4:0.5 A4:0.5 C5:0.5 F5:0.5 C5:0.5 A4:0.5 F4:1 C5:0.5 E5:0.5 G5:0.5 C6:0.5 G5:0.5 E5:0.5 C5:1' },
  winter: { title: 'Qo\'ng\'iroqchalar', tempo: 132, wave: 'triangle', pad: ['C3', 'C3', 'F2', 'G2'],
    seq: 'E5:1 E5:1 E5:2 E5:1 E5:1 E5:2 E5:1 G5:1 C5:1.5 D5:0.5 E5:4 F5:1 F5:1 F5:1.5 F5:0.5 F5:1 E5:1 E5:1 E5:0.5 E5:0.5 E5:1 D5:1 D5:1 E5:1 D5:2 G5:2' },
  spring: { title: 'Bahor', tempo: 96, wave: 'triangle', pad: ['G2', 'C3', 'D3', 'G2'],
    seq: 'G4:1 B4:1 D5:1 G5:1 E5:1 D5:1 B4:2 C5:1 E5:1 G5:1 E5:1 D5:2 -:2 G4:1 B4:1 D5:1 B4:1 A4:1 C5:1 B4:2 A4:1 G4:3' },
  calm: { title: 'Sokin oqshom', tempo: 66, wave: 'sine', pad: ['D3', 'G2', 'A2', 'D3'],
    seq: 'D5:1 E5:1 F5:2 A5:2 G5:1 F5:1 E5:2 -:2 C5:1 D5:1 E5:2 G5:2 F5:1 E5:1 D5:3 -:1' },
  lullaby: { title: 'Alla', tempo: 76, wave: 'sine', pad: ['C3', 'F2', 'G2', 'C3'],
    seq: 'E5:1 E5:1 G5:2 E5:1 E5:1 G5:2 E5:1 G5:1 C6:2 B5:2 A5:2 D5:1 E5:1 F5:2 D5:1 D5:1 E5:1 F5:1 D5:2 F5:1 B5:1 A5:1 G5:1 B5:2 C6:2' },
};

let ctx: AudioContext | null = null;
let master: GainNode | null = null;
let timer: ReturnType<typeof setInterval> | undefined;
let playing: string | null = null;
const AC = () => new (window.AudioContext || (window as any).webkitAudioContext)();

export function isPlaying() { return !!playing; }

export function play(id: string) {
  stop();
  const t = TRACKS[id];
  if (!t) return;
  const c = (ctx = ctx || AC());
  if (c.state === 'suspended') c.resume();
  master = c.createGain();
  master.gain.value = 0.16;
  const rev = c.createConvolver();
  rev.buffer = impulse(c);
  const wet = c.createGain(); wet.gain.value = 0.35;
  master.connect(c.destination);
  master.connect(rev); rev.connect(wet); wet.connect(c.destination);
  playing = id;
  const notes = parse(t.seq);
  const beat = 60 / t.tempo;
  const total = notes.reduce((s, n) => s + n.dur, 0) * beat;
  const schedule = (start: number) => {
    let at = start;
    for (const n of notes) {
      if (n.midi != null) tone(N(n.midi), at, n.dur * beat, t.wave, 0.9);
      at += n.dur * beat;
    }
    const padLen = total / t.pad.length;
    t.pad.forEach((p, i) => {
      const [pn] = parse(p);
      tone(N(pn.midi!), start + i * padLen, padLen, 'sine', 0.45);
      tone(N(pn.midi! + 7), start + i * padLen, padLen, 'sine', 0.25);
    });
  };
  let next = c.currentTime + 0.1;
  schedule(next);
  next += total;
  timer = setInterval(() => {
    if (c.currentTime > next - 1.5) { schedule(next); next += total; }
  }, 400);
}

function tone(freq: number, at: number, dur: number, wave: OscillatorType, vol: number) {
  if (!ctx || !master) return;
  const o = ctx.createOscillator();
  const g = ctx.createGain();
  o.type = wave;
  o.frequency.value = freq;
  const a = wave === 'square' ? 0.25 : 1;
  g.gain.setValueAtTime(0, at);
  g.gain.linearRampToValueAtTime(vol * a, at + 0.02);
  g.gain.exponentialRampToValueAtTime(0.001, at + Math.max(0.2, dur * 1.1));
  o.connect(g); g.connect(master);
  o.start(at); o.stop(at + dur * 1.2 + 0.1);
}

function impulse(c: AudioContext) {
  const len = c.sampleRate * 1.8;
  const b = c.createBuffer(2, len, c.sampleRate);
  for (let ch = 0; ch < 2; ch++) {
    const d = b.getChannelData(ch);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 3;
  }
  return b;
}

export function stop() {
  clearInterval(timer);
  timer = undefined;
  playing = null;
  if (master && ctx) { try { master.gain.setTargetAtTime(0, ctx.currentTime, 0.1); } catch { /* */ } master = null; }
}

// Qisqa effektlar
export function sfx(type: 'pop' | 'chime' | 'whoosh') {
  const ctx = ctxRef();
  if (ctx.state === 'suspended') ctx.resume();
  const out = ctx.createGain(); out.gain.value = 0.25; out.connect(ctx.destination);
  const t = ctx.currentTime;
  if (type === 'pop') {
    const len = ctx.sampleRate * 0.15;
    const b = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / len) ** 4;
    const s = ctx.createBufferSource(); s.buffer = b; s.connect(out); s.start(t);
  } else if (type === 'chime') {
    [0, 4, 7, 12].forEach((k, i) => {
      const o = ctx.createOscillator(); const g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = N(76 + k);
      g.gain.setValueAtTime(0, t + i * 0.08); g.gain.linearRampToValueAtTime(0.5, t + i * 0.08 + 0.01);
      g.gain.exponentialRampToValueAtTime(0.001, t + i * 0.08 + 1.2);
      o.connect(g); g.connect(out); o.start(t + i * 0.08); o.stop(t + i * 0.08 + 1.3);
    });
  } else if (type === 'whoosh') {
    const len = ctx.sampleRate * 0.6;
    const b = ctx.createBuffer(1, len, ctx.sampleRate);
    const d = b.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = (Math.random() * 2 - 1) * Math.sin((i / len) * Math.PI) * 0.6;
    const s = ctx.createBufferSource(); s.buffer = b;
    const f = ctx.createBiquadFilter(); f.type = 'bandpass'; f.frequency.setValueAtTime(400, t); f.frequency.linearRampToValueAtTime(2400, t + 0.6);
    s.connect(f); f.connect(out); s.start(t);
  }
}

function ctxRef(): AudioContext { ctx = ctx || AC(); return ctx; }
