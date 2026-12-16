"use client";

import { motion, useMotionValue, useTransform } from "framer-motion";
import { Check, HeartHandshake, Send } from "lucide-react";
import { useContext, useMemo, useRef, useState } from "react";
import { BIRTHDAY_LENGTH, playBirthdayPhrase, playPaper, playStep, playTick } from "@/lib/sfx";
import { firstName, nameLetters, nameLines } from "@/lib/greetings";
import { t, tl } from "@/lib/i18n";
import { InviteIdContext, sendReply } from "@/lib/server";
import type { InvitationData, L10n, Lang, TemplateDef } from "@/lib/types";
import type { GateProps } from "../interactives/gate";
import { Flower, moodOf } from "./birthday";
import { DragStage, Sparks, StoryFrame, VIEW_H, VIEW_W, useStory } from "./stage";

/* ---------- Ism harflari gul yoki yulduz bo'lib ochiladi ---------- */

const STAR = "M0-30l8.5 18.5L29-9 14 5l4 20L0 15-18 25l4-20L-29-9l20.5-2.5z";

export function LettersGate(gate: GateProps) {
  const { done, opening, finish } = useStory(gate, "iris", 1900);
  const [lit, setLit] = useState<number[]>([]);
  const { accent, ink, background } = gate.template.theme;
  const { colors } = moodOf(gate.data);
  const stars = gate.template.backdrop === "stars";
  const letters = useMemo(() => {
    const list = nameLetters(gate.data.names);
    return list.length ? list : ["♥"];
  }, [gate.data.names]);
  const open = (i: number) => {
    if (done || lit.includes(i)) return;
    const from = Math.round((lit.length * BIRTHDAY_LENGTH) / letters.length);
    const to = Math.round(((lit.length + 1) * BIRTHDAY_LENGTH) / letters.length);
    playBirthdayPhrase(from, Math.max(1, to - from));
    const next = [...lit, i];
    setLit(next);
    if (next.length === letters.length) finish();
  };
  const size = letters.length > 8 ? 62 : letters.length > 5 ? 76 : 92;
  return (
    <StoryFrame
      gate={gate} kind="iris" at={[50, 55]} opening={opening} done={done} ink={ink} accent={accent} tint={background} hideNames
      hint={stars
        ? { uz: `Yulduzlarni bosing — ism yonadi (${lit.length}/${letters.length})`, ru: `Нажимайте на звёзды — имя загорится (${lit.length}/${letters.length})` }
        : { uz: `G'unchalarni bosing — ism gullaydi (${lit.length}/${letters.length})`, ru: `Нажимайте на бутоны — имя расцветёт (${lit.length}/${letters.length})` }}
    >
      <p className="script-accent mb-6 text-[2rem] leading-tight" style={{ color: accent }}>{gate.data.eventTitle}</p>
      <div className="mx-auto flex max-w-[340px] flex-wrap items-center justify-center gap-x-1 gap-y-3 py-4">
        {letters.map((letter, i) => {
          const on = lit.includes(i);
          const color = colors[i % colors.length];
          return (
            <motion.button
              key={i}
              type="button"
              onClick={() => open(i)}
              aria-label={tl({ uz: `${i + 1}-harf`, ru: `Буква ${i + 1}` }, gate.lang)}
              className="no-tap-highlight relative grid place-items-center rounded-full outline-none focus-visible:ring-2 focus-visible:ring-white/60"
              style={{ width: size, height: size }}
              animate={on ? { y: 0, scale: 1 } : { y: [0, -6, 0], scale: 0.62 }}
              transition={on ? { type: "spring", stiffness: 120, damping: 9 } : { y: { duration: 2.6 + (i % 4) * 0.4, repeat: Infinity }, scale: { duration: 0.3 } }}
            >
              <motion.svg viewBox="-34 -34 68 68" className="absolute inset-0 h-full w-full overflow-visible" animate={{ rotate: on ? 360 : 0 }} transition={{ duration: 0.8 }} aria-hidden="true" style={{ filter: on ? `drop-shadow(0 0 10px ${color})` : "none" }}>
                {stars ? (
                  <path d={STAR} fill={on ? "#ffe9a8" : "rgba(255,255,255,.28)"} stroke="#fff6d6" strokeWidth="1.5" strokeLinejoin="round" />
                ) : on ? (
                  <Flower kind={0} color={color} />
                ) : (
                  <>
                    <path d="M0 24C-16 20-18-2 0-26 18-2 16 20 0 24z" fill={color} />
                    <path d="M0 24C-10 24-18 14-17 4-8 8-2 14 0 24zm0 0C10 24 18 14 17 4 8 8 2 14 0 24z" fill="#8aa97c" />
                  </>
                )}
              </motion.svg>
              {on && (
                <motion.span initial={{ opacity: 0, scale: 0.3 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.35 }} className="serif-display relative font-bold leading-none" style={{ fontSize: size * (letter.length > 1 ? 0.34 : 0.46), color: stars ? "#3b2a66" : "#fff", textShadow: stars ? "none" : "0 1px 6px rgba(70,10,30,.65)" }}>
                  {letter}
                </motion.span>
              )}
            </motion.button>
          );
        })}
      </div>
    </StoryFrame>
  );
}

