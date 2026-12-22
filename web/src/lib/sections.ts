import { TEMPLATES } from "./templatesData";
import type { L10n, TemplateDef } from "./types";

/**
 * Katalog bo'limlari. Taklifnoma va tabrik alohida: masalan tug'ilgan kun
 * taklifnomasi bir bo'limda, tug'ilgan kunga tabrik boshqa bo'limda.
 */
export type SectionKey = "wedding" | "bday-invite" | "bday-greet" | "mom" | "holiday";
export type Purpose = "invite" | "greet";

export type Section = {
  key: SectionKey;
  purpose: Purpose;
  label: L10n;
  /** Boshlash sahifasidagi «kimga?» savoli uchun yozuv. */
  ask: L10n;
  test: (template: TemplateDef) => boolean;
};

export const SECTIONS: Section[] = [
  { key: "wedding", purpose: "invite", label: { uz: "To'y taklifnomasi", ru: "Свадебное приглашение" }, ask: { uz: "To'y yoki nikohga", ru: "На свадьбу или никох" }, test: (t) => t.category === "wedding" && !t.greeting },
  { key: "bday-invite", purpose: "invite", label: { uz: "Tug'ilgan kun taklifnomasi", ru: "Приглашение на день рождения" }, ask: { uz: "Tug'ilgan kun bazmiga", ru: "На день рождения" }, test: (t) => t.category === "birthday" && !t.greeting },
  { key: "bday-greet", purpose: "greet", label: { uz: "Tug'ilgan kunga tabrik", ru: "Поздравление с днём рождения" }, ask: { uz: "Tug'ilgan kuni bo'lgan yaqinimga", ru: "Имениннику" }, test: (t) => t.category === "birthday" && !!t.greeting },
  { key: "mom", purpose: "greet", label: { uz: "Onalarga tabrik", ru: "Поздравление маме" }, ask: { uz: "Onamga", ru: "Маме" }, test: (t) => t.category === "mom" },
  { key: "holiday", purpose: "greet", label: { uz: "Bayram tabriklari", ru: "Праздничные поздравления" }, ask: { uz: "Bayram bilan hammaga", ru: "Всех с праздником" }, test: (t) => t.category === "celebration" && !!t.greeting },
];

export const SECTION_COUNTS = Object.fromEntries(
  SECTIONS.map((section) => [section.key, TEMPLATES.filter(section.test).length]),
) as Record<SectionKey, number>;

export const sectionOf = (key: string | null | undefined): Section | undefined => SECTIONS.find((section) => section.key === key);
