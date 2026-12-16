"use client";

import { motion, useMotionTemplate, useMotionValue, useTransform, type MotionValue } from "framer-motion";
import { useEffect, useMemo, useRef, useState } from "react";
import { playMagic, playPaper, playStep, playWhoosh } from "@/lib/sfx";
import { tl } from "@/lib/i18n";
import type { GateProps } from "../interactives/gate";
import { DragStage, Sparks, StoryFrame, useStory } from "./stage";

// framer-motion SVG guruhini chegarasining markazidan aylantiradi; ko'rinmas doira shu markazni (0,0) ga keltiradi.
const Pivot = ({ r = 110 }: { r?: number }) => <circle r={r} fill="none" />;

/* ========== 1. Oy: hilol halqaga tushsa to'lin oy bo'ladi ========== */

function NightStars() {
  const stars = useMemo(() => Array.from({ length: 54 }, (_, i) => [(i * 73) % 100, (i * 41 + (i % 5) * 9) % 100, 0.6 + (i % 4) * 0.45]), []);
  return (
    <div className="absolute inset-0" aria-hidden="true">
      {stars.map(([x, y, r], i) => (
        <span key={i} className="absolute rounded-full bg-[#fdf3d4]" style={{ left: `${x}%`, top: `${y}%`, width: r * 2, height: r * 2, opacity: 0.35 + (i % 3) * 0.25, boxShadow: "0 0 6px #fdf3d4" }} />
      ))}
    </div>
  );
}

export function MoonGate(gate: GateProps) {
  const { done, opening, finish } = useStory(gate, "curtain", 1300);
  const p = useMotionValue(0);
  const x = useTransform(p, [0, 1], [62, 250]);
  const y = useTransform(p, (v) => 168 - Math.sin(v * Math.PI) * 52 - v * 18);
  const shade = useTransform(p, [0, 1], [22, 92]);
  const glow = useTransform(p, [0, 1], [0.25, 1]);
  const halo = useTransform(p, [0, 1], [0.7, 1.5]);
  const ring = useTransform(p, [0, 0.95, 1], [0.7, 1, 0.4]);
  const { accent } = gate.template.theme;
  return (
    <StoryFrame
      gate={gate} kind="curtain" opening={opening} done={done} ink="#F7F1E4" accent={accent}
      tint="linear-gradient(180deg,#0b1a35,#1a3260 55%,#0d1c3a)"
      decor={<NightStars />}
      hint={{ uz: "Oyni chapdan o'ngga tortib, halqaga joylang — oy to'ladi", ru: "Перетяните месяц вправо, в кольцо — он станет полной луной" }}
    >
      <DragStage dx={188} dy={-18} p={p} done={done} onDone={finish} label={tl({ uz: "Oyni halqaga torting", ru: "Перетяните луну в кольцо" }, gate.lang)}>
        <defs>
          <radialGradient id="moonFill" cx="38%" cy="32%"><stop offset="0" stopColor="#fffdf3" /><stop offset=".6" stopColor="#f6e7bb" /><stop offset="1" stopColor="#d9bd7c" /></radialGradient>
          <radialGradient id="moonHalo"><stop offset="0" stopColor="#ffefc0" stopOpacity=".75" /><stop offset="1" stopColor="#ffefc0" stopOpacity="0" /></radialGradient>
          <mask id="moonPhase" maskUnits="userSpaceOnUse" x="-60" y="-60" width="120" height="120">
            <circle r="39" fill="#fff" />
            <motion.circle r="41" fill="#000" cx={shade} />
          </mask>
        </defs>
        <path d="M62 168Q156 70 250 150" fill="none" stroke={accent} strokeWidth="1.4" strokeDasharray="2 9" strokeLinecap="round" opacity=".75" />
        <motion.g style={{ opacity: ring }}>
          <circle cx="250" cy="150" r="46" fill="rgba(255,255,255,.04)" stroke={accent} strokeWidth="1.6" />
          <g className="spin-slow">
            <circle cx="250" cy="150" r="54" fill="none" stroke={accent} strokeWidth="1.2" strokeDasharray="1 8" strokeLinecap="round" />
            {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => (
              <path key={i} d="M250 90l3 6-3 6-3-6z" fill={accent} transform={`rotate(${i * 45} 250 150)`} />
            ))}
          </g>
        </motion.g>
        <motion.g style={{ x, y }}>
          <motion.circle r="66" fill="url(#moonHalo)" style={{ opacity: glow, scale: halo }} />
          <circle r="39" fill="#3b5384" opacity=".55" />
          <g mask="url(#moonPhase)">
            <circle r="39" fill="url(#moonFill)" />
            <g fill="#c9ab68" opacity=".4">
              <circle cx="-13" cy="-9" r="7" /><circle cx="11" cy="9" r="9" /><circle cx="15" cy="-15" r="4" /><circle cx="-10" cy="17" r="4.5" /><circle cx="-24" cy="4" r="3" />
            </g>
          </g>
        </motion.g>
        <Sparks x={250} y={150} color={accent} show={done} reach={95} />
      </DragStage>
    </StoryFrame>
  );
}

/* ========== 2. Ipak lenta yechiladi, varaq o'rtadan ochiladi ========== */

