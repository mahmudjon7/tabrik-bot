"use client";

import { AnimatePresence, motion } from "framer-motion";
import { Music2, Play, Sparkles } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import confetti from "canvas-confetti";
import { fireHeartConfetti } from "@/lib/celebrate";
import {
  BIRTHDAY_LENGTH,
  birthdayNoteMs,
  duckMusic,
  playBirthdayNote,
  playBirthdayPhrase,
  playFirework,
  playMagic,
  playPaper,
  playStep,
} from "@/lib/sfx";
import { greetingWishes } from "@/lib/greetings";
import { tl } from "@/lib/i18n";
import type { Audience, InvitationData, L10n, Lang, TemplateDef } from "@/lib/types";
import type { GateProps } from "../interactives/gate";
import { Sparks, StoryFrame, VIEW_H, VIEW_W, useStory } from "./stage";

/* ---------- Kimga: gullar va tilaklar ---------- */

type Mood = { title: L10n; colors: string[]; wishes: L10n[] };

export const MOODS: Record<Audience, Mood> = {
  mom: {
    title: { uz: "Onajonimga", ru: "Любимой маме" },
    colors: ["#e58aa0", "#f3b6a5", "#d9738c", "#f6cf9a", "#c98fb5", "#f0a0a8"],
    wishes: [
      { uz: "Mehringiz uyimizni isitib turadi, onajon", ru: "Мама, ваше тепло согревает наш дом" },
      { uz: "Duolaringiz — eng katta boyligimiz", ru: "Ваши молитвы — наше главное богатство" },
      { uz: "Doim sog'-salomat bo'ling", ru: "Будьте всегда здоровы" },
      { uz: "Siz kulsangiz, dunyo yorishadi", ru: "Когда вы улыбаетесь, мир светлеет" },
      { uz: "Qo'llaringizdan o'pamiz", ru: "Целуем ваши руки" },
      { uz: "Baxtimizga bosh bo'ling", ru: "Живите долго, нам на радость" },
    ],
  },
  love: {
    // kalit "love" eski havolalar uchun saqlanadi; yozuvi — do'stga
    title: { uz: "Do'stimga", ru: "Другу" },
    colors: ["#d9365b", "#f06a86", "#b3203f", "#ff9aae", "#e2556f", "#f7c0c9"],
    wishes: [
      { uz: "Sendek do'stim borligidan baxtliman", ru: "Я счастлив, что у меня есть такой друг" },
      { uz: "Do'stligimiz abadiy bo'lsin", ru: "Пусть наша дружба будет вечной" },
      { uz: "Har bir orzung ushalsin, do'stim", ru: "Пусть сбудется каждая твоя мечта, друг" },
      { uz: "Qiyin kunda doim yoningdaman", ru: "В трудный день я всегда рядом" },
      { uz: "Omading hech qachon kamaymasin", ru: "Пусть удача никогда не покидает тебя" },
      { uz: "Bugun butun bayram seniki", ru: "Сегодня весь праздник — твой" },
    ],
  },
  girl: {
    // kalit "girl" eski havolalar uchun saqlanadi; yozuvi — dugonaga
    title: { uz: "Dugonamga", ru: "Подруге" },
    colors: ["#f58ac0", "#b79af2", "#8fd0f5", "#ffd166", "#f9a8d4", "#a5e3c4"],
    wishes: [
      { uz: "Malikadek baxtli bo'l", ru: "Будь счастлива, как принцесса" },
      { uz: "Orzularing qanot chiqarsin", ru: "Пусть мечты обретут крылья" },
      { uz: "Har kuning ertakdek o'tsin", ru: "Пусть каждый день будет как сказка" },
      { uz: "Yulduzlar senga kulib boqsin", ru: "Пусть звёзды улыбаются тебе" },
      { uz: "Sendek dugonam borligidan baxtliman", ru: "Я счастлива, что у меня есть такая подруга" },
      { uz: "Kulging hech qachon so'nmasin", ru: "Пусть твой смех никогда не угасает" },
    ],
  },
  friend: {
    title: { uz: "Qadrdonga", ru: "Дорогому человеку" },
    colors: ["#e4573d", "#f2a541", "#e58aa0", "#f2c14e", "#b48ead", "#ef8f6b"],
    wishes: [
      { uz: "Yangi yoshing omadli kelsin", ru: "Пусть новый год жизни будет удачным" },
      { uz: "Orzularing ro'yobga chiqsin", ru: "Пусть сбудутся мечты" },
      { uz: "Yuzingdan tabassum ketmasin", ru: "Пусть улыбка не сходит с лица" },
      { uz: "Sog'lik va xotirjamlik yor bo'lsin", ru: "Здоровья и спокойствия" },
      { uz: "Yaqinlaring doim yoningda bo'lsin", ru: "Пусть близкие всегда будут рядом" },
      { uz: "Har kuning bayramdek o'tsin", ru: "Пусть каждый день будет праздником" },
    ],
  },
};

