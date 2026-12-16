import { tl } from "./i18n";
import type { InvitationData, L10n, Lang } from "./types";

/** Muallif o'zi yozmagan bo'lsa chiqadigan matnlar (muharrirda namuna bo'lib ko'rinadi). */
export const LOVE_DEFAULTS: Record<"letter" | "sweetWords" | "starText", L10n> = {
  letter: {
    uz: "Seni uchratgan kunimdan beri dunyo menga boshqacha ko'rinadi. Tongim sening kulging bilan yorishadi, kechasi osmonga qarasam, yulduzlar ham seni eslatadi.\n\nSen yonimda bo'lsang, oddiy kun ham bayramga aylanadi. Charchog'im bir og'iz so'zing bilan yo'qoladi.\n\nBu maktubni senga bir gapni aytish uchun yozdim: sen mening eng go'zal baxtimsan.",
    ru: "С того дня, как я встретил тебя, мир стал для меня другим. Моё утро светлеет от твоей улыбки, а ночью даже звёзды напоминают о тебе.\n\nКогда ты рядом, обычный день становится праздником. Одно твоё слово снимает всю усталость.\n\nЯ написал это письмо, чтобы сказать: ты — моё самое прекрасное счастье.",
  },
  sweetWords: {
    uz: "Butun Parij yonsa ham, eng yorug'i — sensan.\nKulging — mening eng sevgan qo'shig'im.\nQo'limni ushla, bu yo'lni birga yuramiz.",
    ru: "Пусть сияет весь Париж, но ярче всех — ты.\nТвой смех — моя любимая песня.\nВозьми меня за руку, пройдём этот путь вместе.",
  },
  starText: {
    uz: "Seni shunday galaktikalarga ham, millionlab yulduzlarga ham alishmayman.",
    ru: "Я не променяю тебя ни на галактики, ни на миллионы звёзд.",
  },
};

export function loveContent(data: InvitationData, lang: Lang) {
  const text = (key: keyof typeof LOVE_DEFAULTS) => data[key]?.trim() || tl(LOVE_DEFAULTS[key], lang);
  return {
    to: data.guestName.trim() || data.names,
    from: data.hostLine.trim(),
    letter: text("letter"),
    sweet: text("sweetWords").split("\n").map((line) => line.trim()).filter(Boolean).slice(0, 5),
    star: text("starText"),
    photo: data.starPhoto || data.coverPhoto || data.photos?.[0],
  };
}