export function SilkGate(gate: GateProps) {
  const { done, opening, finish } = useStory(gate, "flaps", 800);
  const p = useMotionValue(0);
  const loop = useTransform(p, [0, 1], [1, 0.05]);
  const tail = useTransform(p, [0, 1], [0, 92]);
  const fade = useTransform(p, [0.7, 1], [1, 0]);
  const { accent, ink } = gate.template.theme;
  return (
    <StoryFrame
      gate={gate} kind="flaps" opening={opening} done={done} ink={ink} accent={accent}
      tint="linear-gradient(160deg,#fffdf9,#f4ebdd 60%,#e9dcc6)"
      hint={{ uz: "Ipak lentaning uchini pastga torting — varaq ochiladi", ru: "Потяните ленту вниз — лист раскроется" }}
    >
      <DragStage dx={0} dy={110} p={p} done={done} onDone={finish} label={tl({ uz: "Lentani torting", ru: "Потяните ленту" }, gate.lang)}>
        <defs><linearGradient id="silk" x1="0" x2="1"><stop offset="0" stopColor="#b99a67" /><stop offset=".45" stopColor="#f4e6c8" /><stop offset="1" stopColor="#b08f58" /></linearGradient></defs>
        <motion.g style={{ opacity: fade }}><path d="M-60 112H380v20H-60z" fill="url(#silk)" opacity=".9" /></motion.g>
        <motion.g style={{ y: tail }}>
          <path d="M160 122c-10 34-28 56-34 92l14-9 10 13c4-34 12-62 16-92z" fill="#cdb388" />
          <path d="M160 122c10 34 30 50 38 84l-14-6-9 13c-5-32-14-58-21-87z" fill="url(#silk)" />
          <circle cx="132" cy="226" r="9" fill="#fff8e6" stroke={accent} strokeWidth="1.5" /><path d="M128 224l4 4 4-4" stroke={accent} strokeWidth="1.6" fill="none" />
        </motion.g>
        <g transform="translate(160 122)">
          <motion.g style={{ scale: loop }}>
            <Pivot />
            <path d="M0 0C-36-46-94-44-88-4-84 30-30 22 0 4z" fill="url(#silk)" /><path d="M0 0C36-46 94-44 88-4 84 30 30 22 0 4z" fill="url(#silk)" />
            <path d="M0 0C-26-22-62-28-72-10M0 0C26-22 62-28 72-10" stroke="#8f7240" strokeOpacity=".35" fill="none" strokeWidth="2" />
            <rect x="-14" y="-15" width="28" height="30" rx="9" fill="#d8c096" stroke="#a88750" strokeOpacity=".5" />
          </motion.g>
        </g>
        <Sparks x={160} y={122} color={accent} show={done} reach={100} />
      </DragStage>
    </StoryFrame>
  );
}

/* ========== 3. Zaytun: o'rama xat pastga yoyiladi ========== */

function OliveSprig({ flip, color }: { flip: 1 | -1; color: string }) {
  return (
    <g transform={`translate(160 62) scale(${flip} 1)`}>
      <path d="M0 10C22 10 44 2 64-10" fill="none" stroke={color} strokeWidth="1.3" />
      {[14, 28, 42, 56].map((d, i) => {
        const y = i % 2 ? 1 - d / 8 : 15 - d / 5;
        return <ellipse key={d} cx={d} cy={y} rx="9" ry="3.6" transform={`rotate(${i % 2 ? -44 : 14} ${d} ${y})`} fill={color} fillOpacity=".6" />;
      })}
    </g>
  );
}

export function ScrollGate(gate: GateProps) {
  const { done, opening, finish } = useStory(gate, "scroll", 1100);
  const p = useMotionValue(0);
  const height = useTransform(p, [0, 1], [12, 212]);
  const roller = useTransform(p, [0, 1], [42, 242]);
  const arrow = useTransform(p, [0, 0.4], [1, 0]);
  const { data, lang, template } = gate;
  const { accent, ink } = template.theme;
  // Qorong'i fonda ham qog'ozdagi yozuv o'qilsin
  const pen = template.theme.dark ? "#3a2418" : ink;
  const line = template.theme.dark ? "#a06a2c" : accent;
  const [first, second] = data.names.split("&").map((s) => s.trim());
  return (
    <StoryFrame
      gate={gate} kind="scroll" opening={opening} done={done} hideNames ink={ink} accent={accent} tint={template.theme.background}
      hint={{ uz: "O'rama xatni pastga tortib yoying", ru: "Разверните свиток, потянув вниз" }}
    >
      <p className="script-accent mb-2 text-[1.7rem]" style={{ color: accent }}>{data.eventTitle}</p>
      <DragStage dx={0} dy={190} p={p} done={done} onDone={finish} label={tl({ uz: "Xatni yoying", ru: "Разверните свиток" }, lang)}>
        <defs>
          <clipPath id="paperClip"><motion.rect x="52" y="34" width="216" height={height} /></clipPath>
          <linearGradient id="rod" x2="0" y2="1"><stop offset="0" stopColor="#6c5a35" /><stop offset=".4" stopColor="#f6ecd0" /><stop offset="1" stopColor="#75633c" /></linearGradient>
        </defs>
        <g clipPath="url(#paperClip)">
          <rect x="52" y="34" width="216" height="212" fill="#fffdf2" stroke={accent} strokeOpacity=".4" />
          <OliveSprig flip={1} color={line} /><OliveSprig flip={-1} color={line} />
          <g textAnchor="middle" fill={pen} fontFamily="'Cormorant Garamond',serif" fontSize="31" fontWeight="600">
            <text x="160" y={second ? 118 : 148}>{first}</text>
            {second && <text x="160" y="148" fontSize="23" fill={line} fontFamily="'Great Vibes',cursive">{lang === "ru" ? "и" : "va"}</text>}
            {second && <text x="160" y="182">{second}</text>}
            <text x="160" y="216" fontSize="13" letterSpacing="2" fill={line}>{data.date.slice(0, 10).split("-").reverse().join(".")}</text>
          </g>
        </g>
        <rect x="40" y="22" width="240" height="18" rx="9" fill="url(#rod)" /><circle cx="38" cy="31" r="8" fill={accent} /><circle cx="282" cy="31" r="8" fill={accent} />
        <motion.g style={{ y: roller }}>
          <rect x="40" y="-10" width="240" height="22" rx="11" fill="url(#rod)" /><circle cx="38" cy="1" r="9" fill={accent} /><circle cx="282" cy="1" r="9" fill={accent} />
          <motion.path d="M152 26l8 8 8-8M152 38l8 8 8-8" stroke={accent} strokeWidth="2.4" fill="none" strokeLinecap="round" style={{ opacity: arrow }} />
        </motion.g>
        <Sparks x={160} y={130} color={accent} show={done} reach={120} />
      </DragStage>
    </StoryFrame>
  );
}