export const AUDIENCES = Object.keys(MOODS) as Audience[];
export const moodOf = (data: InvitationData) => MOODS[data.audience ?? "friend"] ?? MOODS.friend;

/** Har xil shakldagi gul: 0 atirgul, 1 moychechak, 2 lola. */
export function Flower({ kind, color }: { kind: number; color: string }) {
  if (kind % 3 === 1) {
    return (
      <>
        {Array.from({ length: 10 }, (_, i) => <ellipse key={i} cy="-17" rx="6" ry="12" fill="#fffdf8" stroke={color} strokeOpacity=".6" transform={`rotate(${i * 36})`} />)}
        <circle r="8.5" fill="#f6c445" /><circle r="5" fill="#eaa92c" />
      </>
    );
  }
  if (kind % 3 === 2) {
    return (
      <>
        <path d="M0 18C-24 16-27-8-22-25-12-20-8-14 0-28 8-14 12-20 22-25 27-8 24 16 0 18z" fill={color} />
        <path d="M0 18C-12 6-11-12 0-28 11-12 12 6 0 18z" fill="#fff" fillOpacity=".28" />
      </>
    );
  }
  return (
    <>
      {[0, 60, 120, 180, 240, 300].map((a) => <ellipse key={a} cy="-13" rx="13" ry="14" fill={color} stroke="#fff" strokeOpacity=".35" transform={`rotate(${a})`} />)}
      <circle r="14" fill={color} /><path d="M-8 2a9 9 0 1 1 9 8 6 6 0 1 1-4-10 4 4 0 1 1 4 5" fill="none" stroke="#fff" strokeOpacity=".75" strokeWidth="2" strokeLinecap="round" />
    </>
  );
}

/* ---------- Kirish: gullardan guldasta yig'iladi ---------- */

// Olti bosishda "Happy Birthday" kuyi to'liq yangraydi
export const SIX_PHRASES: [number, number][] = [[0, 6], [6, 6], [12, 4], [16, 3], [19, 3], [22, 3]];
const SPOTS = [[46, 60], [160, 34], [274, 60], [40, 168], [280, 168], [160, 112]];
const BUNCH = [[124, 168], [160, 146], [196, 168], [140, 196], [181, 196], [160, 178]];

