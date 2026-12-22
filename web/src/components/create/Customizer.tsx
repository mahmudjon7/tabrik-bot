"use client";

import {
  ArrowLeft,
  Check,
  Eye,
  Loader2,
  Palette,
  PenLine,
  Play,
  Share2,
  Sparkles,
  X,
} from "lucide-react";
import Link from "next/link";
import { goBack } from "@/shims/router";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { useLang } from "@/components/providers/LanguageProvider";
import { EditorPanel, type UpdateField } from "@/components/create/EditorPanel";
import { BackgroundPicker } from "@/components/create/BackgroundPicker";
import { ShareModal } from "@/components/create/ShareModal";
import { InvitationExperience } from "@/components/templates/InvitationExperience";
import { PhoneFrame } from "@/components/templates/PhoneFrame";
import { AmbientOrbs } from "@/components/ui/AmbientOrbs";
import { LangSwitch } from "@/components/ui/LangSwitch";
import { Logo } from "@/components/ui/Logo";
import { greetingTexts, isReadyText, voiceOf } from "@/lib/greetings";
import { CATEGORY_LABELS, LEVEL_LABELS, tl } from "@/lib/i18n";
import { MUSIC_TRACKS } from "@/lib/musicTracks";
import { isExactPlace } from "@/legacy/lib/coords";
import { demoData } from "@/lib/templatesData";
import { draftStorageKey, sanitizeAudience, sanitizeBg, sanitizePhoto, sanitizePhotos } from "@/lib/share";
import { cn } from "@/lib/cn";
import type { InvitationData, TemplateDef } from "@/lib/types";

type SaveState = "idle" | "saving" | "saved" | "error";

function asString(value: unknown, fallback: string, max: number): string {
  return typeof value === "string" ? value.slice(0, max) : fallback;
}

/** Merge a locally saved draft with the template demo so stale or partial data never breaks the preview. */
function sanitizeDraft(raw: unknown, template: TemplateDef): InvitationData {
  const base = demoData(template, "uz");
  if (!raw || typeof raw !== "object") return base;
  const source = raw as Record<string, unknown>;

  const schedule = Array.isArray(source.schedule)
    ? source.schedule.slice(0, 14).map((item, index) => {
        const entry = (item && typeof item === "object" ? item : {}) as Record<string, unknown>;
        return {
          id: asString(entry.id, `s-${index}`, 40),
          time: asString(entry.time, "", 20),
          title: asString(entry.title, "", 120),
          note: asString(entry.note, "", 160),
        };
      })
    : base.schedule;

  const requestedTrack = asString(source.trackId, base.trackId, 60);
  const trackId = MUSIC_TRACKS.some((track) => track.id === requestedTrack) ? requestedTrack : base.trackId;

  const mapUrl = asString(source.mapUrl, "", 800);

  return {
    eventTitle: asString(source.eventTitle, base.eventTitle, 120),
    names: asString(source.names, base.names, 120),
    guestName: asString(source.guestName, base.guestName, 120),
    date: asString(source.date, base.date, 40),
    venue: asString(source.venue, base.venue, 200),
    mapUrl: isExactPlace(mapUrl) ? mapUrl : "", // eski qoralamadagi taxminiy joy tashlanadi
    message: asString(source.message, base.message, 1200),
    schedule,
    trackId,
    dressCode: asString(source.dressCode, base.dressCode, 160),
    hostLine: asString(source.hostLine, base.hostLine, 160),
    photos: sanitizePhotos(source.photos),
    coverPhoto: sanitizePhoto(source.coverPhoto) ?? undefined,
    audience: sanitizeAudience(source.audience) ?? base.audience,
    bg: sanitizeBg(source.bg),
  };
}