/* ========== 4. Oq atirgul: yuqoriga tortilsa gul ochiladi ========== */

function Petal({ p, angle, ring }: { p: MotionValue<number>; angle: number; ring: number }) {
  const size = [1, 0.78, 0.52][ring];
  const rotate = useTransform(p, [ring * 0.14, 1], [angle * 0.12, angle]);
  const scale = useTransform(p, [0, 1], [0.4 * size, size]);
  return (
    <motion.g style={{ rotate, scale }}>
      <Pivot r={72} />
      <path d="M0 6C-34-8-34-58 0-70 34-58 34-8 0 6z" fill={["#fff", "#fbeeea", "#f3d9d3"][ring]} stroke="#d9b4ac" strokeOpacity=".7" />
    </motion.g>
  );
}

export function RoseGate(gate: GateProps) {
  const { done, opening, finish } = useStory(gate, "sheer", 1100);
  const p = useMotionValue(0);
  const y = useTransform(p, [0, 1], [214, 130]);
  const stem = useTransform(p, (v) => `M160 296C${150 - v * 14} 270 ${170 + v * 8} 250 160 ${214 - v * 84}`);
  const { accent, ink } = gate.template.theme;
  return (
    <StoryFrame
      gate={gate} kind="sheer" opening={opening} done={done} ink={gate.template.theme.dark ? "#4a2a26" : ink} accent="#a9746c"
      tint="linear-gradient(180deg,#fff,#f6e9e5)"
      hint={{ uz: "G'unchani yuqoriga torting — atirgul ochiladi", ru: "Потяните бутон вверх — роза раскроется" }}
    >
      <DragStage dx={0} dy={-120} p={p} done={done} onDone={finish} label={tl({ uz: "G'unchani torting", ru: "Потяните бутон" }, gate.lang)}>
        <motion.path d={stem} fill="none" stroke="#7d946f" strokeWidth="5" strokeLinecap="round" />
        <path d="M157 280c-22-2-34-14-38-28 20 0 34 10 38 28zM162 270c20-4 30-16 32-30-18 2-30 12-32 30z" fill="#8aa37a" />
        <motion.g style={{ x: 160, y }}>
          {[0, 1, 2].flatMap((ring) =>
            Array.from({ length: 8 - ring }, (_, i) => {
              const angle = (i / (8 - ring)) * 360 + ring * 22;
              return <Petal key={`${ring}-${i}`} p={p} ring={ring} angle={angle > 180 ? angle - 360 : angle} />;
            }),
          )}
          <circle r="9" fill="#e9c3bb" /><path d="M-5 0a5 5 0 1 1 5 5" stroke="#c4877c" strokeWidth="1.6" fill="none" />
        </motion.g>
        <Sparks x={160} y={130} color={accent} show={done} reach={110} />
      </DragStage>
    </StoryFrame>
  );
}

/* ========== 5. Uzuklar: ikki halqa birlashadi ========== */

