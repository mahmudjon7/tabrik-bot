"use client";

import { motion } from "framer-motion";
import { ArrowRight, Heart, Rocket, RotateCcw, X } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { tl } from "@/lib/i18n";
import { initials } from "@/lib/format";
import { loveContent } from "@/lib/love";
import { playChimeSound, playMagic, playStep, playWarp, setMusicVolume } from "@/lib/sfx";
import type { InvitationData, Lang, TemplateDef } from "@/lib/types";
import { GlossyHeart } from "./hearts";

// Sahna vaqti (ms): parvoz -> galaktika -> yulduzlar yig'iladi -> rasm
const ARRIVE = 5200;
const GATHER = 7400;
const SHOWN = 9600;
const CENTER = 0.33;

const GALAXIES: [number, number][] = [[268, 322], [196, 232], [24, 48], [300, 210]];

/** Spiral galaktika rasmi bir marta chiziladi, keyin aylantirib qo'yiladi. */
function paintGalaxy([a, b]: [number, number], size = 300): HTMLCanvasElement {
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d");
  if (!ctx) return canvas;
  const c = size / 2;
  ctx.globalCompositeOperation = "lighter";
  const haze = ctx.createRadialGradient(c, c, 0, c, c, c);
  haze.addColorStop(0, `hsla(${b},100%,88%,.95)`); haze.addColorStop(0.1, `hsla(${b},95%,70%,.6)`); haze.addColorStop(0.4, `hsla(${a},90%,52%,.2)`); haze.addColorStop(1, "hsla(0,0%,0%,0)");
  ctx.fillStyle = haze;
  ctx.fillRect(0, 0, size, size);
  for (let i = 0; i < 2600; i += 1) {
    const k = Math.pow(Math.random(), 0.75);
    const arm = (i % 3) * ((Math.PI * 2) / 3);
    const angle = arm + k * 5.4 + (Math.random() - 0.5) * (0.9 - k * 0.35);
    const r = k * c * 0.94;
    ctx.fillStyle = `hsla(${Math.random() > 0.5 ? a : b},100%,${62 + Math.random() * 36}%,${(1 - k) * 0.8 + 0.12})`;
    const s = Math.random() < 0.05 ? 2.4 : 0.7 + Math.random();
    ctx.fillRect(c + Math.cos(angle) * r, c + Math.sin(angle) * r, s, s);
  }
  return canvas;
}

type Grain = { a: number; r: number; tx: number; ty: number; delay: number; home: string; away: string; size: number; stay: boolean };

/** Yulduzlar qo'nadigan nuqtalar: rasm bo'lsa uning piksellari, bo'lmasa yurak shakli. */
function makeGrains(photo: HTMLImageElement | null, R: number): Grain[] {
  const size = Math.round(R * 2);
  const canvas = document.createElement("canvas");
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext("2d", { willReadFrequently: true });
  if (!ctx) return [];
  let pixels: Uint8ClampedArray | null = null;
  if (photo) {
    try {
      const scale = Math.max(size / photo.naturalWidth, size / photo.naturalHeight);
      const [w, h] = [photo.naturalWidth * scale, photo.naturalHeight * scale];
      ctx.drawImage(photo, (size - w) / 2, (size - h) * 0.3, w, h);
      pixels = ctx.getImageData(0, 0, size, size).data;
    } catch {
      pixels = null; // boshqa saytdagi rasm: ranglarini o'qib bo'lmaydi, oddiy yulduzlar yig'iladi
    }
  }
  const heart = new Path2D("M0 84C-30 58-94 20-96-30C-97-64-72-86-46-86C-24-86-8-74 0-56C8-74 24-86 46-86C72-86 97-64 96-30C94 20 30 58 0 84Z");
  const gap = Math.sqrt((Math.PI * R * R) / 2000);
  const grains: Grain[] = [];
  for (let y = gap / 2; y < size; y += gap) {
    for (let x = gap / 2; x < size; x += gap) {
      const [dx, dy] = [x - R, y - R];
      if (photo ? Math.hypot(dx, dy) > R - 1 : !ctx.isPointInPath(heart, (dx / R) * 100, (dy / R) * 100)) continue;
      const at = ((y | 0) * size + (x | 0)) * 4;
      const home = pixels ? `rgb(${pixels[at]},${pixels[at + 1]},${pixels[at + 2]})` : photo ? `hsl(${40 + Math.random() * 20},90%,${75 + Math.random() * 20}%)` : `hsl(${338 + Math.random() * 18},95%,${72 - (y / size) * 34}%)`;
      const k = Math.pow(Math.random(), 0.7);
      grains.push({ a: (grains.length % 3) * 2.094 + k * 5 + (Math.random() - 0.5) * 0.8, r: k, tx: dx, ty: dy, delay: Math.random() * 900, home, away: `hsl(${[210, 268, 322, 42][grains.length % 4]},100%,${70 + Math.random() * 28}%)`, size: gap * 0.96, stay: false });
    }
  }
  // Bir qismi rasm atrofida aylanib qoladi
  for (let i = 0; i < 190; i += 1) {
    const k = Math.pow(Math.random(), 0.7);
    grains.push({ a: Math.random() * 6.28, r: k, tx: 0, ty: 0, delay: Math.random() * 900, home: "", away: `hsl(${[46, 322, 210][i % 3]},100%,${78 + Math.random() * 20}%)`, size: 1 + Math.random() * 1.8, stay: true });
  }
  return grains;
}

