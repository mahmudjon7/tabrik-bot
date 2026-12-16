"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, ArrowUpRight, Music2, ShieldCheck, Sparkles, Star } from "lucide-react";
import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useLang } from "@/components/providers/LanguageProvider";
import { FeedbackBar } from "@/components/landing/FeedbackBar";
import { AmbientOrbs } from "@/components/ui/AmbientOrbs";
import { AmbientParticles } from "@/components/templates/AmbientParticles";
import { InvitationExperience } from "@/components/templates/InvitationExperience";
import { PhoneFrame } from "@/components/templates/PhoneFrame";
import { demoData, getTemplate, TEMPLATES } from "@/lib/templatesData";
import { tl } from "@/lib/i18n";

const SHOWCASE_IDS = ["safir-oltin", "burgundy-roses", "birthday-bloom", "teatro"];

export function Hero() {
  const { lang, t } = useLang();
  const [active, setActive] = useState(0);
  const [tilt, setTilt] = useState({ x: -2, y: 0 });
  const showcase = useMemo(
    () => SHOWCASE_IDS.map((id) => getTemplate(id)).filter((item): item is NonNullable<typeof item> => Boolean(item)),
    [],
  );
  const template = showcase[active % showcase.length] ?? TEMPLATES[0];
  const data = useMemo(() => demoData(template, lang), [template, lang]);

  useEffect(() => {
    const interval = window.setInterval(() => {
      setActive((value) => (value + 1) % SHOWCASE_IDS.length);
    }, 6500);
    return () => window.clearInterval(interval);
  }, []);

  return (
    <section id="top" className="relative overflow-hidden pb-8 pt-10 sm:pt-14 lg:pb-16">
      <AmbientOrbs tone="warm" opacity={0.62} />
      <AmbientParticles category="wedding" level="rich" accent="#C5A059" className="opacity-70" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[70%] opacity-60"
        style={{ background: "radial-gradient(ellipse at 72% 30%, rgba(197,160,89,0.16) 0%, transparent 65%)" }}
      />

      <div className="relative mx-auto grid max-w-7xl items-center gap-12 px-5 lg:grid-cols-[1.02fr_0.98fr] lg:gap-8 lg:px-8">
        <div className="relative z-10">
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1] }}
            className="inline-flex items-center gap-2 rounded-full border border-champagne/40 bg-white/65 px-3.5 py-1.5 shadow-sm backdrop-blur-xl"
          >
            <span className="grid h-5 w-5 place-items-center rounded-full bg-champagne/15">
              <Sparkles size={11} className="text-champagne-deep" />
            </span>
            <span className="text-[9px] font-bold uppercase tracking-[0.24em] text-burgundy/65">{t("hero.eyebrow")}</span>
            <span className="ml-1 h-1 w-1 rounded-full bg-champagne" />
            <span className="text-[9px] font-semibold text-champagne-deep">UZ · RU</span>
          </motion.div>

          <motion.h1
            initial={{ opacity: 0, y: 26 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="serif-display mt-6 text-[2.9rem] font-medium leading-[0.94] tracking-[-0.025em] text-burgundy-deep sm:text-[4.4rem] lg:text-[4.2rem] xl:text-[4.8rem]"
          >
            {t("hero.title1")}
            <br />
            <span className="script-accent gold-text pr-2 text-[0.72em] font-normal">{t("hero.titleAccent")}</span>
            <br />
            {t("hero.title2")}
          </motion.h1>

          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.16 }}
            className="mt-6 max-w-lg text-[13px] leading-relaxed text-burgundy/62 sm:text-sm"
          >
            {t("hero.desc")}
          </motion.p>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.24 }}
            className="mt-7 flex flex-wrap items-center gap-2.5"
          >
            <Link
              href="/#templates"
              className="group inline-flex items-center gap-2 rounded-full bg-burgundy px-6 py-3.5 text-[11.5px] font-semibold tracking-[0.04em] text-ivory shadow-[0_22px_50px_-22px_rgba(74,28,36,0.8)] transition hover:bg-burgundy-light"
            >
              {t("hero.cta")}
              <ArrowRight size={15} className="transition group-hover:translate-x-0.5" />
            </Link>
            <Link
              href={`/invite?t=${template.id}`}
              className="inline-flex items-center gap-2 rounded-full border border-champagne/45 bg-white/60 px-5 py-3.5 text-[11.5px] font-semibold text-burgundy/75 shadow-sm backdrop-blur-xl transition hover:bg-white"
            >
              <Star size={14} className="text-champagne-deep" />
              {lang === "ru" ? "Живое приглашение" : "Tayyor taklifnoma"}
            </Link>
            <span className="hidden text-[10px] text-burgundy/40 sm:inline">{t("hero.note")}</span>
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 18 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.9, delay: 0.32 }}
            className="mt-8 inline-flex max-w-full flex-wrap items-center gap-2 rounded-2xl border border-champagne/40 bg-white/55 px-3.5 py-2.5 shadow-[0_18px_50px_-30px_rgba(74,28,36,0.4)] backdrop-blur-2xl"
          >
            <ShieldCheck size={15} className="shrink-0 text-champagne-deep" />
            <span className="text-[10.5px] font-semibold text-burgundy/75">{t("free.badge")}</span>
          </motion.div>

          <div className="mt-9 grid max-w-md grid-cols-3 gap-4 border-t border-burgundy/10 pt-5">
            {[
              { value: t("hero.stat1"), label: t("hero.stat1label") },
              { value: t("hero.stat2"), label: t("hero.stat2label") },
              { value: t("hero.stat3"), label: t("hero.stat3label") },
            ].map((stat) => (
              <div key={stat.label}>
                <p className="serif-display text-2xl font-semibold text-burgundy-deep">{stat.value}</p>
                <p className="mt-0.5 text-[9px] uppercase tracking-[0.14em] text-burgundy/45">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="relative z-10 flex flex-col items-center justify-center lg:items-end">
          <FeedbackBar />
          <div
            className="relative"
            style={{ perspective: "1600px" }}
            onPointerMove={(event) => {
              if (typeof window !== "undefined" && window.innerWidth < 1024) return;
              const rect = event.currentTarget.getBoundingClientRect();
              const px = (event.clientX - rect.left) / rect.width - 0.5;
              const py = (event.clientY - rect.top) / rect.height - 0.5;
              setTilt({ x: -py * 7, y: px * 9 });
            }}
            onPointerLeave={() => setTilt({ x: -2, y: 0 })}
          >
            <div
              aria-hidden="true"
              className="absolute left-1/2 top-1/2 h-[560px] w-[560px] max-w-[90vw] -translate-x-1/2 -translate-y-1/2 rounded-full opacity-70 blur-3xl"
              style={{ background: "radial-gradient(circle, rgba(197,160,89,0.28) 0%, rgba(197,160,89,0) 70%)" }}
            />

            <div
              className="relative transition-transform duration-300 ease-out will-change-transform"
              style={{ transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)` }}
            >
              <PhoneFrame className="h-[690px] w-[318px] sm:h-[745px] sm:w-[344px]">
                <div className="relative h-full w-full [--notch:34px]">
                  <AnimatePresence mode="wait">
                    <motion.div
                      key={template.id + lang}
                      initial={{ opacity: 0, scale: 1.015 }}
                      animate={{ opacity: 1, scale: 1 }}
                      exit={{ opacity: 0, scale: 0.99 }}
                      transition={{ duration: 0.55 }}
                      className="h-full"
                    >
                      <InvitationExperience
                        template={template}
                        data={data}
                        lang={lang}
                        mode="preview"
                        showMusic={false}
                      />
                    </motion.div>
                  </AnimatePresence>
                  <div className="pointer-events-none absolute inset-x-0 bottom-0 z-30 h-16 bg-gradient-to-t from-black/25 to-transparent" />
                </div>
              </PhoneFrame>

              <div className="absolute -left-5 top-16 hidden rounded-2xl border border-champagne/40 bg-white/70 px-3 py-2 shadow-glass backdrop-blur-2xl sm:block">
                <div className="flex items-center gap-2">
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-champagne/15">
                    <Sparkles size={11} className="text-champagne-deep" />
                  </span>
                  <div>
                    <p className="text-[8px] uppercase tracking-[0.16em] text-burgundy/40">Jonli ko'rinish</p>
                    <p className="text-[10px] font-semibold text-burgundy/75">{lang === "ru" ? template.nameRu : template.name}</p>
                  </div>
                </div>
              </div>

              <div className="absolute -right-4 bottom-24 hidden rounded-2xl border border-champagne/40 bg-white/70 px-3 py-2 shadow-glass backdrop-blur-2xl sm:block">
                <div className="flex items-center gap-2">
                  <span className="grid h-6 w-6 place-items-center rounded-full bg-burgundy/10">
                    <Music2 size={11} className="text-burgundy/70" />
                  </span>
                  <div>
                    <p className="text-[8px] uppercase tracking-[0.16em] text-burgundy/40">BlissDay_music</p>
                    <p className="text-[10px] font-semibold text-burgundy/75">12 real trek</p>
                  </div>
                </div>
              </div>
            </div>
          </div>

          <div className="mt-5 flex items-center gap-2">
            {showcase.map((item, index) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setActive(index)}
                aria-label={tl({ uz: item.name, ru: item.nameRu }, lang)}
                aria-pressed={index === active}
                className="h-1.5 rounded-full transition-all"
                style={{
                  width: index === active ? 26 : 7,
                  background: index === active ? "#C5A059" : "rgba(74,28,36,0.18)",
                }}
              />
            ))}
            <span className="ml-2 text-[8px] uppercase tracking-[0.2em] text-burgundy/35">
              {String(active + 1).padStart(2, "0")} / {String(showcase.length).padStart(2, "0")}
            </span>
          </div>

          <Link
            href={`/create/${template.id}`}
            className="mt-3 inline-flex items-center gap-1.5 rounded-full border border-champagne/35 bg-white/55 px-3.5 py-1.5 text-[9px] font-semibold uppercase tracking-[0.16em] text-burgundy/60 backdrop-blur-md transition hover:bg-white"
          >
            {lang === "ru" ? "Настроить этот шаблон" : "Shu shablonni sozlash"}
            <ArrowUpRight size={11} />
          </Link>
        </div>
      </div>
    </section>
  );
}
