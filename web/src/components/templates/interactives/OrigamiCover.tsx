"use client";

import { motion } from "framer-motion";
import { Layers, Sparkles } from "lucide-react";
import { useState } from "react";
import { t } from "@/lib/i18n";
import { celebrate } from "@/lib/celebrate";
import { playBirthdayPhrase, playPaper } from "@/lib/sfx";
import { formatShortDate } from "@/lib/format";
import { GateShell, type GateProps } from "./gate";

export function OrigamiCover({ template, data, lang, onOpen, onSkip }: GateProps) {
  const { theme } = template;
  const [step, setStep] = useState(0);
  const total = 3;

  const advance = () => {
    if (step >= total) {
      onOpen();
      return;
    }
    const next = step + 1;
    playPaper();
    playBirthdayPhrase(...([[0, 6], [6, 6], [12, 13]] as [number, number][])[step]);
    setStep(next);
    if (next === total) {
      celebrate({ colors: [theme.accent, "#E2C98F", "#FAF7F2", "#D98BA6"], count: 70 });
    }
  };

  return (
    <GateShell template={template} lang={lang} onSkip={onSkip}>
      <div className="w-full max-w-[350px] text-center">
        <p className="text-[9px] font-semibold uppercase tracking-[0.4em]" style={{ color: theme.accent }}>
          {t("cover.origamiTitle", lang)}
        </p>
        <h2 className="serif-display mt-2 text-[1.8rem] font-medium leading-tight" style={{ color: theme.ink }}>
          {data.names}
        </h2>

        <div className="relative mx-auto mt-8 h-[330px] w-[290px] max-w-full" style={{ perspective: "1300px" }}>
          <div
            className="absolute inset-0 overflow-hidden rounded-[14px] border"
            style={{
              background: "linear-gradient(155deg,#FFFDF8 0%,#F6EDDF 60%,#EDDFCC 100%)",
              borderColor: `${theme.accent}44`,
              boxShadow: "0 30px 60px -32px rgba(46,42,38,0.55)",
            }}
          >
            <div className="absolute inset-0" style={{ background: "repeating-linear-gradient(135deg, rgba(217,139,106,0.05) 0 1px, transparent 1px 12px)" }} />
            <div className="absolute inset-0 flex flex-col items-center justify-center px-7">
              <span className="text-[8px] uppercase tracking-[0.34em]" style={{ color: theme.accent }}>
                {data.eventTitle}
              </span>
              <span className="serif-display mt-3 text-[2rem] leading-[1.05]" style={{ color: theme.ink }}>
                {data.names}
              </span>
              <span className="mt-3 h-px w-14" style={{ background: `${theme.accent}66` }} />
              <span className="mt-3 text-[10px] uppercase tracking-[0.22em]" style={{ color: theme.muted }}>
                {[formatShortDate(data.date, lang), data.venue.split(",")[0]].filter(Boolean).join(" · ")}
              </span>
              <span className="mt-5 text-[10px] uppercase tracking-[0.26em]" style={{ color: theme.accent }}>
                {data.guestName}
              </span>
            </div>
          </div>

          {[0, 1, 2].map((panel) => {
            const opened = step > panel;
            return (
              <motion.div
                key={panel}
                className="absolute inset-0 overflow-hidden rounded-[14px] border"
                style={{
                  background: `linear-gradient(${140 + panel * 12}deg, #FFFCF5 0%, ${panel % 2 ? "#F2E6D5" : "#F8EFE2"} 55%, #EADCC8 100%)`,
                  borderColor: `${theme.accent}33`,
                  transformOrigin: "left center",
                  zIndex: 30 - panel,
                  boxShadow: "0 18px 40px -26px rgba(46,42,38,0.5)",
                }}
                animate={opened ? { rotateY: -118, x: -28, opacity: 0.15 } : { rotateY: 0, x: 0, opacity: 1 }}
                transition={{ duration: 1, ease: [0.65, 0, 0.3, 1] }}
              >
                <div className="absolute inset-0 flex flex-col items-center justify-center gap-3">
                  <span
                    className="grid h-14 w-14 place-items-center rounded-full border"
                    style={{ borderColor: `${theme.accent}55`, color: theme.accent, background: "rgba(255,255,255,0.55)" }}
                  >
                    <Layers size={22} />
                  </span>
                  <span className="text-[9px] uppercase tracking-[0.3em]" style={{ color: theme.muted }}>
                    {panel + 1} / {total}
                  </span>
                </div>
                <div className="absolute inset-x-0 top-1/2 h-px" style={{ background: `${theme.accent}22` }} />
                <div className="absolute inset-y-0 left-1/2 w-px" style={{ background: `${theme.accent}22` }} />
                <div
                  className="absolute inset-0"
                  style={{ background: "linear-gradient(120deg, transparent 48%, rgba(255,255,255,0.55) 50%, transparent 52%)" }}
                />
              </motion.div>
            );
          })}
        </div>

        <div className="mt-6 flex flex-col items-center gap-2">
          <button
            type="button"
            onClick={advance}
            className="inline-flex items-center gap-2 rounded-full px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-white"
            style={{ background: theme.accent, boxShadow: `0 14px 40px -12px ${theme.glow}` }}
          >
            {step >= total ? <Sparkles size={13} /> : <Layers size={13} />}
            {step >= total ? t("cover.open", lang) : t("cover.origamiOpen", lang)}
          </button>
          <div className="mt-1 flex items-center gap-1.5">
            {[0, 1, 2, 3].map((dot) => (
              <span
                key={dot}
                className="h-1.5 rounded-full transition-all"
                style={{ width: dot === step ? 18 : 6, background: dot <= step ? theme.accent : `${theme.accent}33` }}
              />
            ))}
          </div>
          <p className="mt-1 text-[10px] uppercase tracking-[0.24em]" style={{ color: theme.muted }}>
            {t("cover.origamiHint", lang)}
          </p>
        </div>
      </div>
    </GateShell>
  );
}
