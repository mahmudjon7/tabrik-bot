import { theme } from "./templatesData";
import type { BackdropKind, InvitationData, L10n, Mechanic, TemplateDef } from "./types";

/** Muharrirdagi "Orqa fon" tanlovi. Fon bilan birga matn ranglari ham almashadi, shunda yozuv doim o'qiladi. */
export type Background = { id: string; name: L10n; swatch: string; theme: TemplateDef["theme"]; backdrop: BackdropKind };

const SCRIM = "linear-gradient(180deg,rgba(8,6,16,.5) 0%,rgba(8,6,16,.34) 42%,rgba(8,6,16,.68) 100%)";

function photoTheme(url: string, accent: string, base: string): TemplateDef["theme"] {
  return theme({
    dark: true,
    background: `${SCRIM}, url("${url}") center / cover no-repeat, ${base}`,
    ink: "#FFF8EF",
    accent,
    muted: "rgba(255,246,236,0.78)",
    surface: "rgba(12,8,20,0.42)",
    surfaceStrong: "rgba(12,8,20,0.6)",
    accentSoft: "rgba(255,255,255,0.1)",
    border: "rgba(255,255,255,0.24)",
    glow: `${accent}66`,
  });
}

const photo = (id: string, file: string, uz: string, ru: string, accent: string, base: string, backdrop: BackdropKind): Background => ({
  id,
  name: { uz, ru },
  swatch: `url("/bg/sm/${file}.webp") center / cover`,
  theme: photoTheme(`/bg/${file}.webp`, accent, base),
  backdrop,
});

const paint = (id: string, uz: string, ru: string, backdrop: BackdropKind, colors: Parameters<typeof theme>[0]): Background => ({
  id,
  name: { uz, ru },
  swatch: colors.background,
  theme: theme(colors),
  backdrop,
});

export const BACKGROUNDS: Background[] = [
  photo("tun", "wd-night", "Yulduzli tun", "Звёздная ночь", "#F0D8A6", "#0b1230", "stars"),
  photo("galaktika", "bd-space", "Galaktika", "Галактика", "#D9C8FF", "#1a1450", "stars"),
  photo("bulutlar", "bd-sunrise", "Pushti bulutlar", "Розовые облака", "#FFD3DC", "#8a4a64", "clouds"),
  photo("shafaq", "bd-pastel", "Shafaq", "Закат", "#FFDCC8", "#6d4c74", "hearts"),
  photo("qizil-atirgul", "bd-rose", "Qizil atirgullar", "Красные розы", "#FFC2C9", "#4a0510", "petals"),
  photo("pion", "wd-rose", "Pushti pionlar", "Розовые пионы", "#FFCBD8", "#6b3a48", "petals"),
  photo("oq-gullar", "wd-classic", "Oq atirgullar", "Белые розы", "#F6E3C0", "#57493f", "petals"),
  photo("lavanda", "bd-lavender", "Lavanda", "Лаванда", "#E0CCFF", "#2d2350", "petals"),
  photo("lolazor", "hd-navruz", "Lolazor", "Тюльпаны", "#FFD58A", "#274018", "petals"),
  photo("oltin", "wd-champagne", "Oltin zarralar", "Золотая пыль", "#F7D58B", "#3a220c", "bokeh"),
  photo("baxmal", "wd-velvet", "Qizil baxmal", "Красный бархат", "#FFB9C0", "#3a0509", "hearts"),
  photo("zumrad", "wd-emerald", "Zumrad", "Изумруд", "#E9D6A0", "#0f4a34", "bokeh"),
  photo("yaproqlar", "bd-tropic", "Yashil yaproqlar", "Зелёные листья", "#DCE9B4", "#12250f", "bokeh"),
  paint("shimol", "Shimol yog'dusi", "Северное сияние", "aurora", {
    dark: true, background: "linear-gradient(170deg,#050B1E 0%,#0B2740 48%,#1C1B4A 100%)", ink: "#EFFBFF", accent: "#9FF0D8",
    muted: "rgba(220,240,248,0.72)", border: "rgba(159,240,216,0.26)", glow: "rgba(120,240,210,0.34)",
  }),
  paint("malina", "Malina oqshomi", "Малиновый вечер", "bokeh", {
    dark: true, background: "linear-gradient(160deg,#2A0830 0%,#6B1347 52%,#B23A5E 100%)", ink: "#FFF1F4", accent: "#FFC1D2",
    muted: "rgba(255,226,234,0.76)", border: "rgba(255,193,210,0.28)", glow: "rgba(255,120,160,0.36)",
  }),
  paint("nafis-pushti", "Nafis pushti", "Нежно-розовый", "hearts", {
    background: "linear-gradient(160deg,#FFF7F8 0%,#FFE3EA 52%,#FFD0DC 100%)", ink: "#4A1F2C", accent: "#C9436A",
    muted: "rgba(92,44,60,0.7)", border: "rgba(201,67,106,0.24)", glow: "rgba(240,120,150,0.3)",
  }),
  paint("osmon", "Moviy osmon", "Голубое небо", "clouds", {
    background: "linear-gradient(180deg,#BFE0F8 0%,#E3F1FB 55%,#FFF3E6 100%)", ink: "#1E3550", accent: "#2F78B0",
    muted: "rgba(40,62,88,0.7)", border: "rgba(47,120,176,0.24)", glow: "rgba(120,180,230,0.34)",
  }),
  paint("sutrang", "Sutrang", "Молочный", "none", {
    background: "linear-gradient(160deg,#FFFDF8 0%,#F8F0E2 60%,#EFE3CE 100%)", ink: "#3A2C22", accent: "#A87B35",
    muted: "rgba(70,56,44,0.68)", border: "rgba(168,123,53,0.26)",
  }),
];

