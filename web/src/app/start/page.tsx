"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Cake, Flower2, Gift, Heart, Mail, Sparkles, Star } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { useLang } from "@/components/providers/LanguageProvider";
import { AmbientOrbs } from "@/components/ui/AmbientOrbs";
import { Logo } from "@/components/ui/Logo";
import { LangSwitch } from "@/components/ui/LangSwitch";
import { SECTION_COUNTS, SECTIONS, type Purpose, type SectionKey } from "@/lib/sections";
import { tl } from "@/lib/i18n";
import { navigate } from "@/shims/router";

const ICONS: Record<SectionKey, typeof Heart> = {
  wedding: Heart,
  "bday-invite": Cake,
  "bday-greet": Gift,
  mom: Flower2,
  holiday: Star,
};

const PURPOSES: { key: Purpose; icon: typeof Mail; title: { uz: string; ru: string }; desc: { uz: string; ru: string } }[] = [
  {
    key: "invite",
    icon: Mail,
    title: { uz: "Taklifnoma", ru: "Приглашение" },
    desc: { uz: "Mehmonlarni to'y yoki tug'ilgan kunga chaqirish", ru: "Пригласить гостей на свадьбу или день рождения" },
  },
  {
    key: "greet",
    icon: Gift,
    title: { uz: "Tabrik", ru: "Поздравление" },
    desc: { uz: "Yaqin insoningizni jonli tabrik bilan xursand qilish", ru: "Порадовать близкого живым поздравлением" },
  },
];

const ease = [0.16, 1, 0.3, 1] as const;

/** Ilovaga kirishdagi birinchi sahifa: avval «nima uchun?», keyin «kimga?». */
export default function StartPage() {
  const { lang } = useLang();
  const [purpose, setPurpose] = useState<Purpose | null>(null);
  const L = (uz: string, ru: string) => (lang === "ru" ? ru : uz);

  return (
    <div className="relative min-h-screen overflow-x-hidden">
      <AmbientOrbs tone="warm" opacity={0.55} />
      <div className="relative mx-auto flex min-h-screen max-w-md flex-col px-5 pb-8 pt-5">
        <header className="flex items-center justify-between">
          <Logo />
          <LangSwitch />
        </header>

        <div className="mt-8 flex items-center gap-1.5" aria-hidden="true">
          <span className="h-1 w-8 rounded-full bg-champagne" />
          <span className={`h-1 w-8 rounded-full transition ${purpose ? "bg-champagne" : "bg-burgundy/10"}`} />
          <span className="ml-2 text-[9px] font-bold uppercase tracking-[0.2em] text-burgundy/40">{purpose ? "2 / 2" : "1 / 2"}</span>
        </div>

        <AnimatePresence mode="wait">
          {!purpose ? (
            <motion.section key="purpose" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.45, ease }}>
              <h1 className="serif-display mt-4 text-[2.5rem] font-medium leading-[1] text-burgundy-deep">
                {L("Nima yubormoqchisiz?", "Что хотите отправить?")}
              </h1>
              <p className="mt-3 text-[12.5px] leading-relaxed text-burgundy/55">
                {L("Hammasi tekin. Tanlang — mos shablonlarni ko'rsatamiz.", "Всё бесплатно. Выберите — покажем подходящие шаблоны.")}
              </p>
              <div className="mt-7 grid gap-3">
                {PURPOSES.map(({ key, icon: Icon, title, desc }) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setPurpose(key)}
                    className="group flex items-center gap-4 rounded-[1.4rem] border border-champagne/35 bg-white/75 p-5 text-left shadow-[0_22px_60px_-34px_rgba(74,28,36,0.5)] backdrop-blur-xl transition hover:border-champagne/70 active:scale-[0.99]"
                  >
                    <span className="grid h-14 w-14 shrink-0 place-items-center rounded-2xl bg-gradient-to-br from-burgundy to-burgundy-deep text-ivory shadow-md">
                      <Icon size={24} />
                    </span>
                    <span className="flex-1">
                      <span className="serif-display block text-[1.6rem] font-medium leading-none text-burgundy-deep">{tl(title, lang)}</span>
                      <span className="mt-1.5 block text-[11.5px] leading-snug text-burgundy/55">{tl(desc, lang)}</span>
                    </span>
                    <ArrowRight size={18} className="shrink-0 text-champagne-deep transition group-hover:translate-x-1" />
                  </button>
                ))}
              </div>
            </motion.section>
          ) : (
            <motion.section key="whom" initial={{ opacity: 0, x: 24 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: -24 }} transition={{ duration: 0.45, ease }}>
              <button type="button" onClick={() => setPurpose(null)} className="mt-4 inline-flex items-center gap-1.5 text-[11px] font-semibold text-burgundy/50 hover:text-burgundy">
                <ArrowLeft size={13} /> {L("Orqaga", "Назад")}
              </button>
              <h1 className="serif-display mt-2 text-[2.5rem] font-medium leading-[1] text-burgundy-deep">
                {purpose === "invite" ? L("Qaysi tadbirga?", "На какое событие?") : L("Kimga?", "Кому?")}
              </h1>
              <div className="mt-6 grid gap-2.5">
                {SECTIONS.filter((section) => section.purpose === purpose).map((section) => {
                  const Icon = ICONS[section.key];
                  return (
                    <button
                      key={section.key}
                      type="button"
                      onClick={() => navigate(`/templates?bolim=${section.key}`)}
                      className="group flex items-center gap-3.5 rounded-2xl border border-champagne/30 bg-white/75 px-4 py-3.5 text-left backdrop-blur-xl transition hover:border-champagne/70 active:scale-[0.99]"
                    >
                      <span className="grid h-11 w-11 shrink-0 place-items-center rounded-xl bg-champagne/15 text-champagne-deep">
                        <Icon size={19} />
                      </span>
                      <span className="flex-1">
                        <span className="block text-[14px] font-semibold text-burgundy-deep">{tl(section.ask, lang)}</span>
                        <span className="mt-0.5 block text-[10.5px] text-burgundy/45">
                          {tl(section.label, lang)} · {SECTION_COUNTS[section.key]} {L("ta shablon", "шаблонов")}
                        </span>
                      </span>
                      <ArrowRight size={16} className="shrink-0 text-champagne-deep transition group-hover:translate-x-1" />
                    </button>
                  );
                })}
              </div>
            </motion.section>
          )}
        </AnimatePresence>

        <div className="mt-auto flex items-center justify-between pt-10 text-[11px] font-semibold">
          <Link href="/templates" className="inline-flex items-center gap-1.5 text-burgundy/55 hover:text-burgundy">
            <Sparkles size={13} className="text-champagne-deep" /> {L("Barcha shablonlar", "Все шаблоны")}
          </Link>
          <Link href="/about" className="text-burgundy/40 hover:text-burgundy">{L("Sayt haqida", "О сайте")}</Link>
        </div>
      </div>
    </div>
  );
}
