import { createContext } from "react";
import { guestKey, tg } from "@/legacy/lib/tg";
import type { InvitationData } from "./types";

/** Ochilgan taklifnomaning serverdagi raqami (tahrirlash va namuna rejimida null). */
export const InviteIdContext = createContext<string | null>(null);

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

export type ServerInvite = { id: string; kind: string; theme: string; data: { invite?: InvitationData } };

export const fetchInvite = (id: string) => request<ServerInvite>("GET", `/api/cards/${encodeURIComponent(id)}`);
export const markOpened = (id: string) => request("POST", `/api/cards/${id}/open`);
export const sendRsvp = (id: string, body: { name: string; status: "yes" | "no"; people: number; note: string }) =>
  request("POST", `/api/cards/${id}/rsvp`, body);
export const sendPlan = (id: string, text: string) => request("POST", `/api/cards/${id}/reply`, { text, chips: [] });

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
