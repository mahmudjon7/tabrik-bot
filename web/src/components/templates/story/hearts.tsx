"use client";

import { motion, useMotionValue, useTransform } from "framer-motion";
import { useEffect, useId, useRef } from "react";
import { fireHeartConfetti } from "@/lib/celebrate";
import { initials } from "@/lib/format";
import { playHeartbeat } from "@/lib/sfx";
import { Backdrop } from "../Backdrop";
import type { GateProps } from "../interactives/gate";
import { DragStage, Sparks, StoryFrame, useStory } from "./stage";

const HEART = "M0 84C-30 58-94 20-96-30C-97-64-72-86-46-86C-24-86-8-74 0-56C8-74 24-86 46-86C72-86 97-64 96-30C94 20 30 58 0 84Z";
// Sinish chizig'i: ikki bo'lakning tishlari bir-biriga aniq tushadi
const SEAM = "M0-100L0-62L14-40L-11-15L13 11L-9 37L7 58L0 100";

/** Hajmli, yaltiroq yurak. `side` berilsa faqat shu yarmi chiziladi. Markazi (0,0). */
export function GlossyHeart({ side }: { side?: "left" | "right" }) {
  const id = useId().replace(/:/g, "");
  const ref = (name: string) => `url(#${id}${name})`;
  const edge = side === "left" ? -140 : 140;
  return (
    <g>
      <defs>
        <radialGradient id={`${id}b`} cx=".33" cy=".24" r=".95">
          <stop offset="0" stopColor="#ff9fb4" /><stop offset=".26" stopColor="#f5476b" /><stop offset=".6" stopColor="#cf1240" /><stop offset="1" stopColor="#6d0220" />
        </radialGradient>
        <radialGradient id={`${id}s`} cx=".5" cy=".38" r=".62">
          <stop offset=".62" stopColor="#3d0012" stopOpacity="0" /><stop offset="1" stopColor="#3d0012" stopOpacity=".62" />
        </radialGradient>
        <linearGradient id={`${id}r`} x1="0" y1="1" x2="1" y2=".3">
          <stop offset="0" stopColor="#ff8fa8" stopOpacity=".7" /><stop offset=".5" stopColor="#ff8fa8" stopOpacity="0" /><stop offset="1" stopColor="#ffc3d0" stopOpacity=".85" />
        </linearGradient>
        <filter id={`${id}f`} x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="3.2" /></filter>
        <clipPath id={`${id}h`}><path d={HEART} /></clipPath>
        {side && <clipPath id={`${id}c`}><path d={`${SEAM}L${edge} 100L${edge}-100Z`} /></clipPath>}
      </defs>
      <g clipPath={side ? ref("c") : undefined}>
        <path d={HEART} fill={ref("b")} />
        <path d={HEART} fill={ref("s")} />
        <g clipPath={ref("h")}>
          <path d={HEART} fill="none" stroke={ref("r")} strokeWidth="9" filter={ref("f")} />
          <path d="M-80-34C-80-62-58-78-36-73C-56-64-66-48-68-22C-74-22-80-26-80-34Z" fill="#fff" fillOpacity=".75" filter={ref("f")} />
          <ellipse cx="-66" cy="-8" rx="5" ry="8" fill="#fff" fillOpacity=".5" filter={ref("f")} transform="rotate(18 -66 -8)" />
          <path d="M26-68C40-78 62-76 72-62C58-68 42-68 30-58Z" fill="#fff" fillOpacity=".55" filter={ref("f")} />
          <path d="M-34 34C-14 54 16 56 44 32C22 70 6 74 0 78C-8 72-24 60-34 34Z" fill="#ff7c98" fillOpacity=".28" filter={ref("f")} />
          {side && <path d={SEAM} fill="none" stroke="#4d0016" strokeOpacity=".75" strokeWidth="7" filter={ref("f")} />}
          {side && <path d={SEAM} fill="none" stroke="#ffd0da" strokeOpacity=".85" strokeWidth="2" />}
        </g>
      </g>
    </g>
  );
}

