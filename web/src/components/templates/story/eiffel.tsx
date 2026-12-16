"use client";

import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { ArrowRight, ChevronsRight, Heart } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { fireHeartConfetti } from "@/lib/celebrate";
import { t, tl } from "@/lib/i18n";
import { loveContent } from "@/lib/love";
import { playChimeSound, playMagic, playStep, setMusicVolume } from "@/lib/sfx";
import type { GateProps } from "../interactives/gate";

const GROUND = 0.715; // minora oyog'i ekranning qayerida
const KNOB = 56;

type Light = { x: number; y: number; h: number; r: number };
type Scene = { unlit: HTMLCanvasElement; lit: HTMLCanvasElement; lights: Light[]; cx: number; base: number; height: number; w: number; h: number; dpr: number };

const halfWidth = (h: number) => 0.012 + 0.18 * Math.pow(1 - h, 3.2);
const innerWidth = (h: number) => (h > 0.52 ? 0 : Math.max(0, halfWidth(h) - 0.075 * Math.pow(1 - h, 1.6) - 0.002));

/** Minorani ikki holatda (qorong'i va yongan) oldindan chizib qo'yamiz: keyin har kadrda faqat rasm qo'yiladi. */
function buildScene(w: number, h: number, dpr: number): Scene {
  const height = Math.min(h * 0.47, w * 1.12);
  const cx = w * 0.66;
  const base = h * GROUND;
  const X = (u: number) => cx + u * height;
  const Y = (v: number) => base - v * height;

  const rows = [0];
  while (rows[rows.length - 1] < 0.86) rows.push(Math.min(0.86, rows[rows.length - 1] + 0.044 * (1 - rows[rows.length - 1] * 0.62)));

  const body = new Path2D();
  const lattice = new Path2D();
  const edges = new Path2D();
  const lights: Light[] = [];
  const line = (path: Path2D, a: [number, number], b: [number, number]) => { path.moveTo(X(a[0]), Y(a[1])); path.lineTo(X(b[0]), Y(b[1])); };

  for (let i = 0; i < rows.length - 1; i += 1) {
    const a = rows[i];
    const b = rows[i + 1];
    const [oa, ob, ia, ib] = [halfWidth(a), halfWidth(b), innerWidth(a), innerWidth(b)];
    for (const side of [-1, 1]) {
      body.moveTo(X(side * oa), Y(a)); body.lineTo(X(side * ob), Y(b)); body.lineTo(X(side * ib), Y(b)); body.lineTo(X(side * ia), Y(a)); body.closePath();
      line(edges, [side * oa, a], [side * ob, b]);
      if (ia > 0.003) line(edges, [side * ia, a], [side * ib, b]);
      const center = ia > 0.003 ? 0 : -side;
      line(lattice, [side * oa, a], [ia > 0.003 ? side * ib : center * ob, b]);
      line(lattice, [side * ob, b], [ia > 0.003 ? side * ia : center * oa, a]);
      line(lattice, [side * ob, b], [side * ib, b]);
      const mid = (a + b) / 2;
      lights.push({ x: X(side * ob), y: Y(b), h: b, r: 1 }, { x: X(side * (ob + ib) * 0.5), y: Y(mid), h: mid, r: 0.8 });
      if (ia > 0.003) lights.push({ x: X(side * ib), y: Y(b), h: b, r: 0.8 });
    }
  }
  // Maydonchalar
  const decks: [number, number, number][] = [[0.17, 0.02, 0.014], [0.35, 0.015, 0.01], [0.86, 0.016, 0.009]];
  decks.forEach(([v, tall, extra]) => {
    const half = halfWidth(v) + extra;
    body.rect(X(-half), Y(v + tall), half * 2 * height, tall * height);
    edges.rect(X(-half), Y(v + tall), half * 2 * height, tall * height);
    const n = Math.max(2, Math.round(half * 90));
    for (let i = 0; i <= n; i += 1) lights.push({ x: X(-half + (2 * half * i) / n), y: Y(v + tall / 2), h: v + tall / 2, r: 1.1 });
  });
  // Pastki ark
  for (const lift of [0, 0.014]) {
    edges.moveTo(X(-innerWidth(0.015) - lift), Y(0.015));
    edges.bezierCurveTo(X(-0.1), Y(0.17 + lift), X(0.1), Y(0.17 + lift), X(innerWidth(0.015) + lift), Y(0.015));
  }
  // Uchi va antenna
  body.moveTo(X(-0.013), Y(0.876)); body.lineTo(X(0), Y(0.935)); body.lineTo(X(0.013), Y(0.876));
  line(edges, [-0.012, 0.876], [0, 0.94]); line(edges, [0.012, 0.876], [0, 0.94]); line(edges, [0, 0.92], [0, 1]);

  const layer = (paintLayer: (ctx: CanvasRenderingContext2D) => void) => {
    const canvas = document.createElement("canvas");
    canvas.width = w * dpr;
    canvas.height = h * dpr;
    const ctx = canvas.getContext("2d");
    if (ctx) { ctx.scale(dpr, dpr); ctx.lineJoin = "round"; paintLayer(ctx); }
    return canvas;
  };

  const unlit = layer((ctx) => {
    // Uzoqdagi shahar siluet bo'lib turadi
    let seed = 11;
    const random = () => ((seed = (seed * 9301 + 49297) % 233280) / 233280);
    for (let x = -10; x < w + 20; ) {
      const bw = 22 + random() * 30;
      const bh = 24 + random() * 34;
      ctx.fillStyle = "#0b1027";
      ctx.beginPath(); ctx.moveTo(x, base + 2); ctx.lineTo(x, base - bh); ctx.lineTo(x + 4, base - bh - 9); ctx.lineTo(x + bw - 4, base - bh - 9); ctx.lineTo(x + bw, base - bh); ctx.lineTo(x + bw, base + 2); ctx.fill();
      ctx.fillRect(x + bw * 0.3, base - bh - 15, 4, 8);
      for (let wy = base - bh + 5; wy < base - 8; wy += 9) for (let wx = x + 5; wx < x + bw - 5; wx += 8) if (random() > 0.62) { ctx.fillStyle = `rgba(255,${190 + random() * 40},120,${0.25 + random() * 0.5})`; ctx.fillRect(wx, wy, 2.4, 3.8); }
      x += bw + 1;
    }
    ctx.fillStyle = "#101835"; ctx.fill(body);
    ctx.strokeStyle = "rgba(142,160,214,.34)"; ctx.lineWidth = 0.8; ctx.stroke(lattice);
    ctx.strokeStyle = "rgba(170,186,232,.6)"; ctx.lineWidth = 1.1; ctx.stroke(edges);
  });
  const lit = layer((ctx) => {
    const gold = ctx.createLinearGradient(0, base, 0, base - height);
    gold.addColorStop(0, "#c9701c"); gold.addColorStop(0.5, "#e99a35"); gold.addColorStop(1, "#ffd277");
    ctx.shadowColor = "#ffa53c"; ctx.shadowBlur = 26 * dpr; ctx.fillStyle = gold; ctx.fill(body);
    ctx.shadowBlur = 8 * dpr; ctx.strokeStyle = "#ffcf7d"; ctx.lineWidth = 1; ctx.stroke(lattice);
    ctx.shadowColor = "#fff0c0"; ctx.strokeStyle = "#fff0c8"; ctx.lineWidth = 1.5; ctx.stroke(edges);
  });
  return { unlit, lit, lights, cx, base, height, w, h, dpr };
}

