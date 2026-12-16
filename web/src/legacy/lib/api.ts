import { guestKey, tg } from './tg';
import type { Kind } from '../data/themes';

export type CardData = {
  sub: string; to: string; from: string; age?: number; text: string; wishes: string[]; gift: string; music: string;
  scenes: string[]; unlockAt?: number; collect: boolean; photos: string[];
  groom?: string; bride?: string; date?: string; venue?: string; address?: string; map?: string; hosts?: string;
};
export type Wish = { name: string; text: string; created?: number };
export type Reply = { name: string; text: string; chips: string[]; created: number };
export type RSVP = { name: string; status: 'yes' | 'no'; people: number; note: string; created: number };
export type Card = {
  id: string; kind: Kind; theme: string; data: CardData; created: number; mine: boolean;
  wishList: Wish[]; guestWishes?: Wish[]; rsvps?: RSVP[]; replies?: Reply[]; openCount?: number; openedAt?: number;
};
export type MyItem = {
  id: string; kind: Kind; theme: string; sub: string; title: string; created: number; openCount: number; openedAt: number;
  counts: { replies: number; wishes: number; rsvps: number; guests: number };
};

async function req<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers: Record<string, string> = { 'X-Guest': guestKey() };
  if (tg?.initData) headers['X-Tg-Init'] = tg.initData;
  if (body !== undefined) headers['Content-Type'] = 'application/json';
  const r = await fetch(path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  const j = await r.json().catch(() => ({}));
  if (!r.ok) throw new Error(j.error || `HTTP ${r.status}`);
  return j as T;
}

export type AdminStats = {
  users: number; usersToday: number; usersWeek: number; activeToday: number; activeWeek: number;
  cards: number; cardsToday: number; byKind: Record<string, number>; opened: number; replies: number; wishes: number; guests: number;
  days: { day: string; users: number; cards: number }[];
  recent: { id: number; name: string; username: string; firstSeen: number; lastSeen: number; cards: number }[];
};

export const api = {
  config: () => req<{ bot: string; inline?: boolean; direct?: boolean; admin?: boolean }>('GET', '/api/config'),
  adminStats: () => req<AdminStats>('GET', '/api/admin/stats'),
  save: (b: { id?: string; kind: Kind; theme: string; data: CardData }) => req<{ id: string }>('POST', '/api/cards', b),
  card: (id: string) => req<Card>('GET', `/api/cards/${id}`),
  del: (id: string) => req<{ ok: boolean }>('DELETE', `/api/cards/${id}`),
  open: (id: string) => req<{ ok: boolean }>('POST', `/api/cards/${id}/open`),
  reply: (id: string, b: { name?: string; text: string; chips: string[] }) => req('POST', `/api/cards/${id}/reply`, b),
  wish: (id: string, b: { name: string; text: string }) => req('POST', `/api/cards/${id}/wish`, b),
  rsvp: (id: string, b: { name: string; status: 'yes' | 'no'; people: number; note: string }) => req('POST', `/api/cards/${id}/rsvp`, b),
  my: () => req<MyItem[]>('GET', '/api/my'),
  prepare: (id: string) => req<{ id: string }>('POST', `/api/cards/${id}/prepare`),
};

let cfgP: Promise<{ bot: string; direct?: boolean }> | null = null;
const cfg = () => (cfgP ??= api.config().catch(() => ({ bot: '', direct: false })));
export const getBot = () => cfg().then((c) => c.bot || '');

// Botda asosiy Mini App sozlangan bo'lsa (direct) — havola ilovani to'g'ridan-to'g'ri ochadi
export async function cardLink(id: string, mode: 'c' | 'w' = 'c') {
  const { bot, direct } = await cfg();
  if (!bot) return `${location.origin}/?${mode}=${id}`;
  return `https://t.me/${bot}?${direct ? 'startapp' : 'start'}=${mode}_${id}`;
}

// Rasmni brauzerda kichraytirib JPEG qilamiz (tez yuklanadi)
export function compressImage(file: File, max = 1280, quality = 0.82): Promise<string> {
  return new Promise((resolve, reject) => {
    const img = new Image();
    img.onload = () => {
      const k = Math.min(1, max / Math.max(img.width, img.height));
      const c = document.createElement('canvas');
      c.width = Math.round(img.width * k);
      c.height = Math.round(img.height * k);
      c.getContext('2d')!.drawImage(img, 0, 0, c.width, c.height);
      URL.revokeObjectURL(img.src);
      resolve(c.toDataURL('image/jpeg', quality));
    };
    img.onerror = reject;
    img.src = URL.createObjectURL(file);
  });
}
