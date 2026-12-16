"use client";

import { motion } from "framer-motion";
import { RotateCw, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { t } from "@/lib/i18n";
import { celebrate } from "@/lib/celebrate";
import { BIRTHDAY_LENGTH, playBirthdayPhrase, playMagic, playTick } from "@/lib/sfx";
import { GateShell, type GateProps } from "./gate";

export function WheelCover({ template, data, lang, onOpen, onSkip }: GateProps) {
  const { theme } = template;
  const segments =
    lang === "ru"
      ? ["Кино", "Кафе", "Прогулка", "Танцы", "Поездка", "Сюрприз"]
      : ["Kino", "Kafe", "Sayr", "Raqs", "Sayohat", "Syurpriz"];
  const colors = [theme.accent, theme.accentSoft, "#E9CF9A", theme.accent, "#F6E3C2", theme.accent];
  const [rotation, setRotation] = useState(0);
  const [spinning, setSpinning] = useState(false);
  const [result, setResult] = useState<number | null>(null);
  const timer = useRef<number | null>(null);
  const ticks = useRef<number[]>([]);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
      ticks.current.forEach((id) => window.clearTimeout(id));
    };
  }, []);

  const gradient = `conic-gradient(from -30deg, ${segments
    .map((_, index) => `${index % 2 === 0 ? "#C5A059" : "#E7D3AC"} ${index * 60}deg ${(index + 1) * 60}deg`)
    .join(", ")})`;

  const spin = () => {
    if (spinning) return;
    setSpinning(true);
    setResult(null);
    const selected = Math.floor(Math.random() * segments.length);
    const targetMod = (360 - (selected * 60 + 30) + 360) % 360;
    const base = rotation + 360 * 5;
    const currentMod = ((base % 360) + 360) % 360;
    const delta = ((targetMod - currentMod) % 360 + 360) % 360;
    setRotation(base + delta);
    // G'ildirak sekinlashgani sari chertkilar siyraklashadi
    ticks.current = Array.from({ length: 30 }, (_, i) => window.setTimeout(playTick, 4100 * Math.pow(i / 30, 2)));
    timer.current = window.setTimeout(() => {
      setSpinning(false);
      setResult(selected);
      playMagic();
      playBirthdayPhrase(0, BIRTHDAY_LENGTH);
      celebrate({ colors: [theme.accent, "#E2C98F", "#FAF7F2", "#E07A5F"], count: 70 });
    }, 4200);
  };

  return (
    <GateShell template={template} lang={lang} onSkip={onSkip}>
      <div className="w-full max-w-[350px] text-center">
        <p className="text-[9px] font-semibold uppercase tracking-[0.4em]" style={{ color: theme.accent }}>
          {data.eventTitle}
        </p>
        <h2 className="serif-display mt-2 text-[2rem] font-medium leading-tight" style={{ color: theme.ink }}>
          {t("cover.wheelTitle", lang)}
        </h2>

        <div className="relative mx-auto mt-8 h-[270px] w-[270px]">
          <div className="absolute left-1/2 top-[-10px] z-30 -translate-x-1/2">
            <div
              className="h-0 w-0 border-x-[10px] border-t-[18px] border-x-transparent"
              style={{ borderTopColor: theme.accent, filter: `drop-shadow(0 3px 4px rgba(0,0,0,0.2))` }}
            />
          </div>

          <motion.div
            className="absolute inset-0 rounded-full border-[6px]"
            style={{
              background: gradient,
              borderColor: "#FBF3E4",
              boxShadow: `0 26px 50px -24px rgba(53,37,26,0.6), inset 0 0 0 2px ${theme.accent}66`,
            }}
            animate={{ rotate: rotation }}
            transition={{ duration: spinning ? 4.1 : 0.4, ease: [0.12, 0.74, 0.18, 1] }}
          >
            {segments.map((segment, index) => {
              const angle = index * 60 + 30;
              return (
                <span
                  key={segment}
                  className="absolute left-1/2 top-1/2 text-[9px] font-bold uppercase tracking-[0.08em]"
                  style={{
                    transform: `translate(-50%,-50%) rotate(${angle}deg) translateY(-98px) rotate(${-angle}deg)`,
                    color: index % 2 === 0 ? "#FFF9EC" : "#5B3A1E",
                    textShadow: index % 2 === 0 ? "0 1px 3px rgba(80,50,20,0.3)" : "none",
                    width: 62,
                  }}
                >
                  {segment}
                </span>
              );
            })}
            <span className="absolute inset-[26%] rounded-full border border-white/50" />
          </motion.div>

          <button
            type="button"
            onClick={spin}
            disabled={spinning}
            className="absolute left-1/2 top-1/2 z-20 grid h-[78px] w-[78px] -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full border-4 text-center text-[9px] font-bold uppercase tracking-[0.1em] text-white transition hover:scale-105 active:scale-95 disabled:opacity-80"
            style={{ background: "radial-gradient(circle at 35% 30%, #5A3A2C, #35251A 70%)", borderColor: "#FBF3E4" }}
          >
            {spinning ? <RotateCw size={22} className="animate-spin" /> : <span className="leading-tight">{t("cover.wheelSpin", lang)}</span>}
          </button>
        </div>

        <div className="mt-5 min-h-[66px]">
          {result !== null ? (
            <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col items-center gap-3">
              <span className="rounded-full border px-4 py-1.5 text-[10px] uppercase tracking-[0.24em]" style={{ borderColor: `${theme.accent}55`, color: theme.accent, background: "rgba(255,255,255,0.5)" }}>
                {segments[result]}
              </span>
              <button
                type="button"
                onClick={onOpen}
                className="inline-flex items-center gap-2 rounded-full px-7 py-2.5 text-[11px] font-semibold uppercase tracking-[0.2em] text-white"
                style={{ background: theme.accent, boxShadow: `0 14px 40px -12px ${theme.glow}` }}
              >
                <Sparkles size={13} />
                {t("cover.open", lang)}
              </button>
            </motion.div>
          ) : (
            <p className="text-[10px] uppercase tracking-[0.24em]" style={{ color: theme.muted }}>
              {t("cover.wheelHint", lang)}
            </p>
          )}
        </div>
      </div>
    </GateShell>
  );
}