export function BouquetGate(gate: GateProps) {
  const { done, opening, finish } = useStory(gate, "iris", 2300);
  const [picked, setPicked] = useState<number[]>([]);
  const { accent, ink, background } = gate.template.theme;
  const { colors } = moodOf(gate.data);
  const pick = (i: number) => {
    if (done || picked.includes(i)) return;
    playBirthdayPhrase(...SIX_PHRASES[picked.length]);
    const next = [...picked, i];
    setPicked(next);
    if (next.length === SPOTS.length) finish();
  };
  return (
    <StoryFrame
      gate={gate} kind="iris" at={[50, 62]} opening={opening} done={done} ink={ink} accent={accent} tint={background}
      hint={{ uz: `Gullarni bosing — guldasta va kuy yig'iladi (${picked.length}/6)`, ru: `Нажимайте на цветы — соберите букет и мелодию (${picked.length}/6)` }}
    >
      <svg viewBox={`0 0 ${VIEW_W} ${VIEW_H}`} className="mx-auto block w-full max-w-[330px] overflow-visible">
        <g stroke="#7f9d6f" strokeWidth="4" strokeLinecap="round">{BUNCH.map(([x, y], i) => picked.includes(i) && <motion.path key={i} d={`M${x} ${y}L160 262`} initial={{ opacity: 0 }} animate={{ opacity: 1 }} />)}</g>
        {SPOTS.map(([x, y], i) => {
          const on = picked.includes(i);
          const [bx, by] = BUNCH[i];
          return (
            <motion.g
              key={i}
              role="button"
              tabIndex={on ? -1 : 0}
              aria-label={tl({ uz: `${i + 1}-gul`, ru: `Цветок ${i + 1}` }, gate.lang)}
              onClick={() => pick(i)}
              onKeyDown={(e) => (e.key === "Enter" || e.key === " ") && pick(i)}
              className="cursor-pointer outline-none"
              initial={{ x, y, scale: 0 }}
              animate={on ? { x: bx, y: by, scale: 1.12, rotate: 360 } : { x, y: [y, y - 7, y], scale: 1, rotate: 0 }}
              transition={on ? { type: "spring", stiffness: 70, damping: 12 } : { y: { duration: 3 + i * 0.3, repeat: Infinity }, scale: { delay: i * 0.12, type: "spring" } }}
            >
              <circle r="34" fill="transparent" /><Flower kind={i} color={colors[i]} />
            </motion.g>
          );
        })}
        <path d="M104 196Q160 224 216 196L176 290Q160 298 144 290z" fill="#fffaf3" stroke={accent} strokeOpacity=".5" />
        <path d="M104 196Q160 224 216 196L160 250z" fill={colors[0]} fillOpacity=".22" />
        <path d="M160 252c-16-16-34-10-28 2 5 9 20 6 28-2zm0 0c16-16 34-10 28 2-5 9-20 6-28-2zm0 0l-10 26m10-26l10 26" fill={accent} stroke={accent} strokeWidth="2" />
        <Sparks x={160} y={176} color={accent} show={done} reach={130} />
      </svg>
    </StoryFrame>
  );
}

/* ---------- Taklifnoma ichida: gul pianinosi, tilaklar, mushak ---------- */

function fireworks(colors: string[]) {
  for (let i = 0; i < 9; i += 1) {
    window.setTimeout(() => {
      playFirework();
      void confetti({ particleCount: 70, startVelocity: 26, spread: 360, ticks: 90, gravity: 0.7, scalar: 0.85, origin: { x: 0.2 + Math.random() * 0.6, y: 0.15 + Math.random() * 0.35 }, colors: [...colors, "#fff"], disableForReducedMotion: true });
    }, i * 420);
  }
}

