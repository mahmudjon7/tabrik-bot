"use client";

import {
  CalendarDays,
  Clock,
  Heart,
  ImagePlus,
  ListChecks,
  MapPin,
  MessageSquareQuote,
  Music2,
  Palette,
  Plus,
  RotateCcw,
  Sparkles,
  Trash2,
  UserRound,
  Users,
  Wand2,
} from "lucide-react";
import { useLang } from "@/components/providers/LanguageProvider";
import { PhotoManager } from "@/components/create/PhotoManager";
import { AUDIENCES, MOODS } from "@/components/templates/story/birthday";
import { BackgroundPicker, PhotoInput } from "@/components/create/BackgroundPicker";
import { SCENES } from "@/lib/backgrounds";
import { LOVE_DEFAULTS } from "@/lib/love";
import { LOVE_LIMITS } from "@/lib/share";
import { TrackSelector } from "@/components/create/TrackSelector";
import { formatTime } from "@/lib/format";
import { CATEGORY_LABELS, LEVEL_LABELS, tl } from "@/lib/i18n";
import type { InvitationData, TemplateDef } from "@/lib/types";

export type UpdateField = <K extends keyof InvitationData>(key: K, value: InvitationData[K]) => void;

function Section({
  icon: Icon,
  title,
  hint,
  children,
}: {
  icon: React.ComponentType<{ size?: number; className?: string }>;
  title: string;
  hint?: string;
  children: React.ReactNode;
}) {
  return (
    <section className="rounded-2xl border border-champagne/25 bg-white/65 p-4 shadow-[0_14px_40px_-32px_rgba(74,28,36,0.45)] backdrop-blur-xl">
      <div className="mb-3.5 flex items-start gap-2.5">
        <span className="grid h-8 w-8 shrink-0 place-items-center rounded-full border border-champagne/35 bg-champagne/10 text-champagne-deep">
          <Icon size={14} />
        </span>
        <div>
          <h2 className="text-[11px] font-bold uppercase tracking-[0.12em] text-burgundy/75">{title}</h2>
          {hint && <p className="mt-0.5 text-[9px] leading-snug text-burgundy/40">{hint}</p>}
        </div>
      </div>
      {children}
    </section>
  );
}

