"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Heart, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { fireHeartConfetti } from "@/lib/celebrate";
import { formatShortDate } from "@/lib/format";
import { t } from "@/lib/i18n";
import { playChimeSound } from "@/lib/sfx";
import { cn } from "@/lib/cn";
import { GateShell, type GateProps } from "./gate";

const BUDS = [0, 1, 2, 3, 4];

function Stem() {
  return (
    <g>
      <path d="M 60 78 C 58 96, 62 112, 60 132" fill="none" stroke="#5E8C6A" strokeWidth="3.4" strokeLinecap="round" />
      <path d="M 59 102 C 44 96, 34 100, 28 112 C 42 116, 54 112, 59 102 Z" fill="#6E9A78" />
      <path d="M 61 110 C 76 102, 88 106, 94 118 C 80 122, 68 118, 61 110 Z" fill="#5E8C6A" />
      <path d="M 32 106 C 42 104, 50 104, 56 106" fill="none" stroke="#D7E6D4" strokeWidth="1" opacity="0.6" strokeLinecap="round" />
      <path d="M 66 112 C 74 110, 82 112, 89 116" fill="none" stroke="#D7E6D4" strokeWidth="1" opacity="0.6" strokeLinecap="round" />
    </g>
  );
}

function ClosedBud() {
  return (
    <g transform="translate(60 64)">
      <path d="M 0 -34 C 16 -20, 18 4, 0 20 C -18 4, -16 -20, 0 -34 Z" fill="#E2779A" />
      <path d="M 0 -34 C 6 -18, 6 4, 0 20 C -8 4, -8 -18, 0 -34 Z" fill="#F6A8C0" />
      <path d="M -15 6 C -8 14, -3 18, 0 22 C -10 26, -20 20, -15 6 Z" fill="#5E8C6A" />
      <path d="M 15 6 C 8 14, 3 18, 0 22 C 10 26, 20 20, 15 6 Z" fill="#4F7A5C" />
      <path d="M -8 -20 C -14 -6, -10 8, 0 18" fill="none" stroke="#FFE3EA" strokeWidth="1.6" opacity="0.55" strokeLinecap="round" />
    </g>
  );
}

function OpenBloom() {
  return (
    <g transform="translate(60 54)">
      {[0, 60, 120, 180, 240, 300].map((deg, index) => (
        <ellipse
          key={`outer-${deg}`}
          cx="0"
          cy="-20"
          rx="16"
          ry="22"
          fill={index % 2 ? "#E2779A" : "#D45C84"}
          opacity="0.96"
          transform={`rotate(${deg})`}
        />
      ))}
      {[30, 90, 150, 210, 270, 330].map((deg, index) => (
        <ellipse
          key={`inner-${deg}`}
          cx="0"
          cy="-12"
          rx="11"
          ry="15"
          fill={index % 2 ? "#F6A8C0" : "#F08CAE"}
          opacity="0.97"
          transform={`rotate(${deg})`}
        />
      ))}
      <circle r="10" fill="#C24570" />
      <path d="M -7 0 A 7 7 0 1 1 3 -6" fill="none" stroke="#FFE3EA" strokeWidth="2.2" strokeLinecap="round" opacity="0.9" />
      <circle r="3.2" fill="#F3D9A4" />
    </g>
  );
}

/**
 * Rose garden entry gate: tap each of the five rose buds to make it bloom.
 * When the whole garden has flowered, hearts fly and the invitation opens.
 */
