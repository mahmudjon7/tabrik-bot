"use client";

import { Sparkles, Star } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { t } from "@/lib/i18n";
import { celebrate } from "@/lib/celebrate";
import { initials } from "@/lib/format";
import { GateShell, type GateProps } from "./gate";

type Point = { x: number; y: number };

function heartCurve(): Point[] {
  const points: Point[] = [];
  const total = 36;
  for (let index = 0; index < total; index += 1) {
    const angle = (index / total) * Math.PI * 2;
    const x = 16 * Math.pow(Math.sin(angle), 3);
    const y = 13 * Math.cos(angle) - 5 * Math.cos(2 * angle) - 2 * Math.cos(3 * angle) - Math.cos(4 * angle);
    points.push({ x: x / 17, y: -y / 17 });
  }
  return points;
}

const STAR_SEEDS = Array.from({ length: 110 }).map((_, index) => {
  const seed = Math.sin(index * 127.1 + 311.7) * 43758.5453;
  const seed2 = Math.sin(index * 269.5 + 183.3) * 43758.5453;
  return {
    x: seed - Math.floor(seed),
    y: seed2 - Math.floor(seed2),
    size: 0.4 + (index % 7) * 0.32,
    phase: (index * 0.53) % (Math.PI * 2),
  };
});