export function EditorPanel({
  template,
  data,
  update,
  onReset,
}: {
  template: TemplateDef;
  data: InvitationData;
  update: UpdateField;
  onReset: () => void;
}) {
  const { lang, t } = useLang();
  const isRomance = template.category === "romance";
  const isBirthday = template.category === "birthday";
  const datePart = data.date.slice(0, 10);
  const timePart = formatTime(data.date);

  const setDate = (value: string) => {
    if (!value) return;
    update("date", `${value}T${timePart}:00`);
  };
  const setTime = (value: string) => {
    if (!value) return;
    update("date", `${datePart || "2027-01-01"}T${value}:00`);
  };

  const updateSchedule = (id: string, patch: Partial<InvitationData["schedule"][number]>) => {
    update(
      "schedule",
      data.schedule.map((item) => (item.id === id ? { ...item, ...patch } : item)),
    );
  };

  const addSchedule = () => {
    update("schedule", [
      ...data.schedule,
      { id: `s-${Date.now()}`, time: "", title: "", note: "" },
    ]);
  };

  const removeSchedule = (id: string) => {
    update(
      "schedule",
      data.schedule.filter((item) => item.id !== id),
    );
  };

  return (
    <div className="space-y-3 pb-10">
      <div className="flex items-center justify-between gap-2 rounded-2xl border border-champagne/30 bg-gradient-to-br from-champagne/12 to-white/40 px-4 py-3 backdrop-blur-xl">
        <div>
          <p className="text-[8px] font-bold uppercase tracking-[0.22em] text-champagne-deep">BlissDay Studio</p>
          <p className="mt-0.5 text-[11px] font-semibold text-burgundy-deep">
            {lang === "ru" ? template.nameRu : template.name}
          </p>
          <p className="mt-0.5 text-[8.5px] text-burgundy/45">
            {tl(CATEGORY_LABELS[template.category], lang)} · {tl(LEVEL_LABELS[template.level], lang)}
          </p>
        </div>
        <span className="rounded-full border border-champagne/40 bg-white/70 px-2.5 py-1 text-[8px] font-bold uppercase tracking-[0.12em] text-champagne-deep">
          {t("common.free")}
        </span>
      </div>

      <Section
        icon={Wand2}
        title={t("create.section.basics")}
        hint={isBirthday ? t("create.section.birthdayHint") : t("create.section.basicsHint")}
      >
        <div className="space-y-3">
          {isBirthday && (
            <div>
              <p className="field-label">{lang === "ru" ? "Для кого" : "Kimga"}</p>
              <div className="grid grid-cols-2 gap-2">
                {AUDIENCES.map((key) => {
                  const active = (data.audience ?? "friend") === key;
                  return (
                    <button
                      key={key}
                      type="button"
                      aria-pressed={active}
                      onClick={() => update("audience", key)}
                      className={`rounded-xl border px-3 py-2.5 text-[11px] font-semibold transition ${active ? "border-champagne bg-champagne/20 text-burgundy-deep" : "border-champagne/25 bg-white/60 text-burgundy/60 hover:bg-white"}`}
                    >
                      {tl(MOODS[key].title, lang)}
                    </button>
                  );
                })}
              </div>
              <p className="mt-1 text-[8.5px] text-burgundy/45">
                {lang === "ru" ? "Цветы и пожелания подбираются под этот выбор" : "Gullar va tilaklar shunga qarab tanlanadi"}
              </p>
            </div>
          )}
          <div>
            <label className="field-label">{t("create.field.eventTitle")}</label>
            <input
              className="field"
              value={data.eventTitle}
              onChange={(event) => update("eventTitle", event.target.value)}
              placeholder="Nikoh to'yi"
              maxLength={80}
            />
          </div>
          <div>
            <label className="field-label">{t(isBirthday ? "create.field.birthdayName" : "create.field.names")}</label>
            <input
              className="field font-medium"
              value={data.names}
              onChange={(event) => update("names", event.target.value)}
              placeholder={isBirthday ? "Zilola" : "Jasur & Madina"}
              maxLength={80}
            />
            <p className="mt-1 text-[8.5px] text-burgundy/35">
              {isBirthday
                ? t("create.field.birthdayHint")
                : lang === "ru"
                  ? "Разделяйте имена символом &"
                  : "Ismlarni & belgisi bilan ajrating"}
            </p>
          </div>
          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label className="field-label">{isRomance ? (lang === "ru" ? "Имя любимого человека" : "Sevganingizning ismi") : t("create.field.guestName")}</label>
              <input
                className="field"
                value={data.guestName}
                onChange={(event) => update("guestName", event.target.value)}
                placeholder={t("create.field.guestHint")}
                maxLength={80}
              />
            </div>
            <div>
              <label className="field-label">{t("create.field.hostLine")}</label>
              <input
                className="field"
                value={data.hostLine}
                onChange={(event) => update("hostLine", event.target.value)}
                placeholder="Jasur va Madina oilalari"
                maxLength={80}
              />
            </div>
          </div>
        </div>
      </Section>

      <Section icon={Palette} title={lang === "ru" ? "Фон" : "Orqa fon"} hint={lang === "ru" ? "Выберите готовый фон или загрузите своё фото" : "Tayyor fonni tanlang yoki o'z rasmingizni yuklang"}>
        <BackgroundPicker template={template} value={data.bg} onChange={(value) => update("bg", value)} />
      </Section>

      {isRomance && (
        <Section icon={Heart} title={lang === "ru" ? "Сюрприз для любимого человека" : "Sevganingizga syurpriz"} hint={lang === "ru" ? "Пустое поле заменит наш текст" : "Bo'sh qoldirsangiz, bizning matn chiqadi"}>
          <div className="space-y-3">
            <div>
              <p className="field-label">{lang === "ru" ? "Как откроется" : "Qanday ochiladi"}</p>
              <div className="grid grid-cols-2 gap-2">
                {SCENES.map((scene) => {
                  const active = (data.scene ?? template.mechanic) === scene.id;
                  return (
                    <button key={scene.id} type="button" aria-pressed={active} onClick={() => update("scene", scene.id)} className={`rounded-xl border px-3 py-2.5 text-left transition ${active ? "border-champagne bg-champagne/20" : "border-champagne/25 bg-white/60 hover:bg-white"}`}>
                      <span className="block text-[12px] font-semibold text-burgundy-deep">{tl(scene.name, lang)}</span>
                      <span className="mt-0.5 block text-[10px] leading-snug text-burgundy/60">{tl(scene.note, lang)}</span>
                    </button>
                  );
                })}
              </div>
            </div>
            {([
              ["letter", "Maktub matni", "Текст письма", 6],
              ["sweetWords", "Eyfel ostidagi shirin gaplar (har qatorda bitta)", "Нежные слова под башней (по одному в строке)", 3],
              ["starText", "Yulduzlar ostidagi gap", "Фраза под звёздами", 2],
            ] as const).map(([key, uz, ru, rows]) => (
              <div key={key}>
                <label className="field-label" htmlFor={`love-${key}`}>{lang === "ru" ? ru : uz}</label>
                <textarea id={`love-${key}`} className="field text-[12px] leading-relaxed" rows={rows} value={data[key] ?? ""} maxLength={LOVE_LIMITS[key]} placeholder={tl(LOVE_DEFAULTS[key], lang)} onChange={(event) => update(key, event.target.value)} />
              </div>
            ))}
            <div>
              <p className="field-label">{lang === "ru" ? "Фото, которое соберут звёзды" : "Yulduzlardan yig'iladigan rasm"}</p>
              <PhotoInput value={data.starPhoto} onChange={(value) => update("starPhoto", value)} />
            </div>
          </div>
        </Section>
      )}

      {isRomance ? (
        <Section icon={CalendarDays} title={t("create.section.dateOnly")} hint={t("plan.youChoose")}>
          <div>
            <label className="field-label">{t("create.field.date")}</label>
            <input className="field" type="date" value={datePart} onChange={(event) => setDate(event.target.value)} />
          </div>
        </Section>
      ) : (
        <Section icon={CalendarDays} title={t("create.section.whenWhere")}>
          <div className="space-y-3">
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="field-label">{t("create.field.date")}</label>
                <input className="field" type="date" value={datePart} onChange={(event) => setDate(event.target.value)} />
              </div>
              <div>
                <label className="field-label">{t("create.field.time")}</label>
                <input className="field" type="time" value={timePart} onChange={(event) => setTime(event.target.value)} />
              </div>
            </div>
            <div>
              <label className="field-label">{t("create.field.venue")}</label>
              <input
                className="field"
                value={data.venue}
                onChange={(event) => update("venue", event.target.value)}
                placeholder="Bog'i Shamol restorani, Toshkent"
                maxLength={160}
              />
            </div>
            <div>
              <label className="field-label">{t("create.field.mapUrl")}</label>
              <input
                className="field text-[11px]"
                value={data.mapUrl}
                onChange={(event) => update("mapUrl", event.target.value)}
                placeholder="https://maps.google.com/..."
                maxLength={600}
              />
              <p className="mt-1 text-[8.5px] text-burgundy/35">{t("create.field.mapHint")}</p>
            </div>
            <div>
              <label className="field-label">{t("create.field.dressCode")}</label>
              <input
                className="field"
                value={data.dressCode}
                onChange={(event) => update("dressCode", event.target.value)}
                placeholder="Ivory & champagne gold"
                maxLength={100}
              />
            </div>
          </div>
        </Section>
      )}

      <Section icon={ImagePlus} title={t("create.section.photos")} hint={t("create.section.photosHint")}>
        <PhotoManager
          photos={data.photos ?? []}
          coverPhoto={data.coverPhoto}
          templateCover={template.gallery?.cover}
          onPhotos={(photos) => update("photos", photos)}
          onCover={(cover) => update("coverPhoto", cover)}
        />
      </Section>

      {!isRomance && (
      <Section icon={ListChecks} title={t("create.section.schedule")} hint={t("create.section.scheduleHint")}>
        <div className="space-y-2">
          {data.schedule.map((item, index) => (
            <div key={item.id} className="rounded-xl border border-burgundy/8 bg-white/55 p-2.5">
              <div className="mb-1.5 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-[8px] font-bold uppercase tracking-[0.16em] text-burgundy/35">
                  <Clock size={9} /> {String(index + 1).padStart(2, "0")}
                </span>
                <button
                  type="button"
                  onClick={() => removeSchedule(item.id)}
                  aria-label={t("create.removeSchedule")}
                  className="text-burgundy/30 transition hover:text-[#C0392B]"
                >
                  <Trash2 size={12} />
                </button>
              </div>
              <div className="grid grid-cols-[72px_1fr] gap-1.5">
                <input
                  className="field px-2 py-1.5 text-[11px]"
                  value={item.time}
                  onChange={(event) => updateSchedule(item.id, { time: event.target.value })}
                  placeholder="18:00"
                  maxLength={10}
                />
                <input
                  className="field px-2 py-1.5 text-[11px]"
                  value={item.title}
                  onChange={(event) => updateSchedule(item.id, { title: event.target.value })}
                  placeholder={t("create.field.scheduleTitle")}
                  maxLength={80}
                />
              </div>
              <input
                className="field mt-1.5 px-2 py-1.5 text-[10px]"
                value={item.note ?? ""}
                onChange={(event) => updateSchedule(item.id, { note: event.target.value })}
                placeholder={`${t("create.field.scheduleNote")} (${t("common.optional")})`}
                maxLength={100}
              />
            </div>
          ))}
          <button
            type="button"
            onClick={addSchedule}
            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl border border-dashed border-champagne/50 bg-champagne/5 py-2.5 text-[9px] font-semibold uppercase tracking-[0.12em] text-champagne-deep transition hover:bg-champagne/10"
          >
            <Plus size={12} /> {t("create.addSchedule")}
          </button>
        </div>
      </Section>
      )}

      <Section icon={MessageSquareQuote} title={t("create.section.message")}>
        <textarea
          className="field text-[11.5px] leading-relaxed"
          rows={4}
          value={data.message}
          onChange={(event) => update("message", event.target.value)}
          placeholder={t("rsvp.messagePlaceholder")}
          maxLength={800}
        />
        <div className="mt-1.5 flex items-center justify-between">
          <span className="text-[8px] text-burgundy/30">{data.message.length} / 800</span>
          <span className="inline-flex items-center gap-1 text-[8px] text-burgundy/30">
            <Users size={9} /> {t("invite.rsvpDesc")}
          </span>
        </div>
      </Section>

      <Section icon={Music2} title={t("create.section.music")} hint={t("create.section.musicHint")}>
        <TrackSelector value={data.trackId} onChange={(id) => update("trackId", id)} />
      </Section>

      <div className="flex flex-col gap-2 rounded-2xl border border-burgundy/8 bg-white/40 p-3 sm:flex-row sm:items-center sm:justify-between">
        <p className="inline-flex items-center gap-1.5 text-[8.5px] text-burgundy/40">
          <Sparkles size={10} className="text-champagne" />
          {t("create.saved")}
        </p>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center justify-center gap-1.5 rounded-full border border-burgundy/12 bg-white/60 px-3 py-1.5 text-[8.5px] font-semibold uppercase tracking-[0.1em] text-burgundy/55 transition hover:bg-white"
        >
          <RotateCcw size={10} /> {t("create.reset")}
        </button>
      </div>

      <div className="grid grid-cols-3 gap-2 px-1 pb-4 pt-1">
        {(isRomance
          ? [
              { icon: UserRound, label: t("create.field.names") },
              { icon: Heart, label: t("plan.activityLabel") },
              { icon: Music2, label: t("create.section.music") },
            ]
          : [
              { icon: UserRound, label: t("create.field.names") },
              { icon: MapPin, label: t("create.field.venue") },
              { icon: Clock, label: t("create.section.schedule") },
            ]
        ).map((item) => (
          <div key={item.label} className="flex flex-col items-center gap-1 text-center">
            <span className="grid h-7 w-7 place-items-center rounded-full bg-champagne/10 text-champagne-deep">
              <item.icon size={11} />
            </span>
            <span className="text-[7px] uppercase tracking-[0.1em] text-burgundy/30">{item.label}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
