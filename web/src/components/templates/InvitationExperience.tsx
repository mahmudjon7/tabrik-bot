"use client";

import { AnimatePresence, motion, useScroll, useTransform } from "framer-motion";
import {
  ChevronDown,
  Clock,
  MapPin,
  Music2,
  Navigation,
  Sparkles,
  Star,
} from "lucide-react";
import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { AmbientOrbs } from "@/components/ui/AmbientOrbs";
import { AudioPlayer } from "@/components/ui/AudioPlayer";
import { AmbientParticles } from "@/components/templates/AmbientParticles";
import { DatePlanner } from "@/components/templates/DatePlanner";
import { Backdrop } from "@/components/templates/Backdrop";
import { LoveNotes } from "@/components/templates/LoveNotes";
import { OpeningBurst } from "@/components/templates/OpeningBurst";
import { MotifArt, MotifDivider } from "@/components/templates/Decor";
import { SectionReveal, TemplateEngine } from "@/components/templates/engines";
import { Countdown } from "@/components/templates/Countdown";
import { RsvpForm } from "@/components/templates/RsvpForm";
import { BirthdayMagic, TapSparkles, WishSky, moodOf } from "@/components/templates/story/birthday";
import { StarCard, StarJourney } from "@/components/templates/story/stars";
import { CoverGate } from "@/components/templates/interactives/CoverGate";
import { ScratchCard } from "@/components/templates/interactives/ScratchCard";
import { getTrack } from "@/lib/musicTracks";
import { sameSetPhotos } from "@/lib/gallery";
import { celebrate, fireHeartConfetti } from "@/lib/celebrate";
import { applyChoices } from "@/lib/backgrounds";
import { playChimeSound, setMusicVolume, stopBirthdayMelody } from "@/lib/sfx";
import { formatDateLong, formatTime, initials, mapHref, parseEventDate, displayNames } from "@/lib/format";
import { t, tl } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import type { InvitationData, Lang, TemplateDef } from "@/lib/types";

function ScrollCue({
  template,
  lang,
  onScrollDown,
  light = false,
}: {
  template: TemplateDef;
  lang: Lang;
  onScrollDown: () => void;
  light?: boolean;
}) {
  const { theme } = template;
  return (
    <button
      type="button"
      onClick={onScrollDown}
      aria-label={t("invite.scroll", lang)}
      className="group flex flex-col items-center gap-2 outline-none"
    >
      <span
        className="text-[7.5px] font-semibold uppercase tracking-[0.3em] transition group-hover:opacity-100"
        style={{ color: light ? "rgba(255,255,255,0.78)" : theme.muted }}
      >
        {t("invite.scroll", lang)}
      </span>
      <motion.span
        animate={{ y: [0, 6, 0] }}
        transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
        className="grid h-9 w-9 place-items-center rounded-full border transition group-active:scale-95"
        style={{
          borderColor: light ? "rgba(255,255,255,0.4)" : theme.border,
          color: light ? "#fff" : theme.accent,
          background: light ? "rgba(255,255,255,0.12)" : theme.surface,
          backdropFilter: "blur(12px)",
        }}
      >
        <ChevronDown size={15} />
      </motion.span>
    </button>
  );
}

