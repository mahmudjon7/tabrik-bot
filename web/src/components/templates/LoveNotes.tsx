"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Check, Heart, Mail, Sparkles } from "lucide-react";
import { useState } from "react";
import { fireHeartConfetti } from "@/lib/celebrate";
import { t } from "@/lib/i18n";
import { playChimeSound } from "@/lib/sfx";
import type { Lang, TemplateDef } from "@/lib/types";

const NOTES = ["game.note1", "game.note2", "game.note3"];

function SealedEnvelope({ accent, dark }: { accent: string; dark: boolean }) {
  return (
    <span
      className="relative block h-11 w-14 shrink-0 overflow-hidden rounded-[0.6rem] border shadow-sm"
      style={{
        borderColor: `${accent}66`,
        background: dark
          ? "linear-gradient(160deg, rgba(255,255,255,0.14), rgba(255,255,255,0.05))"
          : "linear-gradient(160deg, #fffdf9, #f8ecdc)",
      }}
      aria-hidden="true"
    >
      <svg viewBox="0 0 48 40" className="h-full w-full">
        <path d="M0 1 L24 21 L48 1" fill="none" stroke={accent} strokeWidth="1.6" opacity="0.8" />
        <path d="M0 40 L17 21" stroke={accent} strokeWidth="1.2" opacity="0.5" />
        <path d="M48 40 L31 21" stroke={accent} strokeWidth="1.2" opacity="0.5" />
      </svg>
      <span
        className="absolute left-1/2 top-1/2 grid h-5 w-5 -translate-x-1/2 -translate-y-1/2 place-items-center rounded-full text-white shadow"
        style={{ background: "radial-gradient(circle at 35% 30%, #E0607E, #B0334F 70%, #7E1F36)" }}
      >
        <Heart size={9} fill="currentColor" />
      </span>
    </span>
  );
}

/**
 * Three sealed love letters for romance invitations. Each envelope opens on tap and
 * reveals a sweet note; opening all three triggers a heart celebration.
 */
