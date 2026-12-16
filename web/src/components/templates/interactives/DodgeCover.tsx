"use client";

import { motion } from "framer-motion";
import { Heart, Sparkles } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { t } from "@/lib/i18n";
import { fireHeartConfetti } from "@/lib/celebrate";
import { playPopSound, playStep } from "@/lib/sfx";
import { GateShell, type GateProps } from "./gate";

// iPhone emojilari rasm qilib qo'yilgan: har qanday telefonda bir xil ko'rinadi
const emoji = (code: string) => `/emoji/${code}.webp`;
/** "Yo'q" har bosilganda navbatdagi gap va unga mos yuz. */
const REACTIONS = [
  ["cover.dodgeFun1", "1f97a"],
  ["cover.dodgeFun2", "1f914"],
  ["cover.dodgeFun3", "1f61c"],
  ["cover.dodgeFun4", "1f60f"],
  ["cover.dodgeFun5", "1f494"],
  ["cover.dodgeFun6", "1f62d"],
  ["cover.dodgeFun7", "1f64f"],
  ["cover.dodgeFun8", "1f648"],
] as const;

export function DodgeCover({ template, data, lang, onOpen, onSkip }: GateProps) {
  const { theme } = template;
  const [offset, setOffset] = useState({ x: 0, y: 0, rotate: 0 });
  const [dodges, setDodges] = useState(0);
  const [accepted, setAccepted] = useState(false);
  const areaRef = useRef<HTMLDivElement | null>(null);
  const timer = useRef<number | null>(null);
  const last = useRef(0);

  useEffect(() => {
    REACTIONS.forEach(([, code]) => { new Image().src = emoji(code); });
  }, []);

  useEffect(() => {
    return () => {
      if (timer.current) window.clearTimeout(timer.current);
    };
  }, []);

  const dodge = () => {
    // Bitta bosish hover, fokus va klik bo'lib uch marta sanalmasin
    const now = Date.now();
    if (accepted || now - last.current < 350) return;
    last.current = now;
    playStep(dodges);
    const width = areaRef.current?.clientWidth ?? 300;
    const maxX = Math.min(90, width / 3);
    const x = -maxX + Math.random() * (maxX + 24);
    setOffset({
      x,
      // Chapga qochsa "Ha" tugmasining tepasidan o'tadi, ustini yopmaydi
      y: x < 8 ? -54 : (Math.random() * 2 - 1) * 46,
      rotate: (Math.random() * 2 - 1) * 14,
    });
    setDodges((value) => value + 1);
  };

  const [funKey, funEmoji] = REACTIONS[Math.max(0, dodges - 1) % REACTIONS.length];

  const accept = () => {
    if (accepted) return;
    setAccepted(true);
    playPopSound();
    fireHeartConfetti([theme.accent, "#D98BA4", theme.accent]);
    timer.current = window.setTimeout(onOpen, 1800);
  };

  return (
    <GateShell template={template} lang={lang} onSkip={onSkip}>
      <div ref={areaRef} className="relative w-full max-w-[360px] text-center">
        <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full border" style={{ borderColor: `${theme.accent}55`, background: "rgba(255,255,255,0.5)" }}>
          <img src={emoji("2764")} alt="" draggable={false} className="h-11 w-11 animate-pulseSoft select-none" style={{ filter: "drop-shadow(0 5px 8px rgba(190,20,40,.3))" }} />
        </div>

        <p className="mt-6 font-script text-3xl" style={{ color: theme.accent }}>
          {data.names}
        </p>
        <h2 className="serif-display mt-3 text-[2rem] font-medium leading-[1.12]" style={{ color: theme.ink }}>
          {accepted ? t("cover.thanks", lang) : t("cover.dodgeTitle", lang)}
        </h2>

        <div className="relative mt-10 min-h-[170px]">
          {/* "Yo'q" bosilganda atrofga uchadigan emojilar */}
          {dodges > 0 && !accepted && (
            <div key={dodges} className="pointer-events-none absolute left-1/2 top-6 z-10" aria-hidden="true">
              {Array.from({ length: 9 }, (_, i) => {
                const angle = -Math.PI * (0.08 + (i / 8) * 0.84);
                const reach = 110 + ((i * 47) % 70);
                return (
                  <motion.img
                    key={i}
                    src={emoji(funEmoji)}
                    alt=""
                    className="absolute -ml-4 -mt-4 h-8 w-8 max-w-none"
                    initial={{ x: 0, y: 0, scale: 0.2, opacity: 1 }}
                    animate={{ x: Math.cos(angle) * reach, y: [0, Math.sin(angle) * reach, Math.sin(angle) * reach + 90], scale: [0.2, 1.1, 0.8], rotate: (i % 2 ? 1 : -1) * 50, opacity: [1, 1, 0] }}
                    transition={{ duration: 1.5, ease: "easeOut" }}
                  />
                );
              })}
            </div>
          )}
          <div className="flex flex-wrap items-center justify-center gap-3">
            <button
              type="button"
              onClick={accept}
              className="inline-flex min-w-[132px] items-center justify-center gap-2 rounded-full px-7 py-3.5 text-sm font-semibold text-white transition hover:scale-[1.03] active:scale-95"
              style={{ background: theme.accent, boxShadow: `0 18px 40px -16px ${theme.glow}` }}
            >
              <Heart size={15} fill="currentColor" />
              {t("cover.dodgeYes", lang)}
            </button>
            <motion.button
              type="button"
              onPointerEnter={dodge}
              onFocus={dodge}
              onClick={(event) => {
                event.preventDefault();
                dodge();
              }}
              animate={{ x: offset.x, y: offset.y, rotate: offset.rotate, opacity: accepted ? 0 : 1, scale: Math.max(0.72, 1 - dodges * 0.035) }}
              transition={{ type: "spring", stiffness: 260, damping: 18 }}
              className="inline-flex min-w-[92px] items-center justify-center rounded-full border px-5 py-3 text-sm font-medium backdrop-blur-md"
              style={{ borderColor: `${theme.accent}44`, background: "rgba(255,255,255,0.55)", color: theme.muted }}
            >
              {t("cover.dodgeNo", lang)}
            </motion.button>
          </div>
          {dodges > 0 && !accepted && (
            <p className="mt-6 flex items-center justify-center gap-2 text-[15px] font-semibold" style={{ color: theme.accent }} aria-live="polite">
              {t(funKey, lang)}
              <motion.img key={dodges} src={emoji(funEmoji)} alt="" className="h-7 w-7" initial={{ scale: 0.3, rotate: -25 }} animate={{ scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 420, damping: 12 }} />
            </p>
          )}
          {dodges > 4 && !accepted && (
            <button
              type="button"
              onClick={accept}
              className="mt-4 inline-flex items-center gap-1.5 rounded-full border px-4 py-1.5 text-[10px] uppercase tracking-[0.2em]"
              style={{ borderColor: `${theme.accent}55`, color: theme.accent }}
            >
              <Sparkles size={11} /> {t("cover.dodgeYes", lang)}
            </button>
          )}
        </div>

        {accepted && (
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            animate={{ opacity: 1, y: 0 }}
            className="mt-8 rounded-2xl border px-5 py-4 backdrop-blur-xl"
            style={{ borderColor: `${theme.accent}33`, background: "rgba(255,255,255,0.45)" }}
          >
            <p className="text-[9px] uppercase tracking-[0.3em]" style={{ color: theme.accent }}>
              {data.eventTitle}
            </p>
            {template.category !== "romance" && data.venue && (
              <p className="mt-2 text-sm font-semibold" style={{ color: theme.ink }}>
                {data.venue}
              </p>
            )}
            <p className="mt-1 text-xs" style={{ color: theme.muted }}>
              {data.message.slice(0, 100)}
            </p>
          </motion.div>
        )}

        <p className="mt-8 text-[10px] uppercase tracking-[0.25em]" style={{ color: theme.muted }}>
          {t("cover.tap", lang)}
        </p>
      </div>
    </GateShell>
  );
}