export function StarJourney({ data, lang, onDone, doneLabel, onClose }: { data: InvitationData; lang: Lang; onDone: () => void; doneLabel: string; onClose?: () => void }) {
  const love = loveContent(data, lang);
  const host = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const aim = useRef({ x: 0, y: 0 });
  const bursts = useRef<{ x: number; y: number; at: number }[]>([]);
  const [run, setRun] = useState(0);
  const [stage, setStage] = useState<"fly" | "gather" | "shown">("fly");
  const [radius, setRadius] = useState(110);
  const [broken, setBroken] = useState(false);
  const photo = broken ? undefined : love.photo;

  useEffect(() => {
    const box = host.current;
    const canvas = canvasRef.current;
    const ctx = canvas?.getContext("2d");
    if (!box || !canvas || !ctx) return;
    setStage("fly");
    setMusicVolume(0.75);
    playWarp();

    const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    const started = performance.now() - (calm ? GATHER : 0);
    const timers = [
      window.setTimeout(() => setStage("gather"), calm ? 0 : ARRIVE),
      window.setTimeout(() => playMagic(), calm ? 0 : GATHER),
      window.setTimeout(() => { setStage("shown"); playChimeSound(); setMusicVolume(1); }, calm ? 900 : SHOWN),
    ];

    let w = 0;
    let h = 0;
    let R = 110;
    let image: HTMLImageElement | null = null;
    let grains: Grain[] = [];
    const resize = () => {
      w = box.clientWidth;
      h = box.clientHeight;
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      canvas.width = w * dpr;
      canvas.height = h * dpr;
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      R = Math.round(Math.min(w * 0.33, h * 0.185));
      setRadius(R);
      grains = makeGrains(image, R);
    };
    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(box);
    if (photo) {
      const loader = new Image();
      loader.onload = () => { image = loader; grains = makeGrains(image, R); };
      loader.onerror = () => setBroken(true);
      loader.src = photo;
    }

    const stars = Array.from({ length: 460 }, () => ({ x: Math.random() * 2 - 1, y: Math.random() * 2 - 1, z: Math.random(), hue: [0, 210, 268, 322, 44][(Math.random() * 5) | 0] }));
    const sprites = GALAXIES.map((hues) => paintGalaxy(hues));
    const passing = sprites.map((sprite, i) => ({ sprite, from: 300 + i * 950, x: [-0.5, 0.55, 0.4, -0.45][i], y: [-0.35, -0.2, 0.5, 0.42][i], spin: i % 2 ? -1 : 1 }));
    const view = { x: 0, y: 0 };
    let last = performance.now();
    let frame = 0;

    const draw = (now: number) => {
      frame = requestAnimationFrame(draw);
      const time = now - started;
      const dt = Math.min(50, now - last) / 1000;
      last = now;
      view.x += (aim.current.x - view.x) * 0.06;
      view.y += (aim.current.y - view.y) * 0.06;
      ctx.clearRect(0, 0, w, h);
      ctx.globalCompositeOperation = "lighter";
      const cx = w / 2 + view.x * w * 0.22;
      const cy = h * 0.45 + view.y * h * 0.16;

      const flight = Math.max(0, Math.min(1, time / 1300)) * (1 - Math.max(0, Math.min(1, (time - ARRIVE + 900) / 1500)));
      const speed = 0.018 + flight * 0.62;
      stars.forEach((star) => {
        const before = star.z;
        star.z -= speed * dt;
        if (star.z <= 0.03) { star.x = Math.random() * 2 - 1; star.y = Math.random() * 2 - 1; star.z = 1; return; }
        const x = cx + (star.x / star.z) * w * 0.5;
        const y = cy + (star.y / star.z) * h * 0.5;
        if (x < -40 || x > w + 40 || y < -40 || y > h + 40) return;
        const tail = Math.min(1.6, before + speed * 0.06);
        ctx.strokeStyle = star.hue ? `hsla(${star.hue},100%,80%,${1 - star.z * 0.75})` : `rgba(255,255,255,${1 - star.z * 0.75})`;
        ctx.lineWidth = (1 - star.z) * 2.3 + 0.5;
        ctx.beginPath(); ctx.moveTo(cx + (star.x / tail) * w * 0.5, cy + (star.y / tail) * h * 0.5); ctx.lineTo(x + 0.6, y); ctx.stroke();
      });

      // Yonimizdan o'tayotgan galaktikalar
      passing.forEach((g, i) => {
        const k = (time - g.from) / 3000;
        if (k <= 0 || k >= 1) return;
        const z = 1 - k * 0.86;
        const s = (0.24 / z) * Math.min(w, h * 0.6);
        ctx.save();
        ctx.globalAlpha = Math.min(1, k * 4) * Math.min(1, (1 - k) * 4);
        ctx.translate(cx + (g.x / z) * w * 0.42, cy + (g.y / z) * h * 0.42);
        ctx.rotate(i);
        ctx.scale(1, 0.55 + i * 0.1);
        ctx.rotate((now / 1600) * g.spin);
        ctx.drawImage(g.sprite, -s, -s, s * 2, s * 2);
        ctx.restore();
      });

      // Katta galaktika aylanadi, keyin yulduzlari rasmga yig'iladi
      const mx = w / 2;
      const my = h * CENTER;
      const appear = Math.max(0, Math.min(1, (time - ARRIVE + 700) / 1200));
      if (appear > 0) {
        const left = 1 - Math.max(0, Math.min(1, (time - GATHER) / 1400));
        if (left > 0) {
          const s = w * 0.62 * appear;
          ctx.save(); ctx.globalAlpha = appear * left * 0.85; ctx.translate(mx, my); ctx.rotate(-0.35); ctx.scale(1, 0.5); ctx.rotate(now / 1500); ctx.drawImage(sprites[0], -s, -s, s * 2, s * 2); ctx.restore();
        }
        const glow = ctx.createRadialGradient(mx, my, R * 0.6, mx, my, R * 2.1);
        glow.addColorStop(0, `rgba(190,140,255,${0.34 * appear})`); glow.addColorStop(0.5, `rgba(255,120,180,${0.14 * appear})`); glow.addColorStop(1, "rgba(80,60,200,0)");
        ctx.fillStyle = glow; ctx.fillRect(0, 0, w, h);

        const settled = time > SHOWN + 1600;
        grains.forEach((g) => {
          if (settled && !g.stay) return;
          const spin = g.a + (now / 1000) * (0.9 - g.r * 0.45);
          const reach = w * 0.56 * g.r * appear + 6;
          const [px, py] = [Math.cos(spin) * reach, Math.sin(spin) * reach * 0.5];
          const gx = px * 0.94 + py * 0.34;
          const gy = -px * 0.34 + py * 0.94;
          const raw = Math.max(0, Math.min(1, (time - GATHER - g.delay) / 1250));
          const k = raw * raw * (3 - 2 * raw);
          if (g.stay) {
            const ring = R + 13 + g.r * 26;
            const [rx, ry] = [Math.cos(g.a + now / 2600) * ring, Math.sin(g.a + now / 2600) * ring];
            ctx.globalAlpha = 0.45 + 0.55 * Math.abs(Math.sin(now / 400 + g.a * 9));
            ctx.fillStyle = g.away;
            ctx.beginPath(); ctx.arc(mx + gx + (rx - gx) * k, my + gy + (ry - gy) * k, g.size * 0.8, 0, 7); ctx.fill();
            return;
          }
          ctx.globalCompositeOperation = k > 0.8 ? "source-over" : "lighter";
          ctx.globalAlpha = appear * (time > SHOWN ? Math.max(0, 1 - (time - SHOWN) / 1500) : 1);
          ctx.fillStyle = k > 0.55 ? g.home : g.away;
          const s = 1.3 + (g.size - 1.3) * k;
          ctx.fillRect(mx + gx + (g.tx - gx) * k - s / 2, my + gy + (g.ty - gy) * k - s / 2, s, s);
        });
        ctx.globalCompositeOperation = "lighter";
        ctx.globalAlpha = 1;
      }

      // Bosilgan joydan yulduz sochiladi
      bursts.current = bursts.current.filter((b) => now - b.at < 1100);
      bursts.current.forEach((b) => {
        const k = (now - b.at) / 1100;
        for (let i = 0; i < 14; i += 1) {
          const a = i * 0.449;
          ctx.fillStyle = `hsla(${(i * 53) % 360},100%,82%,${1 - k})`;
          ctx.beginPath(); ctx.arc(b.x + Math.cos(a) * 80 * k, b.y + Math.sin(a) * 80 * k, 2.6 * (1 - k) + 0.5, 0, 7); ctx.fill();
        }
      });
      ctx.globalCompositeOperation = "source-over";
    };
    frame = requestAnimationFrame(draw);
    return () => { cancelAnimationFrame(frame); observer.disconnect(); timers.forEach((id) => window.clearTimeout(id)); };
  }, [run, photo]);

  const point = (event: React.PointerEvent) => {
    const box = host.current?.getBoundingClientRect();
    return box ? { x: (event.clientX - box.left) / box.width, y: (event.clientY - box.top) / box.height } : { x: 0.5, y: 0.5 };
  };
  const shown = stage === "shown";

  return (
    <motion.div
      ref={host}
      data-star-journey={stage}
      className="absolute inset-0 z-[60] touch-none overflow-hidden text-white"
      style={{ background: "radial-gradient(120% 90% at 50% 34%,#221152 0%,#0c0a2c 48%,#03030d 100%)" }}
      initial={{ opacity: 0 }}
      animate={{ opacity: 1 }}
      transition={{ duration: 0.7 }}
      onPointerMove={(event) => { const at = point(event); aim.current = { x: 1 - at.x * 2, y: 1 - at.y * 2 }; }}
      onPointerDown={(event) => {
        const at = point(event);
        bursts.current.push({ x: at.x * event.currentTarget.clientWidth, y: at.y * event.currentTarget.clientHeight, at: performance.now() });
        playStep(Math.floor(at.x * 8));
      }}
    >
      <div className="spin-slow absolute left-1/2 top-[33%] h-[150%] w-[150%] -translate-x-1/2 -translate-y-1/2 opacity-40" aria-hidden="true">
        <div className="h-full w-full rounded-full blur-3xl" style={{ background: "conic-gradient(from 0deg,#2b1a8f,transparent 14%,#b0358f 26%,transparent 40%,#1d7fbf 55%,transparent 68%,#c9852f 80%,transparent 92%,#2b1a8f)" }} />
      </div>
      <canvas ref={canvasRef} className="absolute inset-0 h-full w-full" aria-hidden="true" />

      {!shown && (
        <motion.p key={stage} initial={{ opacity: 0, y: 8 }} animate={{ opacity: [0, 1, 1, 0.75], y: 0 }} transition={{ duration: 2 }} className="pointer-events-none absolute inset-x-0 bottom-[13%] px-8 text-center text-[14px] font-semibold leading-relaxed" style={{ textShadow: "0 2px 12px #000" }}>
          {stage === "fly"
            ? tl({ uz: "Uchdik! Barmog'ingizni suring — yo'lni siz boshqarasiz", ru: "Летим! Ведите пальцем — вы управляете полётом" }, lang)
            : tl({ uz: "Butun galaktika bitta inson uchun yig'ilyapti…", ru: "Вся галактика собирается ради одного человека…" }, lang)}
        </motion.p>
      )}

      {shown && (
        <>
          <motion.div
            className="absolute left-1/2"
            style={{ top: `${CENTER * 100}%`, width: radius * 2, height: radius * 2, marginLeft: -radius, marginTop: -radius }}
            initial={{ opacity: 0, scale: 1 }}
            animate={{ opacity: 1, scale: [1, 1.03, 1] }}
            transition={{ opacity: { duration: 1.4 }, scale: { duration: 4, repeat: Infinity, delay: 1.4 } }}
          >
            {photo ? (
              <img src={photo} alt={love.to} onError={() => setBroken(true)} className="h-full w-full rounded-full object-cover" style={{ objectPosition: "50% 30%", boxShadow: "0 0 0 3px rgba(255,255,255,.8), 0 0 44px rgba(190,140,255,.9), 0 0 110px rgba(255,120,180,.5)" }} />
            ) : (
              <svg viewBox="-100 -100 200 200" className="h-full w-full overflow-visible" style={{ filter: "drop-shadow(0 0 26px rgba(255,100,150,.9))" }} role="img" aria-label={love.to}>
                <GlossyHeart /><text textAnchor="middle" y="10" className="serif-display" fontSize="40" fontWeight="600" fill="#fff">{initials(data.names)}</text>
              </svg>
            )}
          </motion.div>
          <div className="thin-scroll absolute inset-x-0 bottom-0 flex flex-col items-center overflow-y-auto px-7 pb-6 text-center" style={{ top: `calc(${CENTER * 100}% + ${radius + 42}px)` }}>
            <motion.h2 initial={{ opacity: 0, y: 18, filter: "blur(10px)" }} animate={{ opacity: 1, y: 0, filter: "blur(0px)" }} transition={{ duration: 1.2, delay: 0.5 }} className="script-accent shrink-0 leading-[1.25]" style={{ fontSize: Math.max(28, Math.min(54, 480 / Math.max(5, love.to.length))), color: "#fff", textShadow: "0 0 14px #d9a6ff, 0 0 40px #ff7fc0" }}>
              {love.to}
            </motion.h2>
            <p className="serif-display mt-3 max-w-[320px] text-[1.14rem] font-medium italic leading-relaxed" style={{ textShadow: "0 2px 10px #000" }}>
              {love.star.split(/\s+/).map((word, i) => (
                <motion.span key={i} className="inline-block whitespace-pre" initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 1.6 + i * 0.17, duration: 0.6 }}>{`${word} `}</motion.span>
              ))}
            </p>
            <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 2.4 + love.star.split(/\s+/).length * 0.17 }} className="mt-auto flex shrink-0 flex-wrap items-center justify-center gap-2 pt-5">
              <button type="button" onClick={onDone} className="inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-[12px] font-semibold text-[#3a1a68] shadow-[0_0_30px_rgba(200,160,255,.6)]">
                <Heart size={13} fill="#e84a6f" className="text-[#e84a6f]" /> {doneLabel}
              </button>
              <button type="button" onClick={() => setRun((value) => value + 1)} aria-label={tl({ uz: "Yana uchish", ru: "Лететь ещё раз" }, lang)} className="grid h-11 w-11 place-items-center rounded-full border border-white/35 bg-white/10"><RotateCcw size={15} /></button>
            </motion.div>
          </div>
        </>
      )}

      <button type="button" onClick={onClose ?? onDone} className="absolute right-4 top-[calc(14px+var(--notch,0px))] z-10 inline-flex h-9 items-center gap-1.5 rounded-full border border-white/30 bg-black/25 px-3 text-[10px] font-semibold backdrop-blur-md" aria-label={tl({ uz: "Yopish", ru: "Закрыть" }, lang)}>
        {onClose ? <X size={15} /> : <>{tl({ uz: "O'tkazib yuborish", ru: "Пропустить" }, lang)} <ArrowRight size={11} /></>}
      </button>
    </motion.div>
  );
}

