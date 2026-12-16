"use client";

import { Check, ImagePlus, Loader2, RotateCcw, Trash2 } from "lucide-react";
import { useRef, useState } from "react";
import { useLang } from "@/components/providers/LanguageProvider";
import { BACKGROUNDS, isPhotoBg } from "@/lib/backgrounds";
import { tl } from "@/lib/i18n";
import { uploadPhoto } from "@/lib/server";
import type { TemplateDef } from "@/lib/types";

const TYPES = ["image/jpeg", "image/png", "image/webp", "image/avif"];

/** Bitta rasm tanlash va yuklash. */
export function PhotoInput({ value, onChange }: { value?: string; onChange: (value?: string) => void }) {
  const { lang, t } = useLang();
  const input = useRef<HTMLInputElement | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState("");

  const pick = async (file?: File) => {
    if (!file) return;
    if (!TYPES.includes(file.type)) return setError(t("create.photos.invalid"));
    if (file.size > 6 * 1024 * 1024) return setError(t("create.photos.tooLarge"));
    setBusy(true);
    setError("");
    try {
      onChange(await uploadPhoto(file));
    } catch {
      setError(t("create.photos.error"));
    }
    setBusy(false);
  };

  return (
    <div>
      <input ref={input} type="file" accept={TYPES.join(",")} className="hidden" onChange={(event) => { void pick(event.target.files?.[0]); event.target.value = ""; }} />
      <div className="flex items-center gap-2">
        {value && <img src={value} alt="" className="h-12 w-12 rounded-xl object-cover" />}
        <button type="button" disabled={busy} onClick={() => input.current?.click()} className="inline-flex flex-1 items-center justify-center gap-2 rounded-xl border border-dashed border-champagne/60 bg-champagne/10 px-3 py-3 text-[12px] font-semibold text-burgundy-deep transition hover:bg-champagne/20 disabled:opacity-60">
          {busy ? <Loader2 size={14} className="animate-spin" /> : <ImagePlus size={14} />}
          {value ? tl({ uz: "Rasmni almashtirish", ru: "Заменить фото" }, lang) : tl({ uz: "O'z rasmingizni yuklash", ru: "Загрузить своё фото" }, lang)}
        </button>
        {value && (
          <button type="button" onClick={() => onChange(undefined)} aria-label={tl({ uz: "Rasmni olib tashlash", ru: "Убрать фото" }, lang)} className="grid h-11 w-11 place-items-center rounded-xl border border-burgundy/15 bg-white/70 text-burgundy/70"><Trash2 size={14} /></button>
        )}
      </div>
      {error && <p className="mt-1.5 text-[11px] text-[#C0392B]" role="alert">{error}</p>}
    </div>
  );
}

export function BackgroundPicker({ template, value, onChange }: { template: TemplateDef; value?: string; onChange: (value?: string) => void }) {
  const { lang } = useLang();
  const items = [{ id: undefined, name: { uz: "Shablonniki", ru: "Как в шаблоне" }, swatch: template.theme.background }, ...BACKGROUNDS];
  return (
    <div className="space-y-3">
      <div className="grid grid-cols-4 gap-2">
        {items.map((item) => {
          const active = value === item.id;
          return (
            <button key={item.id ?? "default"} type="button" aria-pressed={active} onClick={() => onChange(item.id)} className="text-center outline-none">
              <span className={`relative grid h-16 w-full place-items-center overflow-hidden rounded-xl border-2 transition ${active ? "border-burgundy" : "border-white"}`} style={{ background: item.swatch, boxShadow: "0 4px 12px -6px rgba(74,28,36,.5)" }}>
                {active ? <span className="grid h-6 w-6 place-items-center rounded-full bg-burgundy text-ivory"><Check size={13} /></span> : !item.id && <RotateCcw size={14} style={{ color: template.theme.ink }} />}
              </span>
              <span className="mt-1 block text-[10px] font-medium leading-tight text-burgundy/75">{tl(item.name, lang)}</span>
            </button>
          );
        })}
      </div>
      <PhotoInput value={isPhotoBg(value) ? value : undefined} onChange={onChange} />
    </div>
  );
}
