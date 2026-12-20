// Xarita havolasidan aniq nuqtani ajratish. Server tomoni: backend/place.go (qoidalar bir xil bo'lsin).

export type LatLon = { lat: number; lon: number };

export const validPoint = (lat: number, lon: number) => isFinite(lat) && isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180 && !(lat === 0 && lon === 0);

/** Saqlanadigan ko'rinish: Google havolasi, har qanday xaritada ochiladi */
export const coordLink = (p: LatLon) => `https://maps.google.com/?q=${p.lat.toFixed(6)},${p.lon.toFixed(6)}`;

const N = '(-?\\d{1,3}\\.\\d+)';
// Faqat belgilangan nuqta. Xarita oynasining markazi (ll=, @) nuqta hisoblanmaydi: u taxminiy.
const LON_LAT = [new RegExp(`[?&]pt=${N},\\s*${N}`), new RegExp(`(?:whatshere|poi)\\[point\\]=${N},\\s*${N}`)];
const LAT_LON = [
  new RegExp(`!3d${N}!4d${N}`),
  new RegExp(`[?&](?:q|query|destination|daddr)=(?:loc:)?${N},[\\s+]*${N}`),
  new RegExp(`/maps/(?:search|place)/${N},[\\s+]*${N}`),
  new RegExp(`^${N}\\s*[,; ]\\s*${N}$`),
];

function match(s: string, lonLat: RegExp[], latLon: RegExp[]): LatLon | null {
  let t = s.trim();
  try { t = decodeURIComponent(t); } catch { /* ignore */ }
  for (const re of lonLat) {
    const m = re.exec(t);
    if (m && validPoint(+m[2], +m[1])) return { lat: +m[2], lon: +m[1] };
  }
  for (const re of latLon) {
    const m = re.exec(t);
    if (m && validPoint(+m[1], +m[2])) return { lat: +m[1], lon: +m[2] };
  }
  return null;
}

/** Havola yoki "41.31, 69.24" matnidagi aniq belgilangan nuqta (bo'lmasa null) */
export const parseCoords = (s?: string): LatLon | null => (s ? match(s, LON_LAT, LAT_LON) : null);

/** Havoladagi xarita oynasining markazi: faqat xaritani o'sha yerdan ochish uchun */
export const parseView = (s?: string): LatLon | null =>
  s ? match(s, [new RegExp(`[?&]ll=${N},\\s*${N}`)], [new RegExp(`@${N},\\s*${N}`)]) : null;

export const isUrl = (s?: string) => !!s && /^https?:\/\/\S+$/i.test(s.trim());

/** Havola aniq joyni bildiradimi: nuqta, tashkilot sahifasi yoki qisqa havola. Matnli qidiruv va shahar nomi o'tmaydi. */
export function isExactPlace(s?: string): boolean {
  if (!s || !isUrl(s)) return false;
  if (parseCoords(s)) return true;
  let u: URL;
  try { u = new URL(s.trim()); } catch { return false; }
  if (!/(^|\.)(google|yandex)\.[a-z.]+$/i.test(u.hostname)) return true;
  return /[?&](ftid|cid|oid|poi(\[|%5B)uri(\]|%5D))=/i.test(u.search) || /\/(place|org|-)\/./.test(u.pathname);
}

/** Avval shablon o'zi qo'yib yuborgan «Toshkent» havolasi: uni hech kim belgilamagan. */
export const isDefaultPlace = (s?: string) => /^https?:\/\/maps\.google\.com\/\?q=Tashkent$/i.test((s ?? '').trim());

export type Place = { point: LatLon | null; link: string };

/** Oluvchiga ko'rsatiladigan joy; belgilanmagan bo'lsa null. */
export function placeOf(mapUrl?: string): Place | null {
  if (!mapUrl || isDefaultPlace(mapUrl)) return null;
  const point = parseCoords(mapUrl);
  return point || isUrl(mapUrl) ? { point, link: mapUrl.trim() } : null;
}
