"use client";

import { motion } from "framer-motion";
import { Check, Clock, CloudRain, Coffee, Heart, MapPin, PenLine, Sparkles, Trees } from "lucide-react";
import { useContext, useEffect, useState } from "react";
import { InviteIdContext, sendPlan } from "@/lib/server";
import { fireHeartConfetti } from "@/lib/celebrate";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import { playChimeSound } from "@/lib/sfx";
import type { Lang, TemplateDef } from "@/lib/types";

type ActivityId = "coffee" | "rain" | "park" | "custom";

type Plan = {
  activity: ActivityId;
  custom: string;
  time: string;
};

const TIME_PRESETS = ["11:00", "15:00", "18:00", "20:00"];

const OPTIONS: { id: ActivityId; icon: typeof Coffee; labelKey: string }[] = [
  { id: "coffee", icon: Coffee, labelKey: "plan.coffee" },
  { id: "rain", icon: CloudRain, labelKey: "plan.rain" },
  { id: "park", icon: Trees, labelKey: "plan.park" },
  { id: "custom", icon: PenLine, labelKey: "plan.custom" },
];

function isActivityId(value: unknown): value is ActivityId {
  return value === "coffee" || value === "rain" || value === "park" || value === "custom";
}

function planStorageKey(templateId: string, names: string): string {
  const source = `${templateId}|${names}`;
  let hash = 0;
  for (let i = 0; i < source.length; i += 1) hash = (hash * 31 + source.charCodeAt(i)) | 0;
  return `blissday.plan.${Math.abs(hash)}`;
}

/**
 * Romance invitations let the recipient choose the date plan themselves:
 * activity (coffee / walk in the rain / park / custom) and the hour.
 */
