// Telegram WebApp bilan ishlash (Telegram tashqarisida ham xavfsiz ishlaydi).

type TgWebApp = {
  initData: string;
  initDataUnsafe: { user?: { id: number; first_name?: string; last_name?: string }; start_param?: string };
  ready: () => void;
  expand: () => void;
  close: () => void;
  colorScheme?: 'light' | 'dark';
  platform?: string;
  version?: string;
  isVersionAtLeast?: (v: string) => boolean;
  disableVerticalSwipes?: () => void;
  requestFullscreen?: () => void;
  setHeaderColor?: (c: string) => void;
  setBackgroundColor?: (c: string) => void;
  openTelegramLink: (url: string) => void;
  openLink: (url: string) => void;
  switchInlineQuery?: (q: string, types?: string[]) => void;
  shareMessage?: (id: string, cb?: (sent: boolean) => void) => void;
  showConfirm?: (msg: string, cb: (ok: boolean) => void) => void;
  BackButton?: { show: () => void; hide: () => void; onClick: (f: () => void) => void; offClick: (f: () => void) => void };
  HapticFeedback?: {
    impactOccurred: (s: 'light' | 'medium' | 'heavy' | 'rigid' | 'soft') => void;
    notificationOccurred: (s: 'success' | 'error' | 'warning') => void;
    selectionChanged: () => void;
  };
};

declare global {
  interface Window { Telegram?: { WebApp?: TgWebApp } }
}

export const tg: TgWebApp | undefined = window.Telegram?.WebApp?.initData ? window.Telegram.WebApp : undefined;
export const inTelegram = !!tg;

export function initTelegram() {
  if (!tg) return;
  tg.ready();
  tg.expand();
  tg.disableVerticalSwipes?.();
}

export const haptic = {
  tap: () => tg?.HapticFeedback?.impactOccurred('light'),
  bump: () => tg?.HapticFeedback?.impactOccurred('medium'),
  heavy: () => tg?.HapticFeedback?.impactOccurred('heavy'),
  ok: () => tg?.HapticFeedback?.notificationOccurred('success'),
  select: () => tg?.HapticFeedback?.selectionChanged(),
};

// Brauzerda sinash uchun doimiy mehmon kaliti
export function guestKey(): string {
  let k = localStorage.getItem('tabrik_guest');
  if (!k) {
    const a = new Uint8Array(16);
    crypto.getRandomValues(a);
    k = Array.from(a, (b) => 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789'[b % 62]).join('');
    localStorage.setItem('tabrik_guest', k);
  }
  return k;
}

export function myName(): string {
  const u = tg?.initDataUnsafe.user;
  return u ? [u.first_name, u.last_name].filter(Boolean).join(' ') : '';
}

// Bot ochganda ?c=... yoki start_param orqali kelgan yo'nalish
export function startRoute(): URLSearchParams {
  const p = new URLSearchParams(location.search);
  const sp = tg?.initDataUnsafe.start_param;
  // ?h=1 — bosh sahifaga qaytish: Telegram eslab qolgan start_param qayta ishlatilmaydi
  if (sp && location.pathname === '/' && !['h', 'c', 'w', 'my', 'admin'].some((k) => p.has(k))) {
    const m = /^([cwm])_([A-Za-z0-9]+)$/.exec(sp);
    if (m) p.set(m[1] === 'm' ? 'my' : m[1], m[2]);
  }
  return p;
}

export function openLink(url: string) {
  if (tg) {
    if (url.startsWith('https://t.me/')) tg.openTelegramLink(url);
    else tg.openLink(url);
  } else window.open(url, '_blank');
}

export function confirmBox(msg: string): Promise<boolean> {
  return new Promise((res) => {
    if (tg?.showConfirm && tg.isVersionAtLeast?.('6.2')) tg.showConfirm(msg, res);
    else res(window.confirm(msg));
  });
}