function PhotoHero({
  template,
  data,
  lang,
  onScrollDown,
}: {
  template: TemplateDef;
  data: InvitationData;
  lang: Lang;
  onScrollDown: () => void;
}) {
  const { theme } = template;
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const parallaxContent = useTransform(scrollYProgress, [0, 1], [0, 54]);
  const names = displayNames(data.names, lang);
  const cover = template.gallery?.cover;
  // Romance invitations never show a fixed venue or time — the guest plans the date instead.
  const romance = template.category === "romance";
  if (!cover) return null;

  return (
    <section ref={heroRef} className="invite-screen relative flex flex-col overflow-hidden px-6 pb-7 pt-[calc(20px+var(--notch,0px))]">
      <div className="absolute inset-0 overflow-hidden" aria-hidden="true">
        <img
          src={cover}
          alt=""
          className="ken-burns h-full w-full object-cover"
          style={{ objectPosition: template.gallery?.focus ?? "50% 30%" }}
        />
      </div>
      <div className="photo-scrim absolute inset-0" aria-hidden="true" />
      <div
        className="pointer-events-none absolute inset-0"
        aria-hidden="true"
        style={{ background: `linear-gradient(155deg, ${theme.accent}26 0%, transparent 42%, rgba(8,6,10,0.45) 100%)` }}
      />

      <div className="relative z-10 flex items-center justify-between">
        <span className="rounded-full border border-white/25 bg-black/25 px-2.5 py-1 text-[7.5px] font-semibold uppercase tracking-[0.34em] text-white/80 backdrop-blur-md">
          BlissDay
        </span>
        <span className="rounded-full border border-white/25 bg-black/25 px-2.5 py-1 text-[7.5px] font-semibold uppercase tracking-[0.18em] text-white/85 backdrop-blur-md">
          {lang === "ru" ? template.nameRu : template.name}
        </span>
      </div>

      <motion.div
        style={{ y: parallaxContent }}
        className="inv-hero relative z-10 flex flex-1 flex-col items-center justify-center py-8 text-center text-white"
      >
        {data.guestName && (
          <p className="mb-4 inline-flex max-w-[310px] items-center gap-2 rounded-full border border-white/25 bg-black/25 px-3.5 py-1.5 text-[9px] font-medium tracking-[0.12em] text-white/85 backdrop-blur-xl">
            <Star size={9} className="text-champagne-light" fill="currentColor" />
            <span className="truncate">{data.guestName}</span>
          </p>
        )}

        <p>
          <span className="script-accent gold-shimmer text-[1.75rem] leading-none drop-shadow">
            {data.eventTitle}
          </span>
        </p>

        <div className="mt-4 flex items-center gap-3">
          <span className="h-px w-10 bg-white/40" />
          <span
            className="grid h-11 w-11 place-items-center rounded-full border border-white/35 bg-white/10 backdrop-blur-md"
            style={{ boxShadow: `0 0 34px ${theme.accent}55` }}
          >
            <span className="serif-display text-[0.95rem] font-semibold tracking-[0.08em] text-champagne-light">
              {initials(data.names)}
            </span>
          </span>
          <span className="h-px w-10 bg-white/40" />
        </div>

        <h1
          className="serif-display mt-4 font-medium leading-[0.98] tracking-[-0.02em] text-white text-shadow-soft"
          style={{ fontSize: names.hasPair ? "clamp(2.4rem, 10.5vw, 3.4rem)" : "clamp(2.9rem, 13vw, 4rem)" }}
        >
          {names.hasPair ? (
            <span className="flex flex-col items-center">
              <span className="break-words">{names.first}</span>
              <span className="script-accent my-1 text-[0.62em] font-normal text-champagne-light">
                {lang === "ru" ? "и" : "va"}
              </span>
              <span className="break-words">{names.second}</span>
            </span>
          ) : (
            <span className="break-words">{data.names}</span>
          )}
        </h1>

        <div className="mt-5 flex flex-col items-center gap-1.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em] text-white/90">
            {formatDateLong(data.date, lang)}
          </p>
          {!romance && (
            <div className="flex items-center gap-2 text-[9px] uppercase tracking-[0.24em] text-white/70">
              <Clock size={10} className="text-champagne-light" />
              {formatTime(data.date)}
              <span className="text-white/40">·</span>
              <MapPin size={10} className="text-champagne-light" />
              <span className="max-w-[210px] truncate">{data.venue.split(",")[0]}</span>
            </div>
          )}
        </div>

        <p className="mt-4 max-w-[290px] text-[9.5px] leading-relaxed text-white/65">
          {romance ? t("plan.youChoose", lang) : t("invite.photoHeroNote", lang)}
        </p>
      </motion.div>

      <div className="relative z-10 flex flex-col items-center gap-2">
        <ScrollCue template={template} lang={lang} onScrollDown={onScrollDown} light />
        <span className="mt-1 font-script text-base text-champagne-light/90">{data.hostLine}</span>
      </div>
    </section>
  );
}

