"use client";

import { motion } from "framer-motion";
import { Heart, LockKeyhole, Sparkles } from "lucide-react";
import { useCallback, useEffect, useRef, useState } from "react";
import { celebrate } from "@/lib/celebrate";
import { formatShortDate, initials } from "@/lib/format";
import { t } from "@/lib/i18n";
import { GateShell, type GateProps } from "./gate";

const HOLD_MS = 1900;

export function HoldCover({ template, data, lang, onOpen, onSkip }: GateProps) {
  const { theme } = template;
  const [progress, setProgress] = useState(0);
  const [done, setDone] = useState(false);
  const holding = useRef(false);
  const progressRef = useRef(0);
  const raf = useRef<number | null>(null);
  const started = useRef(0);
  const timer = useRef<number | null>(null);
  const openedRef = useRef(false);

  const stop = useCallback(() => {
    holding.current = false;
    if (raf.current) cancelAnimationFrame(raf.current);
    raf.current = null;
    if (!openedRef.current && progressRef.current < 100) {
      progressRef.current = 0;
      setProgress(0);
    }
  }, []);

  useEffect(
    () => () => {
      if (raf.current) cancelAnimationFrame(raf.current);
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const complete = useCallback(() => {
    if (openedRef.current) return;
    openedRef.current = true;
    holding.current = false;
    progressRef.current = 100;
    setProgress(100);
    setDone(true);
    celebrate({ colors: [theme.accent, "#F7ECCF", "#FAF7F2", "#D98BA4"], count: 90 });
    timer.current = window.setTimeout(onOpen, 850);
  }, [onOpen, theme.accent]);

  const tick = useCallback(() => {
    if (!holding.current) return;
    const elapsed = performance.now() - started.current;
    const next = Math.min(100, (elapsed / HOLD_MS) * 100);
    progressRef.current = next;
    setProgress(next);
    if (next >= 100) {
      complete();
      return;
    }
    raf.current = requestAnimationFrame(tick);
  }, [complete]);

  const start = () => {
    if (openedRef.current) return;
    holding.current = true;
    started.current = performance.now() - (progressRef.current / 100) * HOLD_MS;
    raf.current = requestAnimationFrame(tick);
  };

  const radius = 34;
  const circumference = 2 * Math.PI * radius;
  const cover = template.gallery?.cover;

  return (
    <GateShell template={template} lang={lang} onSkip={onSkip}>
      <div className="w-full max-w-[330px] text-center">
        <div
          className="relative overflow-hidden rounded-[2rem] border shadow-[0_30px_80px_-30px_rgba(0,0,0,0.55)]"
          style={{ borderColor: `${theme.accent}55`, background: theme.surface }}
        >
          <div className="relative h-[300px] overflow-hidden">
            {cover ? (
              <img
                src={cover}
                alt=""
                className="ken-burns h-full w-full object-cover"
                style={{ objectPosition: template.gallery?.focus ?? "50% 30%" }}
              />
            ) : (
              <div className="h-full w-full" style={{ background: theme.background }} />
            )}
            <div className="photo-scrim absolute inset-0" />
            <div
              className="pointer-events-none absolute inset-0"
              style={{ background: `linear-gradient(180deg, transparent 34%, ${theme.dark ? "rgba(6,10,18,0.86)" : "rgba(30,20,18,0.82)"} 100%)` }}
            />

            <div className="absolute inset-x-4 top-4 flex items-center justify-between">
              <span className="rounded-full border border-white/25 bg-black/25 px-2 py-1 text-[7px] font-semibold uppercase tracking-[0.3em] text-white/80 backdrop-blur-md">
                BlissDay
              </span>
              <span className="grid h-7 w-7 place-items-center rounded-full border border-white/25 bg-black/25 text-champagne-light backdrop-blur-md">
                <Heart size={11} fill="currentColor" />
              </span>
            </div>

            <div className="absolute inset-x-4 bottom-4 text-center text-white">
              <p className="script-accent text-[1.1rem] text-champagne-light">{data.eventTitle}</p>
              <p className="serif-display mt-1 text-[1.7rem] font-medium leading-none text-shadow-soft">{data.names}</p>
              <p className="mt-1.5 text-[8px] uppercase tracking-[0.28em] text-white/65">
                {[formatShortDate(data.date, lang), data.venue.split(",")[0]].filter(Boolean).join(" · ")}
              </p>
            </div>
          </div>

          <div className="relative px-5 pb-6 pt-4" style={{ color: theme.ink }}>
            <button
              type="button"
              aria-label={t("cover.tapHold", lang)}
              onPointerDown={(event) => {
                event.preventDefault();
                event.currentTarget.setPointerCapture?.(event.pointerId);
                start();
              }}
              onPointerUp={stop}
              onPointerCancel={stop}
              onPointerLeave={stop}
              onContextMenu={(event) => event.preventDefault()}
              className="relative mx-auto -mt-14 grid h-[76px] w-[76px] touch-none place-items-center rounded-full outline-none"
            >
              <span
                className="absolute inset-0 rounded-full"
                style={{
                  background: `radial-gradient(circle at 34% 28%, ${theme.accent}, ${theme.accent}cc 45%, ${theme.dark ? "#2a1708" : "#7a4b12"} 100%)`,
                  boxShadow: `0 0 34px ${theme.accent}66, inset 0 2px 6px rgba(255,255,255,0.35)`,
                }}
              />
              <svg viewBox="0 0 80 80" className="absolute inset-0 h-full w-full -rotate-90" aria-hidden="true">
                <circle cx="40" cy="40" r={radius} fill="none" stroke="rgba(255,255,255,0.28)" strokeWidth="3" />
                <circle
                  cx="40"
                  cy="40"
                  r={radius}
                  fill="none"
                  stroke="#fff7e6"
                  strokeWidth="3.4"
                  strokeLinecap="round"
                  strokeDasharray={`${(progress / 100) * circumference} ${circumference}`}
                  style={{ transition: "stroke-dasharray 80ms linear" }}
                />
              </svg>
              {done ? (
                <Sparkles size={22} className="relative text-white" />
              ) : (
                <LockKeyhole size={22} className="relative text-white" />
              )}
            </button>

            <p className="mt-3 text-[8px] font-semibold uppercase tracking-[0.34em]" style={{ color: theme.accent }}>
              {done ? t("cover.holdDone", lang) : t("cover.holdTitle", lang)}
            </p>
            <p className="mx-auto mt-1.5 max-w-[240px] text-[10px] leading-relaxed" style={{ color: theme.muted }}>
              {done ? t("cover.thanks", lang) : t("cover.holdHint", lang)}
            </p>
            <div className="mx-auto mt-3 h-[3px] w-32 overflow-hidden rounded-full" style={{ background: `${theme.accent}22` }}>
              <div
                className="h-full rounded-full"
                style={{ width: `${progress}%`, background: `linear-gradient(90deg, ${theme.accent}, #f7e7c1)` }}
              />
            </div>
            <p className="mt-3 font-script text-sm" style={{ color: theme.accent }}>
              {initials(data.names)}
            </p>
          </div>
        </div>

        <motion.p
          animate={{ opacity: [0.45, 0.9, 0.45] }}
          transition={{ duration: 2.4, repeat: Infinity }}
          className="mt-4 text-[9px] uppercase tracking-[0.24em]"
          style={{ color: theme.muted }}
        >
          {t("cover.tap", lang)}
        </motion.p>
      </div>
    </GateShell>
  );
}
