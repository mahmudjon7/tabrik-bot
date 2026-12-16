"use client";

import { animate, motion, useMotionTemplate, useMotionValue, type MotionValue } from "framer-motion";
import { ArrowRight } from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState, type CSSProperties, type ReactNode } from "react";
import { formatShortDate } from "@/lib/format";
import { t, tl } from "@/lib/i18n";
import { playDoor, playMagic, playPaper, playStep, playWhoosh } from "@/lib/sfx";
import type { L10n } from "@/lib/types";
import type { GateProps } from "../interactives/gate";

export const VIEW_W = 320;
export const VIEW_H = 300;

export type PanelKind = "curtain" | "sheer" | "flaps" | "doors" | "lattice" | "iris" | "lift" | "scroll";

const OPEN_MS = 1900;
const EASE = [0.7, 0, 0.2, 1] as const;

const buzz = (ms: number) => {
  try {
    navigator.vibrate?.(ms);
  } catch {
    /* ixtiyoriy */
  }
};

/** Sahna bosqichlari: tortish -> joyiga tushdi -> pardalar ochilyapti -> taklifnoma. */
export function useStory({ onOpen, onReveal }: GateProps, kind: PanelKind, hold = 900) {
  const [done, setDone] = useState(false);
  const [opening, setOpening] = useState(false);
  const timers = useRef<number[]>([]);
  const fired = useRef(false);
  const latest = useRef({ onOpen, onReveal });
  latest.current = { onOpen, onReveal };

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((id) => window.clearTimeout(id));
  }, []);

  const finish = useCallback(() => {
    if (fired.current) return;
    fired.current = true;
    setDone(true);
    playMagic();
    buzz(30);
    timers.current.push(
      window.setTimeout(() => {
        setOpening(true);
        if (kind === "doors" || kind === "lattice") playDoor();
        else if (kind === "flaps" || kind === "scroll") playPaper();
        playWhoosh();
        latest.current.onReveal?.();
      }, hold),
      window.setTimeout(() => latest.current.onOpen(), hold + OPEN_MS),
    );
  }, [hold, kind]);

  return { done, opening, finish };
}

/** Barmoq yo'lini [0..1] ga aylantiradi: (dx, dy) — SVG birligidagi yo'nalish. */
export function DragStage({
  dx,
  dy,
  p,
  done,
  onDone,
  label,
  children,
  overflow = "visible",
  mirror = false,
}: {
  dx: number;
  dy: number;
  p: MotionValue<number>;
  done: boolean;
  onDone: () => void;
  label: string;
  children: ReactNode;
  overflow?: CSSProperties["overflow"];
  /** O'ng yarmidan ushlansa, teskari tomonga tortiladi (ikki yurak). */
  mirror?: boolean;
}) {
  const box = useRef<HTMLDivElement | null>(null);
  const start = useRef<{ x: number; y: number; from: number; sign: number } | null>(null);
  const touched = useRef(false);
  const step = useRef(0);

  // Tegilmaguncha narsa o'zi bir oz qimirlab, qaysi tomonga tortishni ko'rsatadi.
  useEffect(() => {
    const id = window.setInterval(() => {
      if (!touched.current) animate(p, [0, 0.1, 0], { duration: 1.3, ease: "easeInOut" });
    }, 2600);
    return () => window.clearInterval(id);
  }, [p]);

  const complete = useCallback(() => {
    start.current = null;
    animate(p, 1, { type: "spring", stiffness: 170, damping: 18 });
    onDone();
  }, [onDone, p]);

  const move = (value: number) => {
    const next = Math.min(1, Math.max(0, value));
    p.set(next);
    const reached = Math.floor(next * 8);
    if (reached > step.current) playStep(reached);
    step.current = reached;
    if (next >= 0.96) complete();
  };

  const release = () => {
    if (!start.current) return;
    start.current = null;
    if (p.get() > 0.74) complete();
    else {
      step.current = 0;
      animate(p, 0, { type: "spring", stiffness: 120, damping: 16 });
    }
  };

  return (
    <div
      ref={box}
      role="button"
      tabIndex={0}
      aria-label={label}
      className="no-tap-highlight relative mx-auto w-full max-w-[330px] cursor-grab touch-none select-none rounded-[2rem] outline-none focus-visible:ring-2 focus-visible:ring-white/50 active:cursor-grabbing"
      onPointerDown={(event) => {
        if (done) return;
        touched.current = true;
        p.stop();
        event.currentTarget.setPointerCapture?.(event.pointerId);
        const rect = event.currentTarget.getBoundingClientRect();
        const sign = mirror && event.clientX > rect.left + rect.width / 2 ? -1 : 1;
        start.current = { x: event.clientX, y: event.clientY, from: p.get(), sign };
        buzz(8);
      }}
      onPointerMove={(event) => {
        if (done || !start.current || !box.current) return;
        const scale = box.current.clientWidth / VIEW_W;
        const along = ((event.clientX - start.current.x) * dx + (event.clientY - start.current.y) * dy) / scale;
        move(start.current.from + (start.current.sign * along) / (dx * dx + dy * dy));
      }}
      onPointerUp={release}
      onPointerCancel={release}
      onKeyDown={(event) => {
        if (done || !["Enter", " ", "ArrowRight", "ArrowUp", "ArrowDown"].includes(event.key)) return;
        event.preventDefault();
        touched.current = true;
        p.stop();
        move(p.get() + 0.25);
      }}
    >
      <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="pointer-events-none block w-full" style={{ overflow }} aria-hidden="true">
        {children}
      </svg>
    </div>
  );
}

