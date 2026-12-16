"use client";

import { Check, Pencil, Send, Users } from "lucide-react";
import { useContext, useEffect, useState } from "react";
import { cn } from "@/lib/cn";
import { t } from "@/lib/i18n";
import { InviteIdContext, sendRsvp } from "@/lib/server";
import { loadRsvp, rsvpStorageKey, saveRsvp, type RsvpEntry } from "@/lib/share";
import type { InvitationData, Lang, TemplateDef } from "@/lib/types";

type Form = {
  name: string;
  attending: boolean;
  guests: number;
  message: string;
};

const EMPTY: Form = { name: "", attending: true, guests: 1, message: "" };

export function RsvpForm({
  template,
  data,
  lang,
}: {
  template: TemplateDef;
  data: InvitationData;
  lang: Lang;
}) {
  const { theme } = template;
  const inviteId = useContext(InviteIdContext);
  const baseKey = rsvpStorageKey(template.id, data);
  const key = inviteId ? `${baseKey}.${inviteId}` : baseKey;
  const [sending, setSending] = useState(false);
  const [form, setForm] = useState<Form>(EMPTY);
  const [entry, setEntry] = useState<RsvpEntry | null>(null);
  const [editing, setEditing] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const saved = loadRsvp(key);
    if (saved) {
      setEntry(saved);
      setForm({ name: saved.name, attending: saved.attending, guests: saved.guests, message: saved.message });
      setEditing(false);
    } else {
      setEntry(null);
      setEditing(true);
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [key]);

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (sending) return;
    if (!form.name.trim()) {
      setError(t("rsvp.error", lang));
      return;
    }
    const next: RsvpEntry = {
      name: form.name.trim().slice(0, 80),
      attending: form.attending,
      guests: form.attending ? Math.min(8, Math.max(1, form.guests)) : 0,
      message: form.message.trim().slice(0, 500),
      at: new Date().toISOString(),
    };
    if (inviteId) {
      setSending(true);
      try {
        await sendRsvp(inviteId, {
          name: next.name,
          status: next.attending ? "yes" : "no",
          people: next.guests,
          note: next.message,
        });
      } catch {
        setError(t("rsvp.sendError", lang));
        return;
      } finally {
        setSending(false);
      }
    }
    saveRsvp(key, next);
    setEntry(next);
    setEditing(false);
    setError("");
  };

  const inputStyle = {
    borderColor: theme.border,
    background: theme.dark ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.62)",
    color: theme.ink,
  };

  return (
    <div
      className="rounded-[1.8rem] border p-5 shadow-glass backdrop-blur-2xl sm:p-6"
      style={{ background: theme.surface, borderColor: theme.border }}
    >
      <div className="flex items-center gap-2.5">
        <span
          className="grid h-9 w-9 place-items-center rounded-full border"
          style={{ borderColor: `${theme.accent}55`, color: theme.accent, background: theme.accentSoft }}
        >
          <Users size={16} />
        </span>
        <div>
          <h3 className="serif-display text-xl font-semibold leading-none" style={{ color: theme.ink }}>
            {t("invite.rsvpTitle", lang)}
          </h3>
          <p className="mt-1 text-[10px]" style={{ color: theme.muted }}>
            {t("invite.rsvpDesc", lang)}
          </p>
        </div>
      </div>

      {entry && !editing ? (
        <div className="mt-5">
          <div
            className="flex items-start gap-3 rounded-2xl border p-4"
            style={{ borderColor: `${theme.accent}44`, background: theme.accentSoft }}
          >
            <span className="mt-0.5 grid h-7 w-7 shrink-0 place-items-center rounded-full text-white" style={{ background: theme.accent }}>
              <Check size={14} />
            </span>
            <div className="min-w-0">
              <p className="text-sm font-semibold" style={{ color: theme.ink }}>
                {t("invite.rsvpSaved", lang)}
              </p>
              <p className="mt-1 text-[11px]" style={{ color: theme.muted }}>
                {entry.name} ·{" "}
                {entry.attending
                  ? `${t("invite.rsvpAttend", lang)} · ${entry.guests} ${lang === "ru" ? "чел." : "mehmon"}`
                  : t("invite.rsvpDecline", lang)}
              </p>
              {entry.message && (
                <p className="mt-2 line-clamp-2 text-[11px] italic" style={{ color: theme.muted }}>
                  “{entry.message}”
                </p>
              )}
            </div>
          </div>
          <div className="mt-3 flex items-center justify-between gap-2">
            <p className="text-[9px] uppercase tracking-[0.16em]" style={{ color: theme.muted }}>
              {t(inviteId ? "rsvp.hostNote" : "rsvp.localNote", lang)}
            </p>
            <button
              type="button"
              onClick={() => setEditing(true)}
              className="inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[10px] font-semibold uppercase tracking-[0.12em]"
              style={{ borderColor: theme.border, color: theme.accent }}
            >
              <Pencil size={10} /> {t("invite.rsvpEdit", lang)}
            </button>
          </div>
        </div>
      ) : (
        <form onSubmit={submit} className="mt-5 space-y-3.5">
          <div>
            <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.18em]" style={{ color: theme.muted }}>
              {t("invite.rsvpName", lang)}
            </label>
            <input
              value={form.name}
              onChange={(event) => {
                setForm({ ...form, name: event.target.value });
                setError("");
              }}
              placeholder={t("rsvp.namePlaceholder", lang)}
              className="w-full rounded-xl border px-3.5 py-2.5 text-sm outline-none transition placeholder:opacity-40 focus:ring-2"
              style={{ ...inputStyle, ["--tw-ring-color" as string]: `${theme.accent}55` }}
              maxLength={80}
            />
            {error && <p className="mt-1 text-[10px] font-medium" style={{ color: "#E4573D" }}>{error}</p>}
          </div>

          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => setForm({ ...form, attending: true })}
              className={cn("rounded-xl border px-3 py-2.5 text-[11px] font-semibold transition")}
              style={{
                borderColor: form.attending ? theme.accent : theme.border,
                background: form.attending ? theme.accent : "transparent",
                color: form.attending ? (theme.dark ? "#1c1408" : "#fff") : theme.muted,
              }}
            >
              {t("invite.rsvpAttend", lang)}
            </button>
            <button
              type="button"
              onClick={() => setForm({ ...form, attending: false })}
              className="rounded-xl border px-3 py-2.5 text-[11px] font-semibold transition"
              style={{
                borderColor: !form.attending ? theme.accent : theme.border,
                background: !form.attending ? theme.accentSoft : "transparent",
                color: !form.attending ? theme.ink : theme.muted,
              }}
            >
              {t("invite.rsvpDecline", lang)}
            </button>
          </div>

          {form.attending && (
            <div>
              <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.18em]" style={{ color: theme.muted }}>
                {t("invite.rsvpGuests", lang)}
              </label>
              <div className="flex gap-1.5">
                {[1, 2, 3, 4, 5, 6].map((count) => (
                  <button
                    key={count}
                    type="button"
                    onClick={() => setForm({ ...form, guests: count })}
                    className="h-8 flex-1 rounded-lg border text-[11px] font-semibold transition"
                    style={{
                      borderColor: form.guests === count ? theme.accent : theme.border,
                      background: form.guests === count ? theme.accent : "transparent",
                      color: form.guests === count ? (theme.dark ? "#1c1408" : "#fff") : theme.muted,
                    }}
                  >
                    {count}
                  </button>
                ))}
              </div>
            </div>
          )}

          <div>
            <label className="mb-1 block text-[9px] font-semibold uppercase tracking-[0.18em]" style={{ color: theme.muted }}>
              {t("invite.rsvpMessage", lang)}
            </label>
            <textarea
              value={form.message}
              onChange={(event) => setForm({ ...form, message: event.target.value })}
              placeholder={t("rsvp.messagePlaceholder", lang)}
              rows={3}
              maxLength={500}
              className="w-full resize-none rounded-xl border px-3.5 py-2.5 text-sm outline-none transition placeholder:opacity-40 focus:ring-2"
              style={{ ...inputStyle, ["--tw-ring-color" as string]: `${theme.accent}55` }}
            />
          </div>

          <button
            type="submit"
            disabled={sending}
            className="inline-flex w-full items-center justify-center gap-2 rounded-full px-5 py-3 text-[11px] font-semibold uppercase tracking-[0.18em] transition hover:opacity-90 active:scale-[0.99]"
            style={{
              background: theme.accent,
              color: theme.dark ? "#1c1408" : "#fff",
              boxShadow: `0 14px 34px -14px ${theme.glow}`,
            }}
          >
            <Send size={13} />
            {t("invite.rsvpSubmit", lang)}
          </button>
          <p className="text-center text-[9px] uppercase tracking-[0.16em]" style={{ color: theme.muted }}>
            {t(inviteId ? "rsvp.hostNote" : "rsvp.localNote", lang)}
          </p>
        </form>
      )}
    </div>
  );
}
