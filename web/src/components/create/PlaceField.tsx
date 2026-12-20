"use client";

import { CircleAlert, CircleCheck, ExternalLink, MapPinned, Trash2 } from "lucide-react";
import { lazy, Suspense, useState } from "react";
import { MapImage } from "@/components/map/MapImage";
import { Modal } from "@/components/ui/Modal";
import { placeOf } from "@/legacy/lib/coords";
import { links } from "@/legacy/lib/geo";
import { tl } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

const MapPicker = lazy(() => import("@/components/map/MapPicker"));

/** Tadbir joyi: yuboruvchi belgilaydi va mehmon ko'radigan xaritani o'zi ham ko'rib tekshiradi. */
export function PlaceField({ value, onChange, lang }: { value: string; onChange: (url: string) => void; lang: Lang }) {
  const [open, setOpen] = useState(false);
  const place = placeOf(value);
  const href = place ? (place.point ? links.yandex(place.point) : place.link) : "";

  return (
    <div className="space-y-2">
      {place?.point && (
        <a href={href} target="_blank" rel="noreferrer noopener" className="block overflow-hidden rounded-2xl border border-champagne/40">
          <MapImage point={place.point} height={180} />
        </a>
      )}
      <p className={`flex items-start gap-2 text-[12px] font-medium leading-snug ${place ? "text-[#1e7a4f]" : "text-[#a8541b]"}`}>
        {place ? <CircleCheck size={15} className="mt-px shrink-0" /> : <CircleAlert size={15} className="mt-px shrink-0" />}
        {tl(
          place?.point
            ? { uz: "Joy belgilandi. Mehmonlar shu xaritani ko'radi, nuqtani tekshiring.", ru: "Место отмечено. Гости увидят эту карту, проверьте точку." }
            : place
              ? { uz: "Havola qo'shilgan, lekin xarita rasmi chiqmaydi. Rasm uchun joyni xaritada belgilang.", ru: "Ссылка добавлена, но без картинки карты. Отметьте место на карте." }
              : { uz: "Joy belgilanmagan: mehmonlarga xarita ko'rsatilmaydi.", ru: "Место не отмечено: гости не увидят карту." },
          lang,
        )}
      </p>
      <div className="flex gap-2">
        <button type="button" onClick={() => setOpen(true)} className={`inline-flex flex-1 items-center justify-center gap-2 rounded-xl px-4 py-3 text-[13px] font-semibold ${place ? "border border-champagne/50 bg-white/80 text-burgundy-deep" : "bg-burgundy text-ivory"}`}>
          <MapPinned size={16} />
          {tl(place ? { uz: "Joyni o'zgartirish", ru: "Изменить место" } : { uz: "Xaritani ochish", ru: "Открыть карту" }, lang)}
        </button>
        {place && !place.point && (
          <a href={href} target="_blank" rel="noreferrer noopener" aria-label={tl({ uz: "Havolani tekshirish", ru: "Проверить ссылку" }, lang)} className="grid w-12 place-items-center rounded-xl border border-champagne/50 bg-white/80 text-burgundy-deep">
            <ExternalLink size={16} />
          </a>
        )}
        {place && (
          <button type="button" onClick={() => onChange("")} aria-label={tl({ uz: "Joyni olib tashlash", ru: "Убрать место" }, lang)} className="grid w-12 place-items-center rounded-xl border border-champagne/50 bg-white/80 text-[#C0392B]">
            <Trash2 size={16} />
          </button>
        )}
      </div>
      <Modal open={open} onClose={() => setOpen(false)} title={tl({ uz: "Tadbir joyi", ru: "Место события" }, lang)}>
        <Suspense fallback={<div className="h-[44dvh]" />}>
          <MapPicker value={value} lang={lang} onSave={(url) => { onChange(url); setOpen(false); }} />
        </Suspense>
      </Modal>
    </div>
  );
}