export function DatePlanner({ template, names, lang }: { template: TemplateDef; names: string; lang: Lang }) {
  const { theme } = template;
  const inviteId = useContext(InviteIdContext);
  const storageKey = planStorageKey(template.id, names);
  const [activity, setActivity] = useState<ActivityId | null>(null);
  const [custom, setCustom] = useState("");
  const [time, setTime] = useState("18:00");
  const [confirmed, setConfirmed] = useState<Plan | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(storageKey);
      if (!raw) return;
      const parsed = JSON.parse(raw) as Partial<Plan>;
      if (isActivityId(parsed.activity) && typeof parsed.time === "string") {
        const plan: Plan = {
          activity: parsed.activity,
          custom: typeof parsed.custom === "string" ? parsed.custom : "",
          time: parsed.time || "18:00",
        };
        setConfirmed(plan);
        setActivity(plan.activity);
        setCustom(plan.custom);
        setTime(plan.time);
      }
    } catch {
      /* storage unavailable — planner still works in memory */
    }
  }, [storageKey]);

  const selectedLabel = (plan: Plan): string =>
    plan.activity === "custom" ? plan.custom : t(`plan.${plan.activity}`, lang);

  const confirm = () => {
    if (!activity) {
      setError(t("plan.pickActivity", lang));
      return;
    }
    const customValue = custom.trim().slice(0, 140);
    if (activity === "custom" && !customValue) {
      setError(t("plan.customRequired", lang));
      return;
    }
    const plan: Plan = {
      activity,
      custom: activity === "custom" ? customValue : "",
      time: time || "18:00",
    };
    try {
      window.localStorage.setItem(storageKey, JSON.stringify(plan));
    } catch {
      /* ignore */
    }
    if (inviteId) {
      sendPlan(inviteId, `Uchrashuv rejasi: ${selectedLabel(plan)}, soat ${plan.time}`).catch(() => {});
    }
    setError("");
    setConfirmed(plan);
    fireHeartConfetti([theme.accent, "#F26D8C", "#F6A6B8", "#FAF7F2"]);
    playChimeSound();
  };

  const fieldStyle = {
    borderColor: theme.border,
    background: theme.dark ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.7)",
    color: theme.ink,
    colorScheme: theme.dark ? ("dark" as const) : ("light" as const),
  };

  return (
    <div
      className="relative overflow-hidden rounded-[1.8rem] border p-5 text-left shadow-glass backdrop-blur-2xl"
      style={{ background: theme.surface, borderColor: theme.border, color: theme.ink }}
      data-date-planner="true"
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -right-10 -top-10 h-32 w-32 rounded-full blur-2xl"
        style={{ background: `${theme.accent}33` }}
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute -bottom-12 -left-10 h-36 w-36 rounded-full blur-2xl"
        style={{ background: "rgba(242,109,140,0.18)" }}
      />

      <div className="relative text-center">
        <span
          className="mx-auto grid h-10 w-10 place-items-center rounded-full border"
          style={{ borderColor: `${theme.accent}66`, background: theme.surfaceStrong, color: "#E84A6F", boxShadow: `0 0 26px ${theme.glow}` }}
        >
          <Heart size={16} fill="currentColor" />
        </span>
        <p className="mt-2.5 text-[8px] font-semibold uppercase tracking-[0.34em]" style={{ color: theme.accent }}>
          {t("plan.eyebrow", lang)}
        </p>
        <h3 className="serif-display mt-1.5 text-[1.35rem] font-semibold leading-tight" style={{ color: theme.ink }}>
          {t("plan.title", lang)}
        </h3>
        <p className="mx-auto mt-1.5 max-w-[300px] text-[10px] leading-relaxed" style={{ color: theme.muted }}>
          {t("plan.desc", lang)}
        </p>
      </div>

      {confirmed ? (
        <motion.div
          key="confirmed"
          initial={{ opacity: 0, y: 14, scale: 0.96 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          transition={{ type: "spring", stiffness: 220, damping: 20 }}
          className="relative mt-4 rounded-[1.4rem] border p-4 text-center"
          style={{ borderColor: `${theme.accent}66`, background: theme.accentSoft }}
        >
          <motion.span
            className="mx-auto grid h-12 w-12 place-items-center rounded-full border"
            style={{ borderColor: `${theme.accent}66`, background: theme.surfaceStrong, color: "#E84A6F", boxShadow: `0 0 28px ${theme.glow}` }}
            animate={{ scale: [1, 1.12, 1] }}
            transition={{ duration: 1.8, repeat: Infinity, ease: "easeInOut" }}
          >
            <Heart size={18} fill="currentColor" />
          </motion.span>
          <p className="mt-2.5 text-[8px] font-semibold uppercase tracking-[0.3em]" style={{ color: theme.accent }}>
            {t("plan.chosenTitle", lang)}
          </p>
          <p className="serif-display mt-1.5 text-[1.35rem] font-semibold leading-tight" style={{ color: theme.ink }}>
            {selectedLabel(confirmed)}
          </p>
          <div className="mt-3 flex flex-wrap items-center justify-center gap-1.5">
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-semibold"
              style={{ borderColor: `${theme.accent}55`, color: theme.accent, background: theme.surface }}
            >
              <Clock size={11} />
              {t("plan.chosenAt", lang)} · {confirmed.time}
            </span>
            <span
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1 text-[10px] font-semibold"
              style={{ borderColor: `${theme.accent}55`, color: theme.accent, background: theme.surface }}
            >
              <MapPin size={11} />
              {t("plan.chosenWhere", lang)}
            </span>
          </div>
          <p className="mt-2.5 text-[10px] italic leading-relaxed" style={{ color: theme.muted }}>
            “{t("plan.confirmed", lang)}”
          </p>
          <button
            type="button"
            onClick={() => setConfirmed(null)}
            className="mt-3 inline-flex items-center gap-1.5 rounded-full border px-3.5 py-1.5 text-[9px] font-semibold uppercase tracking-[0.12em] transition hover:opacity-85"
            style={{ borderColor: `${theme.accent}55`, background: theme.surfaceStrong, color: theme.ink }}
          >
            <PenLine size={10} />
            {t("plan.change", lang)}
          </button>
        </motion.div>
      ) : (
        <motion.div key="chooser" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} className="relative mt-4">
          <p className="mb-2 flex items-center gap-1.5 text-[8px] font-semibold uppercase tracking-[0.24em]" style={{ color: theme.accent }}>
            <Sparkles size={10} /> {t("plan.activityLabel", lang)}
          </p>
          <div className="space-y-2">
            {OPTIONS.map((option) => {
              const active = activity === option.id;
              const Icon = option.icon;
              return (
                <button
                  key={option.id}
                  type="button"
                  aria-pressed={active}
                  onClick={() => {
                    setActivity(option.id);
                    setError("");
                  }}
                  className={cn(
                    "flex w-full items-center gap-3 rounded-2xl border px-3.5 py-3 text-left transition duration-200",
                    active ? "shadow-glass" : "hover:opacity-90",
                  )}
                  style={{
                    borderColor: active ? theme.accent : theme.border,
                    background: active ? theme.accentSoft : theme.dark ? "rgba(255,255,255,0.04)" : "rgba(255,255,255,0.45)",
                    color: theme.ink,
                  }}
                >
                  <span
                    className="grid h-9 w-9 shrink-0 place-items-center rounded-full border transition"
                    style={{
                      borderColor: active ? `${theme.accent}88` : theme.border,
                      background: active ? theme.surfaceStrong : theme.surface,
                      color: active ? theme.accent : theme.muted,
                    }}
                  >
                    <Icon size={15} />
                  </span>
                  <span className="flex-1 text-[11.5px] font-semibold leading-snug">{t(option.labelKey, lang)}</span>
                  <span
                    className="grid h-5 w-5 shrink-0 place-items-center rounded-full border transition"
                    style={{
                      borderColor: active ? theme.accent : `${theme.accent}66`,
                      background: active ? theme.accent : "transparent",
                      color: "#2b2115",
                    }}
                  >
                    {active && <Check size={11} />}
                  </span>
                </button>
              );
            })}
          </div>

          {activity === "custom" && (
            <motion.div initial={{ opacity: 0, height: 0 }} animate={{ opacity: 1, height: "auto" }} className="overflow-hidden">
              <label className="mt-3 block">
                <span className="mb-1 block text-[8px] font-semibold uppercase tracking-[0.2em]" style={{ color: theme.accent }}>
                  {t("plan.customLabel", lang)}
                </span>
                <textarea
                  className="field min-h-0 text-[11.5px] leading-relaxed placeholder:opacity-40"
                  rows={2}
                  maxLength={140}
                  value={custom}
                  onChange={(event) => {
                    setCustom(event.target.value);
                    setError("");
                  }}
                  placeholder={t("plan.customPlaceholder", lang)}
                  style={fieldStyle}
                />
              </label>
            </motion.div>
          )}

          <div className="mt-4">
            <p className="mb-2 flex items-center gap-1.5 text-[8px] font-semibold uppercase tracking-[0.24em]" style={{ color: theme.accent }}>
              <Clock size={10} /> {t("plan.timeLabel", lang)}
            </p>
            <div className="flex flex-wrap items-center gap-1.5">
              {TIME_PRESETS.map((preset) => {
                const active = time === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setTime(preset)}
                    aria-pressed={active}
                    className="rounded-full border px-3 py-1.5 text-[10.5px] font-semibold transition"
                    style={{
                      borderColor: active ? theme.accent : theme.border,
                      background: active ? theme.accent : theme.dark ? "rgba(255,255,255,0.05)" : "rgba(255,255,255,0.5)",
                      color: active ? "#2b2115" : theme.ink,
                    }}
                  >
                    {preset}
                  </button>
                );
              })}
              <input
                type="time"
                aria-label={t("plan.timeLabel", lang)}
                value={time}
                onChange={(event) => setTime(event.target.value || "18:00")}
                className="field w-[112px] px-2.5 py-1.5 text-[11px] font-semibold"
                style={fieldStyle}
              />
            </div>
          </div>

          {error && (
            <p
              role="alert"
              className="mt-3 rounded-xl border px-3 py-2 text-[10px] font-medium"
              style={{ borderColor: "rgba(192,57,43,0.35)", background: "rgba(192,57,43,0.08)", color: theme.dark ? "#FFB4AA" : "#A93226" }}
            >
              {error}
            </p>
          )}

          <button
            type="button"
            onClick={confirm}
            className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-[10px] font-bold uppercase tracking-[0.14em] shadow-glass transition hover:opacity-90 active:scale-[0.985]"
            style={{ background: `linear-gradient(120deg, ${theme.accent}, ${theme.dark ? "#E8C98A" : "#E2C98F"})`, color: "#2b2115" }}
          >
            <Heart size={12} fill="currentColor" />
            {t("plan.confirm", lang)}
          </button>
          <p className="mt-2.5 text-center text-[8.5px] leading-relaxed" style={{ color: theme.muted }}>
            {t("plan.saved", lang)}
          </p>
        </motion.div>
      )}
    </div>
  );
}
