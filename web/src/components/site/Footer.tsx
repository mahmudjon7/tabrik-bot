"use client";

import Link from "next/link";
import { Heart, Instagram, Send, Sparkles } from "lucide-react";
import { Logo } from "@/components/ui/Logo";
import { useEffect, useState } from "react";
import { useLang } from "@/components/providers/LanguageProvider";
import { getConfig } from "@/lib/server";

export function Footer() {
  const { t } = useLang();
  const [bot, setBot] = useState("");
  useEffect(() => {
    void getConfig().then((config) => setBot(config.bot));
  }, []);
  const year = new Date().getFullYear();

  return (
    <footer className="relative mt-20 overflow-hidden border-t border-champagne/20 bg-[#F5EFE6]/60 px-5 py-12">
      <div aria-hidden="true" className="pointer-events-none absolute -left-20 bottom-0 h-64 w-64 rounded-full bg-champagne/20 blur-3xl" />
      <div aria-hidden="true" className="pointer-events-none absolute -right-20 top-0 h-64 w-64 rounded-full bg-burgundy/10 blur-3xl" />

      <div className="relative mx-auto grid max-w-6xl gap-10 sm:grid-cols-2 lg:grid-cols-[1.4fr_1fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-4 max-w-xs text-[12px] leading-relaxed text-burgundy/55">{t("footer.tagline")}</p>
          <div className="mt-5 inline-flex items-center gap-2 rounded-full border border-champagne/40 bg-white/60 px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-champagne-deep backdrop-blur-md">
            <Sparkles size={11} />
            {t("free.badge")}
          </div>
        </div>

        <div>
          <h3 className="text-[9px] font-bold uppercase tracking-[0.24em] text-burgundy/45">{t("footer.catalog")}</h3>
          <ul className="mt-4 space-y-2.5 text-[12px] text-burgundy/65">
            <li><Link href="/#templates" className="transition hover:text-burgundy">To'y & Nikoh</Link></li>
            <li><Link href="/#templates" className="transition hover:text-burgundy">Tug'ilgan kun</Link></li>
            <li><Link href="/#templates" className="transition hover:text-burgundy">Bayram & Marosim</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-[9px] font-bold uppercase tracking-[0.24em] text-burgundy/45">{t("footer.platform")}</h3>
          <ul className="mt-4 space-y-2.5 text-[12px] text-burgundy/65">
            <li><Link href="/#how" className="transition hover:text-burgundy">{t("nav.how")}</Link></li>
            <li><Link href="/#features" className="transition hover:text-burgundy">{t("nav.features")}</Link></li>
            <li><Link href="/templates" className="transition hover:text-burgundy">{t("nav.templates")}</Link></li>
            <li><Link href="/create/nafis-silk" className="transition hover:text-burgundy">{t("nav.create")}</Link></li>
          </ul>
        </div>

        <div>
          <h3 className="text-[9px] font-bold uppercase tracking-[0.24em] text-burgundy/45">{t("footer.legal")}</h3>
          <ul className="mt-4 space-y-2.5 text-[12px] text-burgundy/65">
            <li><a href={`https://t.me/${bot}`} target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 transition hover:text-burgundy"><Send size={12} /> Telegram</a></li>
            <li><a href="https://instagram.com/" target="_blank" rel="noreferrer" className="inline-flex items-center gap-1.5 transition hover:text-burgundy"><Instagram size={12} /> Instagram</a></li>
            <li><a href="mailto:muhammadrizoisroilov90@gmail.com" className="break-all transition hover:text-burgundy">muhammadrizoisroilov90@gmail.com</a></li>
          </ul>
        </div>
      </div>

      <div className="relative mx-auto mt-10 flex max-w-6xl flex-col items-center justify-between gap-3 border-t border-champagne/20 pt-6 text-[10px] text-burgundy/45 sm:flex-row">
        <p>© {year} BlissDay · BaxtKuni. {t("footer.rights")}</p>
        <p className="inline-flex items-center gap-1.5">
          {t("footer.made")} <Heart size={10} className="text-champagne" fill="currentColor" /> Toshkent
        </p>
      </div>
    </footer>
  );
}