export function HeartsGate(gate: GateProps) {
  const { template, data } = gate;
  const { theme } = template;
  const p = useMotionValue(0);
  const { done, opening, finish } = useStory(gate, "iris", 2500);
  const left = useTransform(p, [0, 1], [-46, 0]);
  const right = useTransform(p, [0, 1], [46, 0]);
  const leftTurn = useTransform(p, [0, 1], [-13, 0]);
  const rightTurn = useTransform(p, [0, 1], [13, 0]);
  const pull = useTransform(p, [0, 0.12, 0.85, 1], [0.15, 0.55, 1, 0]);
  const halo = useTransform(p, [0, 1], [0.25, 1]);
  const together = () => {
    finish();
    playHeartbeat(3);
    window.setTimeout(() => fireHeartConfetti(["#ff5c7f", "#ff9fb4", "#d7123f", "#ffe3ea"]), 350);
  };

  return (
    <StoryFrame
      gate={gate} kind="iris" at={[50, 58]} opening={opening} done={done} ink={theme.ink} accent={theme.accent} tint={theme.background}
      decor={<Backdrop template={template} compact />}
      hint={{ uz: "Yarimta yurakni ikkinchisiga torting — ular bir-birini kutyapti", ru: "Притяните половинку к другой — они ждут друг друга" }}
    >
      <DragStage dx={92} dy={0} mirror p={p} done={done} onDone={together} label="Yuraklarni birlashtirish">
        <defs>
          <radialGradient id="hgHalo"><stop offset="0" stopColor="#ff5c86" stopOpacity=".6" /><stop offset=".55" stopColor="#ff5c86" stopOpacity=".18" /><stop offset="1" stopColor="#ff5c86" stopOpacity="0" /></radialGradient>
        </defs>
        <motion.circle cx="160" cy="150" r="158" fill="url(#hgHalo)" style={{ opacity: halo }} />
        <ellipse cx="160" cy="262" rx="78" ry="9" fill="#2b0010" fillOpacity=".28" />

        {/* Ikki yarmini tortib turgan yorug' iplar */}
        <motion.g style={{ opacity: done ? 0 : pull }} fill="none" strokeLinecap="round">
          {[-44, -20, 4, 28].map((y, i) => (
            <path key={y} className="bd-thread" style={{ animationDelay: `${-i * 0.4}s` }} d={`M112 ${150 + y}C136 ${138 + y} 184 ${166 + y} 208 ${150 + y}`} stroke={i % 2 ? "#ffe9b8" : "#ffb3c5"} strokeWidth={i % 2 ? 1.4 : 2} />
          ))}
        </motion.g>

        <g transform="translate(160 150)">
          {done && [0, 1, 2].map((i) => (
            <motion.path key={i} d={HEART} fill="none" stroke={i % 2 ? "#ffe3b0" : "#ff8fa8"} strokeWidth="2" initial={{ scale: 1, opacity: 0.9 }} animate={{ scale: 2.1, opacity: 0 }} transition={{ duration: 1.7, delay: i * 0.42, repeat: Infinity, ease: "easeOut" }} />
          ))}
          <motion.g animate={done ? { scale: [1, 1.15, 0.98, 1.1, 1] } : { scale: [1, 1.025, 1] }} transition={{ duration: done ? 1 : 2.2, repeat: Infinity, ease: "easeInOut" }}>
            <circle r="150" fill="none" />
            <motion.g style={{ x: left, rotate: leftTurn }}><circle r="140" fill="none" /><GlossyHeart side="left" /></motion.g>
            <motion.g style={{ x: right, rotate: rightTurn }}><circle r="140" fill="none" /><GlossyHeart side="right" /></motion.g>
            {done && (
              <>
                {/* Yoriq oltin bilan bitadi va yo'qoladi */}
                <motion.g initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5, duration: 0.7 }}><GlossyHeart /></motion.g>
                <motion.path d="M0-58L14-40L-11-15L13 11L-9 37L7 58L0 80" fill="none" stroke="#ffe9a8" strokeWidth="3.5" strokeLinejoin="round" initial={{ opacity: 1 }} animate={{ opacity: 0 }} transition={{ delay: 0.45, duration: 1 }} style={{ filter: "drop-shadow(0 0 7px #fff3c4)" }} />
                <motion.text textAnchor="middle" y="8" className="serif-display" fontSize="34" fontWeight="600" fill="#fff" initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.9, duration: 0.8 }} style={{ textShadow: "0 2px 10px rgba(80,0,20,.6)" }}>
                  {initials(data.names).split("").join(" & ")}
                </motion.text>
              </>
            )}
          </motion.g>
        </g>
        <Sparks x={160} y={150} color="#ffd98a" show={done} reach={165} />
      </DragStage>
    </StoryFrame>
  );
}

/* ---------- Samolyot osmonda yurak chizadi ---------- */

