"use client";

import { useLang } from "@/components/providers/LanguageProvider";
import type { Lang } from "@/lib/types";
import { cn } from "@/lib/cn";

export function LangSwitch({ dark = false, className }: { dark?: boolean; className?: string }) {
  const { lang, setLang } = useLang();
  const options: { id: Lang; label: string }[] = [
    { id: "uz", label: "UZ" },
    { id: "ru", label: "RU" },
  ];
  return (
    <div
      className={cn("inline-flex items-center rounded-full border p-0.5", className)}
      style={{
        borderColor: dark ? "rgba(250,247,242,0.18)" : "rgba(197,160,89,0.3)",
        background: dark ? "rgba(255,255,255,0.08)" : "rgba(255,255,255,0.55)",
      }}
      role="group"
      aria-label="Language"
    >
      {options.map((option) => {
        const active = lang === option.id;
        return (
          <button
            key={option.id}
            type="button"
            onClick={() => setLang(option.id)}
            aria-pressed={active}
            className={cn(
              "rounded-full px-2.5 py-1 text-[10px] font-bold tracking-[0.12em] transition",
              active ? "text-white shadow-sm" : dark ? "text-ivory/55 hover:text-ivory" : "text-burgundy/50 hover:text-burgundy",
            )}
            style={active ? { background: dark ? "#C5A059" : "#4A1C24", color: dark ? "#1a120c" : "#FAF7F2" } : undefined}
          >
            {option.label}
          </button>
        );
      })}
    </div>
  );
}