export function LoveNotes({ template, lang }: { template: TemplateDef; lang: Lang }) {
  const { theme } = template;
  const [opened, setOpened] = useState<number[]>([]);
  const openedCount = opened.length;
  const allOpened = openedCount === NOTES.length;

  const openNote = (index: number) => {
    if (opened.includes(index)) return;
    const next = [...opened, index];
    setOpened(next);
    playChimeSound();
    if (next.length === NOTES.length) {
      fireHeartConfetti([theme.accent, "#F26D8C", "#F6A6B8", "#FFE3EA", "#FAF7F2"]);
      window.setTimeout(() => fireHeartConfetti([theme.accent, "#E84A6F", "#FFE3EA"]), 420);
    }
  };

  return (
    <div
      className="relative overflow-hidden rounded-[1.8rem] border p-5 shadow-glass backdrop-blur-2xl"
      style={{ background: theme.surface, borderColor: theme.border, color: theme.ink }}
      data-love-notes="true"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -left-12 -top-10 h-32 w-32 rounded-full blur-2xl"
        style={{ background: "rgba(242,109,140,0.2)" }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-12 -right-10 h-36 w-36 rounded-full blur-2xl"
        style={{ background: `${theme.accent}2e` }}
      />

      <div className="relative text-center">
        <span
          className="mx-auto grid h-10 w-10 place-items-center rounded-full border"
          style={{
            borderColor: `${theme.accent}66`,
            background: theme.surfaceStrong,
            color: theme.accent,
            boxShadow: `0 0 26px ${theme.glow}`,
          }}
        >
          <Mail size={16} />
        </span>
        <p className="mt-2.5 text-[8px] font-semibold uppercase tracking-[0.34em]" style={{ color: theme.accent }}>
          {t("game.notesEyebrow", lang)}
        </p>
        <h3 className="serif-display mt-1.5 text-[1.35rem] font-semibold leading-tight" style={{ color: theme.ink }}>
          {t("game.notesTitle", lang)}
        </h3>
        <p className="mx-auto mt-1.5 max-w-[300px] text-[10px] leading-relaxed" style={{ color: theme.muted }}>
          {t("game.notesDesc", lang)}
        </p>
      </div>

      <div className="relative mt-4 space-y-2">
        {NOTES.map((noteKey, index) => {
          const isOpen = opened.includes(index);
          return (
            <div
              key={noteKey}
              className="overflow-hidden rounded-2xl border transition-colors duration-300"
              style={{
                borderColor: isOpen ? `${theme.accent}88` : theme.border,
                background: isOpen ? theme.accentSoft : theme.dark ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.45)",
              }}
              data-note={index + 1}
              data-open={isOpen ? "true" : "false"}
            >
              <AnimatePresence initial={false} mode="wait">
                {isOpen ? (
                  <motion.div
                    key="open"
                    initial={{ opacity: 0, y: 10 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
                    className="px-4 py-3.5"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span
                        className="inline-flex items-center gap-1.5 text-[8px] font-semibold uppercase tracking-[0.26em]"
                        style={{ color: theme.accent }}
                      >
                        <Mail size={10} /> {String(index + 1).padStart(2, "0")}
                      </span>
                      <span
                        className="inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[7.5px] font-semibold uppercase tracking-[0.14em]"
                        style={{ borderColor: `${theme.accent}55`, color: theme.accent }}
                      >
                        <Check size={8} /> {t("game.opened", lang)}
                      </span>
                    </div>
                    <p
                      className="serif-display mt-2 text-[1.02rem] italic leading-relaxed"
                      style={{ color: theme.ink }}
                    >
                      “{t(noteKey, lang)}”
                    </p>
                  </motion.div>
                ) : (
                  <motion.button
                    key="closed"
                    type="button"
                    onClick={() => openNote(index)}
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="group flex w-full items-center gap-3 px-3.5 py-3 text-left outline-none transition hover:opacity-90 focus-visible:ring-2 focus-visible:ring-champagne"
                    aria-label={`${t("game.open", lang)} ${index + 1}`}
                  >
                    <SealedEnvelope accent={theme.accent} dark={theme.dark} />
                    <span className="min-w-0 flex-1">
                      <span
                        className="block text-[8px] font-semibold uppercase tracking-[0.26em]"
                        style={{ color: theme.accent }}
                      >
                        {lang === "ru" ? "Письмо" : "Xat"} {String(index + 1).padStart(2, "0")}
                      </span>
                      <span className="mt-0.5 block text-[10.5px] font-medium" style={{ color: theme.muted }}>
                        {t("game.notesDesc", lang).split("—")[0].trim()}
                      </span>
                    </span>
                    <span
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-full border px-3 py-1.5 text-[8px] font-bold uppercase tracking-[0.14em] transition group-hover:scale-[1.03]"
                      style={{
                        borderColor: `${theme.accent}66`,
                        color: theme.accent,
                        background: theme.surfaceStrong,
                      }}
                    >
                      <Heart size={9} fill="currentColor" />
                      {t("game.open", lang)}
                    </span>
                  </motion.button>
                )}
              </AnimatePresence>
            </div>
          );
        })}
      </div>

      <div className="relative mt-4 flex flex-col items-center gap-2">
        <div className="flex items-center gap-1.5">
          {NOTES.map((key, index) => (
            <span
              key={key}
              className="h-1.5 rounded-full transition-all duration-300"
              style={{
                width: opened.includes(index) ? 18 : 6,
                background: opened.includes(index) ? theme.accent : `${theme.accent}3a`,
              }}
            />
          ))}
        </div>
        {allOpened ? (
          <motion.p
            initial={{ opacity: 0, y: 6 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-1.5 text-center text-[9.5px] font-semibold"
            style={{ color: theme.accent }}
            role="status"
          >
            <Sparkles size={10} />
            {t("game.allOpened", lang)}
          </motion.p>
        ) : (
          <p className="text-[8.5px] uppercase tracking-[0.2em]" style={{ color: theme.muted }}>
            {openedCount} / {NOTES.length}
          </p>
        )}
      </div>
    </div>
  );
}
