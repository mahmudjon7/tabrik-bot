"use client";

import { ArrowLeft, Compass, Eye, Sparkles } from "lucide-react";
import Link from "next/link";
import { goBack, useCanGoBack } from "@/shims/router";
import { useSearchParams } from "next/navigation";
import { useMemo } from "react";
import { useLang } from "@/components/providers/LanguageProvider";
import { AmbientOrbs } from "@/components/ui/AmbientOrbs";
import { LangSwitch } from "@/components/ui/LangSwitch";
import { Logo } from "@/components/ui/Logo";
import { InvitationExperience } from "@/components/templates/InvitationExperience";
import { PhoneFrame } from "@/components/templates/PhoneFrame";
import { decodeInvitation } from "@/lib/share";
import { demoData, getTemplate } from "@/lib/templatesData";
import type { InvitationData, TemplateDef } from "@/lib/types";

type ResolvedInvite = { template: TemplateDef; data: InvitationData };

export function GuestInviteShell() {
  const { lang, t } = useLang();
  const searchParams = useSearchParams();
  const encoded = searchParams.get("d");
  const templateParam = searchParams.get("t");

  const shared = useMemo(() => (encoded ? decodeInvitation(encoded) : null), [encoded]);

  const resolved = useMemo<ResolvedInvite | null>(() => {
    if (encoded) {
      if (!shared) return null;
      const template = getTemplate(shared.templateId);
      if (!template) return null;
      return { template, data: shared.data };
    }

    const template = getTemplate(templateParam);
    if (!template) return null;
    return { template, data: demoData(template, lang) };
  }, [encoded, shared, templateParam, lang]);

  if (!resolved) {
    return (
      <div className="relative flex min-h-[100dvh] items-center justify-center overflow-hidden bg-ivory px-4 py-10">
        <AmbientOrbs tone="warm" opacity={0.55} />
        <div className="absolute right-4 top-4 z-20">
          <LangSwitch />
        </div>

        <div className="relative z-10 w-full max-w-md text-center">
          <div className="flex justify-center">
            <Logo />
          </div>
          <div className="mt-6 rounded-[2rem] border border-champagne/35 bg-white/70 p-7 shadow-glass backdrop-blur-2xl sm:p-8">
            <span className="mx-auto grid h-14 w-14 place-items-center rounded-full border border-champagne/40 bg-champagne/10 text-champagne-deep">
              <Compass size={24} />
            </span>
            <p className="mt-5 text-[8.5px] font-bold uppercase tracking-[0.28em] text-champagne-deep">BlissDay</p>
            <h1 className="serif-display mt-2 text-[2rem] font-medium leading-tight text-burgundy-deep">
              {t("invite.notFound")}
            </h1>
            <p className="mt-2 text-[12px] leading-relaxed text-burgundy/55">{t("invite.notFoundDesc")}</p>
            <div className="mt-6 flex flex-col gap-2 sm:flex-row">
              <Link
                href="/templates"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full bg-burgundy px-5 py-3 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-ivory transition hover:bg-burgundy-light"
              >
                <Sparkles size={13} />
                {t("nav.templates")}
              </Link>
              <Link
                href="/"
                className="inline-flex flex-1 items-center justify-center gap-2 rounded-full border border-champagne/40 bg-white/60 px-5 py-3 text-[10.5px] font-semibold uppercase tracking-[0.1em] text-burgundy/65 transition hover:bg-white"
              >
                <ArrowLeft size={13} />
                {t("notfound.home")}
              </Link>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const { template, data } = resolved;
  const templateName = lang === "ru" ? template.nameRu : template.name;
  // Birthday invitations are filled in once by the host; the guest view is strictly read-only.
  const readOnly = template.greeting || template.category === "birthday";
  const canBack = useCanGoBack();

  return (
    <div
      className="invite-stage relative h-[100dvh] w-full overflow-hidden bg-[#15100e] lg:flex lg:items-center lg:justify-center lg:py-6"
      data-readonly={readOnly ? "true" : "false"}
    >
      <AmbientOrbs tone="warm" opacity={0.34} />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{ background: "radial-gradient(ellipse at 50% 0%, rgba(197,160,89,0.13) 0%, transparent 55%)" }}
      />

      <div className="absolute left-5 top-5 z-[80] hidden items-center gap-2.5 rounded-full border border-champagne/30 bg-white/75 px-3 py-2 text-burgundy-deep shadow-glass backdrop-blur-2xl lg:flex">
        <Link href="/" aria-label="BlissDay" className="inline-flex">
          <Logo compact />
        </Link>
        <span className="h-6 w-px bg-burgundy/10" />
        <span className="max-w-[170px] truncate text-[10px] font-semibold">{templateName}</span>
        {readOnly && (
          <>
            <span className="h-6 w-px bg-burgundy/10" />
            <span className="inline-flex items-center gap-1 rounded-full border border-champagne/45 bg-champagne/10 px-2 py-1 text-[8px] font-bold uppercase tracking-[0.12em] text-champagne-deep">
              <Eye size={10} /> {t("invite.readOnly")}
            </span>
          </>
        )}
      </div>

      <div className="absolute right-5 top-5 z-[80] hidden lg:block">
        <LangSwitch dark />
      </div>

      {canBack && (
        <button
          type="button"
          onClick={() => goBack("/templates")}
          aria-label={lang === "ru" ? "Назад" : "Orqaga"}
          className="absolute bottom-[max(1rem,env(safe-area-inset-bottom))] left-4 z-[90] grid h-11 w-11 place-items-center rounded-full border border-white/25 bg-black/45 text-white shadow-lg backdrop-blur-xl transition active:scale-95 lg:left-5 lg:top-[4.6rem] lg:bottom-auto lg:border-champagne/30 lg:bg-white/75 lg:text-burgundy"
        >
          <ArrowLeft size={17} />
        </button>
      )}

      <PhoneFrame className="h-full w-full lg:h-[min(844px,92dvh)] lg:w-[400px]">
        <div className="h-full w-full lg:[--notch:34px]">
          <InvitationExperience
            template={template}
            data={data}
            lang={lang}
            mode="guest"
            showMusic
            className="h-full"
          />
        </div>
      </PhoneFrame>

      <p className="pointer-events-none absolute bottom-4 left-1/2 z-[80] hidden -translate-x-1/2 items-center gap-1.5 text-[8px] uppercase tracking-[0.24em] text-ivory/30 lg:flex">
        <Sparkles size={9} className="text-champagne/70" />
        {t("invite.powered")}
      </p>
    </div>
  );
}
