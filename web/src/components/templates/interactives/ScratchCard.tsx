"use client";

import { Sparkles } from "lucide-react";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { celebrate } from "@/lib/celebrate";

type ScratchCardProps = {
  children: ReactNode;
  onReveal?: () => void;
  label?: string;
  hint?: string;
  className?: string;
  heightClass?: string;
  accent?: string;
  dark?: boolean;
  threshold?: number;
  confettiOnReveal?: boolean;
};

/**
 * HTML5 canvas gold-foil scratch card. Works with mouse, pen and touch.
 * Falls back gracefully to a simple reveal if 2D canvas is unavailable.
 */
export function ScratchCard({
  children,
  onReveal,
  label = "Oltin qatlamni qirib oching",
  hint = "Barmog'ingiz bilan suring",
  className,
  heightClass = "h-52",
  accent = "#C5A059",
  dark = false,
  threshold = 0.42,
  confettiOnReveal = true,
}: ScratchCardProps) {
  const wrapRef = useRef<HTMLDivElement | null>(null);
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const ctxRef = useRef<CanvasRenderingContext2D | null>(null);
  const drawingRef = useRef(false);
  const lastRef = useRef<{ x: number; y: number } | null>(null);
  const movesRef = useRef(0);
  const revealedRef = useRef(false);
  const callbackRef = useRef(onReveal);
  const [revealed, setRevealed] = useState(false);
  const [hasCanvas, setHasCanvas] = useState(true);

  useEffect(() => {
    callbackRef.current = onReveal;
  }, [onReveal]);

  const paint = useCallback(() => {
    const wrap = wrapRef.current;
    const canvas = canvasRef.current;
    if (!wrap || !canvas) return;
    const rect = wrap.getBoundingClientRect();
    if (rect.width < 4 || rect.height < 4) return;
    const dpr = Math.min(window.devicePixelRatio || 1, 2);
    canvas.width = Math.round(rect.width * dpr);
    canvas.height = Math.round(rect.height * dpr);
    canvas.style.width = `${rect.width}px`;
    canvas.style.height = `${rect.height}px`;

    const context = canvas.getContext("2d", { willReadFrequently: true });
    if (!context) {
      setHasCanvas(false);
      revealedRef.current = true;
      setRevealed(true);
      return;
    }
    ctxRef.current = context;
    context.setTransform(dpr, 0, 0, dpr, 0, 0);
    context.globalCompositeOperation = "source-over";
    context.clearRect(0, 0, rect.width, rect.height);

    const gradient = context.createLinearGradient(0, 0, rect.width, rect.height);
    gradient.addColorStop(0, "#DCBE7E");
    gradient.addColorStop(0.22, "#B98F45");
    gradient.addColorStop(0.42, "#EED9A6");
    gradient.addColorStop(0.58, "#C09A50");
    gradient.addColorStop(0.78, "#E6CD95");
    gradient.addColorStop(1, "#A97F36");
    context.fillStyle = gradient;
    context.fillRect(0, 0, rect.width, rect.height);

    // foil grain
    for (let i = 0; i < 420; i += 1) {
      const x = Math.random() * rect.width;
      const y = Math.random() * rect.height;
      context.fillStyle = i % 3 === 0 ? "rgba(255,255,255,0.13)" : "rgba(92,61,20,0.1)";
      context.fillRect(x, y, 1.2, 1.2);
    }

    // repeated engraved brand
    context.save();
    context.translate(rect.width / 2, rect.height / 2);
    context.rotate(-0.36);
    context.fillStyle = "rgba(255,255,255,0.18)";
    context.font = "600 9px 'Plus Jakarta Sans', sans-serif";
    context.textAlign = "center";
    const step = 34;
    const span = Math.max(rect.width, rect.height) * 1.4;
    for (let x = -span; x < span; x += 128) {
      for (let y = -span; y < span; y += 26) {
        context.fillText("BLISSDAY", x, y);
      }
    }
    context.restore();

    // delicate inner frames
    context.strokeStyle = "rgba(255,255,255,0.35)";
    context.lineWidth = 1;
    context.strokeRect(10.5, 10.5, rect.width - 21, rect.height - 21);
    context.strokeStyle = "rgba(120,85,30,0.25)";
    context.strokeRect(15.5, 15.5, rect.width - 31, rect.height - 31);

    // subtle sheen band
    const sheen = context.createLinearGradient(0, 0, rect.width, rect.height);
    sheen.addColorStop(0.35, "rgba(255,255,255,0)");
    sheen.addColorStop(0.5, "rgba(255,255,255,0.28)");
    sheen.addColorStop(0.65, "rgba(255,255,255,0)");
    context.fillStyle = sheen;
    context.fillRect(0, 0, rect.width, rect.height);
  }, []);

  useEffect(() => {
    paint();
    const wrap = wrapRef.current;
    if (!wrap) return;
    let timer: number | null = null;
    const onResize = () => {
      if (revealedRef.current) return;
      if (timer) window.clearTimeout(timer);
      timer = window.setTimeout(() => {
        paint();
      }, 220);
    };
    window.addEventListener("resize", onResize);
    return () => {
      window.removeEventListener("resize", onResize);
      if (timer) window.clearTimeout(timer);
    };
  }, [paint]);

  const reveal = useCallback(() => {
    if (revealedRef.current) return;
    revealedRef.current = true;
    setRevealed(true);
    if (confettiOnReveal) {
      celebrate({ colors: [accent, "#E2C98F", "#FAF7F2", "#D98BA4"], count: 70 });
    }
    callbackRef.current?.();
  }, [accent, confettiOnReveal]);

  const measure = useCallback(() => {
    const canvas = canvasRef.current;
    const context = ctxRef.current;
    if (!canvas || !context || revealedRef.current) return;
    try {
      const data = context.getImageData(0, 0, canvas.width, canvas.height).data;
      let cleared = 0;
      let total = 0;
      const step = 16;
      for (let i = 3; i < data.length; i += 4 * step) {
        total += 1;
        if (data[i] === 0) cleared += 1;
      }
      if (total > 0 && cleared / total >= threshold) reveal();
    } catch {
      /* sampling can fail on tainted/large canvases — user can still tap the reveal button */
    }
  }, [reveal, threshold]);

  const scratch = useCallback((x: number, y: number) => {
    const context = ctxRef.current;
    if (!context) return;
    const radius = 24;
    context.globalCompositeOperation = "destination-out";
    context.beginPath();
    context.arc(x, y, radius, 0, Math.PI * 2);
    context.fill();
    const last = lastRef.current;
    if (last) {
      context.lineWidth = radius * 2;
      context.lineCap = "round";
      context.lineJoin = "round";
      context.beginPath();
      context.moveTo(last.x, last.y);
      context.lineTo(x, y);
      context.stroke();
    }
    lastRef.current = { x, y };
    movesRef.current += 1;
    if (movesRef.current % 7 === 0) measure();
  }, [measure]);

  const point = (event: React.PointerEvent<HTMLCanvasElement>) => {
    const rect = canvasRef.current?.getBoundingClientRect();
    if (!rect) return { x: 0, y: 0 };
    return { x: event.clientX - rect.left, y: event.clientY - rect.top };
  };

  return (
    <div
      ref={wrapRef}
      className={cn(
        "relative isolate overflow-hidden rounded-[1.6rem] border",
        heightClass,
        className,
      )}
      style={{ borderColor: `${accent}66`, background: dark ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.55)" }}
    >
      <div className="absolute inset-0 z-0 flex flex-col items-center justify-center p-5 text-center">{children}</div>

      {hasCanvas && (
        <canvas
          ref={canvasRef}
          aria-label={label}
          role="img"
          className={cn(
            "scratch-canvas absolute inset-0 z-10 h-full w-full transition-opacity duration-700",
            revealed ? "pointer-events-none opacity-0" : "opacity-100",
          )}
          onPointerDown={(event) => {
            drawingRef.current = true;
            lastRef.current = null;
            event.currentTarget.setPointerCapture(event.pointerId);
            const p = point(event);
            scratch(p.x, p.y);
          }}
          onPointerMove={(event) => {
            if (!drawingRef.current) return;
            const p = point(event);
            scratch(p.x, p.y);
          }}
          onPointerUp={(event) => {
            drawingRef.current = false;
            lastRef.current = null;
            if (event.currentTarget.hasPointerCapture(event.pointerId)) {
              event.currentTarget.releasePointerCapture(event.pointerId);
            }
            measure();
          }}
          onPointerLeave={() => {
            drawingRef.current = false;
            lastRef.current = null;
            measure();
          }}
          onPointerCancel={() => {
            drawingRef.current = false;
            lastRef.current = null;
          }}
        />
      )}

      {!revealed && hasCanvas && (
        <div className="pointer-events-none absolute inset-x-0 bottom-4 z-20 flex justify-center px-4">
          <span
            className="inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-[10px] font-semibold uppercase tracking-[0.18em] backdrop-blur-md"
            style={{
              borderColor: "rgba(255,255,255,0.45)",
              background: "rgba(58,42,18,0.42)",
              color: "#FFF8E8",
            }}
          >
            <Sparkles size={12} />
            {hint}
          </span>
        </div>
      )}

      {!revealed && !hasCanvas && (
        <button
          type="button"
          onClick={reveal}
          className="absolute inset-x-4 bottom-4 z-20 rounded-full bg-burgundy px-4 py-2 text-xs font-semibold text-ivory"
        >
          {label}
        </button>
      )}
    </div>
  );
}
