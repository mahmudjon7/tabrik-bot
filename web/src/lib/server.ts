import { createContext } from "react";
import { guestKey, openLink, tg } from "@/legacy/lib/tg";
import type { InvitationData } from "./types";

/** Ochilgan taklifnomaning serverdagi raqami (tahrirlash va namuna rejimida null). */
export const InviteIdContext = createContext<string | null>(null);
/** Ochgan odam shu taklifnomani o'zi yuborganmi (server aniqlaydi): unda javob yozilmaydi. */
export const InviteMineContext = createContext(false);

export function authHeaders(): Record<string, string> {
  const headers: Record<string, string> = { "X-Guest": guestKey() };
  if (tg?.initData) headers["X-Tg-Init"] = tg.initData;
  return headers;
}

class HttpError extends Error {
  readonly status: number;
  constructor(status: number) {
    super(`HTTP ${status}`);
    this.status = status;
  }
}

async function request<T>(method: string, path: string, body?: unknown): Promise<T> {
  const headers = authHeaders();
  if (body !== undefined) headers["Content-Type"] = "application/json";
  const response = await fetch(path, { method, headers, body: body === undefined ? undefined : JSON.stringify(body) });
  if (!response.ok) throw new HttpError(response.status);
  return (await response.json()) as T;
}

export type ServerInvite = { id: string; kind: string; theme: string; mine: boolean; data: { invite?: InvitationData } };

export const fetchInvite = (id: string) => request<ServerInvite>("GET", `/api/cards/${encodeURIComponent(id)}`);
export const markOpened = (id: string) => request("POST", `/api/cards/${id}/open`);
export const sendRsvp = (id: string, body: { name: string; status: "yes" | "no"; people: number; note: string }) =>
  request("POST", `/api/cards/${id}/rsvp`, body);

/** Tabrik olgan odamning javobi egasiga botdan boradi. */
export const sendReply = (id: string, body: { name: string; text: string }) => request("POST", `/api/cards/${id}/reply`, body);

type BotConfig = { bot: string; inline?: boolean; direct?: boolean; admin?: boolean };
let configRequest: Promise<BotConfig> | null = null;
/** Bot nomi va imkoniyatlari; bot ulanmagan bo'lsa nom bo'sh. */
export const getConfig = (): Promise<BotConfig> =>
  (configRequest ??= request<BotConfig>("GET", "/api/config").catch(() => {
    configRequest = null;
    return { bot: "" };
  }));

/**
 * Taklifnomani Telegram'da yuborish: ilova ichida chat tanlash oynasi va rasmli karta,
 * eski Telegram yoki brauzerda esa oddiy ulashish oynasi ochiladi.
 */
export async function shareToTelegram(id: string | null, webUrl: string, text: string): Promise<void> {
  if (id && tg?.shareMessage && tg.isVersionAtLeast?.("8.0")) {
    try {
      const prepared = await request<{ id: string }>("POST", `/api/cards/${id}/prepare`);
      tg.shareMessage(prepared.id);
      return;
    } catch {
      /* pastdagi usullarga o'tamiz */
    }
  }
  const { bot, inline, direct } = await getConfig();
  if (id && bot && inline && tg?.switchInlineQuery && tg.isVersionAtLeast?.("6.7")) {
    tg.switchInlineQuery(id, ["users", "groups", "channels"]);
    return;
  }
  const link = id && bot ? `https://t.me/${bot}?${direct ? "startapp" : "start"}=c_${id}` : webUrl;
  openLink(`https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(text)}`);
}

/** Bitta rasm yuklaydi va manzilini qaytaradi. */
export async function uploadPhoto(file: File): Promise<string> {
  const body = new FormData();
  body.append("file", file);
  const response = await fetch("/api/upload", { method: "POST", headers: authHeaders(), body });
  const json = (await response.json()) as { url?: string };
  if (!response.ok || !json.url) throw new HttpError(response.status);
  return json.url;
}

export const sendFeedback = (body: { text: string; contact: string; page: string }) => request("POST", "/api/feedback", body);

const SENT_KEY = "blissday.sent";

/**
 * Taklifnomani serverga saqlaydi va raqamini qaytaradi.
 * Mazmuni o'zgarmagan bo'lsa eski havola qaytadi; o'zgargan bo'lsa yangi havola ochiladi,
 * shunda avval yuborilgan taklifnomalar o'zgarib qolmaydi.
 */
export async function saveInvite(templateId: string, invite: InvitationData, cover?: string): Promise<string> {
  const key = JSON.stringify([templateId, invite]);
  let sent: [string, string][] = [];
  try {
    const raw = JSON.parse(window.localStorage.getItem(SENT_KEY) ?? "[]");
    if (Array.isArray(raw)) sent = raw;
  } catch {
    /* xotira yopiq bo'lishi mumkin */
  }

  const body = { kind: "invite", theme: templateId, data: { invite, cover } };
  const known = sent.find(([content]) => content === key)?.[1];
  let id = "";
  if (known) {
    try {
      id = (await request<{ id: string }>("POST", "/api/cards", { ...body, id: known })).id;
    } catch (error) {
      if (!(error instanceof HttpError) || error.status !== 404) throw error;
    }
  }
  if (!id) id = (await request<{ id: string }>("POST", "/api/cards", body)).id;

  try {
    window.localStorage.setItem(SENT_KEY, JSON.stringify([[key, id], ...sent.filter(([c]) => c !== key)].slice(0, 20)));
  } catch {
    /* noop */
  }
  return id;
}