export function RingsGate(gate: GateProps) {
  const { done, opening, finish } = useStory(gate, "iris", 1000);
  const p = useMotionValue(0);
  const left = useTransform(p, [0, 1], [72, 132]);
  const right = useTransform(p, [0, 1], [248, 188]);
  const spin = useTransform(p, [0, 1], [-50, 0]);
  const back = useTransform(p, [0, 1], [50, 0]);
  const thread = useMotionTemplate`M${left} 150H${right}`;
  const { accent, ink, background } = gate.template.theme;
  return (
    <StoryFrame
      gate={gate} kind="iris" at={[50, 58]} opening={opening} done={done} ink={ink} accent={accent} tint={background}
      decor={<div className="absolute inset-4 rounded-[2rem] border" style={{ borderColor: `${accent}66`, boxShadow: `inset 0 0 0 5px transparent, inset 0 0 0 6px ${accent}44` }} />}
      hint={{ uz: "Chapdagi uzukni o'ngga torting — ikki taqdir birlashsin", ru: "Потяните левое кольцо вправо — соедините две судьбы" }}
    >
      <DragStage dx={76} dy={0} p={p} done={done} onDone={finish} label={tl({ uz: "Uzuklarni birlashtiring", ru: "Соедините кольца" }, gate.lang)}>
        <defs><linearGradient id="gold" x2="1" y2="1"><stop offset="0" stopColor="#fff0bf" /><stop offset=".35" stopColor="#c8963a" /><stop offset=".6" stopColor="#ffe9ac" /><stop offset="1" stopColor="#94691f" /></linearGradient></defs>
        <motion.path d={thread} stroke={accent} strokeDasharray="2 7" strokeLinecap="round" strokeWidth="1.6" opacity=".7" />
        <motion.g style={{ x: right, y: 150, rotate: back }}>
          <circle r="49" fill="none" stroke="url(#gold)" strokeWidth="11" /><circle r="55" fill="none" stroke="#7d5717" strokeOpacity=".35" />
        </motion.g>
        <motion.g style={{ x: left, y: 150, rotate: spin }}>
          <Pivot r={70} />
          <circle r="45" fill="none" stroke="url(#gold)" strokeWidth="9" /><circle r="40.5" fill="none" stroke="#fff6d8" strokeOpacity=".6" />
          <path d="M-14-58l7-9H7l7 9L0-40z" fill="#eefaff" stroke="#9fc4d6" /><path d="M-14-58h28M-7-67l7 9 7-9M0-58v18" stroke="#9fc4d6" strokeWidth=".9" fill="none" />
        </motion.g>
        <Sparks x={160} y={150} color="#e8c56f" show={done} reach={115} />
      </DragStage>
    </StoryFrame>
  );
}

/* ========== 6. Marvarid chig'anoqqa tushadi ========== */

function Shell() {
  return (
    <>
      <path d="M0 0C-74-4-92-40-84-74-68-92-44-100 0-102 44-100 68-92 84-74 92-40 74-4 0 0z" fill="url(#shell)" stroke="#bda391" />
      {[-62, -38, -18, 0, 18, 38, 62].map((r) => (
        <path key={r} d={`M0-2Q${r * 0.7}-50 ${r} ${Math.abs(r) * 0.22 - 98}`} stroke="#bda391" strokeOpacity=".55" fill="none" />
      ))}
    </>
  );
}

export function PearlGate(gate: GateProps) {
  const { done, opening, finish } = useStory(gate, "lift", 1100);
  const p = useMotionValue(0);
  const y = useTransform(p, [0, 1], [42, 196]);
  const lid = useTransform(p, [0, 1], [0.34, 1]);
  const light = useTransform(p, [0.2, 1], [0.1, 0.95]);
  const { accent, ink } = gate.template.theme;
  return (
    <StoryFrame
      gate={gate} kind="lift" opening={opening} done={done} ink={gate.template.theme.dark ? "#4a3a2c" : ink} accent="#94835f"
      tint="linear-gradient(170deg,#fffefb,#efebe4 55%,#ddd5c8)"
      hint={{ uz: "Marvaridni chig'anoq ichiga tushiring", ru: "Опустите жемчужину в раковину" }}
    >
      <DragStage dx={0} dy={154} p={p} done={done} onDone={finish} label={tl({ uz: "Marvaridni torting", ru: "Опустите жемчужину" }, gate.lang)}>
        <defs>
          <radialGradient id="pearl" cx="36%" cy="30%"><stop offset="0" stopColor="#fff" /><stop offset=".5" stopColor="#f5ebe4" /><stop offset=".8" stopColor="#d5cbd2" /><stop offset="1" stopColor="#b5a99b" /></radialGradient>
          <linearGradient id="shell" x2="0" y2="1"><stop offset="0" stopColor="#fff8f1" /><stop offset="1" stopColor="#dcc2b4" /></linearGradient>
          <radialGradient id="pearlLight"><stop offset="0" stopColor="#fff0c4" /><stop offset="1" stopColor="#fff0c4" stopOpacity="0" /></radialGradient>
        </defs>
        <motion.g style={{ x: 160, y: 212, scaleY: lid }}><Pivot /><Shell /></motion.g>
        <path d="M160 70v110" stroke={accent} strokeDasharray="2 8" strokeWidth="1.5" strokeLinecap="round" />
        <motion.circle cx="160" cy="196" r="96" fill="url(#pearlLight)" style={{ opacity: light }} />
        <motion.g style={{ x: 160, y }}><circle r="21" fill="url(#pearl)" stroke="#b5a99b" strokeOpacity=".5" /><ellipse cx="-7" cy="-8" rx="6" ry="4" fill="#fff" /></motion.g>
        <g transform="translate(160 206) scale(1 -.5)"><Shell /></g>
        <Sparks x={160} y={196} color="#e9d7b0" show={done} reach={120} />
      </DragStage>
    </StoryFrame>
  );
}

/* ========== 7. Mehrob: yulduz gumbazga ko'tariladi ========== */

const STAR8 = "M0-24l7 7h10v10l7 7-7 7v10H7l-7 7-7-7h-10V7l-7-7 7-7v-10h10z";
const ARCH = "M76 286V132C76 84 124 70 160 18c36 52 84 66 84 114v154";