/* ---------- Toj ---------- */

export function CrownGate(gate: GateProps) {
  const { done, opening, finish } = useStory(gate, "sheer", 1300);
  const p = useMotionValue(0);
  const y = useTransform(p, [0, 1], [238, 78]);
  const rotate = useTransform(p, [0, 0.5, 1], [-10, 8, 0]);
  const glow = useTransform(p, [0, 1], [0.15, 1]);
  const letter = nameLetters(gate.data.names)[0] ?? "♥";
  return (
    <StoryFrame
      gate={gate} kind="sheer" opening={opening} done={done} ink="#5A2340" accent="#B84A7A" tint="linear-gradient(180deg,#fff3f8,#ffd3e3)"
      hint={{ uz: "Tojni yuqoriga ko'tarib, joyiga qo'ying", ru: "Поднимите корону и наденьте её" }}
    >
      <DragStage dx={0} dy={-160} p={p} done={done} onDone={finish} label={tl({ uz: "Tojni ko'taring", ru: "Поднимите корону" }, gate.lang)}>
        <defs>
          <linearGradient id="crownGold" x2="0" y2="1"><stop offset="0" stopColor="#fff0b8" /><stop offset=".5" stopColor="#e9b949" /><stop offset="1" stopColor="#a86f1c" /></linearGradient>
          <radialGradient id="crownGlow"><stop offset="0" stopColor="#ffb9d2" /><stop offset="1" stopColor="#ffb9d2" stopOpacity="0" /></radialGradient>
        </defs>
        <motion.circle cx="160" cy="130" r="125" fill="url(#crownGlow)" style={{ opacity: glow }} />
        <g transform="translate(160 150)">
          {Array.from({ length: 12 }, (_, i) => <ellipse key={i} cy="-56" rx="14" ry="20" fill={i % 2 ? "#f58ab4" : "#ffb9d2"} transform={`rotate(${i * 30})`} />)}
          <circle r="50" fill="#fffafc" stroke="#e9b949" strokeWidth="3" />
          <text textAnchor="middle" y="19" fontSize={letter.length > 1 ? 42 : 56} fontWeight="600" fontFamily="'Cormorant Garamond',serif" fill="#b84a7a">{letter}</text>
        </g>
        <motion.g style={{ x: 160, y, rotate }}>
          <path d="M-50 22L-60-22-32-2-18-34 0-4 18-34 32-2 60-22 50 22z" fill="url(#crownGold)" stroke="#8d5c12" strokeWidth="1.5" strokeLinejoin="round" />
          <path d="M-50 14h100v12q-50 10-100 0z" fill="url(#crownGold)" stroke="#8d5c12" strokeWidth="1.5" />
          {[[-60, -24], [-18, -37], [18, -37], [60, -24]].map(([cx, cy]) => <circle key={cx} cx={cx} cy={cy} r="5.5" fill="#fff" stroke="#e9b949" />)}
          {[-32, 0, 32].map((cx, i) => <path key={cx} d={`M${cx} 13l6 7-6 7-6-7z`} fill={i === 1 ? "#7ec8f2" : "#f0508a"} stroke="#fff" strokeWidth=".8" />)}
        </motion.g>
        <Sparks x={160} y={90} color="#e9b949" show={done} reach={130} />
      </DragStage>
    </StoryFrame>
  );
}

