"use client";

import { CheckCircle2, Loader2, MessageSquareWarning, Send } from "lucide-react";
import { useState, type FormEvent } from "react";
import { useLang } from "@/components/providers/LanguageProvider";
import { Modal } from "@/components/ui/Modal";
import { tl } from "@/lib/i18n";
import { sendFeedback } from "@/lib/server";

/** Bosh sahifa: saytdagi xato va kamchiliklarni bizga yozish. */
export function FeedbackBar() {
  const { lang } = useLang();
  const [open, setOpen] = useState(false);
  const [text, setText] = useState("");
  const [contact, setContact] = useState("");
  const [state, setState] = useState<"idle" | "busy" | "sent" | "error">("idle");

  const submit = async (event: FormEvent) => {
    event.preventDefault();
    if (!text.trim() || state === "busy") return;
    setState("busy");
    try {
      await sendFeedback({ text: text.trim(), contact: contact.trim(), page: window.location.pathname });
      setText("");
      setState("sent");
    } catch {
      setState("error");
    }
  };

  return (
    <>
      <div className="relative z-20 mb-6 flex w-full max-w-[344px] items-center gap-3 rounded-2xl border border-champagne/40 bg-white/75 p-2.5 shadow-glass backdrop-blur-2xl">
        <button type="button" onClick={() => { setState("idle"); setOpen(true); }} className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-burgundy px-3 py-3 text-[12px] font-semibold text-ivory transition hover:bg-burgundy-light">
          <MessageSquareWarning size={15} /> {tl({ uz: "Xato yozish", ru: "Об ошибке" }, lang)}
        </button>
        <p className="text-[12px] leading-snug text-burgundy/80">
          {tl({ uz: "Kamchiligimizni yozganingizdan xursandmiz: saytni siz bilan yaxshilaymiz.", ru: "Мы рады вашим замечаниям: с вами сайт становится лучше." }, lang)}
        </p>
      </div>

      <Modal
        open={open}
        onClose={() => setOpen(false)}
        title={tl({ uz: "Xato yoki kamchilik topdingizmi?", ru: "Нашли ошибку или недочёт?" }, lang)}
        subtitle={tl({ uz: "Har bir xabarni o'qiymiz va tuzatamiz", ru: "Мы читаем каждое сообщение и исправляем" }, lang)}
      >
        {state === "sent" ? (
          <div className="flex flex-col items-center gap-3 py-6 text-center" role="status">
            <CheckCircle2 size={40} className="text-[#3f8f63]" />
            <p className="text-[15px] font-semibold text-burgundy-deep">{tl({ uz: "Rahmat, xabaringiz yetib keldi!", ru: "Спасибо, сообщение получено!" }, lang)}</p>
            <button type="button" onClick={() => setOpen(false)} className="rounded-full bg-burgundy px-6 py-3 text-[12px] font-semibold text-ivory">{tl({ uz: "Yopish", ru: "Закрыть" }, lang)}</button>
          </div>
        ) : (
          <form onSubmit={submit} className="space-y-3">
            <div>
              <label className="field-label" htmlFor="feedback-text">{tl({ uz: "Nima ishlamadi yoki yoqmadi?", ru: "Что не работает или не понравилось?" }, lang)}</label>
              <textarea id="feedback-text" required rows={5} maxLength={1500} className="field text-[14px]" value={text} onChange={(event) => setText(event.target.value)} placeholder={tl({ uz: "Masalan: telefonimda qo'shiq yangramadi", ru: "Например: на моём телефоне не играет музыка" }, lang)} />
            </div>
            <div>
              <label className="field-label" htmlFor="feedback-contact">{tl({ uz: "Telegram yoki telefon (ixtiyoriy)", ru: "Telegram или телефон (необязательно)" }, lang)}</label>
              <input id="feedback-contact" maxLength={100} className="field text-[14px]" value={contact} onChange={(event) => setContact(event.target.value)} placeholder="@username" />
            </div>
            {state === "error" && <p className="text-[12px] text-[#C0392B]" role="alert">{tl({ uz: "Yuborilmadi. Internetni tekshirib, qayta urinib ko'ring.", ru: "Не отправлено. Проверьте интернет и попробуйте ещё раз." }, lang)}</p>}
            <button type="submit" disabled={!text.trim() || state === "busy"} className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-burgundy px-5 py-3.5 text-[13px] font-semibold text-ivory transition hover:bg-burgundy-light disabled:opacity-50">
              {state === "busy" ? <Loader2 size={15} className="animate-spin" /> : <Send size={15} />} {tl({ uz: "Yuborish", ru: "Отправить" }, lang)}
            </button>
          </form>
        )}
      </Modal>
    </>
  );
}
