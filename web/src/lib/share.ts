import LZString from "lz-string";
import type { Audience, InvitationData } from "./types";
import { getTemplate } from "./templatesData";

export type SharedPayload = {
  templateId: string;
  data: InvitationData;
};

type RawPayload = {
  v: number;
  t: string;
  d: InvitationData;
};

export function encodeInvitation(templateId: string, data: InvitationData): string {
  const payload: RawPayload = { v: 1, t: templateId, d: data };
  return LZString.compressToEncodedURIComponent(JSON.stringify(payload));
}

function safeString(value: unknown, fallback = "", max = 4000): string {
  return typeof value === "string" ? value.slice(0, max) : fallback;
}

/** Only same-origin paths (`/uploads/...`) and absolute http(s) URLs are accepted as photos. */
export function sanitizePhoto(value: unknown): string | null {
  if (typeof value !== "string") return null;
  const trimmed = value.trim();
  if (trimmed.length === 0 || trimmed.length > 1200) return null;
  if (!/^(\/(?!\/)|https?:\/\/)/i.test(trimmed)) return null;
  return trimmed;
}

export function sanitizePhotos(value: unknown): string[] | undefined {
  if (!Array.isArray(value)) return undefined;
  const list = value
    .map(sanitizePhoto)
    .filter((item): item is string => Boolean(item))
    .slice(0, 12);
  return list.length > 0 ? list : undefined;
}

export function sanitizeAudience(value: unknown): Audience | undefined {
  return value === "mom" || value === "love" || value === "girl" || value === "friend" ? value : undefined;
}

/** Orqa fon: tayyor fon nomi yoki rasm manzili. */
export function sanitizeBg(value: unknown): string | undefined {
  if (typeof value === "string" && /^[a-z-]{2,24}$/.test(value)) return value;
  return sanitizePhoto(value) ?? undefined;
}

export const LOVE_LIMITS = { letter: 1500, sweetWords: 400, starText: 200 } as const;

/** Fon, sahna va sevgi matnlari: eski havolalarda bo'lmasligi mumkin. */
export function sanitizeExtras(raw: Partial<Record<keyof InvitationData, unknown>>): Partial<InvitationData> {
  const text = (key: keyof typeof LOVE_LIMITS) => {
    const value = raw[key];
    return typeof value === "string" && value.trim() ? value.slice(0, LOVE_LIMITS[key]) : undefined;
  };
  return {
    bg: sanitizeBg(raw.bg),
    scene: typeof raw.scene === "string" && /^[a-z]{2,20}$/.test(raw.scene) ? raw.scene : undefined,
    letter: text("letter"),
    sweetWords: text("sweetWords"),
    starText: text("starText"),
    starPhoto: sanitizePhoto(raw.starPhoto) ?? undefined,
  };
}

export function decodeInvitation(value: string | null | undefined): SharedPayload | null {
  if (!value) return null;
  try {
    const json = LZString.decompressFromEncodedURIComponent(value);
    if (!json) return null;
    const parsed = JSON.parse(json) as RawPayload;
    if (!parsed || typeof parsed !== "object") return null;
    const template = getTemplate(parsed.t);
    if (!template) return null;
    const raw = parsed.d;
    if (!raw || typeof raw !== "object") return null;
    const data: InvitationData = {
      eventTitle: safeString(raw.eventTitle, template.demo.eventTitle, 120),
      names: safeString(raw.names, template.demo.names, 120),
      guestName: safeString(raw.guestName, template.demo.guestName, 120),
      date: safeString(raw.date, template.demo.date, 40),
      venue: safeString(raw.venue, template.demo.venue, 200),
      mapUrl: safeString(raw.mapUrl, template.demo.mapUrl, 800),
      message: safeString(raw.message, template.demo.message, 1200),
      schedule: Array.isArray(raw.schedule)
        ? raw.schedule.slice(0, 14).map((item, index) => ({
            id: safeString(item?.id, `s-${index}`, 40),
            time: safeString(item?.time, "", 20),
            title: safeString(item?.title, "", 120),
            note: safeString(item?.note, "", 160),
          }))
        : [],
      trackId: safeString(raw.trackId, template.trackId, 60),
      dressCode: safeString(raw.dressCode, template.demo.dressCode, 160),
      hostLine: safeString(raw.hostLine, template.demo.hostLine, 160),
      photos: sanitizePhotos(raw.photos),
      coverPhoto: sanitizePhoto(raw.coverPhoto) ?? undefined,
      audience: sanitizeAudience(raw.audience),
      ...sanitizeExtras(raw),
    };
    return { templateId: template.id, data };
  } catch {
    return null;
  }
}

export function buildShareUrl(templateId: string, data: InvitationData, origin?: string): string {
  const base = origin ?? (typeof window !== "undefined" ? window.location.origin : "https://blissday.uz");
  const encoded = encodeInvitation(templateId, data);
  return `${base}/invite?d=${encoded}`;
}

export function telegramShareUrl(url: string, text: string): string {
  return `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`;
}

export function rsvpStorageKey(templateId: string, data: InvitationData): string {
  const fingerprint = `${templateId}|${data.names}|${data.date}`;
  let hash = 0;
  for (let i = 0; i < fingerprint.length; i += 1) {
    hash = (hash * 31 + fingerprint.charCodeAt(i)) | 0;
  }
  return `blissday.rsvp.${Math.abs(hash)}`;
}

export type RsvpEntry = {
  name: string;
  attending: boolean;
  guests: number;
  message: string;
  at: string;
};

export function loadRsvp(key: string): RsvpEntry | null {
  if (typeof window === "undefined") return null;
  try {
    const raw = window.localStorage.getItem(key);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RsvpEntry;
    if (!parsed || typeof parsed.name !== "string") return null;
    return parsed;
  } catch {
    return null;
  }
}

export function saveRsvp(key: string, entry: RsvpEntry): boolean {
  if (typeof window === "undefined") return false;
  try {
    window.localStorage.setItem(key, JSON.stringify(entry));
    return true;
  } catch {
    return false;
  }
}

export function draftStorageKey(templateId: string): string {
  return `blissday.draft.${templateId}`;
}
