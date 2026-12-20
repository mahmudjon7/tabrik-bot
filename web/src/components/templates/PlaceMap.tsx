"use client";

import { Navigation } from "lucide-react";
import { MapImage } from "@/components/map/MapImage";
import { placeOf } from "@/legacy/lib/coords";
import { links } from "@/legacy/lib/geo";
import { t, tl } from "@/lib/i18n";
import type { Lang, TemplateDef } from "@/lib/types";

/** Mehmonga xarita rasmi; joy belgilanmagan bo'lsa hech narsa chiqmaydi. */
export function PlaceMap({ mapUrl, theme, lang }: { mapUrl: string; theme: TemplateDef["theme"]; lang: Lang }) {
  const place = placeOf(mapUrl);
  if (!place) return null;
  const { point } = place;
  const button = "flex flex-1 items-center justify-center gap-2 px-2 py-3.5 text-[12px] font-semibold transition hover:opacity-80";
  const style = { borderColor: theme.border, color: theme.accent, background: theme.accentSoft };
  if (!point) {
    return (
      <a href={place.link} target="_blank" rel="noreferrer noopener" className={`border-t ${button}`} style={style}>
        <Navigation size={14} /> {t("invite.openMap", lang)}
      </a>
    );
  }
  return (
    <div className="border-t" style={{ borderColor: theme.border }}>
      <a href={links.yandex(point)} target="_blank" rel="noreferrer noopener" aria-label={t("invite.openMap", lang)} className="block">
        <MapImage point={point} height={220} />
      </a>
      <div className="flex">
        <a href={links.yandexRoute(point)} target="_blank" rel="noreferrer noopener" className={button} style={style}>
          <Navigation size={14} /> {tl({ uz: "Yo'l: Yandex", ru: "Маршрут: Яндекс" }, lang)}
        </a>
        <a href={links.googleRoute(point)} target="_blank" rel="noreferrer noopener" className={`border-l ${button}`} style={style}>
          <Navigation size={14} /> {tl({ uz: "Yo'l: Google", ru: "Маршрут: Google" }, lang)}
        </a>
      </div>
    </div>
  );
}