function InvitationHero({
  template,
  data,
  lang,
  onScrollDown,
}: {
  template: TemplateDef;
  data: InvitationData;
  lang: Lang;
  onScrollDown: () => void;
}) {
  const { theme } = template;
  const heroRef = useRef<HTMLElement | null>(null);
  const { scrollYProgress } = useScroll({ target: heroRef, offset: ["start start", "end start"] });
  const parallaxArt = useTransform(scrollYProgress, [0, 1], [0, 110]);
  const parallaxContent = useTransform(scrollYProgress, [0, 1], [0, 48]);
  const calm = template.level === "calm";
  const names = displayNames(data.names, lang);
  const romance = template.category === "romance";
  const date = parseEventDate(data.date);

  if (template.gallery?.cover) {
    return <PhotoHero template={template} data={data} lang={lang} onScrollDown={onScrollDown} />;
  }

  return (
    <section
      ref={heroRef}
      className="invite-screen relative flex flex-col overflow-hidden px-6 pb-10 pt-[calc(20px+var(--notch,0px))]"
    >
      <motion.div
        className="absolute inset-0"
        style={{ y: calm ? 0 : parallaxArt }}
        aria-hidden="true"
      >
        <MotifArt motif={template.motif} theme={theme} opacity={calm ? 0.5 : 0.62} />
        <div
          className="absolute inset-0"
          style={{
            background: theme.dark
              ? "radial-gradient(ellipse at 50% 30%, transparent 0%, rgba(6,10,18,0.28) 70%, rgba(6,10,18,0.55) 100%)"
              : "radial-gradient(ellipse at 50% 30%, transparent 0%, rgba(255,255,255,0.2) 70%, rgba(250,247,242,0.5) 100%)",
          }}
        />
      </motion.div>

      <div className="relative z-10 flex items-center justify-between">
        <span
          className="text-[8px] font-semibold uppercase tracking-[0.42em]"
          style={{ color: theme.muted }}
        >
          BlissDay
        </span>
        <span
          className="inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[7.5px] font-semibold uppercase tracking-[0.18em] backdrop-blur-md"
          style={{ borderColor: theme.border, color: theme.muted, background: theme.surface }}
        >
          <Sparkles size={8} style={{ color: theme.accent }} />
          {lang === "ru" ? template.nameRu : template.name}
        </span>
      </div>

      <motion.div
        style={{ y: calm ? 0 : parallaxContent }}
        className="inv-hero relative z-10 flex flex-1 flex-col items-center justify-center py-8 text-center"
      >
        {data.guestName && (
          <p
            className="mb-4 inline-flex max-w-[300px] items-center gap-2 rounded-full border px-3.5 py-1.5 text-[9px] font-medium tracking-[0.12em] backdrop-blur-xl"
            style={{ borderColor: theme.border, color: theme.muted, background: theme.surface }}
          >
            <Star size={9} style={{ color: theme.accent }} fill={theme.accent} />
            <span className="truncate">{data.guestName}</span>
          </p>
        )}

        <p>
          <span className="script-accent text-[1.7rem] leading-none" style={{ color: theme.accent }}>
            {data.eventTitle}
          </span>
        </p>

        <div className="mt-4 flex items-center gap-3">
          <span className="h-px w-10" style={{ background: `${theme.accent}55` }} />
          <span
            className="grid h-11 w-11 place-items-center rounded-full border"
            style={{ borderColor: `${theme.accent}55`, background: theme.surface, boxShadow: `0 0 30px ${theme.glow}` }}
          >
            <span className="serif-display text-[0.95rem] font-semibold tracking-[0.08em]" style={{ color: theme.accent }}>
              {initials(data.names)}
            </span>
          </span>
          <span className="h-px w-10" style={{ background: `${theme.accent}55` }} />
        </div>

        <h1
          className="serif-display mt-4 font-medium leading-[0.98] tracking-[-0.02em]"
          style={{ color: theme.ink, fontSize: names.hasPair ? "clamp(2.3rem, 10vw, 3.2rem)" : "clamp(2.8rem, 13vw, 3.9rem)" }}
        >
          {names.hasPair ? (
            <span className="flex flex-col items-center">
              <span className="break-words">{names.first}</span>
              <span className="my-1 script-accent text-[0.62em] font-normal" style={{ color: theme.accent }}>
                {lang === "ru" ? "и" : "va"}
              </span>
              <span className="break-words">{names.second}</span>
            </span>
          ) : (
            <span className="break-words">{data.names}</span>
          )}
        </h1>

        <div className="mt-5 flex flex-col items-center gap-1.5">
          <p className="text-[10px] font-semibold uppercase tracking-[0.3em]" style={{ color: theme.ink }}>
            {formatDateLong(data.date, lang)}
          </p>
          {!romance && (
            <div className="flex items-center gap-2 text-[9px] uppercase tracking-[0.24em]" style={{ color: theme.muted }}>
              <Clock size={10} style={{ color: theme.accent }} />
              {formatTime(data.date)}
              <span style={{ color: `${theme.accent}88` }}>·</span>
              <MapPin size={10} style={{ color: theme.accent }} />
              <span className="max-w-[210px] truncate">{data.venue.split(",")[0]}</span>
            </div>
          )}
        </div>

        <p className="mt-4 max-w-[280px] text-[9.5px] leading-relaxed" style={{ color: theme.muted }}>
          {romance
            ? t("plan.youChoose", lang)
            : lang === "ru"
              ? "Приглашаем вас разделить с нами этот день"
              : "Bu kunni biz bilan baham ko'rishga taklif qilamiz"}
        </p>
      </motion.div>

      <div className="relative z-10 flex flex-col items-center gap-2">
        <ScrollCue template={template} lang={lang} onScrollDown={onScrollDown} />
        <span className="mt-1 font-script text-base" style={{ color: theme.accent, opacity: 0.85 }}>
          {data.hostLine}
        </span>
      </div>
    </section>
  );
}

