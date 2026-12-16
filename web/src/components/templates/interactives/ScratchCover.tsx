"use client";

import { useState } from "react";
import { t } from "@/lib/i18n";
import { formatDateLong, formatTime } from "@/lib/format";
import { GateMonogram, GateShell, type GateProps } from "./gate";
import { ScratchCard } from "./ScratchCard";

export function ScratchCover({ template, data, lang, onOpen, onSkip }: GateProps) {
  const { theme } = template;
  const [revealed, setRevealed] = useState(false);

  return (
    <GateShell template={template} lang={lang} onSkip={onSkip}>
      <div className="w-full max-w-[390px] text-center">
        <GateMonogram template={template} size={54} />
        <p className="mt-5 text-[9px] font-semibold uppercase tracking-[0.4em]" style={{ color: theme.accent }}>
          {template.greeting ? (lang === "ru" ? "Для вас" : "Siz uchun") : t("cover.revealDate", lang)}
        </p>
        <h2 className="serif-display mt-2 text-3xl font-medium" style={{ color: theme.ink }}>
          {data.names}
        </h2>
        <p className="mx-auto mt-2 max-w-[280px] text-xs leading-relaxed" style={{ color: theme.muted }}>
          {data.eventTitle}
        </p>

        <div className="mt-6">
          <ScratchCard
            heightClass="h-[300px]"
            accent={theme.accent}
            dark={theme.dark}
            label={t("cover.scratch", lang)}
            hint={t("cover.scratchHint", lang)}
            onReveal={() => setRevealed(true)}
          >
            <div className="flex h-full flex-col items-center justify-center gap-2">
              <span className="text-[9px] uppercase tracking-[0.35em]" style={{ color: theme.accent }}>
                {template.greeting ? data.eventTitle : t("invite.saveDate", lang)}
              </span>
              <span className="serif-display text-[2.1rem] font-semibold leading-tight" style={{ color: theme.ink }}>
                {formatDateLong(data.date, lang)}
              </span>
              <span className="text-sm font-medium" style={{ color: theme.accent }}>
                {template.greeting ? data.names : formatTime(data.date)}
              </span>
              <span className="mt-1 text-xs" style={{ color: theme.muted }}>
                {data.venue}
              </span>
              <span className="mt-3 h-px w-14" style={{ background: `${theme.accent}66` }} />
              <span className="mt-2 font-script text-2xl" style={{ color: theme.accent }}>
                {data.hostLine}
              </span>
            </div>
          </ScratchCard>
        </div>

        {revealed && (
          <button
            type="button"
            onClick={onOpen}
            className="mt-6 inline-flex items-center gap-2 rounded-full px-7 py-3 text-[11px] font-semibold uppercase tracking-[0.2em] text-white transition hover:opacity-90"
            style={{ background: theme.accent, boxShadow: `0 14px 40px -12px ${theme.glow}` }}
          >
            {t("cover.open", lang)}
          </button>
        )}
      </div>
    </GateShell>
  );
}
