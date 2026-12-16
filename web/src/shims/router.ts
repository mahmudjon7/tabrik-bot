import { createContext, useSyncExternalStore } from 'react';

// Kichik yo'naltirgich: BlissDay komponentlari Next.js'siz, oddiy SPA ichida ishlashi uchun.
const listeners = new Set<() => void>();
const emit = () => listeners.forEach((f) => f());
window.addEventListener('popstate', emit);

const subscribe = (f: () => void) => { listeners.add(f); return () => { listeners.delete(f); }; };
const here = () => location.pathname + location.search;

export const useLocation = () => useSyncExternalStore(subscribe, here);

let depth = 0;
window.addEventListener('popstate', () => { depth = Math.max(0, depth - 1); });
export const canGoBack = () => depth > 0;

function scrollToHash(hash: string, tries = 20) {
  const el = document.getElementById(decodeURIComponent(hash.slice(1)));
  if (el) el.scrollIntoView();
  else if (tries > 0) setTimeout(() => scrollToHash(hash, tries - 1), 50);
}

export function navigate(href: string, replace = false) {
  const u = new URL(href, location.href);
  const samePage = u.pathname + u.search === here();
  if (replace) history.replaceState(null, '', u);
  else { history.pushState(null, '', u); depth += 1; }
  emit();
  if (u.hash) scrollToHash(u.hash);
  else if (!samePage || !replace) window.scrollTo({ top: 0, behavior: 'instant' });
}

// Serverdan kelgan taklifnomani GuestInviteShell'ga uzatish uchun
export const SearchOverride = createContext<URLSearchParams | null>(null);
