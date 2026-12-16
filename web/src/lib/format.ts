import type { InvitationData, Lang, ScheduleItem } from "./types";

const MONTHS_UZ = [
  "yanvar", "fevral", "mart", "aprel", "may", "iyun",
  "iyul", "avgust", "sentabr", "oktabr", "noyabr", "dekabr",
];
const MONTHS_RU = [
  "января", "февраля", "марта", "апреля", "мая", "июня",
  "июля", "августа", "сентября", "октября", "ноября", "декабря",
];
const WEEKDAYS_UZ = ["Yakshanba", "Dushanba", "Seshanba", "Chorshanba", "Payshanba", "Juma", "Shanba"];
const WEEKDAYS_RU = ["Воскресенье", "Понедельник", "Вторник", "Среда", "Четверг", "Пятница", "Суббота"];

type DateParts = { year: number; month: number; day: number; hour: number; minute: number; weekday: number };

export function parseEventDate(value: string): DateParts {
  const match = /^(\d{4})-(\d{2})-(\d{2})(?:T(\d{2}):(\d{2}))?/.exec(value);
  if (!match) {
    const now = new Date();
    return { year: now.getFullYear(), month: now.getMonth() + 1, day: now.getDate(), hour: 18, minute: 0, weekday: now.getDay() };
  }
  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const hour = Number(match[4] ?? 18);
  const minute = Number(match[5] ?? 0);
  const weekday = new Date(Date.UTC(year, month - 1, day)).getUTCDay();
  return { year, month, day, hour, minute, weekday };
}

export function formatDate(value: string, lang: Lang, options: { withWeekday?: boolean; withYear?: boolean } = {}): string {
  const { withWeekday = true, withYear = true } = options;
  const p = parseEventDate(value);
  const month = lang === "ru" ? MONTHS_RU[p.month - 1] : MONTHS_UZ[p.month - 1];
  const day = lang === "ru" ? `${p.day}` : `${p.day}-${month}`;
  const monthPart = lang === "ru" ? month : "";
  const year = withYear ? ` ${p.year}` : "";
  const weekday = withWeekday ? (lang === "ru" ? ` · ${WEEKDAYS_RU[p.weekday]}` : ` · ${WEEKDAYS_UZ[p.weekday]}`) : "";
  if (lang === "ru") return `${day} ${monthPart}${year}${weekday}`.replace(/\s+/g, " ").trim();
  return `${day}${year}${weekday}`;
}

export function formatDateLong(value: string, lang: Lang): string {
  return formatDate(value, lang, { withWeekday: true, withYear: true });
}

export function formatShortDate(value: string, lang: Lang): string {
  const p = parseEventDate(value);
  const month = lang === "ru" ? MONTHS_RU[p.month - 1] : MONTHS_UZ[p.month - 1];
  return lang === "ru" ? `${p.day} ${month}` : `${p.day}-${month}`;
}

export function formatTime(value: string): string {
  const p = parseEventDate(value);
  return `${String(p.hour).padStart(2, "0")}:${String(p.minute).padStart(2, "0")}`;
}

export function getWeekday(value: string, lang: Lang): string {
  const p = parseEventDate(value);
  return lang === "ru" ? WEEKDAYS_RU[p.weekday] : WEEKDAYS_UZ[p.weekday];
}

export function toDatetimeLocal(value: string): string {
  const p = parseEventDate(value);
  return `${p.year}-${String(p.month).padStart(2, "0")}-${String(p.day).padStart(2, "0")}T${String(p.hour).padStart(2, "0")}:${String(p.minute).padStart(2, "0")}`;
}

export function fromDatetimeLocal(value: string): string {
  if (!value) return "";
  return value.length === 16 ? `${value}:00` : value;
}

export function countdownParts(target: string) {
  const diff = Math.max(0, new Date(target).getTime() - Date.now());
  const totalSeconds = Math.floor(diff / 1000);
  return {
    days: Math.floor(totalSeconds / 86400),
    hours: Math.floor((totalSeconds % 86400) / 3600),
    minutes: Math.floor((totalSeconds % 3600) / 60),
    seconds: totalSeconds % 60,
    done: diff <= 0,
  };
}

export function initials(names: string): string {
  const cleaned = names.replace(/&/g, " ").replace(/\s+/g, " ").trim();
  if (!cleaned) return "B";
  const parts = cleaned.split(" ").filter(Boolean);
  if (parts.length === 1) return parts[0].slice(0, 2).toUpperCase();
  return `${parts[0][0] ?? ""}${parts[parts.length - 1][0] ?? ""}`.toUpperCase();
}

export function displayNames(names: string, lang: Lang): { first: string; second: string; hasPair: boolean } {
  const parts = names.split(/\s*(?:&|va|и|\+)\s*/i).filter(Boolean);
  if (parts.length >= 2) return { first: parts[0], second: parts.slice(1).join(" "), hasPair: true };
  return { first: names, second: "", hasPair: false };
}

export function scheduleDefaults(lang: Lang): ScheduleItem[] {
  return lang === "ru"
    ? [
        { id: "s1", time: "17:00", title: "Сбор гостей", note: "Welcome" },
        { id: "s2", time: "18:00", title: "Церемония" },
        { id: "s3", time: "19:30", title: "Ужин" },
      ]
    : [
        { id: "s1", time: "17:00", title: "Mehmonlarni kutib olish", note: "Welcome" },
        { id: "s2", time: "18:00", title: "Marosim" },
        { id: "s3", time: "19:30", title: "Kechki ziyofat" },
      ];
}

export function mapHref(data: InvitationData): string {
  if (data.mapUrl && /^https?:\/\//.test(data.mapUrl)) return data.mapUrl;
  return `https://maps.google.com/?q=${encodeURIComponent(`${data.venue}, ${data.eventTitle}`)}`;
}

export function clampText(value: string, max: number): string {
  return value.slice(0, max);
}
