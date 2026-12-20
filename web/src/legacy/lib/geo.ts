// Xarita: joylashuvni olish, havoladan koordinata ajratish va Yandex/Google havolalari.
import { type LatLon, validPoint as ok } from './coords';
import { tg } from './tg';

export { coordLink, isUrl, parseCoords, type LatLon } from './coords';

type LocMgr = {
  isInited: boolean;
  isLocationAvailable: boolean;
  isAccessRequested: boolean;
  isAccessGranted: boolean;
  init: (cb?: () => void) => void;
  getLocation: (cb: (d: { latitude: number; longitude: number } | null) => void) => void;
  openSettings: () => void;
};

export const links = {
  yandex: (p: LatLon) => `https://yandex.uz/maps/?pt=${p.lon},${p.lat}&z=17&l=map`,
  google: (p: LatLon) => `https://www.google.com/maps/search/?api=1&query=${p.lat},${p.lon}`,
  yandexRoute: (p: LatLon) => `https://yandex.uz/maps/?rtext=~${p.lat},${p.lon}&rtt=auto`,
  googleRoute: (p: LatLon) => `https://www.google.com/maps/dir/?api=1&destination=${p.lat},${p.lon}`,
  yandexSearch: (q: string) => `https://yandex.uz/maps/?text=${encodeURIComponent(q)}`,
  googleSearch: (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`,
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
