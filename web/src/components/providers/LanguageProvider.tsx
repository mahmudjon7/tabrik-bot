"use client";

import { createContext, useCallback, useContext, useEffect, useMemo, useRef, useState } from "react";
import type { Lang } from "@/lib/types";
import { t as translate } from "@/lib/i18n";

type LanguageContextValue = {
  lang: Lang;
  setLang: (lang: Lang) => void;
  toggleLang: () => void;
  t: (key: string) => string;
};

const LanguageContext = createContext<LanguageContextValue | null>(null);

export function LanguageProvider({ children }: { children: React.ReactNode }) {
  const [lang, setLangState] = useState<Lang>("uz");
  const ready = useRef(false);

  useEffect(() => {
    try {
      const stored = window.localStorage.getItem("blissday.lang");
      if (stored === "ru" || stored === "uz") setLangState(stored);
    } catch {
      /* storage may be unavailable — default to Uzbek */
    }
    ready.current = true;
  }, []);

  useEffect(() => {
    document.documentElement.lang = lang;
    if (ready.current) {
      try {
        window.localStorage.setItem("blissday.lang", lang);
      } catch {
        /* noop */
      }
    }
  }, [lang]);

  const setLang = useCallback((next: Lang) => setLangState(next), []);
  const toggleLang = useCallback(() => setLangState((current) => (current === "uz" ? "ru" : "uz")), []);
  const t = useCallback((key: string) => translate(key, lang), [lang]);

  const value = useMemo(() => ({ lang, setLang, toggleLang, t }), [lang, setLang, toggleLang, t]);

  return <LanguageContext.Provider value={value}>{children}</LanguageContext.Provider>;
}

export function useLang(): LanguageContextValue {
  const context = useContext(LanguageContext);
  if (!context) {
    throw new Error("useLang must be used inside LanguageProvider");
  }
  return context;
}
