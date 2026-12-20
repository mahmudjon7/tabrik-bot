"use client";

import { Check, Copy, ExternalLink, Lock, QrCode, Send } from "lucide-react";
import { useEffect, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { PlaceField } from "@/components/create/PlaceField";
import { Modal } from "@/components/ui/Modal";
import { useLang } from "@/components/providers/LanguageProvider";
import { saveInvite, shareToTelegram } from "@/lib/server";
import { buildShareUrl } from "@/lib/share";
import { tg } from "@/legacy/lib/tg";
import { navigate } from "@/shims/router";
import { getTemplate } from "@/lib/templatesData";
import type { InvitationData, Lang } from "@/lib/types";

export function ShareModal({
  open,
  onClose,
  templateId,
  data,
  onPlace,
}: {
  open: boolean;
  onClose: () => void;
  templateId: string;
  data: InvitationData;
  onPlace: (url: string) => void;
}) {
  const { lang, t } = useLang();
  const [url, setUrl] = useState("");
  const [id, setId] = useState<string | null>(null);
  const [copied, setCopied] = useState(false);
  const template = getTemplate(templateId);

  // Taklifnoma serverga saqlanadi va qisqa havola beriladi; server javob bermasa eski uzun havola ishlaydi.
  useEffect(() => {
    if (!open) return;
    let alive = true;
    const origin = window.location.origin;
    setUrl("");
    setId(null);
    saveInvite(templateId, data, data.coverPhoto ?? template?.gallery?.cover ?? (template?.photo ? `/cover/${template.photo}.jpg` : undefined))
      .then((saved) => {
        if (alive) setId(saved);
        return `${origin}/invite?c=${saved}`;
      })
      .catch(() => buildShareUrl(templateId, data, origin))
      .then((next) => {
        if (alive) setUrl(next);
      });
    return () => {
      alive = false;
    };
  }, [open, templateId, data, template]);

  useEffect(() => {
    if (!open) setCopied(false);
  }, [open]);

  const copy = async () => {
    if (!url) return;
    try {
      await navigator.clipboard.writeText(url);
      setCopied(true);
    } catch {
      try {
        const area = document.createElement("textarea");
        area.value = url;
        area.style.position = "fixed";
        area.style.opacity = "0";
        document.body.appendChild(area);
        area.select();
        document.execCommand("copy");
        document.body.removeChild(area);
        setCopied(true);
      } catch {
        setCopied(false);
      }
    }
    window.setTimeout(() => setCopied(false), 2400);
  };

  const shareText = `${data.names} — ${data.eventTitle}`;

  return (
    <Modal
      open={open}
      onClose={onClose}
      title={template?.greeting ? (lang === "ru" ? "Отправить поздравление" : "Tabrikni yuborish") : t("share.title")}
      subtitle={t("share.desc")}
      className="sm:max-w-[460px]"
    >
      <div className="space-y-4">
        {!template?.greeting && (
          <div>
            <span className="field-label">{t("create.field.mapUrl")}</span>
            <PlaceField value={data.mapUrl} onChange={onPlace} lang={lang} />
          </div>
        )}

        <div>
          <label className="field-label">{template?.greeting ? (lang === "ru" ? "Ссылка поздравления" : "Tabrik havolasi") : t("share.link")}</label>
          <div className="flex items-center gap-2">
            <input
              readOnly
              value={url}
              onFocus={(event) => event.currentTarget.select()}
              className="field flex-1 text-[10.5px]"
              aria-label={t("share.link")}
            />
            <button
              type="button"
              onClick={copy}
              className="inline-flex h-[42px] shrink-0 items-center gap-1.5 rounded-xl bg-burgundy px-3.5 text-[10px] font-semibold text-ivory transition hover:bg-burgundy-light"
            >
              {copied ? <Check size={13} className="text-champagne-light" /> : <Copy size={13} />}
              {copied ? t("common.copied") : t("common.copy")}
            </button>
          </div>
        </div>

        <div className="flex items-start gap-2 rounded-xl border border-champagne/30 bg-champagne/10 px-3 py-2.5 text-[9.5px] leading-relaxed text-burgundy/60">
          <Lock size={12} className="mt-0.5 shrink-0 text-champagne-deep" />
          <span>{t("share.locked")}</span>
        </div>

        <div className="flex flex-col items-center gap-3 rounded-2xl border border-champagne/30 bg-white/55 p-5">
          <div className="rounded-xl bg-[#FFFDF7] p-3 shadow-inner">
            {url ? (
              <QRCodeSVG
                value={url}
                size={188}
                bgColor="#FFFDF7"
                fgColor="#4A1C24"
                level="M"
                className="h-[188px] w-[188px]"
              />
            ) : (
              <div className="grid h-[188px] w-[188px] place-items-center text-burgundy/25">
                <QrCode size={48} />
              </div>
            )}
          </div>
          <p className="text-center text-[10px] leading-relaxed text-burgundy/50">
            <strong className="text-burgundy/70">{t("share.qr")}</strong>
            <br />
            {template?.greeting ? (lang === "ru" ? "Наведите камеру, и поздравление откроется сразу." : "Telefon kamerasi bilan skanerlansa, tabrik darhol ochiladi.") : t("share.qrHint")}
          </p>
        </div>

        <div className="grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            disabled={!url}
            onClick={() => void shareToTelegram(id, url, shareText)}
            className="inline-flex items-center justify-center gap-2 rounded-xl bg-[#229ED9] px-4 py-3 text-[10.5px] font-semibold text-white transition hover:brightness-110 disabled:opacity-60"
          >
            <Send size={14} />
            {t("share.telegram")}
          </button>
          <a
            href={url || "#"}
            target="_blank"
            rel="noreferrer noopener"
            onClick={(event) => {
              // Tashqi brauzer yuboruvchini tanimaydi, shuning uchun Telegram'da ilova ichida ochiladi
              if (!tg || !id) return;
              event.preventDefault();
              navigate(`/invite?c=${id}`);
            }}
            className="inline-flex items-center justify-center gap-2 rounded-xl border border-champagne/40 bg-white/60 px-4 py-3 text-[10.5px] font-semibold text-burgundy/70 transition hover:bg-white"
          >
            <ExternalLink size={14} />
            {t("share.open")}
          </a>
        </div>

        <p className="text-center text-[8.5px] uppercase tracking-[0.16em] text-burgundy/30">
          {lang === "ru"
            ? "Всё сохраняется на сервере"
            : "Hammasi serverda saqlanadi"}
        </p>
      </div>
    </Modal>
  );
}

export type { Lang };