/* ---------- Yangi yil soati ---------- */

export function ClockGate(gate: GateProps) {
  const { done, opening, finish } = useStory(gate, "iris", 1600);
  const p = useMotionValue(0);
  const minute = useTransform(p, [0, 1], [-90, 0]);
  const hour = useTransform(p, [0, 1], [-7.5, 0]);
  const { accent, ink, background } = gate.template.theme;
  return (
    <StoryFrame
      gate={gate} kind="iris" at={[50, 55]} opening={opening} done={done} ink={ink} accent={accent} tint={background}
      hint={{ uz: "Katta milni 12 ga olib boring — yangi yil kirsin", ru: "Доведите большую стрелку до 12 — пусть наступит Новый год" }}
    >
      <DragStage dx={84} dy={-84} p={p} done={done} onDone={finish} label={tl({ uz: "Soat milini buring", ru: "Поверните стрелку" }, gate.lang)}>
        <defs>
          <radialGradient id="dial"><stop offset="0" stopColor="#fffdf4" /><stop offset="1" stopColor="#f0e0bb" /></radialGradient>
          <linearGradient id="rim" x2="1" y2="1"><stop offset="0" stopColor="#ffeab0" /><stop offset=".5" stopColor="#b98228" /><stop offset="1" stopColor="#ffe4a0" /></linearGradient>
        </defs>
        <g transform="translate(160 150)">
          <circle r="128" fill="url(#rim)" /><circle r="114" fill="url(#dial)" stroke="#8b5f1b" strokeWidth="2" />
          {Array.from({ length: 60 }, (_, i) => <path key={i} d={i % 5 ? "M0-108v5" : "M0-108v10"} stroke="#7a5218" strokeWidth={i % 5 ? 1 : 2.6} transform={`rotate(${i * 6})`} />)}
          {["XII", "III", "VI", "IX"].map((n, i) => {
            const a = (i * Math.PI) / 2;
            return <text key={n} x={Math.sin(a) * 80} y={-Math.cos(a) * 80 + 8} textAnchor="middle" fontSize="24" fontWeight="700" fontFamily="'Cormorant Garamond',serif" fill={i ? "#5a3b10" : "#b3122e"}>{n}</text>;
          })}
          <motion.g style={{ rotate: hour }}><circle r="62" fill="none" /><path d="M-5 8L-3-52 0-62 3-52 5 8z" fill="#3b2609" /></motion.g>
          <motion.g style={{ rotate: minute }}><circle r="100" fill="none" /><path d="M-4 14L-2.6-88 0-100 2.6-88 4 14z" fill="#b3122e" /><circle cy="-84" r="9" fill="#b3122e" stroke="#fff" strokeWidth="2" /></motion.g>
          <circle r="9" fill="url(#rim)" stroke="#8b5f1b" />
        </g>
        <g transform="translate(160 18)">
          {[-1, 1].map((s) => <path key={s} d="M0 0C16-18 40-16 46-2 32 6 14 6 0 0z" fill="#2f7a45" stroke="#1d5430" transform={`scale(${s} 1)`} />)}
          <circle cx="-7" r="6" fill="#d6203f" /><circle cx="7" r="6" fill="#d6203f" /><circle cy="8" r="6" fill="#e83a55" />
        </g>
        <Sparks x={160} y={60} color={accent} show={done} reach={150} />
      </DragStage>
    </StoryFrame>
  );
}