/* ---------- Ochiladigan to'siqlar ---------- */

const GIRIH =
  "url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='64' height='64' fill='none' stroke='%23E2C98F' stroke-opacity='.42'%3E%3Cpath d='M32 4l8 16 18-6-6 18 12 0M32 4l-8 16-18-6 6 18-12 0M32 60l8-16 18 6-6-18M32 60l-8-16-18 6 6-18'/%3E%3Crect x='20' y='20' width='24' height='24' transform='rotate(45 32 32)'/%3E%3Crect x='20' y='20' width='24' height='24'/%3E%3C/svg%3E\")";

function Folds({ side, sheer, tint }: { side: "left" | "right"; sheer?: boolean; tint: string }) {
  const angle = side === "left" ? 90 : 270;
  return (
    <>
      <div className="absolute inset-0" style={{ background: tint }} />
      <div
        className="absolute inset-0"
        style={{
          background: sheer
            ? `repeating-linear-gradient(${angle}deg, rgba(255,255,255,.75) 0 10px, rgba(214,190,184,.28) 24px, rgba(255,255,255,.6) 40px)`
            : `repeating-linear-gradient(${angle}deg, rgba(0,0,0,.5) 0, rgba(255,255,255,.13) 20px, rgba(0,0,0,.12) 34px, rgba(0,0,0,.5) 52px)`,
        }}
      />
      <div className={`absolute inset-y-0 w-[2px] ${side === "left" ? "right-0" : "left-0"}`} style={{ background: sheer ? "rgba(190,150,140,.35)" : "rgba(214,174,96,.45)" }} />
    </>
  );
}

