"use client";

import { motion } from "framer-motion";
import { ArrowRight, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { AmbientOrbs } from "@/components/ui/AmbientOrbs";
import { MotifArt } from "@/components/templates/Decor";
import { t } from "@/lib/i18n";
import { formatShortDate } from "@/lib/format";
import { celebrate } from "@/lib/celebrate";
import type { GateProps } from "./gate";

export function CurtainCover({ template, data, lang, onOpen, onSkip }: GateProps) {
  const { theme } = template;
  const [opening, setOpening] = useState(false);
  const timer = useRef<number | null>(null);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const open = () => {
    if (opening) return;
    setOpening(true);
    celebrate({ colors: [theme.accent, "#E2C98F", "#FAF7F2", "#D98BA4"], count: 80 });
    timer.current = window.setTimeout(onOpen, 1500);
  };

  return (
    <div className="absolute inset-0 z-50 overflow-hidden" style={{ background: theme.background, color: theme.ink }}>
      <AmbientOrbs colors={[`radial-gradient(circle, ${theme.glow} 0%, transparent 70%)`, `radial-gradient(circle, ${theme.accent}22 0%, transparent 70%)`]} opacity={0.45} />
      <MotifArt motif="curtain" theme={theme} opacity={0.24} />

      {template.gallery?.cover && (
        <div className="absolute inset-0 z-10 overflow-hidden" aria-hidden="true">
          <img
            src={template.gallery.cover}
            alt=""
            className="ken-burns h-full w-full object-cover"
            style={{ objectPosition: template.gallery.focus ?? "50% 30%" }}
          />
          <div className="photo-scrim absolute inset-0" />
        </div>
      )}

      <motion.div
        className="absolute inset-y-0 left-0 z-20 w-[53%] origin-left"
        style={{
          background:
            "repeating-linear-gradient(90deg, #3c0b13 0px, #671c2a 26px, #4a0f1a 48px, #2a070d 74px)",
          boxShadow: "inset -40px 0 80px rgba(0,0,0,0.55), 8px 0 30px rgba(0,0,0,0.35)",
        }}
        animate={opening ? { x: "-103%" } : { x: "0%" }}
        transition={{ duration: 1.5, ease: [0.7, 0, 0.25, 1] }}
      >
        <div className="absolute inset-y-0 right-0 w-3 bg-gradient-to-r from-transparent via-champagne/60 to-champagne/25" />
        <div className="absolute inset-y-0 right-0 w-14 bg-gradient-to-l from-black/45 to-transparent" />
        <div className="absolute left-0 top-0 h-24 w-full bg-gradient-to-b from-champagne/25 to-transparent" />
      </motion.div>

      <motion.div
        className="absolute inset-y-0 right-0 z-20 w-[53%] origin-right"
        style={{
          background:
            "repeating-linear-gradient(270deg, #3c0b13 0px, #671c2a 26px, #4a0f1a 48px, #2a070d 74px)",
          boxShadow: "inset 40px 0 80px rgba(0,0,0,0.55), -8px 0 30px rgba(0,0,0,0.35)",
        }}
        animate={opening ? { x: "103%" } : { x: "0%" }}
        transition={{ duration: 1.5, ease: [0.7, 0, 0.25, 1] }}
      >
        <div className="absolute inset-y-0 left-0 w-3 bg-gradient-to-l from-transparent via-champagne/60 to-champagne/25" />
        <div className="absolute inset-y-0 left-0 w-14 bg-gradient-to-r from-black/45 to-transparent" />
        <div className="absolute right-0 top-0 h-24 w-full bg-gradient-to-b from-champagne/25 to-transparent" />
      </motion.div>

      <div className="pointer-events-none absolute inset-x-0 top-0 z-30 flex justify-center">
        <div className="h-16 w-[92%] rounded-b-[60%] border-b border-champagne/40 bg-gradient-to-b from-[#5b1622] to-[#360b12] shadow-[0_12px_40px_rgba(0,0,0,0.5)]">
          <div className="mt-4 flex justify-center gap-3">
            {[0, 1, 2, 3, 4].map((index) => (
              <span key={index} className="h-6 w-2 rounded-full bg-gradient-to-b from-champagne to-champagne-deep opacity-70" />
            ))}
          </div>
        </div>
      </div>

      <motion.div
        className="relative z-30 flex h-full flex-col items-center justify-center px-8 text-center"
        animate={opening ? { opacity: 0, y: -20 } : { opacity: 1, y: 0 }}
        transition={{ duration: 0.7 }}
      >
        <p className="text-[9px] font-semibold uppercase tracking-[0.42em] text-champagne/80">BlissDay · Teatro</p>
        <div className="mt-5 h-px w-16 bg-champagne/40" />
        <p className="mt-5 font-script text-3xl text-champagne-light">{data.eventTitle || template.demo.eventTitle}</p>
        <h2 className="serif-display mt-2 text-[2.6rem] font-medium leading-[1.05] text-ivory drop-shadow-[0_4px_24px_rgba(0,0,0,0.5)] sm:text-5xl">
          {data.names}
        </h2>
        <p className="mt-3 text-[10px] uppercase tracking-[0.34em] text-ivory/60">
          {[formatShortDate(data.date, lang), data.venue.split(",")[0]].filter(Boolean).join(" · ")}
        </p>
        <button
          type="button"
          onClick={open}
          className="group mt-9 inline-flex items-center gap-2.5 rounded-full border border-champagne/60 bg-white/10 px-6 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-ivory backdrop-blur-xl transition hover:bg-white/20"
        >
          <Sparkles size={14} className="text-champagne-light" />
          {t("cover.curtains", lang)}
        </button>
        <p className="mt-4 text-[10px] italic text-ivory/45">{t("cover.tap", lang)}</p>
      </motion.div>

      <button
        type="button"
        onClick={onSkip}
        className="absolute right-4 top-4 z-40 inline-flex items-center gap-1.5 rounded-full border border-champagne/30 bg-black/25 px-3 py-1.5 text-[10px] uppercase tracking-[0.16em] text-ivory/70 backdrop-blur-md"
      >
        {t("cover.skip", lang)} <ArrowRight size={11} />
      </button>
    </div>
  );
}
