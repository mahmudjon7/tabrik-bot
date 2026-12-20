import L from "leaflet";
import "leaflet/dist/leaflet.css";
import { Check, Loader2, LocateFixed } from "lucide-react";
import { useEffect, useRef, useState } from "react";
import { coordLink, isExactPlace, parseCoords, parseView, type LatLon } from "@/legacy/lib/coords";
import { currentLocation } from "@/legacy/lib/geo";
import { tl } from "@/lib/i18n";
import type { Lang } from "@/lib/types";

const PIN = L.divIcon({
  className: "",
  iconSize: [40, 55],
  iconAnchor: [20, 54],
  html: '<svg viewBox="0 0 32 44" width="40" height="55"><path d="M16 43C11 33 2 26 2 16a14 14 0 1 1 28 0c0 10-9 17-14 27z" fill="#E0242F" stroke="#fff" stroke-width="2"/><circle cx="16" cy="16" r="5.5" fill="#fff"/></svg>',
});

const TEXT = {
  tap: { uz: "Xaritani yaqinlashtiring va aniq joyni bosing", ru: "Приблизьте карту и нажмите на точное место" },
  closer: { uz: "Yaqinlashdi. Endi aniq joyni bosing", ru: "Приблизили. Теперь нажмите на точное место" },
  placed: { uz: "Nuqta to'g'rimi? Uni surib to'g'rilash mumkin", ru: "Точка верна? Её можно передвинуть" },
  noPoint: { uz: "Bu havolada aniq nuqta yo'q. Joyni xaritada bosing", ru: "В этой ссылке нет точного места. Нажмите на карте" },
  short: { uz: "Qisqa havola qabul qilindi, lekin unda xarita rasmi chiqmaydi. Rasm uchun joyni xaritada bosing", ru: "Короткая ссылка принята, но без картинки карты. Для картинки нажмите место на карте" },
  here: { uz: "Hozir turgan joyim", ru: "Моё местоположение" },
  paste: { uz: "Yoki Google / Yandex havolasini qo'ying", ru: "Или вставьте ссылку Google / Яндекс" },
  save: { uz: "Shu joyni saqlash", ru: "Сохранить место" },
  geoFail: { uz: "Joylashuvni aniqlab bo'lmadi. Ruxsat va GPS'ni tekshiring", ru: "Не удалось определить место. Проверьте доступ и GPS" },
};

/** Joy tanlash: nuqta faqat odam o'zi bosganda qo'yiladi, xarita o'rtasi hech qachon joy deb olinmaydi. */
export default function MapPicker({ value, onSave, lang }: { value: string; onSave: (url: string) => void; lang: Lang }) {
  const box = useRef<HTMLDivElement>(null);
  const map = useRef<L.Map | null>(null);
  const marker = useRef<L.Marker | null>(null);
  const [point, setPoint] = useState<LatLon | null>(() => parseCoords(value));
  const [link, setLink] = useState("");
  const [note, setNote] = useState<keyof typeof TEXT>(point ? "placed" : "tap");
  const [busy, setBusy] = useState(false);

  const place = (p: LatLon, move = true) => {
    const m = map.current;
    if (!m) return;
    if (marker.current) marker.current.setLatLng([p.lat, p.lon]);
    else {
      const pin = L.marker([p.lat, p.lon], { icon: PIN, draggable: true }).addTo(m);
      pin.on("dragend", () => {
        const at = pin.getLatLng().wrap();
        setPoint({ lat: at.lat, lon: at.lng });
      });
      marker.current = pin;
    }
    if (move) m.setView([p.lat, p.lon], 17);
    setPoint(p);
    setLink("");
    setNote("placed");
  };

  useEffect(() => {
    const m = L.map(box.current!);
    map.current = m;
    m.attributionControl.setPrefix(false);
    L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", { maxZoom: 19, attribution: "© OpenStreetMap" }).addTo(m);
    m.setView([41.2, 64.6], 5);
    const start = parseCoords(value);
    const view = parseView(value);
    if (start) place(start);
    else if (view) m.setView([view.lat, view.lon], 15);
    m.on("click", (event: L.LeafletMouseEvent) => {
      const at = event.latlng.wrap();
      // Uzoqdan bosilgan nuqta yuzlab metr adashadi: avval yaqinlashtiramiz
      if (m.getZoom() < 15) {
        m.setView(at, Math.min(16, m.getZoom() + 4));
        setNote("closer");
      } else place({ lat: at.lat, lon: at.lng }, false);
    });
    const size = new ResizeObserver(() => m.invalidateSize());
    size.observe(box.current!);
    return () => {
      size.disconnect();
      m.remove();
      map.current = null;
      marker.current = null;
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const here = async () => {
    setBusy(true);
    try {
      place(await currentLocation());
    } catch {
      setNote("geoFail");
    } finally {
      setBusy(false);
    }
  };

  const paste = (raw: string) => {
    setLink(raw);
    if (!raw.trim()) return;
    const p = parseCoords(raw);
    if (p) {
      place(p);
      return;
    }
    // Yangi havola eski nuqtani almashtiradi, aks holda boshqa joy saqlanib qoladi
    marker.current?.remove();
    marker.current = null;
    setPoint(null);
    const view = parseView(raw);
    if (view) map.current?.setView([view.lat, view.lon], 16);
    setNote(isExactPlace(raw) ? "short" : "noPoint");
  };

  const result = point ? coordLink(point) : isExactPlace(link) ? link.trim() : "";

  return (
    <div className="space-y-3">
      <p className="text-[13px] font-semibold text-burgundy-deep" aria-live="polite">{tl(TEXT[note], lang)}</p>
      <div ref={box} className="relative z-0 isolate h-[44dvh] min-h-[240px] w-full overflow-hidden rounded-2xl border border-champagne/40" />
      <button type="button" onClick={here} disabled={busy} className="inline-flex w-full items-center justify-center gap-2 rounded-xl border border-champagne/50 bg-white/80 px-4 py-3 text-[13px] font-semibold text-burgundy-deep disabled:opacity-60">
        {busy ? <Loader2 size={16} className="animate-spin" /> : <LocateFixed size={16} />} {tl(TEXT.here, lang)}
      </button>
      <input className="field" value={link} onChange={(event) => paste(event.target.value)} placeholder={tl(TEXT.paste, lang)} aria-label={tl(TEXT.paste, lang)} maxLength={800} />
      <button type="button" disabled={!result} onClick={() => onSave(result)} className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-burgundy px-4 py-3.5 text-[14px] font-semibold text-ivory disabled:opacity-40">
        <Check size={16} /> {tl(TEXT.save, lang)}
      </button>
    </div>
  );
}