/** Oltita sovg'a: har biri ochilganda tilak, oxirida mushak. */
export function WishBox({ theme, lang, colors, wishes, title }: { theme: TemplateDef["theme"]; lang: Lang; colors: string[]; wishes: L10n[]; title: string }) {
  const [opened, setOpened] = useState<number[]>([]);
  const openWish = (i: number) => {
    if (opened.includes(i)) return;
    playPaper();
    const next = [...opened, i];
    setOpened(next);
    if (next.length === wishes.length) {
      duckMusic(5000);
      playMagic();
      fireworks(colors);
    }
  };
  const card = { background: theme.surface, borderColor: theme.border } as const;
  return (
    <div className="rounded-[1.8rem] border px-4 py-6 text-center shadow-glass" style={card}>
      <p className="script-accent text-[1.7rem] leading-none" style={{ color: theme.accent }}>{title}</p>
      <p className="mt-2 text-[11px]" style={{ color: theme.muted }}>
        {opened.length < wishes.length
          ? tl({ uz: `Sovg'alarni oching, oxirida mushak bor (${opened.length}/6)`, ru: `Откройте подарки, в конце салют (${opened.length}/6)` }, lang)
          : tl({ uz: "Barcha tilaklar sizga!", ru: "Все пожелания — вам!" }, lang)}
      </p>
      <div className="mt-4 grid grid-cols-2 gap-2.5" style={{ perspective: 900 }}>
        {wishes.map((wish, i) => {
          const on = opened.includes(i);
          return (
            <motion.button key={wish.uz} type="button" onClick={() => openWish(i)} aria-label={on ? tl(wish, lang) : tl({ uz: `${i + 1}-sovg'a`, ru: `Подарок ${i + 1}` }, lang)} className="relative h-[92px] rounded-2xl outline-none focus-visible:ring-2" style={{ transformStyle: "preserve-3d" }} animate={{ rotateY: on ? 180 : 0 }} whileTap={{ scale: 0.95 }} transition={{ duration: 0.7, ease: [0.3, 0.9, 0.3, 1] }}>
              <span className="absolute inset-0 grid place-items-center overflow-hidden rounded-2xl" style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", background: `linear-gradient(140deg, ${colors[i]}, ${colors[i]}bb)` }}>
                <span className="absolute inset-y-0 left-1/2 w-3.5 -translate-x-1/2 bg-white/45" /><span className="absolute inset-x-0 top-1/2 h-3.5 -translate-y-1/2 bg-white/45" />
                <svg viewBox="-30 -20 60 40" width="54" className="relative" aria-hidden="true"><path d="M0 0C-12-18-30-14-26 0c2 12 18 10 26 0zM0 0c12-18 30-14 26 0-2 12-18 10-26 0z" fill="#fff" /><circle r="5" fill={colors[i]} /></svg>
              </span>
              <span className="absolute inset-0 flex items-center justify-center rounded-2xl border px-3 text-[11px] font-semibold leading-snug" style={{ backfaceVisibility: "hidden", WebkitBackfaceVisibility: "hidden", transform: "rotateY(180deg)", borderColor: colors[i], background: theme.dark ? "#2a2030" : "#fffdf9", color: theme.ink }}>{tl(wish, lang)}</span>
            </motion.button>
          );
        })}
      </div>
      {opened.length === wishes.length && (
        <button type="button" onClick={() => { duckMusic(5000); fireworks(colors); }} className="mt-4 inline-flex items-center gap-2 rounded-full px-5 py-3 text-[10.5px] font-semibold text-white" style={{ background: theme.accent }}>
          <Sparkles size={12} /> {tl({ uz: "Yana mushak otish", ru: "Ещё салют" }, lang)}
        </button>
      )}
    </div>
  );
}