export function Customizer({ template }: { template: TemplateDef }) {
  const { lang, t } = useLang();
  const [data, setData] = useState<InvitationData>(() => demoData(template, "uz"));
  const [ready, setReady] = useState(false);
  const [saveState, setSaveState] = useState<SaveState>("idle");
  const [shareOpen, setShareOpen] = useState(false);
  const [tab, setTab] = useState<"edit" | "preview">("edit");
  const [bgOpen, setBgOpen] = useState(false);
  const [gateRun, setGateRun] = useState(0);
  const touched = useRef(false);
  const demoLanguage = useRef(lang);

  const templateName = lang === "ru" ? template.nameRu : template.name;
  const category = tl(CATEGORY_LABELS[template.category], lang);
  const level = tl(LEVEL_LABELS[template.level], lang);

  // Restore a local draft once on mount. The preview must never gate in editor mode.
  useEffect(() => {
    let restored: InvitationData | null = null;
    try {
      const raw = window.localStorage.getItem(draftStorageKey(template.id));
      if (raw) restored = sanitizeDraft(JSON.parse(raw), template);
    } catch {
      restored = null;
    }
    if (restored) {
      touched.current = true;
      setData(restored);
    }
    setReady(true);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [template.id]);

  // A stored RU preference is applied after the first paint. If the guest has not typed
  // anything yet, keep the demo copy in the selected language.
  useEffect(() => {
    if (!ready || touched.current || demoLanguage.current === lang) return;
    demoLanguage.current = lang;
    setData(demoData(template, lang));
  }, [ready, lang, template]);

  // Debounced local draft saving.
  useEffect(() => {
    if (!ready) return;
    setSaveState("saving");
    const timer = window.setTimeout(() => {
      try {
        window.localStorage.setItem(draftStorageKey(template.id), JSON.stringify(data));
        setSaveState("saved");
      } catch {
        setSaveState("error");
      }
    }, 420);
    return () => window.clearTimeout(timer);
  }, [data, ready, template.id]);

  const update = useCallback(<K extends keyof InvitationData,>(key: K, value: InvitationData[K]) => {
    touched.current = true;
    setData((current) => {
      const next = { ...current, [key]: value };
      // Foydalanuvchi matnni o'zi yozmagan bo'lsa, tabrik yangi ismga moslanadi.
      if (key === "names" && template.greeting) {
        const voice = voiceOf(template);
        if (isReadyText(current.message, voice, current.names)) next.message = greetingTexts(voice, next.names, lang)[0];
      }
      return next;
    });
  }, [lang, template]);

  const reset = useCallback(() => {
    touched.current = false;
    demoLanguage.current = lang;
    setData(demoData(template, lang));
    try {
      window.localStorage.removeItem(draftStorageKey(template.id));
    } catch {
      /* storage may be unavailable */
    }
    setSaveState("saved");
  }, [lang, template]);

  const preview = useMemo(
    () => (
      <InvitationExperience
        key={gateRun}
        template={template}
        data={data}
        lang={lang}
        mode={gateRun > 0 ? "guest" : "preview"}
        showMusic
        className="h-full"
      />
    ),
    [template, data, lang, gateRun],
  );

  const saveLabel =
    saveState === "saving"
      ? lang === "ru"
        ? "Сохранение…"
        : "Saqlanmoqda…"
      : saveState === "error"
        ? lang === "ru"
          ? "Не сохранено"
          : "Saqlanmadi"
        : t("create.saved");

  return (
    <div className="relative flex h-[100dvh] flex-col overflow-hidden bg-ivory">
      <AmbientOrbs tone="warm" opacity={0.34} />

      <header className="relative z-40 shrink-0 border-b border-champagne/25 bg-white/70 backdrop-blur-2xl">
        <div className="mx-auto flex w-full max-w-[1680px] items-center gap-2 px-3 py-2.5 sm:px-5">
          <Link
            href="/templates"
            onClick={(event) => { event.preventDefault(); goBack("/templates"); }}
            aria-label={t("create.back")}
            className="grid h-9 w-9 shrink-0 place-items-center rounded-full border border-champagne/30 bg-white/60 text-burgundy/65 transition hover:bg-white hover:text-burgundy"
          >
            <ArrowLeft size={15} />
          </Link>

          <Link href="/" className="hidden shrink-0 sm:inline-flex" aria-label="BlissDay">
            <Logo />
          </Link>
          <Link href="/" className="shrink-0 sm:hidden" aria-label="BlissDay">
            <Logo compact />
          </Link>

          <div className="ml-1 hidden min-w-0 border-l border-burgundy/10 pl-3 sm:block">
            <p className="truncate text-[11px] font-semibold text-burgundy-deep">{templateName}</p>
            <p className="mt-0.5 truncate text-[8.5px] text-burgundy/45">
              {category} · {level}
            </p>
          </div>

          <div className="ml-auto flex shrink-0 items-center gap-1.5 sm:gap-2">
            <span
              className={cn(
                "hidden items-center gap-1.5 rounded-full border px-2.5 py-1 text-[8px] font-semibold uppercase tracking-[0.12em] md:inline-flex",
                saveState === "error"
                  ? "border-[#C0392B]/30 bg-[#C0392B]/8 text-[#C0392B]/75"
                  : "border-champagne/30 bg-champagne/8 text-champagne-deep",
              )}
              aria-live="polite"
            >
              {saveState === "saving" ? (
                <Loader2 size={10} className="animate-spin" />
              ) : saveState === "error" ? (
                <span className="h-1.5 w-1.5 rounded-full bg-[#C0392B]" />
              ) : (
                <Check size={10} />
              )}
              {saveLabel}
            </span>

            <span className="hidden items-center gap-1 rounded-full border border-champagne/30 bg-white/65 px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.12em] text-champagne-deep lg:inline-flex">
              <Sparkles size={9} />
              {t("common.free")}
            </span>

            <LangSwitch />
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              className="inline-flex items-center gap-1.5 rounded-full bg-burgundy px-3 py-2 text-[9.5px] font-semibold uppercase tracking-[0.08em] text-ivory shadow-[0_12px_26px_-14px_rgba(74,28,36,0.75)] transition hover:bg-burgundy-light sm:px-4"
            >
              <Share2 size={13} />
              <span className="hidden sm:inline">{t("common.share")}</span>
            </button>
          </div>
        </div>
      </header>

      <div className="relative z-10 flex min-h-0 flex-1 flex-col">
        <div className="shrink-0 px-3 py-2 lg:hidden">
          <div className="mx-auto flex w-full max-w-[520px] items-center gap-2 rounded-2xl border border-champagne/25 bg-white/80 p-1.5 shadow-glass backdrop-blur-2xl">
            <div className="grid flex-1 grid-cols-2 gap-1 rounded-full border border-champagne/20 bg-white/60 p-0.5">
              <button
                type="button"
                onClick={() => setTab("edit")}
                aria-pressed={tab === "edit"}
                className={cn(
                  "inline-flex items-center justify-center gap-1.5 rounded-full px-2 py-1.5 text-[9px] font-semibold uppercase tracking-[0.08em] transition",
                  tab === "edit" ? "bg-burgundy text-ivory shadow-sm" : "text-burgundy/50",
                )}
              >
                <PenLine size={11} />
                {t("create.mobileEditor")}
              </button>
              <button
                type="button"
                onClick={() => setTab("preview")}
                aria-pressed={tab === "preview"}
                className={cn(
                  "inline-flex items-center justify-center gap-1.5 rounded-full px-2 py-1.5 text-[9px] font-semibold uppercase tracking-[0.08em] transition",
                  tab === "preview" ? "bg-burgundy text-ivory shadow-sm" : "text-burgundy/50",
                )}
              >
                <Eye size={11} />
                {t("create.mobilePreview")}
              </button>
            </div>
            <span
              className={cn(
                "grid h-7 w-7 shrink-0 place-items-center rounded-full border",
                saveState === "error"
                  ? "border-[#C0392B]/25 bg-[#C0392B]/8 text-[#C0392B]/70"
                  : "border-champagne/30 bg-champagne/8 text-champagne-deep",
              )}
              aria-live="polite"
              title={saveLabel}
            >
              {saveState === "saving" ? <Loader2 size={11} className="animate-spin" /> : <Check size={11} />}
            </span>
            <button
              type="button"
              onClick={() => setShareOpen(true)}
              aria-label={t("common.share")}
              className="grid h-7 w-7 shrink-0 place-items-center rounded-full bg-burgundy text-ivory"
            >
              <Share2 size={12} />
            </button>
          </div>
        </div>

        <div className="mx-auto flex min-h-0 w-full max-w-[1680px] flex-1 flex-col lg:grid lg:grid-cols-[minmax(360px,420px)_1fr]">
          <aside
            className={cn(
              "thin-scroll h-full min-h-0 overflow-y-auto bg-white/35 px-3 py-3 sm:px-4 lg:block lg:border-r lg:border-champagne/20 lg:py-4",
              tab === "edit" ? "block" : "hidden",
            )}
          >
            <div className="mx-auto w-full max-w-[520px] lg:max-w-[430px]">
              <EditorPanel template={template} data={data} update={update} onReset={reset} />
            </div>
          </aside>

          <section
            className={cn(
              "relative h-full min-h-0 flex-col px-0 py-0 lg:flex lg:items-center lg:justify-center lg:gap-4 lg:px-6 lg:py-5",
              tab === "preview" ? "flex" : "hidden",
            )}
          >
            <div className="hidden w-full max-w-[430px] items-center justify-between gap-3 lg:flex">
              <span className="inline-flex items-center gap-1.5 rounded-full border border-champagne/30 bg-white/60 px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.16em] text-champagne-deep backdrop-blur-md">
                <span className="h-1.5 w-1.5 animate-pulseSoft rounded-full bg-champagne" />
                {t("create.live")}
              </span>
              <span className="truncate text-[8.5px] uppercase tracking-[0.14em] text-burgundy/35">
                {t("create.previewNote")}
              </span>
            </div>

            <div className="flex w-full max-w-[520px] shrink-0 gap-2 self-center px-3 pb-2 lg:max-w-[390px] lg:px-0 lg:pb-0">
              <button type="button" onClick={() => setBgOpen((value) => !value)} aria-expanded={bgOpen} className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-champagne/50 bg-white/85 px-2 py-2.5 text-[12px] font-semibold text-burgundy-deep shadow-sm transition hover:bg-white">
                <Palette size={13} /> {lang === "ru" ? "Сменить фон" : "Fonni o'zgartirish"}
              </button>
              <button type="button" onClick={() => { setBgOpen(false); setGateRun((value) => value + 1); }} className="inline-flex flex-1 items-center justify-center gap-1.5 whitespace-nowrap rounded-full border border-champagne/50 bg-white/85 px-2 py-2.5 text-[12px] font-semibold text-burgundy-deep shadow-sm transition hover:bg-white">
                <Play size={12} /> {lang === "ru" ? "Показать открытие" : "Ochilishini ko'rish"}
              </button>
            </div>

            <div className="phone-adaptive flex min-h-0 w-full flex-1 items-stretch justify-center lg:flex-none lg:items-center">
              <PhoneFrame className="h-full w-full lg:h-[min(760px,calc(100dvh-262px))] lg:w-[368px] xl:w-[390px]">
                <div className="relative h-full w-full lg:[--notch:34px]">
                  {preview}
                  {bgOpen && (
                    <div className="thin-scroll absolute inset-x-0 bottom-0 z-[70] max-h-[56%] overflow-y-auto rounded-t-3xl border-t border-champagne/40 bg-[#fdfaf4] p-4 shadow-[0_-20px_50px_-20px_rgba(0,0,0,.5)]">
                      <div className="mb-3 flex items-center justify-between">
                        <p className="text-[13px] font-semibold text-burgundy-deep">{lang === "ru" ? "Фон приглашения" : "Taklifnoma foni"}</p>
                        <button type="button" onClick={() => setBgOpen(false)} aria-label={t("common.close")} className="grid h-8 w-8 place-items-center rounded-full bg-burgundy/10 text-burgundy"><X size={15} /></button>
                      </div>
                      <BackgroundPicker template={template} value={data.bg} onChange={(value) => update("bg", value)} />
                    </div>
                  )}
                </div>
              </PhoneFrame>
            </div>

            <div className="hidden max-w-[430px] flex-col items-center gap-2 text-center lg:flex">
              <p className="inline-flex items-center gap-1.5 text-[8.5px] uppercase tracking-[0.16em] text-burgundy/40">
                <PenLine size={10} className="text-champagne-deep" />
                {t("catalog.liveTitle")} · {data.names || "—"}
              </p>
              <button
                type="button"
                onClick={() => setShareOpen(true)}
                className="inline-flex items-center gap-1.5 rounded-full border border-champagne/35 bg-white/60 px-3.5 py-1.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-burgundy/60 backdrop-blur-md transition hover:bg-white"
              >
                <Share2 size={11} />
                {t("create.share")}
              </button>
            </div>
          </section>
        </div>
      </div>

      <ShareModal
        open={shareOpen}
        onClose={() => setShareOpen(false)}
        templateId={template.id}
        data={data}
        onPlace={(url) => update("mapUrl", url)}
      />
    </div>
  );
}