export const isPhotoBg = (bg?: string): bg is string => !!bg && /^(\/|https?:\/\/)/i.test(bg);

/** Sevgi shablonlarida tanlanadigan kirish sahnalari. */
export const SCENES: { id: Mechanic; name: L10n; note: L10n }[] = [
  { id: "eiffel", name: { uz: "Parij, Eyfel", ru: "Париж, Эйфель" }, note: { uz: "Minora yonib, ism yozadi", ru: "Башня зажигается и пишет имя" } },
  { id: "letter", name: { uz: "Sevgi maktubi", ru: "Письмо любви" }, note: { uz: "Maktub va yulduzlarga sayohat", ru: "Письмо и полёт к звёздам" } },
  { id: "hearts", name: { uz: "Ikki yurak", ru: "Два сердца" }, note: { uz: "Yarimta yuraklar birlashadi", ru: "Половинки соединяются" } },
  { id: "flight", name: { uz: "Samolyot", ru: "Самолёт" }, note: { uz: "Osmonda yurak chizadi", ru: "Рисует сердце в небе" } },
  { id: "rose", name: { uz: "Atirgul bog'i", ru: "Сад роз" }, note: { uz: "Gullar birma-bir ochiladi", ru: "Розы раскрываются" } },
  { id: "galaxy", name: { uz: "Yulduzlar yuragi", ru: "Сердце из звёзд" }, note: { uz: "Yulduzlar yurakka ulanadi", ru: "Звёзды соединяются" } },
  { id: "dodge", name: { uz: "Qochuvchi «Yo'q»", ru: "Убегающее «Нет»" }, note: { uz: "Faqat «Ha» bosiladi", ru: "Нажать можно только «Да»" } },
];

/** Foydalanuvchi tanlagan fon va kirish sahnasini shablonga qo'llaydi. */
export function applyChoices(template: TemplateDef, data: InvitationData): TemplateDef {
  let next = template;
  if (template.category === "romance" && data.scene && SCENES.some((scene) => scene.id === data.scene)) {
    next = { ...next, mechanic: data.scene as Mechanic };
  }
  if (isPhotoBg(data.bg)) {
    const url = encodeURI(data.bg).replace(/["\\()]/g, "");
    return { ...next, theme: photoTheme(url, "#F4D9A4", "#1a1420"), backdrop: "bokeh" };
  }
  const chosen = BACKGROUNDS.find((item) => item.id === data.bg);
  return chosen ? { ...next, theme: chosen.theme, backdrop: chosen.backdrop } : next;
}