export function Panels({
  kind,
  opening,
  tint,
  accent,
  at = [50, 50],
  decor,
}: {
  kind: PanelKind;
  opening: boolean;
  tint: string;
  accent: string;
  /** Yorug'lik ochiladigan nuqta, foizda (iris uchun). */
  at?: [number, number];
  decor?: ReactNode;
}) {
  const hole = useMotionValue(0);
  const mask = useMotionTemplate`radial-gradient(circle at ${at[0]}% ${at[1]}%, transparent ${hole}px, #000 calc(${hole}px + 1px))`;
  const ring = useMotionTemplate`radial-gradient(circle at ${at[0]}% ${at[1]}%, transparent calc(${hole}px - 1px), ${accent} ${hole}px, #fff8e2 calc(${hole}px + 4px), ${accent} calc(${hole}px + 9px), transparent calc(${hole}px + 12px))`;

  useEffect(() => {
    if (opening && kind === "iris") animate(hole, 1100, { duration: 1.8, ease: [0.6, 0, 0.5, 1] });
  }, [opening, kind, hole]);

  const transition = { duration: 1.75, ease: EASE };

  if (kind === "iris") {
    return (
      <div className="absolute inset-0" aria-hidden="true">
        <motion.div className="absolute inset-0" style={{ background: tint, maskImage: mask, WebkitMaskImage: mask }}>
          {decor}
        </motion.div>
        {opening && <motion.div className="absolute inset-0" style={{ background: ring }} />}
      </div>
    );
  }

  if (kind === "lift") {
    return (
      <motion.div
        aria-hidden="true"
        className="absolute inset-x-0 -bottom-10 top-0"
        animate={opening ? { y: "-112%", skewY: [0, -3, 2, 0] } : { y: 0 }}
        transition={transition}
        style={{ filter: "drop-shadow(0 18px 24px rgba(60,40,30,.28))" }}
      >
        <div
          className="absolute inset-0 overflow-hidden"
          style={{
            background: tint,
            WebkitMask: "linear-gradient(#000 0 0) top/100% calc(100% - 22px) no-repeat, radial-gradient(22px at 50% 0, #000 98%, transparent) bottom/44px 22px repeat-x",
            mask: "linear-gradient(#000 0 0) top/100% calc(100% - 22px) no-repeat, radial-gradient(22px at 50% 0, #000 98%, transparent) bottom/44px 22px repeat-x",
          }}
        >
          {decor}
          <div className="absolute inset-0" style={{ background: "repeating-linear-gradient(96deg, rgba(255,255,255,.4) 0, transparent 34px, rgba(120,100,80,.07) 60px, rgba(255,255,255,.4) 92px)" }} />
        </div>
      </motion.div>
    );
  }

  if (kind === "scroll") {
    return (
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        {(["top", "bottom"] as const).map((side) => (
          <motion.div
            key={side}
            className={`absolute inset-x-0 h-[50.2%] ${side === "top" ? "top-0" : "bottom-0"}`}
            animate={opening ? { y: side === "top" ? "-112%" : "112%" } : { y: 0 }}
            transition={transition}
          >
            <div className="absolute inset-0 overflow-hidden">
              <div className={`absolute inset-x-0 h-[200%] ${side === "top" ? "top-0" : "bottom-0"}`} style={{ background: tint }}>{decor}</div>
            </div>
            <motion.div
              className={`absolute inset-x-0 h-9 ${side === "top" ? "-bottom-4" : "-top-4"}`}
              initial={{ opacity: 0 }}
              animate={{ opacity: opening ? 1 : 0 }}
              transition={{ duration: 0.2 }}
              style={{ background: "linear-gradient(180deg,#8d7a52,#fbf4df 38%,#e0cfa4 62%,#7c693f)", boxShadow: "0 10px 26px rgba(40,30,10,.4)" }}
            />
          </motion.div>
        ))}
      </div>
    );
  }

  if (kind === "flaps") {
    // Varaq ekran o'rtasidan to'rt tomonga ochiladi.
    const flaps = [
      { clip: "polygon(0 0,100% 0,50% 50.3%)", origin: "50% 0%", to: { rotateX: 150 }, shade: 0 },
      { clip: "polygon(0 100%,100% 100%,50% 49.7%)", origin: "50% 100%", to: { rotateX: -150 }, shade: 0.05 },
      { clip: "polygon(0 0,50.3% 50%,0 100%)", origin: "0% 50%", to: { rotateY: -150 }, shade: 0.03 },
      { clip: "polygon(100% 0,49.7% 50%,100% 100%)", origin: "100% 50%", to: { rotateY: 150 }, shade: 0.07 },
    ];
    return (
      <div className="absolute inset-0 overflow-hidden" style={{ perspective: 1100 }} aria-hidden="true">
        {flaps.map((flap, index) => (
          <motion.div
            key={flap.clip}
            className="absolute inset-0"
            style={{ transformOrigin: flap.origin, zIndex: 4 - index }}
            animate={opening ? { ...flap.to, opacity: [1, 1, 0] } : {}}
            transition={{ duration: 1.5, delay: opening ? index * 0.12 : 0, ease: EASE }}
          >
            <div className="absolute inset-0" style={{ background: tint, clipPath: flap.clip }}>
              {decor}
              <div className="absolute inset-0" style={{ background: `rgba(90,66,30,${flap.shade})` }} />
            </div>
          </motion.div>
        ))}
        <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="absolute inset-0 z-10 h-full w-full transition-opacity duration-300" style={{ opacity: opening ? 0 : 0.5 }}>
          <path d="M0 0L100 100M100 0L0 100" stroke={accent} strokeWidth=".7" vectorEffect="non-scaling-stroke" fill="none" />
        </svg>
      </div>
    );
  }

  const swing = kind === "doors";
  return (
    <div className="absolute inset-0 overflow-hidden" style={{ perspective: 1500 }} aria-hidden="true">
      {(["left", "right"] as const).map((side) => {
        const sign = side === "left" ? -1 : 1;
        const soft = kind === "curtain" || kind === "sheer";
        const open = swing
          ? { rotateY: -sign * 108, opacity: [1, 1, 0] }
          : kind === "lattice"
            ? { x: `${sign * 104}%` }
            : { scaleX: 0.1, skewY: [0, sign * 5, 0], opacity: [1, 1, 0] };
        return (
          <motion.div
            key={side}
            className={`absolute inset-y-0 w-[50.3%] overflow-hidden ${side === "left" ? "left-0" : "right-0"}`}
            style={{ transformOrigin: `${side} top`, boxShadow: "0 0 50px rgba(0,0,0,.35)" }}
            animate={opening ? open : {}}
            transition={transition}
          >
            {soft ? (
              <Folds side={side} sheer={kind === "sheer"} tint={tint} />
            ) : (
              <>
                <div className="absolute inset-0" style={{ background: tint }} />
                <div className="absolute inset-0" style={{ backgroundImage: GIRIH, opacity: swing ? 0.6 : 1 }} />
                <div className="absolute inset-3 rounded-t-[7rem] border-2" style={{ borderColor: `${accent}aa`, boxShadow: `inset 0 0 0 5px rgba(0,0,0,.16), inset 0 0 60px rgba(0,0,0,.3)` }} />
              </>
            )}
            {/* Bezak butun ekran eni bo'yicha chizilib, ikki yarmiga bo'linadi */}
            <div className={`absolute inset-y-0 w-[200%] ${side === "left" ? "left-0" : "right-0"}`}>{decor}</div>
          </motion.div>
        );
      })}
    </div>
  );
}