/* ---------- Sumalak: qozonni kovlash ---------- */

const TURNS = 2;

export function SumalakGate(gate: GateProps) {
  const { done, opening, finish } = useStory(gate, "iris", 1500);
  const box = useRef<SVGSVGElement | null>(null);
  const last = useRef<number | null>(null);
  const total = useRef(0);
  const angle = useMotionValue(0);
  const swirl = useTransform(angle, (v) => v * 0.45);
  const [turn, setTurn] = useState(0);
  const { accent, ink, background } = gate.template.theme;

  const advance = (delta: number) => {
    if (done) return;
    angle.set(angle.get() + delta);
    total.current += Math.abs(delta);
    const step = Math.min(TURNS * 4, Math.floor(total.current / 90));
    if (step > turn) {
      setTurn(step);
      playStep(step);
      if (step === TURNS * 4) finish();
    }
  };
  const at = (event: React.PointerEvent<SVGSVGElement>) => {
    const rect = event.currentTarget.getBoundingClientRect();
    return (Math.atan2(event.clientY - rect.top - rect.height / 2, event.clientX - rect.left - rect.width / 2) * 180) / Math.PI;
  };
  const release = () => {
    last.current = null;
  };
  return (
    <StoryFrame
      gate={gate} kind="iris" at={[50, 58]} opening={opening} done={done} ink={ink} accent={accent} tint={background}
      hint={{ uz: `Kapgirni aylantirib sumalakni kovlang, niyat qiling (${Math.floor(turn / 4)}/${TURNS})`, ru: `Помешивайте сумаляк по кругу и загадайте желание (${Math.floor(turn / 4)}/${TURNS})` }}
    >
      <svg
        ref={box}
        viewBox={`0 0 ${VIEW_W} ${VIEW_H}`}
        role="button"
        tabIndex={0}
        aria-label={tl({ uz: "Sumalakni kovlang", ru: "Помешайте сумаляк" }, gate.lang)}
        className="no-tap-highlight mx-auto block w-full max-w-[330px] cursor-grab touch-none select-none overflow-visible rounded-full outline-none focus-visible:ring-2 focus-visible:ring-white/50"
        onPointerDown={(e) => {
          e.currentTarget.setPointerCapture?.(e.pointerId);
          last.current = at(e);
        }}
        onPointerMove={(e) => {
          if (last.current === null) return;
          const now = at(e);
          const delta = ((now - last.current + 540) % 360) - 180;
          last.current = now;
          advance(delta);
        }}
        onPointerUp={release}
        onPointerCancel={release}
        onKeyDown={(e) => {
          if (!["Enter", " ", "ArrowRight"].includes(e.key)) return;
          e.preventDefault();
          advance(90);
        }}
      >
        <defs>
          <radialGradient id="stew"><stop offset="0" stopColor="#a9642c" /><stop offset=".7" stopColor="#7d431a" /><stop offset="1" stopColor="#54290d" /></radialGradient>
          <radialGradient id="pot"><stop offset=".8" stopColor="#2b2724" /><stop offset=".92" stopColor="#75695f" /><stop offset="1" stopColor="#231f1c" /></radialGradient>
        </defs>
        <g transform="translate(160 150)">
          {Array.from({ length: 14 }, (_, i) => (
            <g key={i} transform={`rotate(${i * 25.7})`}>
              <motion.path d="M0-150C-14-138-12-124 0-118 12-124 14-138 0-150z" fill={i % 2 ? "#ffb14a" : "#f2692c"} animate={{ opacity: [0.45, 1, 0.45] }} transition={{ duration: 0.9 + (i % 4) * 0.25, repeat: Infinity }} />
            </g>
          ))}
          <path d="M-142-12h-16v24h16zM142-12h16v24h-16z" fill="#3a342f" />
          <circle r="132" fill="url(#pot)" /><circle r="110" fill="url(#stew)" />
          <motion.g style={{ rotate: swirl }}>
            <circle r="106" fill="none" />
            <path d="M0-12C42-30 78 4 66 46M0 12C-42 30-78-4-66-46M-20-70C20-98 88-72 92-10M20 70C-20 98-88 72-92 10" stroke="#cf8a4a" strokeOpacity=".65" strokeWidth="6" strokeLinecap="round" fill="none" />
            {[0, 51, 103, 154, 206, 257, 309].map((a, i) => (
              <ellipse key={a} cx={Math.cos((a * Math.PI) / 180) * (56 + (i % 3) * 14)} cy={Math.sin((a * Math.PI) / 180) * (56 + (i % 3) * 14)} rx="10" ry="8" fill={i % 2 ? "#e9ddcb" : "#c9b9a4"} stroke="#5d3317" />
            ))}
          </motion.g>
          <motion.g style={{ rotate: angle }}>
            <circle r="150" fill="none" />
            <path d="M18-7L150-5v10L18 7z" fill="#d9a566" stroke="#8a5a26" />
            <ellipse cx="8" rx="30" ry="22" fill="#e3b377" stroke="#8a5a26" strokeWidth="1.5" /><ellipse cx="6" rx="20" ry="13" fill="#c08a4b" />
            <circle cx="112" r="15" fill="#fff" fillOpacity={done ? 0 : 0.35} stroke="#fff" strokeDasharray="4 4" strokeOpacity={done ? 0 : 0.9} />
          </motion.g>
          <Sparks x={0} y={0} color={accent} show={done} reach={140} />
        </g>
      </svg>
    </StoryFrame>
  );
}