export function MihrabGate(gate: GateProps) {
  const { done, opening, finish } = useStory(gate, "lattice", 1000);
  const p = useMotionValue(0);
  const y = useTransform(p, [0, 1], [246, 110]);
  const rotate = useTransform(p, [0, 1], [0, 180]);
  const light = useTransform(p, [0, 1], [0.08, 0.85]);
  return (
    <StoryFrame
      gate={gate} kind="lattice" opening={opening} done={done} ink="#FBF5E2" accent="#E2C98F"
      tint="linear-gradient(180deg,#0f3a2c,#1e5a45 50%,#0c2f24)"
      hint={{ uz: "Yulduzni gumbazga ko'taring — panjara ochiladi", ru: "Поднимите звезду к куполу — решётка откроется" }}
    >
      <DragStage dx={0} dy={-136} p={p} done={done} onDone={finish} label={tl({ uz: "Yulduzni ko'taring", ru: "Поднимите звезду" }, gate.lang)}>
        <defs><radialGradient id="dome" cx="50%" cy="34%"><stop offset="0" stopColor="#ffe9ad" /><stop offset="1" stopColor="#ffe9ad" stopOpacity="0" /></radialGradient></defs>
        <path d={ARCH} fill="#0a281e" fillOpacity=".85" stroke="#e2c98f" strokeWidth="3" />
        <motion.path d={ARCH} fill="url(#dome)" style={{ opacity: light }} />
        <path d="M88 286V136c0-40 42-54 72-98 30 44 72 58 72 98v150" fill="none" stroke="#e2c98f" strokeOpacity=".5" />
        <path d="M160 222v-76" stroke="#e2c98f" strokeDasharray="2 8" strokeLinecap="round" />
        <path d={STAR8} transform="translate(160 110) scale(1.35)" fill="none" stroke="#e2c98f" strokeDasharray="3 4" />
        <motion.g style={{ x: 160, y, rotate }}><path d={STAR8} fill="#f3d991" stroke="#fff6d9" /><circle r="8" fill="#1e5a45" /><circle r="3.5" fill="#fff6d9" /></motion.g>
        <Sparks x={160} y={110} color="#f3d991" show={done} reach={110} />
      </DragStage>
    </StoryFrame>
  );
}

/* ========== 8. Darvoza: kalit qulfga kiradi ========== */

export function KeyGate(gate: GateProps) {
  const { done, opening, finish } = useStory(gate, "doors", 1100);
  const p = useMotionValue(0);
  // Kalit uchi qulf teshigida tugaydi
  const x = useTransform(p, [0, 1], [218, 160]);
  const y = useTransform(p, [0, 1], [218, 122]);
  return (
    <StoryFrame
      gate={gate} kind="doors" opening={opening} done={done} ink="#FFF3DC" accent="#E9C27A"
      tint="repeating-linear-gradient(90deg,#4b2412 0 3px,#6d381d 9px,#59290f 26px,#73401f 41px)"
      hint={{ uz: "Oltin kalitni qulfga torting — darvoza ochiladi", ru: "Поднесите золотой ключ к замку — ворота откроются" }}
    >
      <DragStage dx={-58} dy={-96} p={p} done={done} onDone={finish} label={tl({ uz: "Kalitni qulfga torting", ru: "Вставьте ключ в замок" }, gate.lang)}>
        <defs><linearGradient id="brass" x2="1" y2="1"><stop offset="0" stopColor="#ffe9b0" /><stop offset=".5" stopColor="#c08a35" /><stop offset="1" stopColor="#7c531a" /></linearGradient></defs>
        <circle cx="160" cy="126" r="62" fill="url(#brass)" stroke="#54330c" strokeWidth="2" /><circle cx="160" cy="126" r="50" fill="none" stroke="#54330c" strokeOpacity=".5" strokeDasharray="4 6" strokeWidth="3" />
        {[0, 1, 2, 3, 4, 5, 6, 7].map((i) => <circle key={i} cx="160" cy="70" r="3" fill="#54330c" transform={`rotate(${i * 45} 160 126)`} />)}
        <path d="M160 106a13 13 0 0 1 8 23l6 25h-28l6-25a13 13 0 0 1 8-23z" fill="#241203" />
        <motion.g style={{ x, y }}>
          <motion.g initial={{ rotate: 42 }} animate={{ rotate: done ? 132 : 42 }} transition={{ duration: 0.6, delay: 0.2 }}>
            <Pivot />
            <g stroke="#6d4714" strokeWidth="1.4" fill="url(#brass)">
              <path d="M2 4v14h8V9h5v9h8V4z" /><rect x="-4" y="-5" width="62" height="9" rx="4" />
              <circle cx="72" r="19" /><circle cx="72" r="9" fill="#59290f" /><circle cx="72" cy="-19" r="4" /><circle cx="72" cy="19" r="4" /><circle cx="91" r="4" />
            </g>
          </motion.g>
        </motion.g>
        <Sparks x={160} y={126} color="#f3d08a" show={done} reach={120} />
      </DragStage>
    </StoryFrame>
  );
}

/* ========== 9. Bordo atirgul: gulbarglar barmoq bilan surib tashlanadi ========== */