/** Taklifnoma ichidagi "Yulduzlarga sayohat" bo'limi. */
export function StarCard({ template, data, lang, onStart }: { template: TemplateDef; data: InvitationData; lang: Lang; onStart: () => void }) {
  const { to } = loveContent(data, lang);
  return (
    <button type="button" onClick={onStart} className="group relative block w-full overflow-hidden rounded-[1.8rem] border px-6 py-10 text-center text-white shadow-glass outline-none focus-visible:ring-2" style={{ borderColor: template.theme.border, background: "radial-gradient(90% 90% at 50% 20%,#4a2a9a,#150f45 55%,#05051a)" }}>
      {Array.from({ length: 34 }, (_, i) => (
        <span key={i} className="bd-star" style={{ left: `${(i * 37 + 5) % 97}%`, top: `${(i * 53 + 9) % 94}%`, width: 1 + (i % 3), height: 1 + (i % 3), animationDelay: `${-i * 0.37}s` }} />
      ))}
      <span className="spin-slow absolute left-1/2 top-1/2 h-72 w-72 -translate-x-1/2 -translate-y-1/2 opacity-50" aria-hidden="true">
        <span className="block h-full w-full rounded-full blur-2xl" style={{ background: "conic-gradient(#7b4dff,transparent 22%,#ff5fb0 45%,transparent 66%,#4ab8ff 84%,#7b4dff)" }} />
      </span>
      <span className="relative block">
        <span className="script-accent block text-[1.9rem] leading-tight">{tl({ uz: "Yulduzlarga sayohat", ru: "Путешествие к звёздам" }, lang)}</span>
        <span className="mx-auto mt-2 block max-w-[250px] text-[12px] leading-relaxed text-white/80">{tl({ uz: `${to}, galaktikalar orasida sizni bir narsa kutyapti`, ru: `${to}, среди галактик вас кое-что ждёт` }, lang)}</span>
        <span className="mt-5 inline-flex items-center gap-2 rounded-full bg-white px-5 py-3 text-[12px] font-semibold text-[#3a1a68] transition group-hover:scale-105"><Rocket size={14} /> {tl({ uz: "Uchish", ru: "Полететь" }, lang)}</span>
      </span>
    </button>
  );
}