/* ---------- Ismning har harfiga tilak ---------- */

export function NameLetters({ template, data, lang, voice }: { template: TemplateDef; data: InvitationData; lang: Lang; voice: "mom" | "girl" }) {
  const { theme } = template;
  const { colors } = moodOf(data);
  const lines = useMemo(() => nameLines(data.names, voice, lang), [data.names, voice, lang]);
  if (lines.length < 2) return null;
  const hint: L10n = voice === "mom"
    ? { uz: "Ismingizning har bir harfi biz uchun shunday o'qiladi", ru: "Вот что для нас значит каждая буква вашего имени" }
    : { uz: "Ismingning har bir harfi shunday o'qiladi", ru: "Вот что значит каждая буква твоего имени" };
  return (
    <div className="overflow-hidden rounded-[1.8rem] border px-4 py-6 shadow-glass" style={{ background: theme.surface, borderColor: theme.border }}>
      <p className="script-accent text-center text-[1.8rem] leading-none" style={{ color: theme.accent }}>{firstName(data.names)}</p>
      <p className="mx-auto mt-2 max-w-[270px] text-center text-[11px]" style={{ color: theme.muted }}>{tl(hint, lang)}</p>
      <ul className="mt-5 space-y-2.5">
        {lines.map((line, i) => (
          <motion.li
            key={`${line.letter}-${i}`}
            className="flex items-center gap-3 rounded-2xl border py-2 pl-2 pr-3"
            style={{ borderColor: theme.border, background: theme.accentSoft }}
            initial={{ opacity: 0, x: i % 2 ? 24 : -24 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true }}
            transition={{ duration: 0.5, delay: 0.08 }}
          >
            <span className="relative grid h-12 w-12 shrink-0 place-items-center">
              <svg viewBox="-34 -34 68 68" className="absolute inset-0 overflow-visible" aria-hidden="true"><Flower kind={0} color={colors[i % colors.length]} /></svg>
              <span className="serif-display relative text-[1.35rem] font-bold leading-none text-white" style={{ textShadow: "0 1px 5px rgba(70,10,30,.7)" }}>{line.letter}</span>
            </span>
            <span className="text-[13px] font-medium leading-snug" style={{ color: theme.ink }}>{line.text}</span>
          </motion.li>
        ))}
      </ul>
    </div>
  );
}

/* ---------- Tabrikka javob ---------- */

