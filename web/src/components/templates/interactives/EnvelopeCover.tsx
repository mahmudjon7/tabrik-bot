"use client";

import { motion } from "framer-motion";
import { Heart } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { t } from "@/lib/i18n";
import { fireHeartConfetti } from "@/lib/celebrate";
import { initials } from "@/lib/format";
import { GateShell, type GateProps } from "./gate";

const HEARTS = [
  [18, 0], [32, 1], [50, 2], [68, 3], [82, 4], [24, 5], [44, 6], [62, 7], [76, 8],
];

export function EnvelopeCover({ template, data, lang, onOpen, onSkip }: GateProps) {
  const { theme } = template;
  const [holding, setHolding] = useState(false);
  const [opened, setOpened] = useState(false);
  const holdTimer = useRef<number | null>(null);
  const openTimer = useRef<number | null>(null);
  const openedRef = useRef(false);

  useEffect(() => {
    return () => {
      if (holdTimer.current) window.clearTimeout(holdTimer.current);
      if (openTimer.current) window.clearTimeout(openTimer.current);
    };
  }, []);

  const complete = () => {
    if (openedRef.current) return;
    openedRef.current = true;
    setHolding(false);
    setOpened(true);
    fireHeartConfetti([theme.accent, "#D98BA4", "#FAF7F2"]);
    openTimer.current = window.setTimeout(onOpen, 2100);
  };

  const start = () => {
    if (opened) return;
    setHolding(true);
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
    holdTimer.current = window.setTimeout(complete, 850);
  };

  const cancel = () => {
    if (openedRef.current) return;
    setHolding(false);
    if (holdTimer.current) window.clearTimeout(holdTimer.current);
  };

  return (
    <GateShell template={template} lang={lang} onSkip={onSkip}>
      <div className="w-full max-w-[370px] text-center">
        <p className="text-[9px] font-semibold uppercase tracking-[0.4em]" style={{ color: theme.accent }}>
          {t("cover.envelope", lang)}
        </p>
        <h2 className="serif-display mt-2 text-[1.9rem] font-medium leading-tight" style={{ color: theme.ink }}>
          {data.guestName}
        </h2>

        <div className="relative mx-auto mt-9 h-[232px] w-full max-w-[320px]" style={{ perspective: "1200px" }}>
          {opened &&
            HEARTS.map(([left, index], i) => (
              <motion.span
                key={i}
                className="absolute bottom-1/2 z-0"
                style={{ left: `${left}%`, color: i % 2 ? theme.accent : "#D98BA4" }}
                initial={{ opacity: 0, y: 0, scale: 0.4 }}
                animate={{ opacity: [0, 1, 0], y: -150 - index * 12, x: (i % 2 ? 1 : -1) * (12 + index * 6), scale: 0.9 }}
                transition={{ duration: 2.4, delay: 0.15 + i * 0.09, ease: "easeOut" }}
              >
                <Heart size={12 + (i % 3) * 5} fill="currentColor" />
              </motion.span>
            ))}

          <motion.div
            className="absolute inset-x-0 bottom-0 top-8 z-10 overflow-hidden rounded-[14px] border"
            style={{
              background: "linear-gradient(150deg,#F7EEDD 0%,#EDE0C9 55%,#E3D1B4 100%)",
              borderColor: `${theme.accent}66`,
              boxShadow: `0 30px 60px -24px rgba(0,0,0,0.5), inset 0 0 0 1px rgba(255,255,255,0.5)`,
            }}
            animate={opened ? { y: 12, scale: 0.97 } : { y: 0, scale: 1 }}
            transition={{ duration: 0.8 }}
          >
            <div className="absolute inset-0 opacity-40" style={{ background: "repeating-linear-gradient(120deg, rgba(197,160,89,0.12) 0 1px, transparent 1px 9px)" }} />
            <motion.div
              className="absolute inset-x-6 bottom-6 z-20 rounded-lg border px-4 py-3 text-center"
              style={{ background: "rgba(255,251,242,0.92)", borderColor: `${theme.accent}55` }}
              initial={false}
              animate={opened ? { y: -54, opacity: 1, scale: 1 } : { y: 10, opacity: 0.85, scale: 0.98 }}
              transition={{ duration: 0.9, delay: 0.25 }}
            >
              <p className="text-[8px] uppercase tracking-[0.32em]" style={{ color: theme.accent }}>
                {t("invite.guest", lang)}
              </p>
              <p className="serif-display mt-1 text-2xl leading-tight" style={{ color: "#3B1A1E" }}>
                {data.guestName}
              </p>
              <p className="mt-1 text-[10px]" style={{ color: "rgba(59,26,30,0.55)" }}>
                {data.eventTitle}
              </p>
            </motion.div>
            <div className="absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-[#D9C3A0] to-transparent opacity-60" />
          </motion.div>

          <motion.div
            className="absolute inset-x-0 bottom-8 top-8 z-20 origin-top"
            style={{
              clipPath: "polygon(0 0, 100% 0, 50% 66%)",
              background: "linear-gradient(165deg,#FBF4E6 0%,#EFE2CB 60%,#E5D3B5 100%)",
              boxShadow: "0 1px 0 rgba(255,255,255,0.5) inset",
            }}
            animate={opened ? { rotateX: -172, opacity: 0.4 } : { rotateX: 0, opacity: 1 }}
            transition={{ duration: 1, ease: [0.65, 0, 0.3, 1] }}
          />

          <motion.button
            type="button"
            onClick={() => (opened ? onOpen() : start())}
            onPointerDown={(event) => {
              event.currentTarget.setPointerCapture(event.pointerId);
              start();
            }}
            onPointerUp={() => (opened ? undefined : cancel())}
            onPointerLeave={() => (opened ? undefined : cancel())}
            onPointerCancel={cancel}
            onKeyDown={(event) => {
              if (event.key === "Enter" || event.key === " ") {
                event.preventDefault();
                complete();
              }
            }}
            aria-label={t("cover.envelopeHint", lang)}
            className="absolute left-1/2 top-[58%] z-30 grid h-[74px] w-[74px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-2 text-[#F8EEDC] shadow-[0_18px_40px_-12px_rgba(0,0,0,0.55)] outline-none transition focus-visible:ring-4 focus-visible:ring-white/25"
            style={{
              borderColor: "#EAD7AF",
              background: `radial-gradient(circle at 35% 30%, #9C3B4A 0%, #6E2230 45%, #4A121D 100%)`,
              transform: `translate(-50%,-50%) scale(${holding ? 1.12 : 1})`,
              transitionProperty: "transform, box-shadow",
              boxShadow: holding ? `0 0 0 8px rgba(197,160,89,0.22), 0 20px 45px -14px rgba(0,0,0,0.6)` : undefined,
            }}
          >
            <span className="serif-display text-lg tracking-[0.08em]">{initials(data.names)}</span>
            {holding && (
              <span className="absolute -inset-2 animate-ping rounded-full border border-champagne/40" />
            )}
          </motion.button>
        </div>

        <div className="mx-auto mt-5 h-1 w-40 overflow-hidden rounded-full" style={{ background: `${theme.accent}22` }}>
          <span
            className="block h-full rounded-full transition-[width] duration-[850ms] ease-linear"
            style={{ width: holding || opened ? "100%" : "0%", background: theme.accent }}
          />
        </div>
        <p className="mt-3 text-[10px] uppercase tracking-[0.24em]" style={{ color: theme.muted }}>
          {opened ? t("invite.musicHint", lang) : t("cover.tapHold", lang)}
        </p>

        {opened && (
          <button
            type="button"
            onClick={onOpen}
            className="mt-6 rounded-full px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-white"
            style={{ background: theme.accent, boxShadow: `0 14px 40px -12px ${theme.glow}` }}
          >
            {t("cover.open", lang)}
          </button>
        )}
      </div>
    </GateShell>
  );
}