export function PetalsGate(gate: GateProps) {
  const { onSkip, data, lang, template } = gate;
  const petals = useMemo(
    () =>
      Array.from({ length: 104 }, (_, i) => ({
        x: ((i % 8) + 0.5) * 12.5 + (((i * 47) % 11) - 5) * 0.9,
        y: (Math.floor(i / 8) + 0.5) * 7.7 + (((i * 31) % 9) - 4) * 0.8,
        r: (i * 67) % 360,
        s: 84 + ((i * 29) % 40),
        c: ["#7d1327", "#9c1c33", "#5e0d1d", "#b52a41"][(i * 7) % 4],
      })),
    [],
  );
  const nodes = useRef<(HTMLSpanElement | null)[]>([]);
  const gone = useRef(new Set<number>());
  const base = useRef<HTMLDivElement | null>(null);
  const root = useRef<HTMLDivElement | null>(null);
  const timer = useRef(0);
  const [done, setDone] = useState(false);
  useEffect(() => () => window.clearTimeout(timer.current), []);

  const blow = (i: number, dx: number, dy: number, delay = 0) => {
    const node = nodes.current[i];
    if (!node || gone.current.has(i)) return;
    gone.current.add(i);
    node.style.transition = `transform 1.3s cubic-bezier(.2,.7,.3,1) ${delay}ms, opacity 1.1s ease ${delay}ms`;
    node.style.transform = `translate(-50%,-50%) translate(${dx}px,${dy}px) rotate(${petals[i].r + 260}deg) scale(.5)`;
    node.style.opacity = "0";
  };
  const finish = () => {
    if (done) return;
    setDone(true);
    playMagic();
    playWhoosh();
    gate.onReveal?.();
    petals.forEach((q, i) => blow(i, (q.x - 50) * 9, (q.y - 50) * 8 - 60, (i * 13) % 420));
    if (base.current) base.current.style.opacity = "0";
    timer.current = window.setTimeout(gate.onOpen, 1700);
  };
  const wipe = (event: React.PointerEvent) => {
    if (done || !root.current || (event.pointerType === "mouse" && event.buttons === 0)) return;
    const box = root.current.getBoundingClientRect();
    const before = gone.current.size;
    petals.forEach((q, i) => {
      const dx = (q.x / 100) * box.width - (event.clientX - box.left);
      const dy = (q.y / 100) * box.height - (event.clientY - box.top);
      const far = Math.hypot(dx, dy);
      if (far < 58) blow(i, (dx / (far || 1)) * 160 + event.movementX * 5, (dy / (far || 1)) * 150 - 50);
    });
    const now = gone.current.size;
    if (now === before) return;
    if (Math.floor(now / 8) !== Math.floor(before / 8)) playStep(Math.floor(now / 8));
    if (base.current) base.current.style.opacity = String(Math.max(0.15, 1 - now / 80));
    if (now > 56) finish();
  };

  return (
    <div ref={root} className="absolute inset-0 z-50 touch-none select-none overflow-hidden text-[#FAF0E3]" data-story-gate={done ? "done" : "wait"} onPointerDown={wipe} onPointerMove={wipe}>
      <div ref={base} className="absolute inset-0 transition-opacity duration-700" style={{ background: template.theme.background }} />
      {petals.map((q, i) => (
        <span
          key={i}
          ref={(el) => { nodes.current[i] = el; }}
          className="absolute"
          style={{ left: `${q.x}%`, top: `${q.y}%`, width: q.s, height: q.s, transform: `translate(-50%,-50%) rotate(${q.r}deg)`, filter: "drop-shadow(0 4px 6px rgba(20,0,5,.45))" }}
        >
          <svg viewBox="0 0 60 60" aria-hidden="true">
            <path d="M30 57C8 46-2 22 12 9c8-7 14-2 18 1 4-3 10-8 18-1 14 13 4 37-18 48z" fill={q.c} />
            <path d="M30 54C22 38 22 22 30 12M30 54C40 40 44 26 42 14" stroke="#fff" strokeOpacity=".14" fill="none" strokeWidth="1.5" />
          </svg>
        </span>
      ))}
      <motion.div
        className="pointer-events-none absolute inset-x-7 top-[30%] rounded-[2rem] border border-[#D9B872]/60 bg-[#2a0d14]/85 px-5 py-9 text-center shadow-2xl backdrop-blur-sm"
        animate={done ? { opacity: 0, scale: 1.15 } : { opacity: 1, scale: 1 }}
        transition={{ duration: 0.6 }}
      >
        <p className="script-accent text-[1.6rem] text-[#D9B872]">{data.eventTitle}</p>
        <h2 className="serif-display mt-2 text-[2.2rem] font-medium leading-tight">{data.names}</h2>
        <motion.p animate={{ opacity: [0.55, 1, 0.55] }} transition={{ duration: 2.4, repeat: Infinity }} className="mt-5 text-[11px] font-semibold leading-relaxed">
          {tl(template.greeting ? { uz: "Gulbarglarni barmog'ingiz bilan surib tashlang — ostida tabrik bor", ru: "Смахните лепестки пальцем — под ними поздравление" } : { uz: "Gulbarglarni barmog'ingiz bilan surib tashlang — ostida taklifnoma bor", ru: "Смахните лепестки пальцем — под ними приглашение" }, lang)}
        </motion.p>
      </motion.div>
      {!done && (
        <div className="absolute inset-x-0 bottom-7 z-10 flex justify-center gap-2">
          <button type="button" onPointerDown={(e) => e.stopPropagation()} onClick={finish} className="rounded-full border border-[#D9B872]/60 bg-[#2a0d14]/85 px-5 py-2.5 text-[10px] font-semibold tracking-[0.1em] text-[#F3DFB2]">
            {tl({ uz: "Shamol essin", ru: "Пусть подует ветер" }, lang)}
          </button>
          <button type="button" onPointerDown={(e) => e.stopPropagation()} onClick={onSkip} className="rounded-full border border-white/20 bg-black/50 px-4 py-2.5 text-[10px] font-semibold text-white/85">
            {tl({ uz: "O'tkazib yuborish", ru: "Пропустить" }, lang)}
          </button>
        </div>
      )}
    </div>
  );
}