export function RoseGardenCover({ template, data, lang, onOpen, onSkip }: GateProps) {
  const { theme } = template;
  const [bloomed, setBloomed] = useState<number[]>([]);
  const timer = useRef<number | null>(null);
  const openedRef = useRef(false);
  const remaining = BUDS.length - bloomed.length;

  useEffect(
    () => () => {
      if (timer.current) window.clearTimeout(timer.current);
    },
    [],
  );

  const allBloomed = bloomed.length === BUDS.length;

  useEffect(() => {
    if (!allBloomed || openedRef.current) return;
    openedRef.current = true;
    fireHeartConfetti([theme.accent, "#E84A6F", "#F6A6B8", "#FFE3EA", "#FAF7F2"]);
    timer.current = window.setTimeout(onOpen, 1300);
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, [allBloomed, onOpen, theme.accent]);

  const bloom = (index: number) => {
    if (openedRef.current) return;
    playChimeSound();
    // Functional update keeps rapid taps safe: no bloomed bud is ever lost.
    setBloomed((prev) => (prev.includes(index) ? prev : [...prev, index]));
  };

  return (
    <GateShell template={template} lang={lang} onSkip={onSkip}>
      <div className="w-full max-w-[340px] text-center" data-rose-gate="true">
        <p className="text-[8px] font-semibold uppercase tracking-[0.4em]" style={{ color: theme.accent }}>
          {t("cover.roseTitle", lang)}
        </p>
        <h2 className="script-accent mt-1.5 text-[2.1rem] leading-none" style={{ color: theme.accent }}>
          {data.eventTitle}
        </h2>
        <p className="serif-display mt-1 text-[1.7rem] font-semibold leading-tight" style={{ color: theme.ink }}>
          {data.names}
        </p>
        <p className="mt-1 text-[8.5px] uppercase tracking-[0.26em]" style={{ color: theme.muted }}>
          {formatShortDate(data.date, lang)}
        </p>

        <div
          className="relative mx-auto mt-5 overflow-hidden rounded-[1.8rem] border px-2.5 pb-3 pt-4 backdrop-blur-xl"
          style={{
            borderColor: `${theme.accent}44`,
            background: theme.dark ? "rgba(255,255,255,0.055)" : "rgba(255,255,255,0.5)",
            boxShadow: `0 22px 60px -34px ${theme.glow}`,
          }}
        >
          <span
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-6 bottom-0 h-16 rounded-t-[50%] opacity-70"
            style={{ background: "linear-gradient(180deg, rgba(110,154,120,0.22), rgba(110,154,120,0.06))" }}
          />
          <div className="relative grid grid-cols-5 items-end gap-1">
            {BUDS.map((index) => {
              const isOpen = bloomed.includes(index);
              return (
                <motion.button
                  key={index}
                  type="button"
                  onClick={() => bloom(index)}
                  disabled={isOpen}
                  aria-label={`${t("cover.roseTitle", lang)} ${index + 1}`}
                  aria-pressed={isOpen}
                  data-rose={index + 1}
                  data-bloomed={isOpen ? "true" : "false"}
                  whileHover={isOpen ? undefined : { scale: 1.06 }}
                  whileTap={isOpen ? undefined : { scale: 0.94 }}
                  className={cn(
                    "group relative flex h-[122px] items-end justify-center outline-none",
                    isOpen ? "cursor-default" : "cursor-pointer",
                  )}
                >
                  <span
                    aria-hidden="true"
                    className="pointer-events-none absolute inset-x-1 bottom-1 h-3 rounded-full blur-md transition-opacity duration-500"
                    style={{ background: isOpen ? "rgba(242,109,140,0.4)" : "transparent" }}
                  />
                  <AnimatePresence mode="wait" initial={false}>
                    <motion.span
                      key={isOpen ? "open" : "closed"}
                      initial={{ scale: isOpen ? 0.45 : 1, opacity: 0, rotate: isOpen ? -16 : 0 }}
                      animate={{ scale: 1, opacity: 1, rotate: 0 }}
                      exit={{ scale: 0.72, opacity: 0 }}
                      transition={
                        isOpen
                          ? { type: "spring", stiffness: 170, damping: 13 }
                          : { duration: 0.22 }
                      }
                      className="relative block h-[122px] w-full"
                      style={{ transformOrigin: "50% 100%" }}
                    >
                      <svg
                        viewBox="0 0 120 140"
                        className={cn("h-full w-full overflow-visible", !isOpen && "rose-sway")}
                        style={{ animationDelay: `${index * 0.42}s` }}
                        aria-hidden="true"
                      >
                        <Stem />
                        {isOpen ? <OpenBloom /> : <ClosedBud />}
                      </svg>
                    </motion.span>
                  </AnimatePresence>
                  {isOpen && (
                    <motion.span
                      initial={{ opacity: 0, scale: 0.4 }}
                      animate={{ opacity: [0, 1, 0.75], scale: [0.4, 1.15, 1] }}
                      transition={{ duration: 0.7, delay: 0.12 }}
                      className="pointer-events-none absolute left-1/2 top-2 -translate-x-1/2"
                      style={{ color: "#F3D9A4" }}
                      aria-hidden="true"
                    >
                      <Sparkles size={12} />
                    </motion.span>
                  )}
                </motion.button>
              );
            })}
          </div>
        </div>

        <p
          className="mt-4 flex items-center justify-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.18em]"
          style={{ color: theme.muted }}
          role="status"
        >
          <Heart size={11} fill="currentColor" style={{ color: "#E84A6F" }} />
          {remaining > 0 ? `${remaining} ${t("cover.roseCount", lang)}` : t("cover.roseDone", lang)}
        </p>
        <p className="mx-auto mt-2 max-w-[270px] text-[10px] leading-relaxed" style={{ color: theme.muted }}>
          {remaining === 0 ? t("cover.thanks", lang) : t("cover.roseHint", lang)}
        </p>

        <div className="mt-3 flex items-center justify-center gap-1.5">
          {BUDS.map((index) => (
            <span
              key={index}
              className="h-1.5 rounded-full transition-all duration-300"
              style={{
                width: bloomed.includes(index) ? 20 : 6,
                background: bloomed.includes(index) ? "#E2779A" : `${theme.accent}33`,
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