const CHIPS: L10n[] = [
  { uz: "Katta rahmat!", ru: "Большое спасибо!" },
  { uz: "Juda yoqdi", ru: "Очень понравилось" },
  { uz: "Ko'zimga yosh keldi", ru: "До слёз" },
  { uz: "Quchoqlayman", ru: "Обнимаю" },
  { uz: "Sizga ham shularni tilayman", ru: "И вам того же" },
];

export function ReplyForm({ template, data, lang }: { template: TemplateDef; data: InvitationData; lang: Lang }) {
  const { theme } = template;
  const inviteId = useContext(InviteIdContext);
  const [picked, setPicked] = useState<string[]>([]);
  const [text, setText] = useState("");
  const [state, setState] = useState<"idle" | "sending" | "sent" | "error">("idle");
  const full = [picked.join(" · "), text.trim()].filter(Boolean).join("\n");

  const submit = async (event: React.FormEvent) => {
    event.preventDefault();
    if (!full || state === "sending") return;
    setState("sending");
    try {
      if (inviteId) await sendReply(inviteId, { name: data.names.slice(0, 60), text: full });
      playPaper();
      setState("sent");
    } catch {
      setState("error");
    }
  };
  const toggle = (label: string) => {
    playTick();
    setPicked((list) => (list.includes(label) ? list.filter((item) => item !== label) : [...list, label]));
  };

  return (
    <form onSubmit={submit} className="rounded-[1.8rem] border p-5 text-center shadow-glass" style={{ background: theme.surface, borderColor: theme.border }}>
      <HeartHandshake size={22} className="mx-auto" style={{ color: theme.accent }} />
      <h3 className="serif-display mt-2 text-xl font-semibold" style={{ color: theme.ink }}>{tl({ uz: "Javob yozing", ru: "Напишите ответ" }, lang)}</h3>
      {state === "sent" ? (
        <p className="mt-4 inline-flex items-center gap-2 text-[13px] font-semibold" style={{ color: theme.ink }}>
          <Check size={16} style={{ color: theme.accent }} />
          {tl(inviteId ? { uz: "Rahmat! Javobingiz yetkazildi.", ru: "Спасибо! Ответ доставлен." } : { uz: "Bu namuna: haqiqiy tabrikda javob yuboruvchiga boradi.", ru: "Это пример: в настоящем поздравлении ответ придёт отправителю." }, lang)}
        </p>
      ) : (
        <>
          <div className="mt-4 flex flex-wrap justify-center gap-2">
            {CHIPS.map((chip) => {
              const label = tl(chip, lang);
              const on = picked.includes(label);
              return (
                <button key={chip.uz} type="button" aria-pressed={on} onClick={() => toggle(label)} className="rounded-full border px-3.5 py-2 text-[11.5px] font-semibold transition active:scale-95" style={{ borderColor: on ? theme.accent : theme.border, background: on ? theme.accent : theme.accentSoft, color: on ? "#2b1d16" : theme.ink }}>
                  {label}
                </button>
              );
            })}
          </div>
          <textarea rows={2} maxLength={400} value={text} onChange={(e) => setText(e.target.value)} placeholder={tl({ uz: "O'z so'zingiz bilan…", ru: "Своими словами…" }, lang)} aria-label={tl({ uz: "Javob matni", ru: "Текст ответа" }, lang)} className="mt-3 w-full resize-none rounded-2xl border bg-transparent px-3.5 py-3 text-[16px] outline-none placeholder:opacity-60" style={{ borderColor: theme.border, color: theme.ink }} />
          {state === "error" && <p className="mt-1 text-[11px]" style={{ color: theme.accent }}>{t("rsvp.sendError", lang)}</p>}
          <button type="submit" disabled={!full || state === "sending"} className="mt-3 inline-flex items-center gap-2 rounded-full px-6 py-3 text-[12px] font-semibold text-[#2b1d16] transition active:scale-95 disabled:opacity-45" style={{ background: theme.accent }}>
            <Send size={14} /> {tl({ uz: "Yuborish", ru: "Отправить" }, lang)}
          </button>
        </>
      )}
    </form>
  );
}
