"use client";

import { motion } from "framer-motion";
import { PartyPopper, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { celebrate } from "@/lib/celebrate";
import { formatShortDate } from "@/lib/format";
import { playBirthdayPhrase, playPopSound } from "@/lib/sfx";
import { SIX_PHRASES } from "../story/birthday";
import { t } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import { GateShell, type GateProps } from "./gate";

const COLORS = ["#E4573D", "#F2C14E", "#7FB7BE", "#B48EAD", "#F26D8C", "#8FBF6B"];
const BALLOONS = [0, 1, 2, 3, 4, 5];

export function BalloonsCover({ template, data, lang, onOpen, onSkip }: GateProps) {
  const { theme } = template;
  const [popped, setPopped] = useState<number[]>([]);
  const timer = useRef<number | null>(null);
  const openedRef = useRef(false);
  const remaining = BALLOONS.length - popped.length;

  useEffect(() => {
    if (remaining !== 0 || openedRef.current) return;
    openedRef.current = true;
    celebrate({ colors: COLORS, count: 130 });
    timer.current = window.setTimeout(onOpen, 2600);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [remaining, onOpen]);

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const pop = (index: number) => {
    if (popped.includes(index)) return;
    // Synthesized balloon pop (noise burst + thump) on every tap.
    playPopSound();
    // Har bir shardan kuyning bir bo'lagi chiqadi
    playBirthdayPhrase(...SIX_PHRASES[popped.length]);
    celebrate({ colors: [COLORS[index], "#ffffff", theme.accent], count: 26 });
    setPopped((prev) => [...prev, index]);
  };

  return (
    <GateShell template={template} lang={lang} onSkip={onSkip}>
      <div className="w-full max-w-[340px] text-center">
        <p className="text-[8px] font-semibold uppercase tracking-[0.4em]" style={{ color: theme.accent }}>
          {t("cover.balloonsTitle", lang)}
        </p>
        <h2 className="script-accent mt-1.5 text-[2.2rem] leading-none" style={{ color: theme.accent }}>
          {data.eventTitle}
        </h2>
        <p className="serif-display mt-1 text-[1.8rem] font-semibold leading-tight" style={{ color: theme.ink }}>
          {data.names}
        </p>
        <p className="mt-1 text-[8.5px] uppercase tracking-[0.26em]" style={{ color: theme.muted }}>
          {[formatShortDate(data.date, lang), data.venue.split(",")[0]].filter(Boolean).join(" · ")}
        </p>

        <div className="relative mx-auto mt-6 grid max-w-[300px] grid-cols-3 gap-x-2 gap-y-1">
          {BALLOONS.map((index) => {
            const isPopped = popped.includes(index);
            return (
              <motion.button
                key={index}
                type="button"
                aria-label={t("cover.balloonsTitle", lang)}
                onClick={() => pop(index)}
                disabled={isPopped}
                className="group relative flex h-[104px] flex-col items-center justify-start outline-none"
                animate={
                  isPopped
                    ? { scale: 0, opacity: 0, rotate: 12 }
                    : { y: [0, -7, 0], rotate: [-3, 3, -3] }
                }
                transition={
                  isPopped
                    ? { duration: 0.28 }
                    : { duration: 3.4 + index * 0.28, repeat: Infinity, ease: "easeInOut", delay: index * 0.22 }
                }
                whileTap={{ scale: 0.9 }}
              >
                <span
                  className="relative block h-[58px] w-[46px] rounded-[50%_50%_48%_48%/44%_44%_56%_56%] transition group-hover:brightness-110"
                  style={{
                    background: `radial-gradient(circle at 32% 26%, rgba(255,255,255,0.85), ${COLORS[index]} 52%, ${COLORS[index]} 100%)`,
                    boxShadow: `0 10px 24px -8px ${COLORS[index]}aa, inset -6px -8px 16px ${COLORS[index]}66`,
                  }}
                >
                  <span className="absolute -bottom-1 left-1/2 h-2 w-2 -translate-x-1/2 rotate-45 rounded-[2px]" style={{ background: COLORS[index] }} />
                  <span className="absolute inset-2 rounded-full bg-white/15 blur-[3px]" />
                </span>
                <span
                  className="mt-1 block h-8 w-px"
                  style={{ background: `linear-gradient(${COLORS[index]}cc, transparent)` }}
                />
                {isPopped && (
                  <span className="pointer-events-none absolute inset-0 grid place-items-center text-2xl" style={{ color: COLORS[index] }}>
                    ✦
                  </span>
                )}
              </motion.button>
            );
          })}
        </div>

        <p className="mt-2 flex items-center justify-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em]" style={{ color: theme.muted }}>
          <PartyPopper size={12} style={{ color: theme.accent }} />
          {remaining > 0 ? `${remaining} ${t("cover.balloonsCount", lang)}` : t("cover.balloonsDone", lang)}
        </p>
        <p className={cn("mx-auto mt-2 max-w-[260px] text-[10px] leading-relaxed", remaining === 0 && "font-semibold")} style={{ color: theme.muted }}>
          {remaining === 0 ? t("cover.thanks", lang) : t("cover.balloonsHint", lang)}
        </p>

        <div className="mt-3 flex items-center justify-center gap-1.5">
          {BALLOONS.map((index) => (
            <span
              key={index}
              className="h-1.5 rounded-full transition-all"
              style={{
                width: popped.includes(index) ? 6 : 18,
                background: popped.includes(index) ? `${theme.accent}33` : COLORS[index],
              }}
            />
          ))}
        </div>

        <p className="mt-4 inline-flex items-center gap-1.5 text-[8px] font-semibold uppercase tracking-[0.26em]" style={{ color: theme.accent }}>
          <Sparkles size={9} /> BlissDay
        </p>
      </div>
    </GateShell>
  );
}