export function BirthdayMagic({ template, data, lang }: { template: TemplateDef; data: InvitationData; lang: Lang }) {
  const { theme } = template;
  const mood = moodOf(data);
  const [note, setNote] = useState(0);
  const [hit, setHit] = useState<{ flower: number; key: number } | null>(null);
  const [auto, setAuto] = useState(false);
  const timers = useRef<number[]>([]);
  const name = data.names.split("&")[0].trim();
  // Ona va qizlar uchun tilaklar ismga qarab tanlanadi
  const wishes = useMemo(() => {
    const voice = data.audience === "mom" || data.audience === "girl" ? data.audience : "friend";
    return greetingWishes(voice, data.names) ?? mood.wishes;
  }, [data.audience, data.names, mood]);
  const finished = note >= BIRTHDAY_LENGTH;
  useEffect(() => () => timers.current.forEach((id) => window.clearTimeout(id)), []);

  const press = (index: number, flower: number) => {
    duckMusic(2600);
    playBirthdayNote(index);
    setHit({ flower, key: Date.now() + index });
    setNote(index + 1);
    if (index + 1 === BIRTHDAY_LENGTH) {
      setAuto(false);
      fireHeartConfetti(mood.colors);
    }
  };
  const playAll = () => {
    if (auto) return;
    setAuto(true);
    let at = 0;
    for (let i = 0; i < BIRTHDAY_LENGTH; i += 1) {
      timers.current.push(window.setTimeout(() => press(i, (i * 2) % 5), at));
      at += birthdayNoteMs(i);
    }
  };
  const card = { background: theme.surface, borderColor: theme.border } as const;

  return (
    <div className="space-y-6">
      <div className="rounded-[1.8rem] border px-4 py-6 text-center shadow-glass" style={card}>
        <p className="script-accent text-[1.7rem] leading-none" style={{ color: theme.accent }}>{tl({ uz: "Gullar kuyi", ru: "Мелодия цветов" }, lang)}</p>
        <p className="mx-auto mt-2 max-w-[270px] text-[11px] leading-relaxed" style={{ color: theme.muted }}>
          {finished
            ? tl({ uz: `Tug'ilgan ${data.audience === "girl" ? "kuning" : "kuningiz"} muborak, ${name}!`, ru: `С днём рождения, ${name}!` }, lang)
            : tl({ uz: "Gullarni ketma-ket bosing — har biri bitta nota, birga tug'ilgan kun kuyi", ru: "Нажимайте на цветы — каждый это нота, вместе мелодия дня рождения" }, lang)}
        </p>
        <div className="mt-4 flex items-end justify-center">
          {[0, 1, 2, 3, 4].map((i) => (
            <button key={i} type="button" disabled={auto} onClick={() => press(finished ? 0 : note, i)} aria-label={tl({ uz: `${i + 1}-gul notasi`, ru: `Нота цветка ${i + 1}` }, lang)} className="no-tap-highlight relative w-1/5 max-w-[66px] outline-none focus-visible:ring-2" style={{ marginBottom: i % 2 ? 14 : 0 }}>
              <motion.svg viewBox="-34 -36 68 118" className="w-full overflow-visible" key={hit?.flower === i ? hit.key : "idle"} initial={false} animate={hit?.flower === i ? { scale: [1, 1.28, 1], rotate: [0, i % 2 ? 9 : -9, 0] } : {}} transition={{ duration: 0.45 }} style={{ transformOrigin: "50% 100%" }}>
                <path d="M0 10C4 40-3 60 0 82M1 52c10-2 18-10 20-18-10 0-18 6-20 18z" fill="#8aa97c" stroke="#8aa97c" strokeWidth="3" strokeLinecap="round" /><Flower kind={i} color={mood.colors[i]} />
              </motion.svg>
              {hit?.flower === i && (
                <motion.span key={hit.key} className="pointer-events-none absolute left-1/2 top-0" style={{ color: mood.colors[i] }} initial={{ y: 0, opacity: 1 }} animate={{ y: -52, x: i % 2 ? 14 : -14, opacity: 0 }} transition={{ duration: 1 }}><Music2 size={18} /></motion.span>
              )}
            </button>
          ))}
        </div>
        <div className="mx-auto mt-4 h-1.5 max-w-[220px] overflow-hidden rounded-full" style={{ background: theme.accentSoft }}>
          <div className="h-full rounded-full transition-[width] duration-200" style={{ width: `${(note / BIRTHDAY_LENGTH) * 100}%`, background: theme.accent }} />
        </div>
        <button type="button" onClick={playAll} disabled={auto} className="mt-4 inline-flex items-center gap-2 rounded-full border px-4 py-2.5 text-[10px] font-semibold transition active:scale-95 disabled:opacity-50" style={{ borderColor: theme.border, color: theme.ink }}>
          <Play size={11} fill="currentColor" /> {tl({ uz: "Gullar o'zi chalsin", ru: "Пусть цветы сыграют сами" }, lang)}
        </button>
      </div>

      <WishBox theme={theme} lang={lang} colors={mood.colors} wishes={wishes} title={data.audience ? tl(mood.title, lang) : tl({ uz: "Tilaklar qutisi", ru: "Коробка пожеланий" }, lang)} />
    </div>
  );
}

/* ---------- To'y: tilak fonuslari / kaptarlar / gullar ---------- */

const WEDDING_WISHES: L10n[] = [
  { uz: "Baxt", ru: "Счастья" }, { uz: "Mehr", ru: "Нежности" }, { uz: "Sadoqat", ru: "Верности" }, { uz: "Baraka", ru: "Достатка" },
  { uz: "Totuvlik", ru: "Согласия" }, { uz: "Sog'lik", ru: "Здоровья" }, { uz: "Omad", ru: "Удачи" }, { uz: "Uzoq umr", ru: "Долгих лет" },
];