export function GalaxyCover({ template, data, lang, onOpen, onSkip }: GateProps) {
  const { theme } = template;
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const litRef = useRef<Set<number>>(new Set());
  const connectingRef = useRef(false);
  const progressRef = useRef(0);
  const doneRef = useRef(false);
  const sizeRef = useRef({ w: 0, h: 0 });
  const [litCount, setLitCount] = useState(0);
  const [connecting, setConnecting] = useState(false);
  const [done, setDone] = useState(false);
  const points = useMemo(heartCurve, []);
  const initialsText = initials(data.names);

  const startConnecting = useCallback(() => {
    if (connectingRef.current) return;
    connectingRef.current = true;
    setConnecting(true);
  }, []);

  const markStar = useCallback(
    (clientX: number, clientY: number) => {
      const canvas = canvasRef.current;
      if (!canvas || doneRef.current) return;
      const rect = canvas.getBoundingClientRect();
      const px = clientX - rect.left;
      const py = clientY - rect.top;
      const cx = rect.width / 2;
      const cy = rect.height / 2;
      const scale = Math.min(rect.width, rect.height) * 0.31;
      let best = -1;
      let bestDist = 34;
      points.forEach((point, index) => {
        const x = cx + point.x * scale;
        const y = cy + point.y * scale;
        const distance = Math.hypot(px - x, py - y);
        if (distance < bestDist) {
          bestDist = distance;
          best = index;
        }
      });
      if (best >= 0 && !litRef.current.has(best)) {
        litRef.current.add(best);
        setLitCount(litRef.current.size);
        if (litRef.current.size >= 10) startConnecting();
      }
    },
    [points, startConnecting],
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrap = wrapRef.current;
    if (!canvas || !wrap) return;
    const context = canvas.getContext("2d");
    if (!context) {
      setDone(true);
      doneRef.current = true;
      return;
    }
    let frame = 0;
    let disposed = false;

    const resize = () => {
      const rect = wrap.getBoundingClientRect();
      const dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.round(rect.width * dpr));
      canvas.height = Math.max(1, Math.round(rect.height * dpr));
      canvas.style.width = `${rect.width}px`;
      canvas.style.height = `${rect.height}px`;
      context.setTransform(dpr, 0, 0, dpr, 0, 0);
      sizeRef.current = { w: rect.width, h: rect.height };
    };

    resize();
    const observer = new ResizeObserver(resize);
    observer.observe(wrap);

    const draw = (time: number) => {
      if (disposed) return;
      const { w, h } = sizeRef.current;
      const cx = w / 2;
      const cy = h / 2;
      const scale = Math.min(w, h) * 0.31;
      context.clearRect(0, 0, w, h);

      // nebula wash
      const nebula = context.createRadialGradient(cx, cy * 0.92, 10, cx, cy, Math.max(w, h) * 0.65);
      nebula.addColorStop(0, "rgba(124,107,255,0.18)");
      nebula.addColorStop(0.45, "rgba(61,75,181,0.08)");
      nebula.addColorStop(1, "rgba(5,8,23,0)");
      context.fillStyle = nebula;
      context.fillRect(0, 0, w, h);

      // background stars
      STAR_SEEDS.forEach((star) => {
        const alpha = 0.25 + 0.55 * Math.abs(Math.sin(time * 0.0006 + star.phase));
        context.beginPath();
        context.fillStyle = `rgba(238,240,255,${alpha})`;
        context.arc(star.x * w, star.y * h, star.size, 0, Math.PI * 2);
        context.fill();
      });

      // constellation target points
      points.forEach((point, index) => {
        const x = cx + point.x * scale;
        const y = cy + point.y * scale;
        const lit = litRef.current.has(index);
        const pulse = 0.55 + 0.45 * Math.sin(time * 0.003 + index);
        context.beginPath();
        context.fillStyle = lit ? theme.accent : "rgba(185,196,255,0.55)";
        context.shadowColor = lit ? theme.accent : "rgba(185,196,255,0.8)";
        context.shadowBlur = lit ? 16 : 5;
        context.arc(x, y, lit ? 2.6 : 1.5 + pulse, 0, Math.PI * 2);
        context.fill();
        context.shadowBlur = 0;
      });

      // progressive constellation connections
      if (connectingRef.current && progressRef.current < 1) {
        progressRef.current = Math.min(1, progressRef.current + 0.0055);
      }
      const progress = progressRef.current;
      if (progress > 0) {
        const total = points.length;
        const exact = progress * total;
        const full = Math.floor(exact);
        context.lineWidth = 1.1;
        context.strokeStyle = "rgba(217,184,114,0.75)";
        context.shadowColor = theme.accent;
        context.shadowBlur = 12;
        context.beginPath();
        for (let index = 0; index <= full && index < total; index += 1) {
          const p = points[index % total];
          const x = cx + p.x * scale;
          const y = cy + p.y * scale;
          if (index === 0) context.moveTo(x, y);
          else context.lineTo(x, y);
        }
        const partial = exact - full;
        if (partial > 0 && full < total) {
          const a = points[full];
          const b = points[(full + 1) % total];
          const x = cx + (a.x + (b.x - a.x) * partial) * scale;
          const y = cy + (a.y + (b.y - a.y) * partial) * scale;
          context.lineTo(x, y);
        }
        context.stroke();
        context.shadowBlur = 0;

        // glowing heart fill
        if (progress > 0.55) {
          const alpha = (progress - 0.55) / 0.45;
          context.beginPath();
          points.forEach((p, index) => {
            const x = cx + p.x * scale;
            const y = cy + p.y * scale;
            if (index === 0) context.moveTo(x, y);
            else context.lineTo(x, y);
          });
          context.closePath();
          context.fillStyle = `rgba(217,184,114,${0.13 * alpha})`;
          context.fill();
        }
      }

      if (progress >= 1 && !doneRef.current) {
        doneRef.current = true;
        setDone(true);
        celebrate({ colors: [theme.accent, "#FFF6DD", "#B9C4FF", "#FAF7F2"], count: 90 });
      }

      const showInitials = progress > 0.65;
      if (showInitials) {
        const alpha = Math.min(1, (progress - 0.65) / 0.25);
        context.save();
        context.globalAlpha = alpha;
        context.fillStyle = "#FFF8E8";
        context.shadowColor = theme.accent;
        context.shadowBlur = 22;
        context.font = `500 ${Math.round(Math.min(w, h) * 0.075)}px 'Cormorant Garamond', Georgia, serif`;
        context.textAlign = "center";
        context.textBaseline = "middle";
        context.fillText(initialsText, cx, cy + 4);
        context.restore();
      }

      frame = requestAnimationFrame(draw);
    };

    frame = requestAnimationFrame(draw);
    return () => {
      disposed = true;
      cancelAnimationFrame(frame);
      observer.disconnect();
    };
  }, [initialsText, points, theme.accent]);

  const intro = litCount > 0 ? `${litCount}/${points.length}` : "";

  return (
    <GateShell template={template} lang={lang} onSkip={onSkip} contentClassName="items-stretch">
      <div
        ref={wrapRef}
        className="relative mx-auto h-[480px] max-h-[64dvh] w-full max-w-[390px] touch-none overflow-hidden rounded-[1.7rem] border"
        style={{ borderColor: `${theme.accent}33`, background: "rgba(6,10,27,0.55)", boxShadow: `0 40px 80px -40px #000, inset 0 0 80px rgba(124,107,255,0.08)` }}
      >
        <canvas
          ref={canvasRef}
          className="absolute inset-0 z-10 h-full w-full"
          onPointerDown={(event) => {
            event.currentTarget.setPointerCapture(event.pointerId);
            markStar(event.clientX, event.clientY);
          }}
          onPointerMove={(event) => {
            if (event.buttons > 0) markStar(event.clientX, event.clientY);
          }}
          aria-label={t("cover.galaxyHint", lang)}
        />

        <div className="pointer-events-none absolute inset-0 z-20 flex flex-col items-center justify-between px-6 py-7 text-center">
          <div>
            <p className="text-[9px] font-semibold uppercase tracking-[0.4em]" style={{ color: theme.accent }}>
              {t("cover.galaxyTitle", lang)}
            </p>
            <h2 className="serif-display mt-2 text-[1.9rem] font-medium leading-tight text-white">
              {data.names}
            </h2>
            <p className="mt-1 text-[10px] uppercase tracking-[0.3em] text-white/45">
              {done ? t("cover.galaxyDone", lang) : t("cover.galaxyHint", lang)}
            </p>
          </div>

          <div className="flex w-full flex-col items-center gap-3">
            {intro && !done && (
              <span className="rounded-full border border-white/15 bg-black/30 px-3 py-1 text-[10px] tracking-[0.2em] text-white/70 backdrop-blur-md">
                {intro}
              </span>
            )}
            {!done ? (
              <button
                type="button"
                onClick={startConnecting}
                className="pointer-events-auto inline-flex items-center gap-2 rounded-full border px-6 py-3 text-[10px] font-semibold uppercase tracking-[0.2em] text-white backdrop-blur-xl transition hover:bg-white/15"
                style={{ borderColor: `${theme.accent}88`, background: "rgba(255,255,255,0.08)" }}
              >
                <Star size={13} style={{ color: theme.accent }} />
                {connecting ? t("cover.galaxyConnect", lang) : t("cover.galaxyConnect", lang)}
              </button>
            ) : (
              <button
                type="button"
                onClick={onOpen}
                className="pointer-events-auto inline-flex items-center gap-2 rounded-full px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#1a1630]"
                style={{ background: theme.accent, boxShadow: `0 14px 40px -12px ${theme.glow}` }}
              >
                <Sparkles size={13} />
                {t("cover.open", lang)}
              </button>
            )}
          </div>
        </div>
      </div>
    </GateShell>
  );
}
