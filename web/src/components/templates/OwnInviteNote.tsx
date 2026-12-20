"use client";

import { Eye } from "lucide-react";
import { t } from "@/lib/i18n";
import type { Lang, TemplateDef } from "@/lib/types";

/** Yuborgan odam o'zinikini ochganda javob maydoni o'rnida turadi. */
export function OwnInviteNote({ template, lang }: { template: TemplateDef; lang: Lang }) {
  const { theme } = template;
  return (
    <div className="rounded-[1.8rem] border p-5 text-center shadow-glass" style={{ background: theme.surface, borderColor: theme.border }}>
      <Eye size={22} className="mx-auto" style={{ color: theme.accent }} />
      <h3 className="serif-display mt-2 text-xl font-semibold" style={{ color: theme.ink }}>
        {t(template.greeting ? "own.greeting" : "own.invite", lang)}
      </h3>
      <p className="mt-2 text-[12px] leading-relaxed" style={{ color: theme.muted }}>{t("own.note", lang)}</p>
    </div>
  );
}