function Riser({ kind, accent }: { kind: "lantern" | "dove" | "flower"; accent: string }) {
  if (kind === "lantern") return <svg viewBox="0 0 50 62" width="50" aria-hidden="true"><path d="M8 8Q25 0 42 8L46 46Q25 56 4 46z" fill="#ffbf69" /><path d="M8 8Q25 0 42 8L46 46Q25 56 4 46z" fill="url(#lanternGlow)" /><path d="M4 46Q25 56 46 46" stroke="#b86a20" strokeWidth="3" fill="none" /><defs><radialGradient id="lanternGlow" cy=".8"><stop offset="0" stopColor="#fff7cf" /><stop offset="1" stopColor="#ff8f3c" stopOpacity="0" /></radialGradient></defs></svg>;
  if (kind === "dove")
    return (
      <svg viewBox="0 0 70 52" width="62" aria-hidden="true">
        <path d="M4 32c12 2 18-2 26-8 8-4 16-6 22-2 4-4 8-4 14-1-6 1-8 4-10 9-4 12-16 18-28 14-10-3-18-6-24-12z" fill="#fff" stroke={accent} strokeOpacity=".5" />
        <motion.path d="M28 28C22 14 26 4 36 0c2 12 8 18 10 26-4 6-12 6-18 2z" fill="#fdfaf5" stroke={accent} strokeOpacity=".5" animate={{ scaleY: [1, -0.5, 1] }} transition={{ duration: 0.7, repeat: Infinity }} style={{ transformOrigin: "50% 90%" }} />
        <circle cx="56" cy="23" r="1.4" fill="#4a3b34" />
      </svg>
    );
  return <svg viewBox="-32 -32 64 64" width="54" aria-hidden="true"><Flower kind={0} color={accent} /></svg>;
}

export function WishSky({ template, lang }: { template: TemplateDef; lang: Lang }) {
  const { theme } = template;
  const kind = theme.dark ? "lantern" : template.order % 2 ? "dove" : "flower";
  const [items, setItems] = useState<{ id: number; x: number }[]>([]);
  const next = useRef(0);
  const send = (clientX?: number, box?: DOMRect) => {
    const id = next.current;
    next.current += 1;
    const x = clientX !== undefined && box ? ((clientX - box.left) / box.width) * 100 : 18 + ((id * 37) % 64);
    playBell(id);
    setItems((list) => [...list.slice(-7), { id, x: Math.min(84, Math.max(16, x)) }]);
  };
  const what = {
    lantern: { uz: "fonus", ru: "фонарик" }, dove: { uz: "kaptar", ru: "голубя" }, flower: { uz: "gul", ru: "цветок" },
  }[kind];
  return (
    <div className="overflow-hidden rounded-[1.8rem] border text-center shadow-glass" style={{ borderColor: theme.border, background: theme.surface }}>
      <div className="px-4 pt-6">
        <p className="script-accent text-[1.7rem] leading-none" style={{ color: theme.accent }}>{tl({ uz: "Yoshlarga tilak", ru: "Пожелания молодым" }, lang)}</p>
        <p className="mt-2 text-[11px]" style={{ color: theme.muted }}>{tl({ uz: `Osmonga bosing — har bir ${what.uz} bitta tilak olib uchadi`, ru: `Нажмите на небо — отправьте ${what.ru} с пожеланием` }, lang)}</p>
      </div>
      <button
        type="button"
        aria-label={tl({ uz: "Tilak uchirish", ru: "Отправить пожелание" }, lang)}
        onClick={(e) => (e.detail === 0 ? send() : send(e.clientX, e.currentTarget.getBoundingClientRect()))}
        className="no-tap-highlight relative mt-4 block h-[260px] w-full overflow-hidden outline-none focus-visible:ring-2"
        style={{ background: theme.dark ? "linear-gradient(180deg,#070d1d,#1c2746 70%,#4a3550)" : "linear-gradient(180deg,#dcebf5,#fbeee4 75%,#f8dfc9)" }}
      >
        <svg viewBox="0 0 400 70" preserveAspectRatio="none" className="absolute inset-x-0 bottom-0 h-16 w-full" aria-hidden="true">
          <path d="M0 70V48h30V34q14-22 28 0v14h40V26q22-34 44 0v22h46V38q10-16 20 0v10h50V22q26-38 52 0v26h44V36q12-18 24 0v12h22v22z" fill={theme.dark ? "#070a14" : "#c9a58a"} fillOpacity={theme.dark ? 0.9 : 0.5} />
        </svg>
        <AnimatePresence>
          {items.map(({ id, x }) => (
            <motion.span
              key={id}
              className="absolute bottom-6 flex flex-col items-center gap-1"
              style={{ left: `${x}%`, marginLeft: -45, width: 90 }}
              initial={{ y: 40, opacity: 0, scale: 0.5 }}
              animate={{ y: -250, x: [0, 16, -12, 14], opacity: [0, 1, 1, 0], scale: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 6.5, ease: "easeOut" }}
            >
              <Riser kind={kind} accent={theme.accent} />
              <span className="serif-display text-[1.15rem] font-semibold leading-none" style={{ color: theme.dark ? "#ffe9bd" : "#5a3a30" }}>{tl(WEDDING_WISHES[id % WEDDING_WISHES.length], lang)}</span>
            </motion.span>
          ))}
        </AnimatePresence>
        {items.length === 0 && (
          <motion.span className="absolute inset-0 grid place-items-center" animate={{ y: [0, -10, 0] }} transition={{ duration: 2.6, repeat: Infinity }}><Riser kind={kind} accent={theme.accent} /></motion.span>
        )}
      </button>
    </div>
  );
}