function StoryCard({
  src,
  template,
  index,
  label,
  className,
}: {
  src: string;
  template: TemplateDef;
  index: number;
  label?: string;
  className?: string;
}) {
  const { theme } = template;
  return (
    <figure
      className={cn(
        "group relative shrink-0 snap-center overflow-hidden rounded-[1.4rem] border shadow-glass",
        className,
      )}
      style={{ borderColor: theme.border }}
    >
      <div className="h-full w-full overflow-hidden">
        <img
          src={src}
          alt=""
          loading="lazy"
          className="h-full w-full object-cover transition duration-700 group-hover:scale-[1.06]"
          style={{ objectPosition: template.gallery?.focus ?? "50% 30%" }}
        />
      </div>
      <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
      <figcaption className="absolute bottom-2 left-2.5 right-2.5 flex items-center justify-between text-[7px] font-semibold uppercase tracking-[0.18em] text-white/85">
        <span>{String(index + 1).padStart(2, "0")}</span>
        {label && (
          <span className="script-accent text-[0.72rem] normal-case tracking-normal text-champagne-light">{label}</span>
        )}
      </figcaption>
    </figure>
  );
}

function MarqueeStory({ template, photos, lang }: { template: TemplateDef; photos: string[]; lang: Lang }) {
  const { theme } = template;
  const duration = Math.max(24, photos.length * 8);
  return (
    <div className="story-marquee relative -mx-1 overflow-hidden px-1">
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 left-0 z-10 w-8"
        style={{ background: `linear-gradient(90deg, ${theme.background}dd, transparent)` }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-y-0 right-0 z-10 w-8"
        style={{ background: `linear-gradient(270deg, ${theme.background}dd, transparent)` }}
      />
      <div className="story-marquee-track flex w-max" style={{ animationDuration: `${duration}s` }}>
        {[0, 1].map((copy) => (
          <div key={copy} className="flex shrink-0 gap-2.5 pr-2.5" aria-hidden={copy === 1 ? "true" : undefined}>
            {photos.map((src, index) => (
              <StoryCard
                key={`${copy}-${src}-${index}`}
                src={src}
                template={template}
                index={index}
                label={index === 0 ? t("invite.story", lang) : undefined}
                className="h-[250px] w-[188px]"
              />
            ))}
          </div>
        ))}
      </div>
      <span className="pointer-events-none absolute right-3 top-3 z-10 rounded-full border border-white/25 bg-black/30 px-2 py-0.5 text-[6.5px] font-semibold uppercase tracking-[0.18em] text-white/80 backdrop-blur-md">
        {t("invite.story", lang)}
      </span>
    </div>
  );
}

const QUOTES: Record<Lang, string> = {
  uz: "Har bir rasm — bir lahzaning abadiy nafasi.",
  ru: "Каждая фотография — вечное дыхание мгновения.",
};

function DuoStory({ template, photos, lang }: { template: TemplateDef; photos: string[]; lang: Lang }) {
  const { theme } = template;
  const pages = useMemo(() => {
    const result: string[][] = [];
    for (let index = 0; index < photos.length; index += 2) result.push(photos.slice(index, index + 2));
    return result;
  }, [photos]);
  const [page, setPage] = useState(0);
  const total = pages.length;

  useEffect(() => {
    if (total < 2) return;
    const timer = window.setInterval(() => setPage((value) => (value + 1) % total), 4800);
    return () => window.clearInterval(timer);
  }, [total]);

  useEffect(() => {
    if (page > total - 1) setPage(0);
  }, [page, total]);

  const current = pages[page] ?? [];

  return (
    <div className="relative">
      <div className="relative -mx-1 overflow-hidden rounded-[1.5rem]">
        <AnimatePresence initial={false} mode="wait">
          <motion.div
            key={page}
            initial={{ x: "42%", opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: "-42%", opacity: 0 }}
            transition={{ duration: 0.62, ease: [0.16, 1, 0.3, 1] }}
            className="grid grid-cols-2 gap-2.5 px-1"
          >
            {current.map((src, index) => (
              <StoryCard
                key={`${page}-${src}`}
                src={src}
                template={template}
                index={page * 2 + index}
                label={page === 0 && index === 0 ? t("invite.story", lang) : undefined}
                className="h-[228px] w-full"
              />
            ))}
            {current.length === 1 && (
              <div
                className="flex h-[228px] flex-col items-center justify-center gap-2 rounded-[1.4rem] border px-4 text-center"
                style={{ borderColor: theme.border, background: theme.accentSoft }}
              >
                <Sparkles size={16} style={{ color: theme.accent }} />
                <p className="serif-display text-[0.95rem] italic leading-relaxed" style={{ color: theme.ink }}>
                  {QUOTES[lang]}
                </p>
                <span className="font-script text-lg" style={{ color: theme.accent }}>
                  {initials(template.demo.names)}
                </span>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>

      <div className="mt-2.5 flex items-center justify-center gap-1.5">
        {pages.map((_, index) => (
          <button
            key={index}
            type="button"
            aria-label={`${t("invite.story", lang)} ${index + 1}`}
            onClick={() => setPage(index)}
            className="h-1.5 rounded-full transition-all"
            style={{
              width: index === page ? 20 : 7,
              background: index === page ? theme.accent : `${theme.accent}44`,
            }}
          />
        ))}
      </div>
    </div>
  );
}

function PhotoStory({ template, lang }: { template: TemplateDef; lang: Lang }) {
  const { theme } = template;
  const photos = template.gallery?.photos?.filter(Boolean) ?? [];
  if (photos.length < 1) return null;
  const layout = template.gallery?.storyLayout ?? "marquee";
  return (
    <SectionReveal className="mt-8">
      <div className="mb-3 flex items-end justify-between px-1">
        <div>
          <p className="text-[8px] font-semibold uppercase tracking-[0.34em]" style={{ color: theme.accent }}>
            {t("invite.story", lang)}
          </p>
          <p className="serif-display mt-1 text-[1.05rem] font-semibold" style={{ color: theme.ink }}>
            {t("invite.storyDesc", lang)}
          </p>
        </div>
        <Sparkles size={13} style={{ color: theme.accent }} />
      </div>
      {photos.length === 1 ? (
        <StoryCard
          src={photos[0]}
          template={template}
          index={0}
          label={t("invite.story", lang)}
          className="h-[300px] w-full"
        />
      ) : layout === "duo" ? (
        <DuoStory template={template} photos={photos} lang={lang} />
      ) : (
        <MarqueeStory template={template} photos={photos} lang={lang} />
      )}
    </SectionReveal>
  );
}

function VenuePhoto({ template, data, lang }: { template: TemplateDef; data: InvitationData; lang: Lang }) {
  const { theme } = template;
  // Romance invitations have no fixed venue.
  if (template.category === "romance") return null;
  const venue = template.gallery?.venue;
  if (!venue) return null;
  return (
    <SectionReveal className="mt-6">
      <div className="relative overflow-hidden rounded-[1.8rem] border shadow-glass" style={{ borderColor: theme.border }}>
        <div className="relative h-[168px] overflow-hidden">
          <img src={venue} alt="" loading="lazy" className="ken-burns h-full w-full object-cover" />
          <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
          <div className="absolute inset-x-4 bottom-3 flex items-end justify-between gap-3">
            <div>
              <p className="text-[7.5px] font-semibold uppercase tracking-[0.32em] text-champagne-light">
                {t("invite.venue", lang)}
              </p>
              <p className="serif-display mt-0.5 text-[1.05rem] font-semibold leading-tight text-white text-shadow-soft">
                {data.venue.split(",")[0]}
              </p>
              <p className="mt-0.5 text-[8.5px] uppercase tracking-[0.16em] text-white/65">
                {t("invite.venueCaption", lang)}
              </p>
            </div>
            <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-white/35 bg-black/30 text-white backdrop-blur-md">
              <MapPin size={12} />
            </span>
          </div>
        </div>
      </div>
    </SectionReveal>
  );
}

export function InvitationExperience({
  template: source,
  data,
  lang,
  mode = "guest",
  showMusic = true,
  className,
}: {
  template: TemplateDef;
  data: InvitationData;
  lang: Lang;
  mode?: "guest" | "preview";
  showMusic?: boolean;
  className?: string;
}) {
  const { bg, scene } = data;
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const template = useMemo(() => applyChoices(source, data), [source, bg, scene]);
  const { theme } = template;
  const isRomance = template.category === "romance";

  // Photos from host uploads always stay in their own group and never merge with
  // built-in template photos; built-in galleries are also kept to a single photo set.
  const activeTemplate = useMemo<TemplateDef>(() => {
    const customPhotos = Array.from(
      new Set((data.photos ?? []).map((src) => src?.trim()).filter((src): src is string => Boolean(src))),
    );
    const customCover = data.coverPhoto?.trim() || undefined;
    const base = template.gallery;

    if (customPhotos.length > 0) {
      // A custom cover only counts when it belongs to this same custom set.
      const cover = customCover && customPhotos.includes(customCover) ? customCover : customPhotos[0];
      return {
        ...template,
        gallery: {
          ...base,
          cover,
          photos: customPhotos,
          // Built-in hall / venue images belong to the template's own set, not to host uploads.
          venue: undefined,
        },
      };
    }

    if (customCover) {
      return {
        ...template,
        gallery: {
          ...base,
          cover: customCover,
          photos: [],
          venue: undefined,
        },
      };
    }

    if (!base) return template;
    const photos = sameSetPhotos(base.cover, base.photos);
    const originalCount = (base.photos ?? []).filter(Boolean).length;
    if (photos.length === originalCount) return template;
    return { ...template, gallery: { ...base, photos } };
  }, [template, data.photos, data.coverPhoto]);

  const gateActive = mode === "guest" && activeTemplate.mechanic !== "none";
  const [unlocked, setUnlocked] = useState(!gateActive);
  // Pardalar ochila boshlagan payt: qo'shiq va matn animatsiyasi shu yerdan boshlanadi.
  const [revealing, setRevealing] = useState(false);
  const [music, setMusic] = useState(false);
  const [stars, setStars] = useState(false);
  const [burstKey, setBurstKey] = useState(0);
  const burstTimer = useRef<number | null>(null);
  const trackId = data.trackId;
  const scrollRef = useRef<HTMLDivElement | null>(null);
  const { scrollYProgress } = useScroll({ container: scrollRef });

  useEffect(() => {
    setUnlocked(!gateActive);
    setRevealing(false);
    setMusic(false);
    setMusicVolume(1);
  }, [gateActive]);

  useEffect(
    () => () => {
      if (burstTimer.current) window.clearTimeout(burstTimer.current);
    },
    [],
  );

  const open = useCallback(() => {
    setUnlocked(true);
    setRevealing(true);
    stopBirthdayMelody();
    setMusicVolume(1);
    scrollRef.current?.scrollTo({ top: 0 });

    // Opening celebration: confetti + soft chime (romance gets hearts), plus the burst overlay.
    if (isRomance) {
      fireHeartConfetti([theme.accent, "#F26D8C", "#F6A6B8", "#FFE3EA", "#FAF7F2"]);
    } else {
      celebrate({ colors: [theme.accent, "#E2C98F", "#FAF7F2", "#D98BA4", "#A37F3B"], count: 110 });
    }
    playChimeSound();
    setBurstKey((value) => value + 1);
    if (burstTimer.current) window.clearTimeout(burstTimer.current);
    burstTimer.current = window.setTimeout(() => setBurstKey(0), 3200);
  }, [isRomance, theme.accent]);

  const reveal = useCallback(() => {
    scrollRef.current?.scrollTo({ top: 0 });
    setRevealing(true);
  }, []);

  const scrollDown = useCallback(() => {
    const el = scrollRef.current;
    if (!el) return;
    el.scrollTo({ top: Math.max(el.clientHeight * 0.92, 320), behavior: "smooth" });
  }, []);

  const track = useMemo(() => getTrack(trackId), [trackId]);

  const glass = {
    background: theme.surface,
    borderColor: theme.border,
    backdropFilter: "blur(28px)",
    WebkitBackdropFilter: "blur(28px)",
  } as const;

  const date = parseEventDate(data.date);

  return (
    <div
      className={cn("invite-root relative h-full w-full overflow-hidden", gateActive && revealing && "inv-entering", className)}
      style={{ background: theme.background, color: theme.ink }}
      data-dark={theme.dark ? "true" : "false"}
    >
      <AmbientOrbs
        colors={[
          `radial-gradient(circle, ${theme.glow} 0%, transparent 70%)`,
          `radial-gradient(circle, ${theme.accent}26 0%, transparent 72%)`,
          `radial-gradient(circle, ${theme.accent}18 0%, transparent 70%)`,
        ]}
        opacity={0.42}
      />
      {(isRomance || template.backdrop) && <Backdrop template={template} />}
      {!template.backdrop && <AmbientParticles category={template.category} level={template.level} accent={theme.accent} />}

      <motion.div
        className="absolute left-0 right-0 top-0 z-40 h-[2px] origin-left"
        style={{ scaleX: scrollYProgress, background: `linear-gradient(90deg, ${theme.accent}, ${theme.accentSoft})` }}
      />

      <div ref={scrollRef} className="inv-scroll relative z-[2] h-full overflow-y-auto overscroll-contain">
        <TemplateEngine level={template.level} accent={theme.accent}>
          <InvitationHero template={activeTemplate} data={data} lang={lang} onScrollDown={scrollDown} />

          <div className="mx-auto w-full max-w-[520px] px-4 pb-8">
            <SectionReveal className="pt-2">
              <div className="text-center" style={{ color: theme.ink }}>
                <Countdown target={data.date} lang={lang} theme={theme} />
              </div>
            </SectionReveal>

            <PhotoStory template={activeTemplate} lang={lang} />

            <SectionReveal className="mt-8">
              <div className="relative overflow-hidden rounded-[1.8rem] border p-6 text-center shadow-glass" style={glass}>
                <MotifDivider motif={template.motif} theme={theme} />
                <p className="serif-display mt-4 text-[1.08rem] font-medium italic leading-relaxed" style={{ color: theme.ink }}>
                  “{data.message}”
                </p>
                <p className="mt-4 text-[9px] font-semibold uppercase tracking-[0.28em]" style={{ color: theme.accent }}>
                  {data.hostLine}
                </p>
              </div>
            </SectionReveal>

            {isRomance && (
              <>
                <SectionReveal className="mt-8">
                  <StarCard template={activeTemplate} data={data} lang={lang} onStart={() => setStars(true)} />
                </SectionReveal>

                <SectionReveal className="mt-8">
                  <DatePlanner
                    key={`${template.id}-${data.names}`}
                    template={activeTemplate}
                    names={data.names}
                    lang={lang}
                  />
                </SectionReveal>

                <SectionReveal className="mt-8">
                  <LoveNotes template={activeTemplate} lang={lang} />
                </SectionReveal>
              </>
            )}

            {template.category === "birthday" && (
              <SectionReveal className="mt-8">
                <BirthdayMagic template={activeTemplate} data={data} lang={lang} />
              </SectionReveal>
            )}

            {!isRomance && (
              <SectionReveal className="mt-6">
                <div className="overflow-hidden rounded-[1.8rem] border shadow-glass" style={glass}>
                <div className="grid grid-cols-[0.9fr_1.1fr]">
                  <div
                    className="flex flex-col items-center justify-center gap-1 border-r px-3 py-6 text-center"
                    style={{ borderColor: theme.border, background: theme.accentSoft }}
                  >
                    <span className="text-[8px] font-semibold uppercase tracking-[0.3em]" style={{ color: theme.accent }}>
                      {t("invite.when", lang)}
                    </span>
                    <span className="serif-display text-5xl font-semibold leading-none" style={{ color: theme.ink }}>
                      {date.day}
                    </span>
                    <span className="text-[9px] font-semibold uppercase tracking-[0.2em]" style={{ color: theme.muted }}>
                      {formatDateLong(data.date, lang).split(",")[0]}
                    </span>
                    <span className="mt-1 inline-flex items-center gap-1 text-[9px]" style={{ color: theme.accent }}>
                      <Clock size={9} /> {formatTime(data.date)}
                    </span>
                  </div>
                  <div className="flex flex-col justify-center px-4 py-5">
                    <span className="text-[8px] font-semibold uppercase tracking-[0.3em]" style={{ color: theme.accent }}>
                      {t("invite.where", lang)}
                    </span>
                    <p className="serif-display mt-1.5 text-[1.15rem] font-semibold leading-tight" style={{ color: theme.ink }}>
                      {data.venue}
                    </p>
                    {data.dressCode && (
                      <p className="mt-2 text-[9px] leading-relaxed" style={{ color: theme.muted }}>
                        <span className="font-semibold uppercase tracking-[0.14em]" style={{ color: theme.accent }}>
                          {t("invite.dressCode", lang)}:
                        </span>{" "}
                        {data.dressCode}
                      </p>
                    )}
                  </div>
                </div>
                <a
                  href={mapHref(data)}
                  target="_blank"
                  rel="noreferrer noopener"
                  className="flex items-center justify-center gap-2 border-t py-3 text-[10px] font-semibold uppercase tracking-[0.2em] transition hover:opacity-80"
                  style={{ borderColor: theme.border, color: theme.accent, background: theme.accentSoft }}
                >
                  <Navigation size={12} />
                  {t("invite.openMap", lang)}
                </a>
              </div>
            </SectionReveal>
            )}

            <VenuePhoto template={activeTemplate} data={data} lang={lang} />

            {!isRomance && data.schedule.length > 0 && (
              <SectionReveal className="mt-8">
                <div className="mb-5 text-center">
                  <p className="text-[8px] font-semibold uppercase tracking-[0.34em]" style={{ color: theme.accent }}>
                    {t("invite.program", lang)}
                  </p>
                </div>
                <div className="relative ml-1 pl-7">
                  <span className="absolute bottom-2 left-[7px] top-2 w-px" style={{ background: `linear-gradient(to bottom, ${theme.accent}66, ${theme.accent}11)` }} />
                  {data.schedule.map((item, index) => (
                    <div key={item.id || index} className="relative pb-5 last:pb-0">
                      <span
                        className="absolute -left-7 top-1 grid h-[15px] w-[15px] place-items-center rounded-full border-2"
                        style={{ borderColor: theme.accent, background: theme.dark ? "#1a120c" : "#faf7f2" }}
                      >
                        <span className="h-1 w-1 rounded-full" style={{ background: theme.accent }} />
                      </span>
                      <div className="flex items-baseline gap-3">
                        <span className="serif-display min-w-[44px] text-lg font-semibold leading-none" style={{ color: theme.accent }}>
                          {item.time}
                        </span>
                        <div>
                          <p className="text-[11.5px] font-semibold leading-snug" style={{ color: theme.ink }}>
                            {item.title}
                          </p>
                          {item.note && (
                            <p className="mt-0.5 text-[9.5px]" style={{ color: theme.muted }}>
                              {item.note}
                            </p>
                          )}
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </SectionReveal>
            )}

            {template.secondary === "scratch" && (
              <SectionReveal className="mt-8">
                <div className="mb-3 flex items-center justify-center gap-2 text-[8px] font-semibold uppercase tracking-[0.3em]" style={{ color: theme.accent }}>
                  <Sparkles size={10} />
                  {t("cover.scratchDate", lang)}
                </div>
                <ScratchCard
                  heightClass="h-40"
                  accent={theme.accent}
                  dark={theme.dark}
                  label={t("cover.scratch", lang)}
                  hint={t("cover.scratchHint", lang)}
                >
                  <div className="flex h-full flex-col items-center justify-center">
                    <span className="text-[8px] uppercase tracking-[0.3em]" style={{ color: theme.accent }}>
                      {t("invite.saveDate", lang)}
                    </span>
                    <span className="serif-display mt-1 text-2xl font-semibold" style={{ color: theme.ink }}>
                      {formatDateLong(data.date, lang)}
                    </span>
                    <span className="mt-0.5 text-[11px]" style={{ color: theme.muted }}>
                      {formatTime(data.date)} · {data.venue.split(",")[0]}
                    </span>
                  </div>
                </ScratchCard>
              </SectionReveal>
            )}

            {template.category === "wedding" && (
              <SectionReveal className="mt-8">
                <WishSky template={template} lang={lang} />
              </SectionReveal>
            )}

            <SectionReveal className="mt-8">
              <RsvpForm template={template} data={data} lang={lang} />
            </SectionReveal>

            <footer className="pb-24 pt-12 text-center">
              <div
                className="mx-auto grid h-14 w-14 place-items-center rounded-full border"
                style={{ borderColor: `${theme.accent}55`, background: theme.surface, boxShadow: `0 0 40px ${theme.glow}` }}
              >
                <span className="serif-display text-base font-semibold tracking-[0.1em]" style={{ color: theme.accent }}>
                  {initials(data.names)}
                </span>
              </div>
              <p className="serif-display mt-4 text-xl font-medium" style={{ color: theme.ink }}>
                {data.names}
              </p>
              <p className="mt-1 font-script text-lg" style={{ color: theme.accent }}>
                {data.hostLine}
              </p>
              <div className="mx-auto mt-5 flex max-w-[180px] items-center gap-2">
                <span className="h-px flex-1" style={{ background: `${theme.accent}44` }} />
                <Music2 size={10} style={{ color: theme.accent }} />
                <span className="h-px flex-1" style={{ background: `${theme.accent}44` }} />
              </div>
              <p className="mt-4 text-[8px] font-semibold uppercase tracking-[0.3em]" style={{ color: theme.muted }}>
                {t("invite.powered", lang)}
              </p>
              <p className="mt-1 text-[7.5px] uppercase tracking-[0.24em]" style={{ color: theme.muted, opacity: 0.7 }}>
                BlissDay · BaxtKuni
              </p>
            </footer>
          </div>
        </TemplateEngine>
      </div>

      {showMusic && (unlocked || revealing || music) && (
        <div className="absolute bottom-4 left-1/2 z-40 -translate-x-1/2 sm:left-auto sm:right-4 sm:translate-x-0">
          <AudioPlayer
            track={track}
            autoPlay={mode === "guest"}
            dark={theme.dark}
            accent={theme.accent}
            compact
            className="max-w-[calc(100vw-2rem)]"
          />
        </div>
      )}

      <TapSparkles
        target={scrollRef}
        colors={template.category === "birthday" ? moodOf(data).colors : [theme.accent, "#F26D8C", "#F6C6CF", "#E2C98F"]}
      />

      {gateActive && !unlocked && (
        <CoverGate template={activeTemplate} data={data} lang={lang} onOpen={open} onReveal={reveal} onMusic={() => setMusic(true)} onSkip={open} />
      )}

      {stars && (
        <StarJourney
          data={data}
          lang={lang}
          onDone={() => { setStars(false); setMusicVolume(1); }}
          onClose={() => { setStars(false); setMusicVolume(1); }}
          doneLabel={tl({ uz: "Taklifnomaga qaytish", ru: "Вернуться к приглашению" }, lang)}
        />
      )}

      {burstKey > 0 && unlocked && (
        <OpeningBurst
          key={burstKey}
          romance={isRomance}
          accent={theme.accent}
          dark={theme.dark}
        />
      )}
    </div>
  );
}
