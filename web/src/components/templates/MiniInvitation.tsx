import { Backdrop } from "@/components/templates/Backdrop";
import { MotifArt, MotifDivider } from "@/components/templates/Decor";
import { formatShortDate, formatTime, initials } from "@/lib/format";
import { LEVEL_SHORT, tl } from "@/lib/i18n";
import { cn } from "@/lib/cn";
import type { Lang, TemplateDef } from "@/lib/types";

export function MiniInvitation({
  template,
  lang,
  names,
  date,
  className,
}: {
  template: TemplateDef;
  lang: Lang;
  names?: string;
  date?: string;
  className?: string;
}) {
  const { theme } = template;
  const shownNames = names?.trim() || (lang === "ru" && template.demo.namesRu) || template.demo.names;
  const shownDate = date || template.demo.date;
  const parts = shownNames.split(/\s*(?:&|va|и|\+)\s*/i).filter(Boolean);
  const level = tl(LEVEL_SHORT[template.level], lang);
  const eventTitle = lang === "ru" && template.demo.eventTitleRu ? template.demo.eventTitleRu : template.demo.eventTitle;
  const cover = template.gallery?.cover;
  const place = template.greeting
    ? (lang === "ru" && template.demo.hostLineRu) || template.demo.hostLine
    : `${formatTime(shownDate)} · ${template.demo.venue.split(",")[0]}`;
  // Katalogda yengil surat yetarli
  const background = template.photo ? theme.background.replace("/bg/", "/bg/sm/") : theme.background;

  if (cover) {
    return (
      <div
        className={cn("relative flex h-full w-full flex-col overflow-hidden rounded-[1.25rem] border", className)}
        style={{ background: theme.background, borderColor: `${theme.accent}55`, color: "#FBF5EA" }}
        data-dark="true"
      >
        <img
          src={cover}
          alt={template.name}
          loading="lazy"
          className="ken-burns absolute inset-0 h-full w-full object-cover"
          style={{ objectPosition: template.gallery?.focus ?? "50% 30%" }}
        />
        <div className="photo-scrim absolute inset-0" />
        <div
          className="pointer-events-none absolute inset-0"
          style={{ background: `linear-gradient(160deg, ${theme.accent}22 0%, transparent 45%, rgba(8,6,10,0.35) 100%)` }}
        />

        <div className="relative z-10 flex items-center justify-between p-3.5">
          <span className="text-[6.5px] font-semibold uppercase tracking-[0.32em] text-white/75">BlissDay</span>
          <span
            className="rounded-full border border-white/25 bg-black/25 px-1.5 py-0.5 text-[5.5px] font-semibold uppercase tracking-[0.12em] text-white/85 backdrop-blur-md"
          >
            {level}
          </span>
        </div>

        <div className="relative z-10 mt-auto flex flex-col items-center px-3.5 pb-3 text-center">
          <span className="script-accent max-w-full truncate text-[0.9rem] leading-none text-champagne-light drop-shadow">
            {eventTitle}
          </span>
          <div className="mt-2 flex w-full flex-col items-center">
            {parts.length > 1 ? (
              <>
                <span className="serif-display max-w-full break-words text-[1.4rem] font-medium leading-[1.02] text-white text-shadow-soft">
                  {parts[0]}
                </span>
                <span className="script-accent my-0.5 text-[0.78rem] text-champagne-light">
                  {lang === "ru" ? "и" : "va"}
                </span>
                <span className="serif-display max-w-full break-words text-[1.4rem] font-medium leading-[1.02] text-white text-shadow-soft">
                  {parts.slice(1).join(" ")}
                </span>
              </>
            ) : (
              <span className="serif-display max-w-full break-words text-[1.6rem] font-medium leading-[1.02] text-white text-shadow-soft">
                {shownNames}
              </span>
            )}
          </div>
          <div className="mt-2.5 flex w-full items-center justify-center gap-1.5">
            <span className="h-px w-5 bg-white/40" />
            <span className="text-[6.5px] font-semibold uppercase tracking-[0.2em] text-white/90">
              {formatShortDate(shownDate, lang)}
            </span>
            <span className="h-px w-5 bg-white/40" />
          </div>
          <span className="mt-1 max-w-full truncate text-[6.5px] uppercase tracking-[0.12em] text-white/65">
            {place}
          </span>
        </div>

        <div className="relative z-10 flex items-end justify-between p-3.5 pt-0">
          <span className="rounded-full border border-white/25 bg-white/10 px-2 py-0.5 text-[5.5px] font-semibold uppercase tracking-[0.16em] text-white/85 backdrop-blur-md">
            Bepul
          </span>
          <span className="grid h-6 w-6 place-items-center rounded-full border border-white/35 bg-black/25 text-[0.5rem] font-semibold tracking-[0.06em] text-white backdrop-blur-md">
            {initials(shownNames)}
          </span>
        </div>
      </div>
    );
  }

  return (
    <div
      className={cn("relative flex h-full w-full flex-col overflow-hidden rounded-[1.25rem] border p-3.5", className)}
      style={{ background, borderColor: `${theme.accent}44`, color: theme.ink }}
      data-dark={theme.dark ? "true" : "false"}
    >
      <MotifArt motif={template.motif} theme={theme} opacity={0.5} />
      {template.backdrop && <Backdrop template={template} compact />}
      <div
        className="pointer-events-none absolute inset-0"
        style={{
          background: theme.dark
            ? "radial-gradient(ellipse at 50% 35%, transparent 20%, rgba(0,0,0,0.25) 100%)"
            : "radial-gradient(ellipse at 50% 35%, transparent 25%, rgba(255,255,255,0.22) 100%)",
        }}
      />

      <div className="relative z-10 flex items-center justify-between">
        <span className="text-[6.5px] font-semibold uppercase tracking-[0.32em]" style={{ color: theme.muted }}>
          BlissDay
        </span>
        <span
          className="rounded-full border px-1.5 py-0.5 text-[5.5px] font-semibold uppercase tracking-[0.12em]"
          style={{ borderColor: `${theme.accent}44`, color: theme.accent, background: theme.surface }}
        >
          {level}
        </span>
      </div>

      <div className="relative z-10 flex flex-1 flex-col items-center justify-center py-3 text-center">
        <span className="script-accent line-clamp-2 max-w-full text-[0.95rem] leading-tight" style={{ color: theme.accent }}>
          {eventTitle}
        </span>
        <div className="mt-2 flex w-full flex-col items-center">
          {parts.length > 1 ? (
            <>
              <span className="serif-display max-w-full break-words text-[1.35rem] font-semibold leading-[1.02]">{parts[0]}</span>
              <span className="script-accent my-0.5 text-[0.8rem]" style={{ color: theme.accent }}>
                {lang === "ru" ? "и" : "va"}
              </span>
              <span className="serif-display max-w-full break-words text-[1.35rem] font-semibold leading-[1.02]">
                {parts.slice(1).join(" ")}
              </span>
            </>
          ) : (
            <span className="serif-display max-w-full break-words text-[1.55rem] font-semibold leading-[1.02]">{shownNames}</span>
          )}
        </div>
        <div className="mt-2.5 flex items-center gap-1.5">
          <span className="h-px w-5" style={{ background: `${theme.accent}55` }} />
          <span className="text-[6.5px] font-semibold uppercase tracking-[0.2em]" style={{ color: theme.ink }}>
            {formatShortDate(shownDate, lang)}
          </span>
          <span className="h-px w-5" style={{ background: `${theme.accent}55` }} />
        </div>
        <span className={cn("mt-1 max-w-full px-2 text-[6.5px] uppercase tracking-[0.12em]", !template.greeting && "truncate")} style={{ color: theme.muted }}>
          {place}
        </span>
        <div className="mt-2.5">
          <MotifDivider motif={template.motif} theme={theme} />
        </div>
      </div>

      <div className="relative z-10 flex items-end justify-between">
        <span
          className="rounded-full border px-2 py-0.5 text-[5.5px] font-semibold uppercase tracking-[0.16em]"
          style={{ borderColor: `${theme.accent}55`, color: theme.accent, background: theme.accentSoft }}
        >
          Bepul
        </span>
        <span
          className="grid h-6 w-6 place-items-center rounded-full border text-[0.5rem] font-semibold tracking-[0.06em]"
          style={{ borderColor: `${theme.accent}66`, color: theme.accent, background: theme.surface }}
        >
          {initials(shownNames)}
        </span>
      </div>
    </div>
  );
}
