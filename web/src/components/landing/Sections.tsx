"use client";

import {
  ArrowRight,
  CalendarDays,
  Check,
  HeartHandshake,
  Music2,
  QrCode,
  Share2,
  ShieldCheck,
  Smartphone,
  Sparkles,
  Wand2,
} from "lucide-react";
import Link from "next/link";
import { useLang } from "@/components/providers/LanguageProvider";
import { Reveal, RevealItem, RevealStagger } from "@/components/ui/Reveal";

const MARQUEE_KEYS = ["marquee.1", "marquee.2", "marquee.3", "marquee.4", "marquee.5", "marquee.6"];

export function FeatureStrip() {
  const { t } = useLang();
  return (
    <div className="mx-auto max-w-7xl px-5 lg:px-8">
      <div className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 rounded-2xl border border-champagne/25 bg-white/40 px-5 py-3 backdrop-blur-xl">
        {MARQUEE_KEYS.map((key) => (
          <span key={key} className="inline-flex items-center gap-2 text-[9px] font-semibold uppercase tracking-[0.16em] text-burgundy/45">
            <Sparkles size={9} className="text-champagne" />
            {t(key)}
          </span>
        ))}
      </div>
    </div>
  );
}

export function FreeBanner() {
  const { t, lang } = useLang();
  return (
    <section className="relative mx-auto mt-16 max-w-7xl px-5 lg:px-8">
      <Reveal>
        <div className="relative overflow-hidden rounded-[2rem] border border-champagne/35 bg-white/60 px-6 py-9 shadow-glass backdrop-blur-2xl sm:px-10">
          <div aria-hidden="true" className="pointer-events-none absolute -right-16 -top-20 h-56 w-56 rounded-full bg-champagne/25 blur-3xl" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-20 -left-16 h-56 w-56 rounded-full bg-burgundy/10 blur-3xl" />
          <div className="relative flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="flex items-start gap-4">
              <span className="grid h-12 w-12 shrink-0 place-items-center rounded-full border border-champagne/40 bg-champagne/12 text-champagne-deep shadow-gold">
                <ShieldCheck size={22} />
              </span>
              <div>
                <h2 className="serif-display text-[1.65rem] font-medium leading-tight text-burgundy-deep sm:text-[2.1rem]">
                  {t("free.badge")}
                </h2>
                <p className="mt-2 max-w-2xl text-[12px] leading-relaxed text-burgundy/55">{t("free.sub")}</p>
                <div className="mt-4 flex flex-wrap gap-2">
                  {[
                    lang === "ru" ? "Без paywall" : "Paywall yo'q",
                    lang === "ru" ? "Без подписки" : "Obuna yo'q",
                    lang === "ru" ? "Без скрытых функций" : "Yashirin funksiya yo'q",
                  ].map((item) => (
                    <span key={item} className="inline-flex items-center gap-1.5 rounded-full border border-champagne/30 bg-white/60 px-2.5 py-1 text-[9px] font-semibold text-burgundy/55">
                      <Check size={10} className="text-champagne-deep" />
                      {item}
                    </span>
                  ))}
                </div>
              </div>
            </div>
            <Link
              href="#templates"
              className="inline-flex shrink-0 items-center gap-2 rounded-full bg-burgundy px-5 py-3 text-[10.5px] font-semibold uppercase tracking-[0.12em] text-ivory shadow-[0_18px_40px_-20px_rgba(74,28,36,0.7)] transition hover:bg-burgundy-light"
            >
              {lang === "ru" ? "44 бесплатных шаблона" : "44 tekin shablon"}
              <ArrowRight size={14} />
            </Link>
          </div>
        </div>
      </Reveal>
    </section>
  );
}

export function HowItWorks() {
  const { t } = useLang();
  const steps = [
    { icon: Wand2, title: t("how.1.title"), desc: t("how.1.desc"), num: "01" },
    { icon: CalendarDays, title: t("how.2.title"), desc: t("how.2.desc"), num: "02" },
    { icon: Share2, title: t("how.3.title"), desc: t("how.3.desc"), num: "03" },
  ];
  return (
    <section id="how" className="relative mx-auto mt-24 max-w-7xl scroll-mt-24 px-5 lg:px-8">
      <Reveal className="text-center">
        <div className="inline-flex items-center gap-2 rounded-full border border-champagne/35 bg-white/55 px-3 py-1 backdrop-blur-md">
          <Sparkles size={10} className="text-champagne-deep" />
          <span className="text-[8.5px] font-bold uppercase tracking-[0.26em] text-burgundy/55">{t("how.eyebrow")}</span>
        </div>
        <h2 className="serif-display mx-auto mt-4 max-w-2xl text-[2.2rem] font-medium leading-[1.02] text-burgundy-deep sm:text-[3rem]">
          {t("how.title")}
        </h2>
      </Reveal>

      <RevealStagger className="mt-10 grid gap-4 md:grid-cols-3">
        {steps.map((step) => (
          <RevealItem key={step.num}>
            <div className="group relative h-full overflow-hidden rounded-[1.8rem] border border-champagne/25 bg-white/55 p-6 shadow-glass backdrop-blur-2xl transition duration-300 hover:-translate-y-1 hover:border-champagne/45">
              <div className="flex items-center justify-between">
                <span className="serif-display text-4xl font-light text-champagne/45">{step.num}</span>
                <span className="grid h-10 w-10 place-items-center rounded-full border border-champagne/35 bg-champagne/10 text-champagne-deep">
                  <step.icon size={17} />
                </span>
              </div>
              <h3 className="serif-display mt-5 text-xl font-semibold text-burgundy-deep">{step.title}</h3>
              <p className="mt-2 text-[11.5px] leading-relaxed text-burgundy/55">{step.desc}</p>
              <div className="mt-5 h-px w-10 bg-champagne/50 transition-all duration-300 group-hover:w-20" />
            </div>
          </RevealItem>
        ))}
      </RevealStagger>
    </section>
  );
}