function playBell(id: number) {
  duckMusic(900);
  playStep(id);
}

/* ---------- Ekranning istalgan joyiga bosilsa gulbarg va yurakchalar sochiladi ---------- */

export function TapSparkles({ target, colors }: { target: React.RefObject<HTMLElement | null>; colors: string[] }) {
  const [bursts, setBursts] = useState<{ id: number; x: number; y: number }[]>([]);
  useEffect(() => {
    const node = target.current;
    if (!node) return;
    let id = 0;
    const tap = (event: MouseEvent) => {
      if ((event.target as Element).closest("button,a,input,textarea,select,label,canvas,[role=button]")) return;
      const box = node.getBoundingClientRect();
      id += 1;
      const burst = { id, x: event.clientX - box.left, y: event.clientY - box.top };
      setBursts((list) => [...list.slice(-3), burst]);
    };
    node.addEventListener("click", tap);
    return () => node.removeEventListener("click", tap);
  }, [target]);
  return (
    <div className="pointer-events-none absolute inset-0 z-30 overflow-hidden" aria-hidden="true">
      {bursts.map(({ id, x, y }) => (
        <span key={id} className="absolute" style={{ left: x, top: y }}>
          {Array.from({ length: 8 }, (_, i) => {
            const a = (i / 8) * Math.PI * 2 + id;
            return (
              <motion.svg key={i} viewBox="0 0 24 24" width={i % 2 ? 18 : 13} className="absolute" fill={colors[i % colors.length]} initial={{ x: -8, y: -8, opacity: 1, scale: 0.3 }} animate={{ x: Math.cos(a) * 62, y: Math.sin(a) * 50 + 34, opacity: 0, scale: 1.1, rotate: 140 }} transition={{ duration: 1.2, ease: "easeOut" }}>
                {i % 2 ? <path d="M12 21C4 15 1 11 3 7c2-4 7-4 9 0 2-4 7-4 9 0 2 4-1 8-9 14z" /> : <path d="M12 2c7 4 10 11 5 17-5 5-12 2-13-5C3 8 7 4 12 2z" />}
              </motion.svg>
            );
          })}
        </span>
      ))}
    </div>
  );
}
