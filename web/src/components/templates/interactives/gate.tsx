"use client";

import { ArrowRight } from "lucide-react";
import type { ReactNode } from "react";
import { AmbientOrbs } from "@/components/ui/AmbientOrbs";
import { AmbientParticles } from "@/components/templates/AmbientParticles";
import { Backdrop } from "@/components/templates/Backdrop";
import { MotifArt } from "@/components/templates/Decor";
import { cn } from "@/lib/cn";
import type { InvitationData, Lang, TemplateDef } from "@/lib/types";
import { t } from "@/lib/i18n";

export type GateProps = {
  template: TemplateDef;
  data: InvitationData;
  lang: Lang;
  onOpen: () => void;
  /** Pardalar ochila boshlaganda (qo'shiq shu paytda yangraydi). */
  onReveal?: () => void;
  /** Qo'shiqni sahna davomidayoq boshlash. */
  onMusic?: () => void;
  onSkip: () => void;
};

export function GateShell({
  template,
  lang,
  onSkip,
  children,
  className,
  contentClassName,
}: {
  template: TemplateDef;
  lang: Lang;
  onSkip: () => void;
  children: ReactNode;
  className?: string;
  contentClassName?: string;
}) {
  const { theme } = template;
  const romance = template.category === "romance";
  return (
    <div
      className={cn("absolute inset-0 z-50 overflow-hidden", className)}
      style={{ background: theme.background, color: theme.ink }}
      data-dark={theme.dark ? "true" : "false"}
    >
      <AmbientOrbs
        colors={[
          `radial-gradient(circle, ${theme.glow} 0%, transparent 70%)`,
          `radial-gradient(circle, ${theme.accent}33 0%, transparent 72%)`,
          `radial-gradient(circle, ${theme.accent}22 0%, transparent 70%)`,
        ]}
        opacity={0.5}
      />
      {(romance || template.backdrop) && <Backdrop template={template} compact />}
      {!template.backdrop && <AmbientParticles category={template.category} level={template.level} accent={theme.accent} />}
      <MotifArt motif={template.motif} theme={theme} opacity={romance ? 0.2 : 0.32} />
      <div className="relative z-10 flex h-full w-full flex-col">
        <div className="flex justify-end px-4 pb-1 pt-[calc(16px+var(--notch,0px))] sm:px-6">
          <button
            type="button"
            onClick={onSkip}
            className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] backdrop-blur-md transition hover:opacity-80"
            style={{
              borderColor: `${theme.accent}44`,
              background: theme.dark ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.5)",
              color: theme.dark ? "rgba(250,245,235,0.75)" : "rgba(60,46,38,0.7)",
            }}
          >
            {t("cover.skip", lang)}
            <ArrowRight size={11} />
          </button>
        </div>
        <div className={cn("flex flex-1 items-center justify-center px-5 pb-8 pt-2", contentClassName)}>{children}</div>
      </div>
    </div>
  );
}

export function GateMonogram({ template, className, size = 64 }: { template: TemplateDef; className?: string; size?: number }) {
  const { theme } = template;
  return (
    <div
      className={cn("grid place-items-center rounded-full border backdrop-blur-md", className)}
      style={{
        width: size,
        height: size,
        borderColor: `${theme.accent}66`,
        background: theme.dark ? "rgba(255,255,255,0.06)" : "rgba(255,255,255,0.45)",
        boxShadow: `0 0 36px ${theme.glow}`,
      }}
    >
      <span className="serif-display text-xl font-semibold tracking-[0.08em]" style={{ color: theme.accent }}>
        BD
      </span>
    </div>
  );
}