/* ---------- Umumiy ramka ---------- */

export function StoryFrame({
  gate,
  kind,
  opening,
  done,
  tint,
  ink,
  accent,
  hint,
  at,
  decor,
  hideNames,
  children,
}: {
  gate: GateProps;
  kind: PanelKind;
  opening: boolean;
  done: boolean;
  tint: string;
  ink: string;
  accent: string;
  hint: L10n;
  at?: [number, number];
  decor?: ReactNode;
  hideNames?: boolean;
  children: ReactNode;
}) {
  const { data, lang, onSkip } = gate;
  const shadow = ink.toLowerCase() > "#b" ? "0 2px 18px rgba(0,0,0,.45)" : "none";
  return (
    <div className="absolute inset-0 z-50 overflow-hidden" data-story-gate={done ? "done" : "wait"} style={{ color: ink }}>
      <Panels kind={kind} opening={opening} tint={tint} accent={accent} at={at} decor={decor} />
      <motion.div
        className="relative z-10 flex h-full flex-col items-center justify-center px-5 pb-6 pt-[calc(44px+var(--notch,0px))] text-center"
        animate={opening ? { opacity: 0, scale: 1.12, filter: "blur(6px)" } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.55 }}
        style={{ pointerEvents: opening ? "none" : undefined, textShadow: shadow }}
      >
        {!hideNames && (
          <motion.div initial={{ opacity: 0, y: 18 }} animate={{ opacity: 1, y: 0 }} transition={{ duration: 0.9 }}>
            <p className="script-accent text-[1.6rem] leading-none" style={{ color: accent }}>{data.eventTitle}</p>
            <h2 className="serif-display mt-2 text-[2.1rem] font-medium leading-[1.05]">{data.names}</h2>
            <p className="mt-2 text-[9px] font-semibold uppercase tracking-[0.26em] opacity-70">
              {[formatShortDate(data.date, lang), data.venue.split(",")[0]].filter(Boolean).join(" · ")}
            </p>
          </motion.div>
        )}
        <div className="my-2 w-full">{children}</div>
        <motion.p
          key={done ? "done" : "hint"}
          initial={{ opacity: 0, y: 6 }}
          animate={done ? { opacity: 1, y: 0 } : { opacity: [0.55, 1, 0.55], y: 0 }}
          transition={done ? { duration: 0.4 } : { duration: 2.4, repeat: Infinity }}
          className="max-w-[270px] text-[11px] font-semibold leading-relaxed tracking-[0.06em]"
        >
          {done ? t("cover.thanks", lang) : tl(hint, lang)}
        </motion.p>
      </motion.div>
      {!opening && (
        <button
          type="button"
          onClick={onSkip}
          className="absolute right-4 top-[calc(16px+var(--notch,0px))] z-20 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] backdrop-blur-md transition hover:opacity-80"
          style={{ borderColor: `${accent}66`, background: "rgba(255,255,255,.14)", color: ink }}
        >
          {t("cover.skip", lang)} <ArrowRight size={11} />
        </button>
      )}
    </div>
  );
}

/** Joyiga tushganda atrofga sochiladigan uchqunlar (SVG ichida). */
export function Sparks({ x, y, color, show, reach = 70 }: { x: number; y: number; color: string; show: boolean; reach?: number }) {
  const rays = useMemo(() => Array.from({ length: 14 }, (_, i) => ({ a: (i / 14) * Math.PI * 2, d: reach * (0.75 + ((i * 37) % 10) / 20) })), [reach]);
  if (!show) return null;
  return (
    <g transform={`translate(${x} ${y})`}>
      {rays.map(({ a, d }, i) => (
        <motion.circle
          key={i}
          r={i % 3 ? 2 : 3.4}
          fill={i % 2 ? "#fff8e2" : color}
          initial={{ x: 0, y: 0, opacity: 1 }}
          animate={{ x: Math.cos(a) * d, y: Math.sin(a) * d, opacity: 0 }}
          transition={{ duration: 1.1, ease: "easeOut" }}
        />
      ))}
    </g>
  );
}
