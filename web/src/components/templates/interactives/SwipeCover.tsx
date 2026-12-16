"use client";

import { animate, motion, useMotionValue, useTransform } from "framer-motion";
import { ArrowRight, Heart, Lock, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { celebrate } from "@/lib/celebrate";
import { formatShortDate, initials } from "@/lib/format";
import { t } from "@/lib/i18n";
import { GateShell, type GateProps } from "./gate";

export function SwipeCover({ template, data, lang, onOpen, onSkip }: GateProps) {
  const { theme } = template;
  const [maxX, setMaxX] = useState(210);
  const [done, setDone] = useState(false);
  const trackRef = useRef<HTMLDivElement | null>(null);
  const timer = useRef<number | null>(null);
  const openedRef = useRef(false);
  const x = useMotionValue(0);
  const fillWidth = useTransform(x, (value) => 54 + Math.max(0, value));

  useEffect(() => {
    const measure = () => {
      const el = trackRef.current;
      if (el) setMaxX(Math.max(80, el.clientWidth - 54));
    };
    measure();
    window.addEventListener("resize", measure);
    return () => {
      window.removeEventListener("resize", measure);
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const complete = () => {
    if (openedRef.current) return;
    openedRef.current = true;
    setDone(true);
    animate(x, maxX, { type: "spring", stiffness: 260, damping: 26 });
    celebrate({ colors: [theme.accent, "#F7ECCF", "#FAF7F2", "#f2a9bd"], count: 95 });
    timer.current = window.setTimeout(onOpen, 780);
  };

  const cover = template.gallery?.cover;

  return (
    <GateShell template={template} lang={lang} onSkip={onSkip}>
      <div className="w-full max-w-[330px] text-center">
        <div
          className="relative overflow-hidden rounded-[2rem] border shadow-[0_30px_80px_-30px_rgba(0,0,0,0.5)]"
          style={{ borderColor: `${theme.accent}55`, background: theme.surface }}
        >
          <div className="relative h-[280px] overflow-hidden">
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
              style={{ background: `linear-gradient(180deg, transparent 30%, ${theme.dark ? "rgba(6,10,18,0.88)" : "rgba(30,20,18,0.84)"} 100%)` }}
            />

            <div className="absolute inset-x-4 top-4 flex items-center justify-between">
              <span className="rounded-full border border-white/25 bg-black/25 px-2 py-1 text-[7px] font-semibold uppercase tracking-[0.3em] text-white/80 backdrop-blur-md">
                {t("cover.swipeBadge", lang)}
              </span>
              <span className="grid h-7 w-7 place-items-center rounded-full border border-white/25 bg-black/25 text-champagne-light backdrop-blur-md">
                <Lock size={11} />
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

          <div className="px-5 pb-6 pt-5" style={{ color: theme.ink }}>
            <p className="text-[8px] font-semibold uppercase tracking-[0.34em]" style={{ color: theme.accent }}>
              {done ? t("cover.holdDone", lang) : t("cover.swipeTitle", lang)}
            </p>
            <p className="mx-auto mt-1.5 max-w-[240px] text-[10px] leading-relaxed" style={{ color: theme.muted }}>
              {done ? t("cover.thanks", lang) : t("cover.swipeHint", lang)}
            </p>

            <div
              ref={trackRef}
              className="relative mt-4 h-[54px] overflow-hidden rounded-full border"
              style={{ borderColor: `${theme.accent}44`, background: theme.dark ? "rgba(255,255,255,0.06)" : `${theme.accent}14` }}
            >
              <motion.div
                className="absolute inset-y-0 left-0 rounded-full"
                style={{
                  width: fillWidth,
                  background: `linear-gradient(90deg, ${theme.accent}33, ${theme.accent}77)`,
                }}
              />
              <motion.div
                drag={done ? false : "x"}
                dragConstraints={{ left: 0, right: maxX }}
                dragElastic={0.04}
                dragMomentum={false}
                style={{ x }}
                onDragEnd={(_, info) => {
                  if (done) return;
                  if (info.offset.x > maxX * 0.62 || info.velocity.x > 620) {
                    complete();
                  } else {
                    animate(x, 0, { type: "spring", stiffness: 320, damping: 30 });
                  }
                }}
                whileTap={{ scale: 0.97 }}
                className="absolute inset-y-1 left-1 grid w-[48px] cursor-grab touch-none place-items-center rounded-full active:cursor-grabbing"
                aria-label={t("cover.swipeTitle", lang)}
              >
                <span
                  className="grid h-[46px] w-[46px] place-items-center rounded-full text-white"
                  style={{
                    background: `radial-gradient(circle at 34% 28%, ${theme.accent}, ${theme.accent}bb 55%, ${theme.dark ? "#2a1708" : "#7a4b12"} 100%)`,
                    boxShadow: `0 0 26px ${theme.accent}66`,
                  }}
                >
                  {done ? <Sparkles size={18} /> : <ArrowRight size={18} />}
                </span>
              </motion.div>
              <span
                className="pointer-events-none absolute inset-0 grid place-items-center pl-10 text-[8.5px] font-semibold uppercase tracking-[0.22em]"
                style={{ color: theme.muted }}
              >
                {!done && t("cover.swipeTitle", lang)}
              </span>
            </div>

            <div className="mt-4 flex items-center justify-center gap-1.5">
              <Heart size={9} fill={theme.accent} style={{ color: theme.accent }} />
              <span className="font-script text-sm" style={{ color: theme.accent }}>
                {initials(data.names)}
              </span>
              <Heart size={9} fill={theme.accent} style={{ color: theme.accent }} />
            </div>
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