type Mote = { x: number; y: number; delay: number; time: number; bend: number; lift: number; size: number; hue: number };

export function EiffelGate(gate: GateProps) {
  const { data, lang, onOpen, onReveal, onMusic, onSkip } = gate;
  const love = loveContent(data, lang);
  const box = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const nameRef = useRef<HTMLHeadingElement | null>(null);
  const track = useRef<HTMLDivElement | null>(null);
  const p = useMotionValue(0);
  const litAt = useRef(0);
  const motes = useRef<Mote[]>([]);
  const timers = useRef<number[]>([]);
  const drag = useRef<{ x: number; from: number; range: number } | null>(null);
  const step = useRef(0);
  const touched = useRef(false);
  const [range, setRange] = useState(200);
  const [lit, setLit] = useState(false);
  const [named, setNamed] = useState(false);
  const [lines, setLines] = useState(0);
  const [ready, setReady] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const knobX = useTransform(p, (value) => value * range);
  const fill = useTransform(p, (value) => value * range + KNOB + 8);

  const later = (fn: () => void, ms: number) => timers.current.push(window.setTimeout(fn, ms));
  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((id) => window.clearTimeout(id));
  }, []);

  // Tegilmaguncha tugma o'zi qimirlab, yo'l ko'rsatadi
  useEffect(() => {
    const id = window.setInterval(() => { if (!touched.current) animate(p, [0, 0.14, 0], { duration: 1.5, ease: "easeInOut" }); }, 3000);
    return () => window.clearInterval(id);
  }, [p]);

  useEffect(() => {
    const host = box.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!host || !canvas || !ctx) return;
    let scene: Scene | null = null;
    let frame = 0;
    const stars = Array.from({ length: 90 }, () => ({ x: Math.random(), y: Math.random() * 0.62, r: 0.4 + Math.random() * 1.2, o: Math.random() * 6 }));

    const resize = () => {
      const w = host.clientWidth;
      const h = host.clientHeight;
      if (!w || !h) return;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      scene = buildScene(w, h, dpr);
      if (track.current) setRange(Math.max(60, track.current.clientWidth - KNOB - 8));
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(host);

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      if (!scene) return;
      const { w, h, dpr, cx, base, height } = scene;
      const level = p.get();
      const since = litAt.current ? now - litAt.current : -1;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, w, h);

      ctx.fillStyle = "#fff";
      stars.forEach((s) => { ctx.globalAlpha = 0.35 + 0.5 * Math.abs(Math.sin(now / 1300 + s.o)); ctx.beginPath(); ctx.arc(s.x * w, s.y * h, s.r, 0, 7); ctx.fill(); });
      ctx.globalAlpha = 1;

      // Yongan minora shaharni ham yoritadi
      if (level > 0.01) {
        const glow = ctx.createRadialGradient(cx, base - height * level * 0.5, 0, cx, base - height * level * 0.5, height * 0.75);
        glow.addColorStop(0, `rgba(255,160,60,${0.34 * level})`); glow.addColorStop(1, "rgba(255,160,60,0)");
        ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);
      }

      // Uchidagi aylanuvchi nur
      const top = base - height;
      if (since > 0) {
        ctx.globalCompositeOperation = "lighter";
        for (const turn of [0, Math.PI]) {
          const a = now / 2600 + turn;
          const reach = Math.cos(a) * w * 1.1;
          const beam = ctx.createLinearGradient(cx, top, cx + reach, top);
          beam.addColorStop(0, `rgba(255,244,205,${0.42 * Math.min(1, since / 700)})`); beam.addColorStop(1, "rgba(255,244,205,0)");
          ctx.fillStyle = beam; ctx.beginPath(); ctx.moveTo(cx, top + 4); ctx.lineTo(cx + reach, top - 40 - Math.abs(reach) * 0.12); ctx.lineTo(cx + reach, top + 26); ctx.fill();
        }
        ctx.globalCompositeOperation = "source-over";
      }

      ctx.drawImage(scene.unlit, 0, 0, w, h);
      const cut = base + 10 - (height + 40) * level;
      const tall = h - cut;
      if (level > 0.004) ctx.drawImage(scene.lit, 0, cut * dpr, w * dpr, tall * dpr, 0, cut, w, tall);

      // Daryodagi aks
      ctx.save();
      ctx.beginPath(); ctx.rect(0, base + 2, w, h - base); ctx.clip();
      const water = ctx.createLinearGradient(0, base, 0, h);
      water.addColorStop(0, "#141a3d"); water.addColorStop(1, "#070a1c");
      ctx.fillStyle = water; ctx.fillRect(0, base + 2, w, h - base);
      ctx.translate(Math.sin(now / 700) * 1.6, base * 1.42 + 2); ctx.scale(1, -0.42); ctx.globalAlpha = 0.3; ctx.drawImage(scene.unlit, 0, 0, w, h);
      ctx.globalAlpha = 0.5;
      if (level > 0.004) ctx.drawImage(scene.lit, 0, cut * dpr, w * dpr, tall * dpr, 0, cut, w, tall);
      ctx.restore();
      ctx.strokeStyle = "rgba(255,220,160,.16)"; ctx.lineWidth = 1;
      for (let i = 0; i < 9; i += 1) { const y = base + 10 + i * i * 2.1; const x = cx + Math.sin(now / 900 + i * 2) * 16; ctx.beginPath(); ctx.moveTo(x - 24 - i * 7, y); ctx.lineTo(x + 24 + i * 5, y); ctx.stroke(); }

      // Chiroqlar: yonish chizig'i va yulduzdek miltillash
      ctx.globalCompositeOperation = "lighter";
      if (level > 0.01 && level < 0.995) {
        const y = base - height * level;
        const sweep = ctx.createRadialGradient(cx, y, 0, cx, y, height * 0.2);
        sweep.addColorStop(0, "rgba(255,240,190,.85)"); sweep.addColorStop(0.25, "rgba(255,190,90,.35)"); sweep.addColorStop(1, "rgba(255,170,60,0)");
        ctx.fillStyle = sweep; ctx.fillRect(0, y - height * 0.2, w, height * 0.4);
      }
      const blink = since > 0 && since < 5200 ? 0.5 : 0.82;
      scene.lights.forEach((light, i) => {
        if (light.h > level) return;
        const pulse = Math.sin(now / 150 + i * 12.9898) * 0.5 + 0.5;
        ctx.fillStyle = pulse > blink ? "#ffffff" : "rgba(255,214,130,.75)";
        const r = light.r * (pulse > blink ? 2.3 : 0.9);
        ctx.beginPath(); ctx.arc(light.x, light.y, r, 0, 7); ctx.fill();
      });
      if (since > 0) {
        const flare = 16 + 8 * Math.sin(now / 160) + 70 * Math.max(0, 1 - since / 900);
        const g = ctx.createRadialGradient(cx, top, 0, cx, top, flare);
        g.addColorStop(0, "#fff"); g.addColorStop(0.3, "rgba(255,226,150,.8)"); g.addColorStop(1, "rgba(255,200,100,0)");
        ctx.fillStyle = g; ctx.fillRect(cx - flare, top - flare, flare * 2, flare * 2);
      }

      // Uchidan chapga uchib, ism bo'lib teriladigan nurlar
      if (since > 600 && motes.current.length) {
        const fade = since > 4600 ? Math.max(0, 1 - (since - 4600) / 1400) : 1;
        if (fade > 0) motes.current.forEach((m, i) => {
          const raw = (since - 600 - m.delay) / m.time;
          if (raw <= 0) return;
          const k = raw >= 1 ? 1 : 1 - Math.pow(1 - raw, 3);
          const bx = cx - m.bend;
          const by = top - m.lift;
          const x = (1 - k) * (1 - k) * cx + 2 * k * (1 - k) * bx + k * k * m.x;
          const y = (1 - k) * (1 - k) * top + 2 * k * (1 - k) * by + k * k * m.y;
          const shine = raw >= 1 ? 0.6 + 0.4 * Math.sin(now / 180 + i) : 1;
          ctx.globalAlpha = fade * shine;
          ctx.fillStyle = m.hue > 0.66 ? "#fff" : m.hue > 0.33 ? "#ffe39a" : "#ffb765";
          const s = m.size * (raw < 1 ? 1.5 : 1);
          ctx.fillRect(x - s / 2, y - s / 2, s, s);
          if (raw < 1 && i % 3 === 0) { ctx.globalAlpha = 0.25; ctx.fillRect(x + 4, y - 2, s, s); ctx.fillRect(x + 9, y - 4, s * 0.7, s * 0.7); }
        });
        ctx.globalAlpha = 1;
      }
      ctx.globalCompositeOperation = "source-over";
    };
    frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); };
  }, [p]);

  /** Ism harflarining ustiga nuqtalar tanlab olamiz: nurlar aynan o'sha joyga qo'nadi. */
  const prepareName = useCallback(() => {
    const host = box.current;
    const node = nameRef.current;
    if (!host || !node) return;
    const frame = host.getBoundingClientRect();
    const scale = frame.width / host.clientWidth || 1;
    const rect = node.getBoundingClientRect();
    const w = Math.ceil(rect.width / scale);
    const h = Math.ceil(rect.height / scale);
    const off = document.createElement("canvas");
    off.width = w;
    off.height = h;
    const ctx = off.getContext("2d", { willReadFrequently: true });
    if (!ctx || !w || !h) return;
    const style = getComputedStyle(node);
    ctx.font = `${style.fontWeight} ${style.fontSize} ${style.fontFamily}`;
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(love.to, w / 2, h / 2);
    const pixels = ctx.getImageData(0, 0, w, h).data;
    const found: [number, number][] = [];
    for (let y = 0; y < h; y += 2) for (let x = 0; x < w; x += 2) if (pixels[(y * w + x) * 4 + 3] > 120) found.push([x, y]);
    const keep = Math.min(1, 1100 / Math.max(1, found.length));
    const left = (rect.left - frame.left) / scale;
    const top = (rect.top - frame.top) / scale;
    motes.current = found.filter(() => Math.random() < keep).map(([x, y]) => ({
      x: left + x, y: top + y,
      delay: (x / w) * 1100 + Math.random() * 700, time: 1100 + Math.random() * 700,
      bend: host.clientWidth * (0.1 + Math.random() * 0.5), lift: 20 + Math.random() * 110,
      size: 1 + Math.random() * 1.5, hue: Math.random(),
    }));
  }, [love.to]);

  const finish = useCallback(() => {
    if (litAt.current) return;
    drag.current = null;
    animate(p, 1, { duration: 0.4 });
    prepareName();
    litAt.current = performance.now();
    setLit(true);
    setMusicVolume(1);
    playMagic();
    try { navigator.vibrate?.([30, 60, 30]); } catch { /* ixtiyoriy */ }
    later(() => { setNamed(true); playChimeSound(); }, 3700);
    const start = 5000;
    love.sweet.forEach((_, i) => later(() => setLines(i + 1), start + i * 2100));
    later(() => setReady(true), start + love.sweet.length * 2100);
  }, [love.sweet, p, prepareName]);

  const set = (value: number) => {
    const next = Math.min(1, Math.max(0, value));
    p.set(next);
    setMusicVolume(0.14 + next * 0.5);
    const reached = Math.floor(next * 9);
    if (reached > step.current) playStep(reached);
    step.current = reached;
    if (next >= 0.985) finish();
  };
  const begin = () => {
    if (!touched.current) { setMusicVolume(0.14); onMusic?.(); }
    touched.current = true;
    p.stop();
  };
  const release = () => {
    if (!drag.current) return;
    drag.current = null;
    if (p.get() > 0.82) finish();
    else { step.current = 0; animate(p, 0, { duration: 0.9, ease: "easeOut" }); }
  };
  const leave = () => {
    if (leaving) return;
    setLeaving(true);
    onReveal?.();
    fireHeartConfetti(["#ffd98a", "#ff8fa8", "#fff", "#e84a6f"]);
    later(onOpen, 900);
  };

  const size = Math.max(30, Math.min(74, 620 / Math.max(5, love.to.length)));

  return (
    <motion.div ref={box} data-story-gate={lit ? "done" : "wait"} className="absolute inset-0 z-50 overflow-hidden text-white" animate={leaving ? { opacity: 0, scale: 1.14 } : { opacity: 1, scale: 1 }} transition={{ duration: 0.9 }} style={{ background: "linear-gradient(180deg,#050920 0%,#101a45 34%,#3b2c63 58%,#8a4a66 72%,#0a0d22 73%)" }}>
      <div className="absolute left-[9%] top-[calc(9%+var(--notch,0px))] h-12 w-12 rounded-full" style={{ boxShadow: "inset -11px -5px 0 0 #fff2cf", filter: "drop-shadow(0 0 16px rgba(255,240,200,.7))", transform: "rotate(150deg)" }} aria-hidden="true" />
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />

      <div className="absolute inset-x-0 top-[calc(8%+var(--notch,0px))] px-5 text-center">
        <motion.p className="text-[11px] font-semibold tracking-[0.1em] text-[#ffe9bd]" animate={{ opacity: lit && !named ? 0 : 1 }}>
          {named ? tl({ uz: "Bu chiroqlar sen uchun yondi", ru: "Эти огни зажглись для тебя" }, lang) : tl({ uz: "Parijda bir kecha", ru: "Одна ночь в Париже" }, lang)}
        </motion.p>
        <motion.h2
          ref={nameRef}
          className="script-accent mx-auto mt-4 inline-block whitespace-nowrap px-3 leading-[1.5]"
          style={{ fontSize: size, color: "#fff3cf", textShadow: "0 0 10px rgba(255,200,110,.95), 0 0 34px rgba(255,150,60,.75)" }}
          initial={false}
          animate={{ opacity: named ? 1 : 0 }}
          transition={{ duration: 1.4 }}
        >
          {love.to}
        </motion.h2>
      </div>

      <div className="absolute inset-x-0 bottom-0 flex flex-col items-center justify-center px-6 pb-5" style={{ top: `${GROUND * 100 + 2}%` }}>
        {!lit ? (
          <>
            <p className="mb-4 max-w-[280px] text-center text-[13px] font-semibold leading-relaxed text-white/90">
              {tl({ uz: "Yurakchani o'ngga suring — minora sen uchun yonadi", ru: "Проведите сердечко вправо — башня зажжётся для вас" }, lang)}
            </p>
            <div ref={track} className="relative h-16 w-full max-w-[310px] rounded-full border border-white/25 bg-white/10 backdrop-blur-md">
              <motion.div className="absolute inset-y-0 left-0 rounded-full" style={{ width: fill, background: "linear-gradient(90deg,rgba(255,150,70,.25),rgba(255,206,120,.75))", boxShadow: "0 0 26px rgba(255,180,90,.5)" }} />
              <ChevronsRight className="absolute right-5 top-1/2 -translate-y-1/2 animate-pulse text-white/60" size={22} />
              <motion.div
                role="slider"
                tabIndex={0}
                aria-label={tl({ uz: "Minorani yoqish", ru: "Зажечь башню" }, lang)}
                aria-valuemin={0}
                aria-valuemax={100}
                aria-valuenow={Math.round(p.get() * 100)}
                className="absolute left-1 top-1 grid cursor-grab touch-none place-items-center rounded-full outline-none focus-visible:ring-4 focus-visible:ring-white/60 active:cursor-grabbing"
                style={{ x: knobX, width: KNOB - 2, height: KNOB - 2, background: "radial-gradient(circle at 32% 26%,#ffb3c4,#ef3f67 48%,#a30b35)", boxShadow: "0 0 24px rgba(255,120,150,.8), inset 0 -4px 10px rgba(80,0,20,.45)" }}
                onPointerDown={(event) => {
                  begin();
                  event.currentTarget.setPointerCapture?.(event.pointerId);
                  const real = track.current ? track.current.getBoundingClientRect().width / track.current.clientWidth : 1;
                  drag.current = { x: event.clientX, from: p.get(), range: range * (real || 1) };
                }}
                onPointerMove={(event) => { if (drag.current) set(drag.current.from + (event.clientX - drag.current.x) / drag.current.range); }}
                onPointerUp={release}
                onPointerCancel={release}
                onKeyDown={(event) => {
                  if (!["ArrowRight", "ArrowUp", "Enter", " "].includes(event.key)) return;
                  event.preventDefault();
                  begin();
                  set(p.get() + 0.12);
                }}
              >
                <Heart size={24} fill="#fff" className="text-white" />
              </motion.div>
            </div>
          </>
        ) : (
          <div className="flex w-full max-w-[330px] flex-col items-center gap-2 text-center" aria-live="polite">
            {love.sweet.slice(0, lines).map((text, index) => (
              <p key={index} className="serif-display text-[1.06rem] font-medium italic leading-snug" style={{ textShadow: "0 2px 12px #000" }}>
                {text.split(" ").map((word, i) => (
                  <motion.span key={i} className="inline-block whitespace-pre" initial={{ opacity: 0, y: 8, filter: "blur(5px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ delay: i * 0.16, duration: 0.7 }}>{`${word} `}</motion.span>
                ))}
              </p>
            ))}
            {ready && (
              <motion.button type="button" onClick={leave} initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="mt-2 inline-flex items-center gap-2 rounded-full px-6 py-3 text-[12px] font-semibold text-[#3a1420]" style={{ background: "linear-gradient(120deg,#fff0c4,#ffc980)", boxShadow: "0 0 30px rgba(255,200,120,.6)" }}>
                <Heart size={14} fill="currentColor" /> {tl({ uz: "Davomini ochish", ru: "Открыть дальше" }, lang)}
              </motion.button>
            )}
          </div>
        )}
      </div>

      {!ready && (
        <button type="button" onClick={onSkip} className="absolute right-4 top-[calc(14px+var(--notch,0px))] z-20 inline-flex items-center gap-1.5 rounded-full border border-white/30 bg-white/10 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] backdrop-blur-md transition hover:opacity-80">
          {t("cover.skip", lang)} <ArrowRight size={11} />
        </button>
      )}
    </motion.div>
  );
}