/* ========== 10. Zumrad: uchta fonus yoqiladi ========== */

export function LanternGate(gate: GateProps) {
  const { done, opening, finish } = useStory(gate, "iris", 1200);
  const [lit, setLit] = useState([false, false, false]);
  const count = lit.filter(Boolean).length;
  const light = (i: number) => {
    if (done || lit[i]) return;
    const next = lit.map((v, k) => v || k === i);
    setLit(next);
    playStep(count * 2 + 2);
    if (next.every(Boolean)) finish();
  };
  return (
    <StoryFrame
      gate={gate} kind="iris" at={[50, 60]} opening={opening} done={done} ink="#F5EFE0" accent="#E2C07A"
      tint={`radial-gradient(circle at 50% 60%, ${["#0d2a20", "#17473a", "#23644f", "#2f7a5c"][count]}, #04110c 78%)`}
      hint={{ uz: "Uchala fonusni bosib yoqing — tun yorishsin", ru: "Зажгите три фонаря — пусть ночь засияет" }}
    >
      <div className="relative mx-auto flex h-[270px] max-w-[330px] items-start justify-center gap-3">
        {[46, 0, 74].map((drop, i) => (
          <motion.button
            key={drop}
            type="button"
            onClick={() => light(i)}
            aria-label={tl({ uz: `${i + 1}-fonus`, ru: `Фонарь ${i + 1}` }, gate.lang)}
            className="no-tap-highlight relative outline-none focus-visible:ring-2 focus-visible:ring-white/50"
            style={{ transformOrigin: "50% 0%", width: 92 }}
            animate={{ rotate: [-2.5, 2.5, -2.5] }}
            transition={{ duration: 3.6 + i * 0.5, repeat: Infinity, ease: "easeInOut" }}
          >
            <motion.span
              className="absolute left-1/2 rounded-full"
              initial={false}
              animate={{ opacity: lit[i] ? 1 : 0, scale: lit[i] ? 1 : 0.3 }}
              transition={{ duration: 0.7 }}
              style={{ width: 190, height: 190, marginLeft: -95, top: drop - 10, background: "radial-gradient(circle,rgba(255,212,120,.75),transparent 66%)" }}
            />
            <svg viewBox={`0 0 92 ${150 + drop}`} className="relative block w-full" aria-hidden="true">
              <path d={`M46 0v${drop + 22}`} stroke="#c5a059" strokeWidth="2" />
              <g transform={`translate(46 ${drop + 22})`} stroke="#c5a059" strokeWidth="2">
                <path d="M-7 0h14M-22 24C-18 8-8 6 0-2 8 6 18 8 22 24z" fill="#8a6a2f" />
                <path d="M-24 24h48l8 26-10 44h-44l-10-44z" fill={lit[i] ? "#ffd987" : "#153d30"} style={{ transition: "fill .6s" }} />
                <path d="M0 24v70M-24 24l14 26-8 44M24 24L10 50l8 44M-32 50h64" fill="none" strokeWidth="1.3" strokeOpacity=".8" />
                <path d="M-26 94h52l-6 10h-40zM0 104v12" fill="#8a6a2f" />
                {lit[i] && <motion.path d="M0 84c-10-6-8-18 0-28 8 10 10 22 0 28z" fill="#fff6d6" stroke="#ff9d3c" animate={{ scaleY: [1, 1.18, 0.94, 1] }} transition={{ duration: 0.9, repeat: Infinity }} />}
              </g>
            </svg>
          </motion.button>
        ))}
      </div>
    </StoryFrame>
  );
}

/* ========== 11. Bahor: kapalak gulga qo'nadi ========== */

const FIVE = [0, 72, 144, 216, 288];

