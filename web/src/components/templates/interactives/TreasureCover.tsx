"use client";

import { motion } from "framer-motion";
import { Lock, Sparkles, Unlock } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { t } from "@/lib/i18n";
import { celebrate } from "@/lib/celebrate";
import { formatShortDate } from "@/lib/format";
import { GateShell, type GateProps } from "./gate";

export function TreasureCover({ template, data, lang, onOpen, onSkip }: GateProps) {
  const { theme } = template;
  const [opened, setOpened] = useState(false);
  const firedRef = useRef(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const open = () => {
    if (opened) return;
    setOpened(true);
    if (!firedRef.current) {
      firedRef.current = true;
      celebrate({ colors: [theme.accent, "#E2C98F", "#FAF7F2", "#A37F3B"], count: 100, origin: { x: 0.5, y: 0.55 } });
    }
    timer.current = window.setTimeout(() => {
      /* keep the scroll visible — the explicit button continues the journey */
    }, 800);
  };

  return (
    <GateShell template={template} lang={lang} onSkip={onSkip}>
      <div className="w-full max-w-[370px] text-center">
        <p className="text-[9px] font-semibold uppercase tracking-[0.4em]" style={{ color: theme.accent }}>
          {t("cover.treasureTitle", lang)}
        </p>
        <h2 className="serif-display mt-2 text-[2.1rem] font-medium leading-tight" style={{ color: theme.ink }}>
          {data.names}
        </h2>

        <div className="relative mx-auto mt-8 h-[300px] w-[300px] max-w-full" style={{ perspective: "1100px" }}>
          <div
            className="absolute inset-x-0 bottom-8 h-24 rounded-[50%] blur-xl"
            style={{ background: opened ? theme.glow : "rgba(0,0,0,0.25)", opacity: opened ? 0.8 : 0.3, transition: "all 1s" }}
          />

          <motion.div
            className="absolute inset-x-0 bottom-12 z-10"
            animate={opened ? { y: -26, opacity: 1 } : { y: 0, opacity: 0.35 }}
            transition={{ duration: 0.8, delay: 0.3 }}
          >
            <div
              className="mx-auto w-[240px] rounded-md border px-5 py-6"
              style={{
                background: "linear-gradient(160deg,#FBF0D8 0%,#F1E0BC 60%,#E6CFA4 100%)",
                borderColor: `${theme.accent}66`,
                boxShadow: "0 20px 40px -18px rgba(0,0,0,0.5)",
                transform: opened ? "translateY(-40px)" : "none",
              }}
            >
              <p className="text-[8px] uppercase tracking-[0.32em]" style={{ color: theme.accent }}>
                {data.eventTitle}
              </p>
              <p className="serif-display mt-2 text-2xl leading-tight" style={{ color: "#3A2A18" }}>
                {data.guestName}
              </p>
              <p className="mt-2 text-[10px] uppercase tracking-[0.2em]" style={{ color: "rgba(58,42,24,0.6)" }}>
                {[formatShortDate(data.date, lang), data.venue.split(",")[0]].filter(Boolean).join(" · ")}
              </p>
            </div>
          </motion.div>

          <div className="absolute inset-x-0 bottom-10 z-20">
            <div
              className="mx-auto h-[130px] w-[252px] rounded-b-xl border-x border-b"
              style={{
                background: "linear-gradient(160deg,#5A3A1E 0%,#3D2612 55%,#2A1A0C 100%)",
                borderColor: "#7A5428",
                boxShadow: "0 24px 40px -20px rgba(0,0,0,0.65), inset 0 2px 0 rgba(255,220,160,0.18)",
              }}
            >
              <div className="absolute inset-x-0 top-0 h-4 bg-[#1F130A]/80" />
              <div className="mx-auto mt-6 flex w-[200px] justify-between">
                {[0, 1, 2].map((index) => (
                  <span key={index} className="h-[92px] w-2 rounded-sm bg-gradient-to-b from-[#D9B872] to-[#8F6528] opacity-70" />
                ))}
              </div>
              <div className="absolute inset-x-4 bottom-3 flex justify-center gap-1.5">
                <span className="h-1.5 w-10 rounded-full bg-[#C5A059]/50" />
                <span className="h-1.5 w-4 rounded-full bg-[#C5A059]/30" />
              </div>
            </div>
          </div>

          <motion.div
            className="absolute inset-x-0 bottom-[146px] z-30 origin-bottom"
            animate={opened ? { rotateX: -112, y: -8 } : { rotateX: 0 }}
            transition={{ duration: 1.1, ease: [0.6, 0, 0.3, 1] }}
            style={{ transformStyle: "preserve-3d" }}
          >
            <svg width="264" height="96" viewBox="0 0 264 96" className="mx-auto overflow-visible" aria-hidden="true">
              <defs>
                <linearGradient id="lidGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor="#7A512A" />
                  <stop offset="55%" stopColor="#4A2F16" />
                  <stop offset="100%" stopColor="#2E1C0C" />
                </linearGradient>
              </defs>
              <path d="M0 94 L0 56 Q0 6 132 6 Q264 6 264 56 L264 94 Z" fill="url(#lidGrad)" stroke="#9A6E33" strokeWidth="2" />
              <path d="M0 64 Q132 30 264 64" stroke="#C5A059" strokeWidth="1.2" fill="none" opacity="0.55" />
              <path d="M18 94 L18 62 Q18 20 132 20 Q246 20 246 62 L246 94" stroke="#C5A059" strokeWidth="1" fill="none" opacity="0.35" />
              <rect x="104" y="62" width="56" height="24" rx="4" fill="#2A1A0C" stroke="#C5A059" strokeWidth="1" opacity="0.75" />
            </svg>
          </motion.div>

          <motion.button
            type="button"
            onClick={open}
            aria-label={t("cover.treasureHint", lang)}
            className="absolute bottom-[126px] left-1/2 z-40 grid h-14 w-14 -translate-x-1/2 place-items-center rounded-full border-2 text-[#2A1A0C] outline-none focus-visible:ring-4 focus-visible:ring-white/25"
            style={{
              borderColor: "#E8D2A0",
              background: "radial-gradient(circle at 35% 30%, #F0D69B, #C5A059 55%, #8F6528 100%)",
              boxShadow: "0 10px 26px -8px rgba(0,0,0,0.65)",
            }}
            animate={opened ? { y: -30, opacity: 0, scale: 0.7 } : { y: 0 }}
            transition={{ duration: 0.6 }}
          >
            {opened ? <Unlock size={20} /> : <Lock size={20} />}
          </motion.button>
        </div>

        <div className="mt-1">
          {opened ? (
            <button
              type="button"
              onClick={onOpen}
              className="inline-flex items-center gap-2 rounded-full px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-[#2A1A0C]"
              style={{ background: theme.accent, boxShadow: `0 14px 40px -12px ${theme.glow}` }}
            >
              <Sparkles size={13} />
              {t("cover.open", lang)}
            </button>
          ) : (
            <p className="text-[10px] uppercase tracking-[0.24em]" style={{ color: theme.muted }}>
              {t("cover.treasureHint", lang)}
            </p>
          )}
        </div>
      </div>
    </GateShell>
  );
}
