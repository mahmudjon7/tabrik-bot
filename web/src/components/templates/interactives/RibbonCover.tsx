"use client";

import { motion } from "framer-motion";
import { Gift, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { t } from "@/lib/i18n";
import { celebrate } from "@/lib/celebrate";
import { playBirthdayPhrase, playMagic, playPaper } from "@/lib/sfx";
import { GateShell, type GateProps } from "./gate";

export function RibbonCover({ template, data, lang, onOpen, onSkip }: GateProps) {
  const { theme } = template;
  const [untied, setUntied] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const untie = () => {
    if (untied) return;
    setUntied(true);
    playPaper();
    playMagic();
    playBirthdayPhrase(0, 12);
    celebrate({ colors: [theme.accent, "#E2C98F", "#FAF7F2", "#D98BA4"], count: 85 });
    timer.current = window.setTimeout(onOpen, 4200);
  };

  return (
    <GateShell template={template} lang={lang} onSkip={onSkip}>
      <div className="w-full max-w-[350px] text-center">
        <p className="text-[9px] font-semibold uppercase tracking-[0.4em]" style={{ color: theme.accent }}>
          {data.eventTitle}
        </p>
        <h2 className="serif-display mt-2 text-[2.3rem] font-medium leading-tight" style={{ color: theme.ink }}>
          {data.names}
        </h2>

        <div className="relative mx-auto mt-12 h-[300px] w-[280px] max-w-full" style={{ perspective: "1000px" }}>
          <motion.div
            className="absolute bottom-12 left-1/2 h-[196px] w-[252px] rounded-[12px] border"
            style={{
              x: "-50%",
              background: "linear-gradient(150deg,#FBF1EE 0%,#F3DCD8 52%,#E9C7C4 100%)",
              borderColor: `${theme.accent}44`,
              boxShadow: "0 30px 60px -30px rgba(74,28,36,0.5)",
            }}
            animate={untied ? { scale: [1, 1.03, 1] } : {}}
            transition={{ duration: 0.8 }}
          >
            <div className="absolute inset-0 rounded-[12px] opacity-50" style={{ background: "repeating-linear-gradient(45deg, rgba(176,90,106,0.09) 0 1px, transparent 1px 8px)" }} />
            <div className="absolute inset-x-7 top-10 text-center">
              <p className="text-[8px] uppercase tracking-[0.3em]" style={{ color: theme.accent }}>
                {t("invite.guest", lang)}
              </p>
              <p className="serif-display mt-2 text-xl leading-snug" style={{ color: theme.ink }}>
                {data.guestName}
              </p>
            </div>
          </motion.div>

          <motion.div
            className="absolute left-1/2 top-[116px] h-[74px] w-[282px] rounded-[10px] border"
            style={{
              x: "-50%",
              background: "linear-gradient(160deg,#F9E9E6,#EBCBC9)",
              borderColor: `${theme.accent}33`,
              boxShadow: "0 12px 24px -16px rgba(74,28,36,0.4)",
            }}
            animate={untied ? { y: -120, rotateZ: -8, opacity: 0 } : { y: 0 }}
            transition={{ duration: 1, delay: untied ? 0.2 : 0, ease: [0.65, 0, 0.3, 1] }}
          >
            <span className="absolute inset-x-0 top-0 h-2 rounded-t-[10px] bg-white/40" />
          </motion.div>

          <div className="absolute left-1/2 top-1/2 h-[196px] w-[252px] -translate-x-1/2 -translate-y-[18%]">
            <motion.span
              className="absolute left-1/2 top-0 h-full w-12 -translate-x-1/2 rounded-sm"
              style={{ background: `linear-gradient(90deg, ${theme.accent}bb, ${theme.accent}, ${theme.accent}bb)`, boxShadow: "0 6px 16px rgba(74,28,36,0.15)" }}
              animate={untied ? { x: -80, rotate: -14, opacity: 0 } : {}}
              transition={{ duration: 1.1 }}
            />
            <motion.span
              className="absolute left-0 top-[74px] h-11 w-full rounded-sm"
              style={{ background: `linear-gradient(180deg, ${theme.accent}bb, ${theme.accent}, ${theme.accent}bb)` }}
              animate={untied ? { y: 60, rotate: 9, opacity: 0 } : {}}
              transition={{ duration: 1.1, delay: 0.1 }}
            />
          </div>

          <motion.button
            type="button"
            onClick={untie}
            aria-label={t("cover.ribbonHint", lang)}
            className="absolute left-1/2 top-[92px] z-30 rounded-full outline-none focus-visible:ring-4 focus-visible:ring-white/40"
            style={{ x: "-50%" }}
            animate={untied ? { y: -40, rotate: 24, opacity: 0, scale: 0.7 } : { rotate: [0, 2, -2, 0] }}
            transition={untied ? { duration: 0.9 } : { duration: 5, repeat: Infinity, ease: "easeInOut" }}
          >
            <svg width="160" height="104" viewBox="0 0 160 104" fill="none" aria-hidden="true">
              <path d="M80 54 C 52 24, 12 20, 18 52 C 23 78, 60 74, 80 58 C 100 74, 137 78, 142 52 C 148 20, 108 24, 80 54 Z" fill={theme.accent} fillOpacity="0.9" stroke="#FAF7F2" strokeOpacity="0.35" strokeWidth="1" />
              <path d="M80 58 C 64 78, 54 92, 50 102 C 64 98, 76 80, 80 66 Z" fill={theme.accent} fillOpacity="0.75" />
              <path d="M80 58 C 96 78, 106 92, 110 102 C 96 98, 84 80, 80 66 Z" fill={theme.accent} fillOpacity="0.75" />
              <ellipse cx="80" cy="58" rx="15" ry="13" fill="#FAF7F2" fillOpacity="0.28" stroke="#FAF7F2" strokeOpacity="0.5" strokeWidth="1" />
            </svg>
          </motion.button>

          <div className="absolute inset-x-0 bottom-0 flex justify-center">
            <span className="inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.2em] backdrop-blur-md" style={{ borderColor: `${theme.accent}44`, color: theme.accent, background: "rgba(255,255,255,0.5)" }}>
              {untied ? <Sparkles size={12} /> : <Gift size={12} />}
              {untied ? t("cover.thanks", lang) : t("cover.ribbonTitle", lang)}
            </span>
          </div>
        </div>

        {untied ? (
          <button
            type="button"
            onClick={onOpen}
            className="mt-6 inline-flex items-center gap-2 rounded-full px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-white"
            style={{ background: theme.accent, boxShadow: `0 14px 40px -12px ${theme.glow}` }}
          >
            {t("cover.open", lang)}
          </button>
        ) : (
          <p className="mt-6 text-[10px] uppercase tracking-[0.24em]" style={{ color: theme.muted }}>
            {t("cover.ribbonHint", lang)}
          </p>
        )}
      </div>
    </GateShell>
  );
}