export function ButterflyGate(gate: GateProps) {
  const { done, opening, finish } = useStory(gate, "iris", 1100);
  const p = useMotionValue(0);
  const x = useTransform(p, (v) => 54 + v * 168 + Math.sin(v * Math.PI * 2) * 22);
  const y = useTransform(p, (v) => 238 - v * 124 + Math.sin(v * Math.PI * 3) * 16);
  const bloom = useTransform(p, [0.2, 1], [0.35, 1]);
  const turn = useTransform(p, [0, 1], [-80, 0]);
  const { accent, ink, background } = gate.template.theme;
  return (
    <StoryFrame
      gate={gate} kind="iris" at={[68, 52]} opening={opening} done={done} ink={ink} accent={gate.template.theme.dark ? accent : "#c0607f"} tint={background}
      hint={{ uz: "Kapalakni gulga uchiring — bahor ochiladi", ru: "Доведите бабочку до цветка — расцветёт весна" }}
    >
      <DragStage dx={168} dy={-124} p={p} done={done} onDone={finish} label={tl({ uz: "Kapalakni gulga torting", ru: "Доведите бабочку до цветка" }, gate.lang)}>
        <path d="M330 34C290 58 262 84 226 112M284 62c-6 20-2 34 8 50M262 84c-16-8-30-10-44-4" fill="none" stroke="#8d6a58" strokeWidth="6" strokeLinecap="round" />
        {[[292, 116, 0.42], [214, 76, 0.36], [306, 44, 0.5]].map(([cx, cy, s]) => (
          <g key={cx} transform={`translate(${cx} ${cy}) scale(${s})`}>
            {FIVE.map((a) => <path key={a} d="M0 0C-26-18-22-50 0-46 22-50 26-18 0 0z" fill="#f4b6ca" transform={`rotate(${a})`} />)}<circle r="8" fill="#f7dc8a" />
          </g>
        ))}
        <motion.g style={{ x: 226, y: 116, scale: bloom, rotate: turn }}>
          <Pivot r={80} />
          {FIVE.map((a) => <path key={a} d="M0 0C-40-26-34-76 0-68 34-76 40-26 0 0z" fill="#f7a9c2" stroke="#e27c9e" transform={`rotate(${a})`} />)}
          {FIVE.map((a) => <path key={a} d="M0 0v-26" stroke="#c94f78" transform={`rotate(${a + 36})`} />)}<circle r="10" fill="#ffe08a" />
        </motion.g>
        <motion.g style={{ x, y }}>
          <g transform="rotate(28)">
            {[-1, 1].map((s) => (
              <g key={s} transform={`scale(${s} 1)`}>
                <motion.g animate={{ scaleX: [1, 0.35, 1] }} transition={{ duration: 0.5, repeat: Infinity }}>
                  <Pivot r={60} />
                  <path d="M2 0C18-38 52-36 46-10 42 4 18 6 2 2z" fill="#8f7bd0" stroke="#5d4a9c" /><path d="M2 3c20 0 36 12 28 26C22 40 6 24 2 8z" fill="#c3b3f0" stroke="#5d4a9c" /><circle cx="32" cy="-14" r="5" fill="#fff" fillOpacity=".7" />
                </motion.g>
              </g>
            ))}
            <path d="M0-14v32" stroke="#3a2c50" strokeWidth="5" strokeLinecap="round" /><path d="M0-14c-2-10-8-14-12-15M0-14c2-10 8-14 12-15" stroke="#3a2c50" fill="none" strokeWidth="1.5" />
          </g>
        </motion.g>
        <Sparks x={226} y={116} color={accent} show={done} reach={120} />
      </DragStage>
    </StoryFrame>
  );
}

/* ========== 12. Teatr: arqon tortiladi, qizil parda ochiladi ========== */

export function CordGate(gate: GateProps) {
  const { done, opening, finish } = useStory(gate, "curtain", 500);
  const p = useMotionValue(0);
  const y = useTransform(p, [0, 1], [0, 92]);
  const cord = useTransform(y, (v) => `M160 10V${150 + v}`);
  return (
    <StoryFrame
      gate={gate} kind="curtain" opening={opening} done={done} ink="#FFF3DF" accent="#E9C97F"
      tint="linear-gradient(180deg,#a5182e,#5c0a18)"
      decor={<div className="absolute inset-x-0 top-0 h-16" style={{ background: "radial-gradient(38px 46px at 50% 0,#b3203a 96%,transparent) 0 0/76px 100%", filter: "drop-shadow(0 5px 4px rgba(0,0,0,.45))" }} />}
      hint={{ uz: "Oltin arqonni pastga torting — parda ochiladi", ru: "Потяните золотой шнур вниз — занавес откроется" }}
    >
      <DragStage dx={0} dy={92} p={p} done={done} onDone={() => { playPaper(); finish(); }} label={tl({ uz: "Arqonni torting", ru: "Потяните шнур" }, gate.lang)}>
        <defs><linearGradient id="cordGold" x2="1"><stop offset="0" stopColor="#8a6220" /><stop offset=".5" stopColor="#ffe7a6" /><stop offset="1" stopColor="#94691f" /></linearGradient></defs>
        <circle cx="160" cy="12" r="9" fill="url(#cordGold)" stroke="#6b4a12" />
        <motion.path d={cord} stroke="#c9983d" strokeWidth="8" strokeLinecap="round" /><motion.path d={cord} stroke="#fff0c0" strokeWidth="8" strokeDasharray="3 7" strokeOpacity=".6" />
        <motion.g style={{ x: 160, y }}>
          <path d="M-13 124L-24 182H24L13 124z" fill="url(#cordGold)" stroke="#6b4a12" strokeOpacity=".6" />
          {[-14, -7, 0, 7, 14].map((d) => <path key={d} d={`M${d * 0.8} 128L${d * 1.4} 180`} stroke="#6b4a12" strokeOpacity=".5" />)}
          <circle cy="106" r="19" fill="url(#cordGold)" stroke="#6b4a12" /><rect x="-15" y="120" width="30" height="9" rx="4" fill="url(#cordGold)" stroke="#6b4a12" />
        </motion.g>
        <Sparks x={160} y={198} color="#E9C97F" show={done} reach={110} />
      </DragStage>
    </StoryFrame>
  );
}