const ROUTE = "M26 236C84 232 128 214 160 182C104 142 92 74 130 64C150 59 159 74 160 88C161 74 170 59 190 64C228 74 216 142 160 182C204 184 252 150 290 96";

export function FlightGate(gate: GateProps) {
  const { template, data } = gate;
  const { theme } = template;
  const p = useMotionValue(0);
  const { done, opening, finish } = useStory(gate, "iris", 1700);
  const route = useRef<SVGPathElement | null>(null);
  const plane = useRef<SVGGElement | null>(null);
  // Samolyot yo'l bo'ylab, tumshug'i uchish tomonga qarab yuradi
  useEffect(() => {
    const place = (value: number) => {
      const path = route.current;
      if (!path) return;
      const length = path.getTotalLength();
      const at = path.getPointAtLength(length * value);
      const ahead = path.getPointAtLength(Math.min(length, length * value + 2));
      const back = path.getPointAtLength(Math.max(0, length * value - 2));
      const angle = (Math.atan2(ahead.y - back.y, ahead.x - back.x) * 180) / Math.PI;
      plane.current?.setAttribute("transform", `translate(${at.x} ${at.y}) rotate(${angle})`);
    };
    place(p.get());
    return p.on("change", place);
  }, [p]);
  const trail = useTransform(p, (value) => 1 - value);
  const letters = initials(data.names);
  return (
    <StoryFrame
      gate={gate} kind="iris" at={[86, 46]} opening={opening} done={done} ink={theme.ink} accent={theme.accent} tint={theme.background}
      decor={<Backdrop template={template} compact />}
      hint={{ uz: "Samolyotni o'ngga torting — osmonda yurak chizadi", ru: "Тяните самолёт вправо — он нарисует сердце" }}
    >
      <DragStage dx={250} dy={0} p={p} done={done} onDone={() => { finish(); playHeartbeat(2); fireHeartConfetti(); }} label="Samolyotni uchirish">
        {[[70, 110, 0.9], [250, 214, 1.1], [236, 40, 0.7]].map(([x, y, s]) => (
          <g key={x} transform={`translate(${x} ${y}) scale(${s})`} fill="#fff" fillOpacity={theme.dark ? 0.16 : 0.85}><ellipse rx="34" ry="11" /><circle cx="-11" cy="-8" r="13" /><circle cx="9" cy="-11" r="16" /></g>
        ))}
        <path ref={route} d={ROUTE} fill="none" stroke={theme.accent} strokeOpacity=".5" strokeWidth="1.6" strokeDasharray="2 7" strokeLinecap="round" />
        <motion.path d={ROUTE} fill="none" stroke="#fff" strokeWidth="11" strokeLinecap="round" strokeOpacity=".5" pathLength={1} strokeDasharray="1 1" style={{ strokeDashoffset: trail }} />
        <motion.path d={ROUTE} fill="none" stroke="#e84a6f" strokeWidth="3.4" strokeLinecap="round" pathLength={1} strokeDasharray="1 1" style={{ strokeDashoffset: trail }} />
        {[[26, 236, letters[0]], [290, 96, letters[1] ?? "♥"]].map(([x, y, letter], i) => (
          <g key={i} transform={`translate(${x} ${y})`}><circle r="15" fill={i ? "#e84a6f" : theme.accent} /><circle r="18" fill="none" stroke={i ? "#e84a6f" : theme.accent} strokeOpacity=".5" /><text textAnchor="middle" y="5" fontSize="14" fontWeight="700" fill="#fff">{letter}</text></g>
        ))}
        {done && <motion.path d="M160 182C104 142 92 74 130 64C150 59 159 74 160 88C161 74 170 59 190 64C228 74 216 142 160 182Z" fill="#e84a6f" initial={{ opacity: 0 }} animate={{ opacity: [0, 0.85, 0.6, 0.85] }} transition={{ duration: 1.5 }} />}
        <g ref={plane}>
          <g transform="scale(1.35)"><path d="M21 0C21-3 15-4 9-4H2L-8-18H-13L-7-4H-15L-20-9H-23L-20 0L-23 9H-20L-15 4H-7L-13 18H-8L2 4H9C15 4 21 3 21 0Z" fill="#fff" stroke="#2c4160" strokeWidth="1.2" strokeLinejoin="round" /><path d="M14-1.6H17M-4 0H9" stroke="#e84a6f" strokeWidth="1.6" strokeLinecap="round" /></g>
        </g>
        <Sparks x={290} y={96} color={theme.accent} show={done} reach={90} />
      </DragStage>
    </StoryFrame>
  );
}
