import { createContext, useSyncExternalStore } from 'react';

// Kichik yo'naltirgich: BlissDay komponentlari Next.js'siz, oddiy SPA ichida ishlashi uchun.
// Har bir yozuvga tartib raqami (idx) va sahifa qayergacha surilgani (y) yoziladi:
// shunda «orqaga» bosilganda oldingi sahifa aynan qolgan joyidan ochiladi.
type Entry = { idx: number; y: number };

const listeners = new Set<() => void>();
const emit = () => listeners.forEach((f) => f());

if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
const entry = (): Entry | null => (history.state && typeof history.state.idx === 'number' ? history.state : null);
if (!entry()) history.replaceState({ idx: 0, y: 0 }, '');

/** Joriy sahifa qayergacha surilganini eslab qolamiz. */
function remember() {
  const e = entry() ?? { idx: 0, y: 0 };
  history.replaceState({ ...e, y: window.scrollY }, '');
}

function restore(y: number, tries = 40) {
  // Sahifa chizilib, balandligi yetguncha bir necha marta urinib ko'ramiz.
  if (document.documentElement.scrollHeight - window.innerHeight >= y - 2 || tries <= 0) {
    window.scrollTo({ top: y, behavior: 'instant' });
  } else {
    requestAnimationFrame(() => restore(y, tries - 1));
  }
}

window.addEventListener('popstate', () => {
  emit();
  const y = entry()?.y ?? 0;
  requestAnimationFrame(() => restore(y));
});

const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
const here = () => location.pathname + location.search;

export const useLocation = () => useSyncExternalStore(subscribe, here);

/** Ilova ichida orqaga qaytadigan sahifa bormi (Telegram orqaga tugmasi va «←» uchun). */
export const canGoBack = () => (entry()?.idx ?? 0) > 0;
export const useCanGoBack = () => useSyncExternalStore(subscribe, canGoBack);

/** «←» tugmasi: ilova ichida oldingi sahifa bo'lsa o'shanga, bo'lmasa berilgan manzilga. */
export function goBack(fallback = '/') {
  if (canGoBack()) history.back();
  else navigate(fallback, true);
}

function scrollToHash(hash: string, tries = 20) {
  const el = document.getElementById(decodeURIComponent(hash.slice(1)));
  if (el) el.scrollIntoView();
  else if (tries > 0) setTimeout(() => scrollToHash(hash, tries - 1), 50);
}

export function navigate(href: string, replace = false) {
  const u = new URL(href, location.href);
  const samePage = u.pathname + u.search === here();
  const idx = entry()?.idx ?? 0;
  if (replace) history.replaceState({ idx, y: 0 }, '', u);
  else { remember(); history.pushState({ idx: idx + 1, y: 0 }, '', u); }
  emit();
  if (u.hash) scrollToHash(u.hash);
  else if (!samePage || !replace) window.scrollTo({ top: 0, behavior: 'instant' });
}

// Serverdan kelgan taklifnomani GuestInviteShell'ga uzatish uchun
export const SearchOverride = createContext<URLSearchParams | null>(null);
