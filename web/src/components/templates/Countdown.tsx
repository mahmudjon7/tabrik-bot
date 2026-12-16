"use client";

import { useEffect, useState } from "react";
import { countdownParts, parseEventDate } from "@/lib/format";
import { t } from "@/lib/i18n";
import type { Lang, TemplateTheme } from "@/lib/types";

const LABELS = [
  { key: "invite.days", uz: "kun", ru: "дней" },
  { key: "invite.hours", uz: "soat", ru: "часов" },
  { key: "invite.minutes", uz: "daqiga", ru: "минут" },
  { key: "invite.seconds", uz: "soniya", ru: "секунд" },
];

export function Countdown({ target, lang, theme, label }: { target: string; lang: Lang; theme: TemplateTheme; label?: string }) {
  const [parts, setParts] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0, done: false });

  useEffect(() => {
    const update = () => setParts(countdownParts(target));
    update();
    const interval = window.setInterval(update, 1000);
    return () => window.clearInterval(interval);
  }, [target]);

  const values = [parts.days, parts.hours, parts.minutes, parts.seconds];
  const year = parseEventDate(target).year;

  return (
    <div className="w-full">
      <div className="flex items-center justify-center gap-2">
        <span className="h-px w-8" style={{ background: `${theme.accent}55` }} />
        <p className="text-[9px] font-semibold uppercase tracking-[0.32em]" style={{ color: theme.accent }}>
          {label ?? t("invite.countdown", lang)}
        </p>
        <span className="h-px w-8" style={{ background: `${theme.accent}55` }} />
      </div>
      <div className="mt-4 grid grid-cols-4 gap-2">
        {values.map((value, index) => (
          <div
            key={index}
            className="rounded-2xl border px-1 py-3 text-center backdrop-blur-xl"
            style={{
              background: theme.dark ? "rgba(255,255,255,0.055)" : "rgba(255,255,255,0.55)",
              borderColor: theme.border,
            }}
          >
            <span className="serif-display block text-[1.75rem] font-semibold leading-none tabular-nums" style={{ color: theme.ink }}>
              {String(value).padStart(2, "0")}
            </span>
            <span className="mt-1.5 block text-[7.5px] font-semibold uppercase tracking-[0.18em]" style={{ color: theme.muted }}>
              {LABELS[index][lang]}
            </span>
          </div>
        ))}
      </div>
      {parts.done && (
        <p className="mt-3 text-center font-script text-xl" style={{ color: theme.accent }}>
          {lang === "ru" ? "Этот день наступил" : "Bu kun keldi"} · {year}
        </p>
      )}
    </div>
  );
}
