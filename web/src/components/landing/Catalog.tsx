"use client";

import { ArrowRight, ArrowUpRight, CalendarDays, Eye, PenLine, Search, SlidersHorizontal, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";

/** Tanlangan bo'lim «orqaga» qaytganda saqlanib qolsin. */
const KEEP = "blissday.catalog";
const kept = (): { category?: string; level?: string; search?: string } => {
  try { return JSON.parse(sessionStorage.getItem(KEEP) ?? "{}"); } catch { return {}; }
};
import { useLang } from "@/components/providers/LanguageProvider";
import { MiniInvitation } from "@/components/templates/MiniInvitation";
import { CATEGORY_LABELS, LEVEL_LABELS, LEVEL_SHORT, t as translate, tl } from "@/lib/i18n";
import { TEMPLATES } from "@/lib/templatesData";
import { SECTION_COUNTS, SECTIONS, sectionOf, type SectionKey } from "@/lib/sections";
import { cn } from "@/lib/cn";
import type { Level } from "@/lib/types";

type CategoryFilter = "all" | SectionKey;
type LevelFilter = "all" | Level;

const LEVELS: Level[] = ["calm", "medium", "rich"];

export function Catalog({ compactHeader = false }: { compactHeader?: boolean }) {
  const { lang, t } = useLang();
  const [names, setNames] = useState("");
  const [date, setDate] = useState("");
  const [search, setSearch] = useState(() => kept().search ?? "");
  // Boshlash sahifasidan ?bolim=... bilan kelinsa, o'sha bo'lim ochiladi
  const [category, setCategory] = useState<CategoryFilter>(() => {
    const fromUrl = new URLSearchParams(location.search).get("bolim");
    return sectionOf(fromUrl)?.key ?? sectionOf(kept().category)?.key ?? "all";
  });
  const [level, setLevel] = useState<LevelFilter>(() => (kept().level as LevelFilter) ?? "all");
  useEffect(() => {
    try { sessionStorage.setItem(KEEP, JSON.stringify({ category, level, search })); } catch { /* xotira yopiq */ }
  }, [category, level, search]);
  const [activeCard, setActiveCard] = useState<string | null>(null);

  const toggleCard = (id: string) => setActiveCard((current) => (current === id ? null : id));

  const filtered = useMemo(() => {
    const query = search.trim().toLowerCase();
    return TEMPLATES.filter((template) => {
      if (category !== "all" && !sectionOf(category)!.test(template)) return false;
      if (level !== "all" && template.level !== level) return false;
      if (query) {
        const haystack = [
          template.name,
          template.nameRu,
          template.tagline.uz,
          template.tagline.ru,
          template.description.uz,
          template.description.ru,
          CATEGORY_LABELS[template.category].uz,
          CATEGORY_LABELS[template.category].ru,
        ]
          .join(" ")
          .toLowerCase();
        if (!haystack.includes(query)) return false;
      }
      return true;
    });
  }, [category, level, search]);

  const reset = () => {
    setNames("");
    setDate("");
    setSearch("");
    setCategory("all");
    setLevel("all");
  };

  const activeFilters = Boolean(names || date || search) || category !== "all" || level !== "all";
  const suggestions = [
    { label: "Jasur & Madina", value: "Jasur & Madina" },
    { label: "Aziz & Malika", value: "Aziz & Malika" },
    { label: "Nodira", value: "Nodira" },
  ];

  return (
    <section id="templates" className="relative scroll-mt-24 pb-8">
      <div className="mx-auto max-w-7xl px-5 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-5 sm:flex-row sm:items-end">
          <div className="max-w-xl">
            <div className="inline-flex items-center gap-2 rounded-full border border-champagne/35 bg-white/55 px-3 py-1 backdrop-blur-md">
              <span className="h-1.5 w-1.5 animate-pulseSoft rounded-full bg-champagne" />
              <span className="text-[8.5px] font-bold uppercase tracking-[0.26em] text-burgundy/55">{t("catalog.eyebrow")}</span>
            </div>
            <h2 className={cn("serif-display mt-3 font-medium leading-[0.98] text-burgundy-deep", compactHeader ? "text-3xl sm:text-4xl" : "text-[2.4rem] sm:text-[3.2rem]")}>
              {t("catalog.title")}
            </h2>
            <p className="mt-3 max-w-lg text-[12px] leading-relaxed text-burgundy/55 sm:text-[13px]">{t("catalog.desc")}</p>
          </div>
          <div className="flex items-center gap-2 rounded-2xl border border-champagne/35 bg-white/60 px-3.5 py-2.5 text-[10px] font-semibold text-champagne-deep shadow-sm backdrop-blur-md">
            <Sparkles size={13} />
            {t("free.badge")}
          </div>
        </div>

        <div className="sticky top-[74px] z-30 mt-7">
          <div className="rounded-[1.4rem] border border-champagne/35 bg-white/80 p-2.5 shadow-[0_22px_60px_-30px_rgba(74,28,36,0.45)] backdrop-blur-2xl sm:p-3">
            <div className="grid grid-cols-2 gap-2 lg:grid-cols-[1.3fr_180px_1fr_auto]">
              <label className="col-span-2 flex items-center gap-2 rounded-xl border border-champagne/25 bg-white/70 px-3 py-2.5 transition focus-within:border-champagne/60 focus-within:bg-white lg:col-span-1">
                <PenLine size={14} className="shrink-0 text-champagne-deep" />
                <input
                  value={names}
                  onChange={(event) => setNames(event.target.value)}
                  placeholder={t("catalog.namesPlaceholder")}
                  aria-label={t("catalog.namesLabel")}
                  className="w-full bg-transparent text-[12px] font-medium text-burgundy-deep outline-none placeholder:font-normal placeholder:text-burgundy/35"
                  maxLength={60}
                />
                {names && (
                  <button type="button" onClick={() => setNames("")} aria-label={t("common.reset")} className="text-burgundy/35 hover:text-burgundy">
                    <X size={12} />
                  </button>
                )}
              </label>

              <label className="flex items-center gap-2 rounded-xl border border-champagne/25 bg-white/70 px-3 py-2.5 transition focus-within:border-champagne/60 focus-within:bg-white">
                <CalendarDays size={14} className="shrink-0 text-champagne-deep" />
                <input
                  type="date"
                  value={date}
                  onChange={(event) => setDate(event.target.value)}
                  aria-label={t("catalog.dateLabel")}
                  className="w-full bg-transparent text-[11px] font-medium text-burgundy-deep outline-none"
                />
              </label>

              <label className="col-span-2 flex items-center gap-2 rounded-xl border border-champagne/25 bg-white/70 px-3 py-2.5 transition focus-within:border-champagne/60 focus-within:bg-white lg:col-span-1">
                <Search size={14} className="shrink-0 text-champagne-deep" />
                <input
                  value={search}
                  onChange={(event) => setSearch(event.target.value)}
                  placeholder={t("catalog.searchPlaceholder")}
                  aria-label={t("common.search")}
                  className="w-full bg-transparent text-[12px] text-burgundy-deep outline-none placeholder:text-burgundy/35"
                />
              </label>

              <div className="col-span-2 flex items-center justify-between gap-2 lg:col-span-1">
                <span className="inline-flex items-center gap-1.5 rounded-full bg-champagne/12 px-2.5 py-1.5 text-[9px] font-bold uppercase tracking-[0.12em] text-champagne-deep">
                  <span className="h-1 w-1 rounded-full bg-champagne" />
                  {t("catalog.liveBadge")}
                </span>
                <span className="text-[9px] font-medium text-burgundy/45">
                  <strong className="text-burgundy/70">{filtered.length}</strong> {t("catalog.results")}
                </span>
              </div>
            </div>

            <div className="mt-2 flex flex-wrap items-center gap-1.5 border-t border-burgundy/5 pt-2">
              <span className="mr-1 hidden text-[8px] font-bold uppercase tracking-[0.16em] text-burgundy/35 sm:inline">{t("catalog.liveTitle")}:</span>
              {suggestions.map((item) => (
                <button
                  key={item.value}
                  type="button"
                  onClick={() => setNames(item.value)}
                  className={cn(
                    "rounded-full border px-2.5 py-1 text-[9px] font-medium transition",
                    names === item.value
                      ? "border-champagne/60 bg-champagne/15 text-champagne-deep"
                      : "border-burgundy/10 bg-white/50 text-burgundy/55 hover:border-champagne/40 hover:text-burgundy",
                  )}
                >
                  {item.label}
                </button>
              ))}
              {activeFilters && (
                <button type="button" onClick={reset} className="ml-auto inline-flex items-center gap-1 text-[9px] font-semibold text-burgundy/45 hover:text-burgundy">
                  <X size={10} /> {t("common.reset")}
                </button>
              )}
            </div>
          </div>
        </div>

        <div className="mt-4 flex flex-col gap-2.5">
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
            <SlidersHorizontal size={13} className="mr-1 shrink-0 text-burgundy/35" />
            <button
              type="button"
              onClick={() => setCategory("all")}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1.5 text-[10px] font-semibold transition",
                category === "all"
                  ? "border-burgundy bg-burgundy text-ivory"
                  : "border-burgundy/10 bg-white/60 text-burgundy/60 hover:border-burgundy/25",
              )}
            >
              {t("common.all")} <span className="opacity-60">{TEMPLATES.length}</span>
            </button>
            {SECTIONS.map(({ key: item, label }) => (
              <button
                key={item}
                type="button"
                ref={(node) => { if (node && category === item) node.scrollIntoView({ block: "nearest", inline: "center" }); }}
                onClick={() => setCategory(item)}
                className={cn(
                  "shrink-0 rounded-full border px-3 py-1.5 text-[10px] font-semibold transition",
                  category === item
                    ? "border-burgundy bg-burgundy text-ivory"
                    : "border-burgundy/10 bg-white/60 text-burgundy/60 hover:border-burgundy/25",
                )}
              >
                {tl(label, lang)} <span className="opacity-60">{SECTION_COUNTS[item]}</span>
              </button>
            ))}
          </div>
          <div className="flex items-center gap-1.5 overflow-x-auto pb-0.5 no-scrollbar">
            <span className="mr-1 shrink-0 text-[8px] font-bold uppercase tracking-[0.16em] text-burgundy/30">Anima:</span>
            <button
              type="button"
              onClick={() => setLevel("all")}
              className={cn(
                "shrink-0 rounded-full border px-3 py-1 text-[9.5px] font-semibold transition",
                level === "all"
                  ? "border-champagne/60 bg-champagne/20 text-champagne-deep"
                  : "border-champagne/20 bg-white/45 text-burgundy/50 hover:border-champagne/40",
              )}
            >
              {t("common.all")}
            </button>
            {LEVELS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setLevel(item)}
                className={cn(
                  "shrink-0 rounded-full border px-3 py-1 text-[9.5px] font-semibold transition",
                  level === item
                    ? "border-champagne/60 bg-champagne/20 text-champagne-deep"
                    : "border-champagne/20 bg-white/45 text-burgundy/50 hover:border-champagne/40",
                )}
                title={tl(LEVEL_LABELS[item], lang)}
              >
                {tl(LEVEL_SHORT[item], lang)}
              </button>
            ))}
          </div>
        </div>

        {filtered.length === 0 ? (
          <div className="mt-10 flex flex-col items-center justify-center rounded-[2rem] border border-dashed border-champagne/40 bg-white/40 px-6 py-16 text-center backdrop-blur-xl">
            <span className="grid h-14 w-14 place-items-center rounded-full bg-champagne/15 text-champagne-deep">
              <Search size={22} />
            </span>
            <h3 className="serif-display mt-4 text-2xl font-semibold text-burgundy-deep">{t("catalog.empty")}</h3>
            <p className="mt-1 max-w-xs text-xs text-burgundy/50">{t("catalog.emptyDesc")}</p>
            <button type="button" onClick={reset} className="mt-5 rounded-full bg-burgundy px-5 py-2.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-ivory">
              {t("common.reset")}
            </button>
          </div>
        ) : (
          <div className="mt-6 grid grid-cols-2 gap-3 sm:gap-4 lg:grid-cols-3 xl:grid-cols-4">
            {filtered.map((template) => (
              <article key={template.id} className="group flex flex-col">
                <div
                  role="button"
                  tabIndex={0}
                  aria-expanded={activeCard === template.id}
                  aria-label={`${lang === "ru" ? template.nameRu : template.name} — ${t("common.view")} / ${t("common.create")}`}
                  onClick={() => toggleCard(template.id)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter" || event.key === " ") {
                      event.preventDefault();
                      toggleCard(template.id);
                    }
                  }}
                  className="relative cursor-pointer overflow-hidden rounded-[1.6rem] border border-champagne/25 bg-white/55 p-1.5 shadow-[0_18px_50px_-34px_rgba(74,28,36,0.5)] backdrop-blur-md transition duration-300 group-hover:-translate-y-1 group-hover:border-champagne/50 group-hover:shadow-[0_28px_60px_-30px_rgba(74,28,36,0.4)] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-champagne/60"
                >
                  <div className="relative aspect-[3/4.15] overflow-hidden rounded-[1.25rem]">
                    <MiniInvitation template={template} lang={lang} names={names} date={date} />
                    <div
                      className={cn(
                        "absolute inset-0 z-20 flex items-end justify-center bg-gradient-to-t from-burgundy-deep/65 via-burgundy-deep/15 to-transparent p-3 transition duration-300",
                        activeCard === template.id ? "opacity-100" : "pointer-events-none opacity-0 sm:group-hover:pointer-events-auto sm:group-hover:opacity-100",
                      )}
                    >
                      <div className="flex w-full flex-col gap-1.5">
                        <Link
                          href={`/invite?t=${template.id}`}
                          onClick={(event) => event.stopPropagation()}
                          className="inline-flex w-full items-center justify-center gap-1 whitespace-nowrap rounded-full bg-white/90 px-2 py-2.5 text-[9.5px] font-bold uppercase tracking-[0.08em] text-burgundy backdrop-blur-md transition hover:bg-white"
                        >
                          <Eye size={11} /> {t("common.view")}
                        </Link>
                        <Link
                          href={`/create/${template.id}`}
                          onClick={(event) => event.stopPropagation()}
                          className="inline-flex w-full items-center justify-center gap-1 whitespace-nowrap rounded-full bg-champagne px-2 py-2.5 text-[9.5px] font-bold uppercase tracking-[0.08em] text-[#2b2115] transition hover:bg-champagne-light"
                        >
                          {t("common.create")} <ArrowUpRight size={11} />
                        </Link>
                      </div>
                    </div>
                    {activeCard === template.id && (
                      <button
                        type="button"
                        onClick={(event) => {
                          event.stopPropagation();
                          setActiveCard(null);
                        }}
                        aria-label={t("common.close")}
                        className="absolute left-2 top-2 z-30 grid h-6 w-6 place-items-center rounded-full border border-white/30 bg-black/40 text-white backdrop-blur-md transition hover:bg-black/60"
                      >
                        <X size={12} />
                      </button>
                    )}
                  </div>
                </div>

                <div className="mt-2.5 flex items-start justify-between gap-2 px-0.5">
                  <div className="min-w-0">
                    <h3 className="serif-display truncate text-[1.02rem] font-semibold leading-tight text-burgundy-deep">
                      {lang === "ru" ? template.nameRu : template.name}
                    </h3>
                    <p className="mt-0.5 line-clamp-1 text-[8.5px] text-burgundy/45">{tl(template.tagline, lang)}</p>
                    <div className="mt-1.5 flex flex-wrap items-center gap-1">
                      <span className="rounded-full bg-burgundy/6 px-1.5 py-0.5 text-[7px] font-semibold uppercase tracking-[0.08em] text-burgundy/50">
                        {tl(SECTIONS.find((section) => section.test(template))?.label ?? CATEGORY_LABELS[template.category], lang)}
                      </span>
                      <span className="rounded-full bg-champagne/15 px-1.5 py-0.5 text-[7px] font-bold uppercase tracking-[0.06em] text-champagne-deep">
                        {t("common.free")}
                      </span>
                    </div>
                  </div>
                  <Link
                    href={`/create/${template.id}`}
                    aria-label={t("common.create")}
                    className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-champagne/35 bg-white/60 text-burgundy/50 transition group-hover:border-champagne group-hover:bg-champagne group-hover:text-[#2b2115]"
                  >
                    <ArrowRight size={13} />
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}

        <p className="mt-7 text-center text-[9px] uppercase tracking-[0.18em] text-burgundy/30">
          {translate("free.badge", lang)} · {TEMPLATES.length} / {TEMPLATES.length}
        </p>
      </div>
    </section>
  );
}