export function Features() {
  const { t, lang } = useLang();
  const features = [
    { icon: Smartphone, title: t("features.1.title"), desc: t("features.1.desc") },
    { icon: Music2, title: t("features.2.title"), desc: t("features.2.desc") },
    { icon: Sparkles, title: t("features.3.title"), desc: t("features.3.desc") },
    { icon: QrCode, title: t("features.4.title"), desc: t("features.4.desc") },
  ];
  return (
    <section id="features" className="relative mx-auto mt-24 max-w-7xl scroll-mt-24 px-5 lg:px-8">
      <div className="grid gap-8 lg:grid-cols-[0.85fr_1.15fr] lg:items-start">
        <Reveal>
          <div className="inline-flex items-center gap-2 rounded-full border border-champagne/35 bg-white/55 px-3 py-1 backdrop-blur-md">
            <HeartHandshake size={10} className="text-champagne-deep" />
            <span className="text-[8.5px] font-bold uppercase tracking-[0.26em] text-burgundy/55">{t("features.eyebrow")}</span>
          </div>
          <h2 className="serif-display mt-4 text-[2.2rem] font-medium leading-[1.02] text-burgundy-deep sm:text-[2.9rem]">
            {t("features.title")}
          </h2>
          <p className="mt-3 max-w-md text-[12px] leading-relaxed text-burgundy/55">{t("hero.desc")}</p>
          <div className="mt-6 flex items-center gap-3">
            <div className="flex -space-x-2">
              {["#4A1C24", "#16263E", "#14362B", "#C5A059"].map((color) => (
                <span key={color} className="h-7 w-7 rounded-full border-2 border-ivory" style={{ background: color }} />
              ))}
            </div>
            <p className="text-[9px] uppercase tracking-[0.16em] text-burgundy/40">{lang === "ru" ? "44 бесплатных шаблона · 12 треков" : "44 tekin shablon · 12 trek"}</p>
          </div>
        </Reveal>

        <RevealStagger className="grid gap-3 sm:grid-cols-2">
          {features.map((feature) => (
            <RevealItem key={feature.title}>
              <div className="group h-full rounded-[1.5rem] border border-champagne/25 bg-white/55 p-5 shadow-[0_18px_50px_-36px_rgba(74,28,36,0.5)] backdrop-blur-2xl transition duration-300 hover:-translate-y-0.5 hover:border-champagne/45">
                <span className="grid h-9 w-9 place-items-center rounded-full border border-champagne/35 bg-gradient-to-br from-champagne/20 to-transparent text-champagne-deep">
                  <feature.icon size={15} />
                </span>
                <h3 className="mt-4 text-[12.5px] font-bold text-burgundy-deep">{feature.title}</h3>
                <p className="mt-1.5 text-[10.5px] leading-relaxed text-burgundy/52">{feature.desc}</p>
              </div>
            </RevealItem>
          ))}
        </RevealStagger>
      </div>
    </section>
  );
}

export function FinalCta() {
  const { t, lang } = useLang();
  return (
    <section className="relative mx-auto mt-24 max-w-7xl px-5 lg:px-8">
      <Reveal>
        <div className="relative overflow-hidden rounded-[2.2rem] bg-burgundy px-7 py-12 text-center shadow-[0_50px_100px_-40px_rgba(74,28,36,0.7)] sm:px-12 sm:py-16">
          <div aria-hidden="true" className="pointer-events-none absolute -left-20 -top-20 h-72 w-72 rounded-full bg-champagne/20 blur-3xl animate-drift" />
          <div aria-hidden="true" className="pointer-events-none absolute -bottom-24 -right-16 h-80 w-80 rounded-full bg-burgundy-light/60 blur-3xl animate-drift-slow" />
          <div aria-hidden="true" className="pointer-events-none absolute inset-0 opacity-25" style={{ background: "radial-gradient(circle at 70% 20%, rgba(197,160,89,0.5), transparent 50%)" }} />
          <div className="relative">
            <span className="mx-auto grid h-12 w-12 place-items-center rounded-full border border-champagne/50 bg-white/10 text-champagne-light">
              <Sparkles size={20} />
            </span>
            <h2 className="serif-display mx-auto mt-5 max-w-2xl text-[2.2rem] font-medium leading-[1.02] text-ivory sm:text-[3.3rem]">
              {t("cta.title")}
            </h2>
            <p className="mx-auto mt-3 max-w-lg text-[12px] leading-relaxed text-ivory/55">{t("cta.desc")}</p>
            <div className="mt-7 flex flex-wrap items-center justify-center gap-2.5">
              <Link
                href="#templates"
                className="inline-flex items-center gap-2 rounded-full bg-champagne px-6 py-3.5 text-[11px] font-bold uppercase tracking-[0.12em] text-[#2b2115] shadow-gold transition hover:bg-champagne-light"
              >
                {t("cta.button")}
                <ArrowRight size={14} />
              </Link>
              <Link
                href="/templates"
                className="inline-flex items-center gap-2 rounded-full border border-ivory/20 bg-white/5 px-5 py-3.5 text-[11px] font-semibold text-ivory/80 backdrop-blur-md transition hover:bg-white/10"
              >
                {t("hero.secondary")}
              </Link>
            </div>
            <p className="mt-5 text-[9px] uppercase tracking-[0.2em] text-ivory/35">
              {lang === "ru" ? "44 бесплатных шаблона · 12 треков" : "44 tekin shablon · 12 trek"}
            </p>
          </div>
        </div>
      </Reveal>
    </section>
  );
}
