// Xarita: joylashuvni olish, havoladan koordinata ajratish va Yandex/Google havolalari.
import { tg } from './tg';

export type LatLon = { lat: number; lon: number };

type LocMgr = {
  isInited: boolean;
  isLocationAvailable: boolean;
  isAccessRequested: boolean;
  isAccessGranted: boolean;
  init: (cb?: () => void) => void;
  getLocation: (cb: (d: { latitude: number; longitude: number } | null) => void) => void;
  openSettings: () => void;
};

const ok = (lat: number, lon: number) => isFinite(lat) && isFinite(lon) && Math.abs(lat) <= 90 && Math.abs(lon) <= 180 && !(lat === 0 && lon === 0);

/** Saqlanadigan ko'rinish: Google havolasi, har qanday xaritada ochiladi */
export const coordLink = (p: LatLon) => `https://maps.google.com/?q=${p.lat.toFixed(6)},${p.lon.toFixed(6)}`;

/** Havola yoki "41.31, 69.24" matnidan koordinatani topadi (topilmasa null) */
export function parseCoords(s?: string): LatLon | null {
  if (!s) return null;
  let t = s.trim();
  try { t = decodeURIComponent(t); } catch { /* ignore */ }
  const num = '(-?\\d{1,3}\\.\\d+)';
  // Yandex: ll=, pt=, whatshere[point]= — tartibi uzunlik,kenglik
  let m = new RegExp(`(?:[?&](?:ll|pt)=|whatshere\\[point\\]=)${num},\\s*${num}`).exec(t);
  if (m && ok(+m[2], +m[1])) return { lat: +m[2], lon: +m[1] };
  // Google: @lat,lon | q=lat,lon | query=lat,lon | destination=lat,lon | !3dLAT!4dLON
  m = new RegExp(`!3d${num}!4d${num}`).exec(t);
  if (m && ok(+m[1], +m[2])) return { lat: +m[1], lon: +m[2] };
  m = new RegExp(`(?:@|[?&](?:q|query|destination|daddr)=)${num},\\s*${num}`).exec(t);
  if (m && ok(+m[1], +m[2])) return { lat: +m[1], lon: +m[2] };
  // Oddiy "41.311, 69.279"
  m = new RegExp(`^${num}\\s*[,; ]\\s*${num}$`).exec(t);
  if (m && ok(+m[1], +m[2])) return { lat: +m[1], lon: +m[2] };
  return null;
}

export const isUrl = (s?: string) => !!s && /^https?:\/\/\S+$/i.test(s.trim());

export const links = {
  yandex: (p: LatLon) => `https://yandex.uz/maps/?pt=${p.lon},${p.lat}&z=17&l=map`,
  google: (p: LatLon) => `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lon}`,
  yandexRoute: (p: LatLon) => `https://yandex.uz/maps/?rtext=~${p.lat},${p.lon}&rtt=auto`,
  googleRoute: (p: LatLon) => `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}`,
  yandexSearch: (q: string) => `https://yandex.uz/maps/?text=${encodeURIComponent(q)}`,
  googleSearch: (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`,
  /** Kichik xarita (Yandex vidjeti, kalitsiz) */
  embed: (p: LatLon) => `https://yandex.uz/map-widget/v1/?ll=${p.lon},${p.lat}&z=16&pt=${p.lon},${p.lat},pm2rdm&lang=uz_UZ`,
};

function browserLocation(): Promise<LatLon> {
  return new Promise((res, rej) => {
    if (!navigator.geolocation) return rej(new Error('Bu qurilmada joylashuvni aniqlab bo\'lmaydi'));
    navigator.geolocation.getCurrentPosition(
      (p) => res({ lat: p.coords.latitude, lon: p.coords.longitude }),
      (e) => rej(new Error(e.code === 1 ? 'Joylashuvga ruxsat berilmadi' : 'Joylashuvni aniqlab bo\'lmadi, GPS yoqilganini tekshiring')),
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 30000 },
    );
  });
}

/** Hozirgi joylashuv: Telegram ichida LocationManager, bo'lmasa brauzer geolokatsiyasi */
export function currentLocation(): Promise<LatLon> {
  const lm = (tg as unknown as { LocationManager?: LocMgr } | undefined)?.LocationManager;
  if (!lm || !tg?.isVersionAtLeast?.('8.0')) return browserLocation();
  return new Promise((res, rej) => {
    const ask = () => {
      if (!lm.isLocationAvailable) return browserLocation().then(res, rej);
      if (lm.isAccessRequested && !lm.isAccessGranted) {
        lm.openSettings();
        return rej(new Error('Sozlamalarda joylashuvga ruxsat bering va qayta bosing'));
      }
      lm.getLocation((d) => {
        if (d && ok(d.latitude, d.longitude)) res({ lat: d.latitude, lon: d.longitude });
        else rej(new Error('Joylashuvga ruxsat berilmadi yoki GPS o\'chiq'));
      });
    };
    if (lm.isInited) ask();
    else lm.init(ask);
  });
}
