"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowUpRight, Menu, Sparkles, X } from "lucide-react";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Logo } from "@/components/ui/Logo";
import { LangSwitch } from "@/components/ui/LangSwitch";
import { useLang } from "@/components/providers/LanguageProvider";
import { cn } from "@/lib/cn";
import { getConfig } from "@/lib/server";

export function Navbar() {
  const { t } = useLang();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [admin, setAdmin] = useState(false);

  useEffect(() => {
    void getConfig().then((config) => setAdmin(Boolean(config.admin)));
  }, []);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 14);
    onScroll();
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") setMenuOpen(false);
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [menuOpen]);

  const links = [
    { href: "/#top", label: t("nav.home") },
    { href: "/#templates", label: t("nav.templates") },
    { href: "/#how", label: t("nav.how") },
    { href: "/#features", label: t("nav.features") },
  ];

  // Bu sahifalar alohida yuklanadi, shuning uchun oddiy havola
  const accountLinks = [
    { href: "/?my=all", label: t("nav.my") },
    ...(admin ? [{ href: "/?admin=1", label: t("nav.admin") }] : []),
  ];

  return (
    <header className="sticky top-0 z-50 px-3 pt-3 sm:px-5">
      <div
        className={cn(
          "mx-auto flex max-w-7xl items-center justify-between rounded-2xl border px-3 py-2.5 transition-all duration-300 sm:px-4",
          scrolled
            ? "border-champagne/35 bg-white/80 shadow-glass backdrop-blur-2xl"
            : "border-champagne/25 bg-white/55 backdrop-blur-xl",
        )}
      >
        <Link href="/" className="flex items-center" aria-label="BlissDay home">
          <Logo />
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="rounded-full px-3.5 py-2 text-[11px] font-semibold tracking-[0.02em] text-burgundy/65 transition hover:bg-white/70 hover:text-burgundy"
            >
              {link.label}
            </Link>
          ))}
          {accountLinks.map((link) => (
            <a
              key={link.href}
              href={link.href}
              className="rounded-full px-3.5 py-2 text-[11px] font-semibold tracking-[0.02em] text-burgundy/65 transition hover:bg-white/70 hover:text-burgundy"
            >
              {link.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <span className="hidden items-center gap-1.5 rounded-full border border-champagne/35 bg-champagne/10 px-2.5 py-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] text-champagne-deep xl:inline-flex">
            <Sparkles size={10} />
            100% Bepul
          </span>
          <LangSwitch />
          <Link
            href="/#templates"
            className="hidden items-center gap-1.5 rounded-full bg-burgundy px-4 py-2.5 text-[10.5px] font-semibold tracking-[0.04em] text-ivory shadow-[0_12px_30px_-14px_rgba(74,28,36,0.65)] transition hover:bg-burgundy-light sm:inline-flex"
          >
            {t("nav.create")}
            <ArrowUpRight size={13} />
          </Link>
          <button
            type="button"
            onClick={() => setMenuOpen((value) => !value)}
            aria-label={t("nav.menu")}
            aria-expanded={menuOpen}
            className="grid h-9 w-9 place-items-center rounded-full border border-champagne/30 bg-white/60 text-burgundy/70 lg:hidden"
          >
            {menuOpen ? <X size={16} /> : <Menu size={16} />}
          </button>
        </div>
      </div>

      <AnimatePresence>
        {menuOpen && (
          <motion.div
            initial={{ opacity: 0, y: -8, height: 0 }}
            animate={{ opacity: 1, y: 0, height: "auto" }}
            exit={{ opacity: 0, y: -8, height: 0 }}
            transition={{ duration: 0.22 }}
            className="mx-auto mt-2 max-w-7xl overflow-hidden rounded-2xl border border-champagne/30 bg-white/85 shadow-glass backdrop-blur-2xl lg:hidden"
          >
            <nav className="flex flex-col p-2">
              {links.map((link) => (
                <Link
                  key={link.href}
                  href={link.href}
                  onClick={() => setMenuOpen(false)}
                  className="rounded-xl px-3.5 py-3 text-sm font-medium text-burgundy/75 transition hover:bg-champagne/10"
                >
                  {link.label}
                </Link>
              ))}
              {accountLinks.map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  className="rounded-xl px-3.5 py-3 text-sm font-medium text-burgundy/75 transition hover:bg-champagne/10"
                >
                  {link.label}
                </a>
              ))}
              <Link
                href="/#templates"
                onClick={() => setMenuOpen(false)}
                className="mt-1 flex items-center justify-center gap-2 rounded-xl bg-burgundy px-4 py-3 text-xs font-semibold text-ivory"
              >
                {t("nav.create")}
                <ArrowUpRight size={14} />
              </Link>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </header>
  );
}
