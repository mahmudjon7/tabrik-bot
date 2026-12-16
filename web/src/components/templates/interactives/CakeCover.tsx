"use client";

import { motion } from "framer-motion";
import { Sparkles, Wind } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { t } from "@/lib/i18n";
import { celebrate } from "@/lib/celebrate";
import { BIRTHDAY_LENGTH, playBirthdayPhrase, playBlow, playMagic } from "@/lib/sfx";
import { GateShell, type GateProps } from "./gate";
import { cn } from "@/lib/cn";

export function CakeCover({ template, data, lang, onOpen, onSkip }: GateProps) {
  const { theme } = template;
  const candleCount = 5;
  const [lit, setLit] = useState<boolean[]>(Array(candleCount).fill(true));
  const firedRef = useRef(false);
  const allOut = lit.every((value) => !value);

  useEffect(() => {
    if (allOut && !firedRef.current) {
      firedRef.current = true;
      playMagic();
      playBirthdayPhrase(0, BIRTHDAY_LENGTH);
      celebrate({ colors: [theme.accent, "#E2C98F", "#FAF7F2", "#D98BA4"], count: 110 });
    }
  }, [allOut, theme.accent]);

  const blow = (index: number) => {
    if (lit[index]) playBlow();
    setLit((current) => current.map((value, i) => (i === index ? false : value)));
  };

  const blowAll = () => {
    playBlow();
    setLit(Array(candleCount).fill(false));
  };

  return (
    <GateShell template={template} lang={lang} onSkip={onSkip}>
      {/* Shamlar yonib turganda xona qorong'i, ular o'chsa yorishadi */}
      <motion.div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-20"
        initial={false}
        animate={{ opacity: lit.filter(Boolean).length * 0.1 }}
        transition={{ duration: 0.8 }}
        style={{ background: "radial-gradient(circle at 50% 46%, rgba(255,190,90,.12) 0, rgba(60,20,30,.2) 24%, rgba(40,14,30,.9) 78%)" }}
      />
      <div className="w-full max-w-[360px] text-center">
        <p className="text-[9px] font-semibold uppercase tracking-[0.4em]" style={{ color: theme.accent }}>
          {data.eventTitle}
        </p>
        <h2 className="serif-display mt-2 text-[2.5rem] font-medium leading-none" style={{ color: theme.ink }}>
          {data.names}
        </h2>
        <p className="mt-2 text-[11px] uppercase tracking-[0.26em]" style={{ color: theme.muted }}>
          {allOut ? t("cover.cakeDone", lang) : t("cover.cakeTitle", lang)}
        </p>

        <div className="relative mx-auto mt-10 h-[286px] w-[290px] max-w-full">
          <div className="absolute bottom-2 left-1/2 h-5 w-[250px] -translate-x-1/2 rounded-[50%] bg-black/10 blur-[2px]" />

          {[0, 1, 2, 3, 4].map((index) => (
            <div
              key={index}
              className="absolute z-30"
              style={{ left: `${30 + index * 13}%`, top: 22 + Math.abs(index - 2) * 4 }}
            >
              <button
                type="button"
                onClick={() => blow(index)}
                aria-label={`${index + 1} ${t("cover.cakeHint", lang)}`}
                className="group relative block h-16 w-6 outline-none"
              >
                <span className="absolute bottom-0 left-1/2 h-11 w-[5px] -translate-x-1/2 rounded-full bg-gradient-to-b from-[#F7E7D0] to-[#D9BF9E] shadow-sm" />
                <span className="absolute bottom-10 left-1/2 h-2 w-[5px] -translate-x-1/2 rounded-sm bg-[#C5A059]/50" />
                {lit[index] ? (
                  <span
                    className="absolute bottom-[3.15rem] left-1/2 h-4 w-2.5 -translate-x-1/2 rounded-[50%_50%_45%_45%]"
                    style={{
                      background: "radial-gradient(circle at 50% 70%, #FFF3C4 0%, #F6C15B 45%, #E87A3A 100%)",
                      boxShadow: "0 0 12px rgba(246,193,91,0.9), 0 0 26px rgba(232,122,58,0.35)",
                      animation: "soft-float 1.1s ease-in-out infinite",
                    }}
                  />
                ) : (
                  <motion.span
                    className="absolute bottom-[3.05rem] left-1/2 h-4 w-4 -translate-x-1/2 rounded-full bg-neutral-400/30 blur-[3px]"
                    initial={{ opacity: 0.7, y: 0, scale: 0.6 }}
                    animate={{ opacity: 0, y: -30, scale: 1.5 }}
                    transition={{ duration: 1.4 }}
                  />
                )}
              </button>
            </div>
          ))}

          <div className="absolute bottom-14 left-1/2 h-[92px] w-[196px] -translate-x-1/2 rounded-[18px_18px_14px_14px] border border-white/40" style={{ background: `linear-gradient(160deg,#FDF4E8,${theme.accentSoft},#F3DEC8)`, boxShadow: "0 16px 30px -18px rgba(80,40,30,0.35)" }}>
            <span className="absolute -top-2 left-0 h-5 w-full rounded-[50%] bg-[#FFF9F0]" style={{ boxShadow: "0 4px 6px rgba(120,70,60,0.08)" }} />
            <div className="absolute inset-x-0 top-2 flex justify-around px-3">
              {[0, 1, 2, 3, 4, 5, 6].map((index) => (
                <span key={index} className="h-4 w-2 rounded-b-full bg-[#FFF9F0]" style={{ height: 10 + (index % 3) * 4 }} />
              ))}
            </div>
            <p className="serif-display absolute inset-x-0 bottom-4 text-center text-lg" style={{ color: theme.accent }}>
              {data.names.split(/[&]/)[0].trim()}
            </p>
          </div>

          <div className="absolute bottom-4 left-1/2 h-[74px] w-[250px] -translate-x-1/2 rounded-[20px_20px_16px_16px] border border-white/40" style={{ background: "linear-gradient(160deg,#F8E4E4,#EFC9CC 60%,#E7B5BB)", boxShadow: "0 20px 36px -20px rgba(80,40,40,0.4)" }}>
            <span className="absolute -top-2 left-0 h-6 w-full rounded-[50%] bg-[#FFF9F4]" />
            <div className="absolute inset-x-0 top-3 flex justify-around px-4">
              {[0, 1, 2, 3, 4, 5, 6, 7, 8].map((index) => (
                <span key={index} className="w-2 rounded-b-full bg-[#FFF9F4]" style={{ height: 12 + (index % 4) * 4 }} />
              ))}
            </div>
            <div className="absolute inset-x-0 bottom-3 flex justify-center gap-1.5">
              {[0, 1, 2, 3, 4].map((index) => (
                <span key={index} className="h-2 w-2 rounded-full bg-white/70" />
              ))}
            </div>
          </div>
        </div>

        <div className="mt-1 flex flex-wrap items-center justify-center gap-2">
          {!allOut && (
            <button
              type="button"
              onClick={blowAll}
              className={cn("inline-flex items-center gap-2 rounded-full border px-4 py-2 text-[10px] font-semibold uppercase tracking-[0.18em]")}
              style={{ borderColor: `${theme.accent}55`, color: theme.accent, background: "rgba(255,255,255,0.45)" }}
            >
              <Wind size={12} /> {t("cover.cakeBlow", lang)}
            </button>
          )}
          {allOut && (
            <motion.button
              type="button"
              onClick={onOpen}
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: 1, scale: 1 }}
              className="inline-flex items-center gap-2 rounded-full px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-white"
              style={{ background: theme.accent, boxShadow: `0 14px 40px -12px ${theme.glow}` }}
            >
              <Sparkles size={13} />
              {t("cover.open", lang)}
            </motion.button>
          )}
        </div>
        <p className="mt-4 text-[10px] uppercase tracking-[0.24em]" style={{ color: theme.muted }}>
          {t("cover.cakeHint", lang)}
        </p>
      </div>
    </GateShell>
  );
}
