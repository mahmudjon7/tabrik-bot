"use client";

import { AnimatePresence, motion } from "framer-motion";
import { ArrowRight, Heart, Rocket } from "lucide-react";
import { useEffect, useMemo, useRef, useState } from "react";
import { fireHeartConfetti } from "@/lib/celebrate";
import { t, tl } from "@/lib/i18n";
import { loveContent } from "@/lib/love";
import { playMagic, playPaper, setMusicVolume } from "@/lib/sfx";
import { Backdrop } from "../Backdrop";
import type { GateProps } from "../interactives/gate";
import { GlossyHeart } from "./hearts";
import { StarJourney } from "./stars";

const PAPER = "repeating-linear-gradient(180deg,transparent 0 29px,rgba(170,120,90,.13) 29px 30px), linear-gradient(160deg,#fffaf0,#fbeedd 60%,#f6e2cc)";

export function LetterGate(gate: GateProps) {
  const { template, data, lang, onOpen, onReveal, onMusic, onSkip } = gate;
  const { theme } = template;
  const love = loveContent(data, lang);
  const [stage, setStage] = useState<"sealed" | "opening" | "letter">("sealed");
  const [shown, setShown] = useState(0);
  const [stars, setStars] = useState(false);
  const [leaving, setLeaving] = useState(false);
  const timers = useRef<number[]>([]);
  const sheet = useRef<HTMLDivElement | null>(null);
  const opened = stage !== "sealed";

  useEffect(() => {
    const list = timers.current;
    return () => list.forEach((id) => window.clearTimeout(id));
  }, []);

  const paragraphs = useMemo(() => {
    let index = 0;
    return love.letter.split(/\n+/).filter((line) => line.trim()).map((line) => line.trim().split(/\s+/).map((word) => ({ word, at: index++ })));
  }, [love.letter]);
  const total = paragraphs.reduce((sum, words) => sum + words.length, 0);
  const complete = shown >= total;

  // Matn so'zma-so'z yoziladi; uzun maktub ham 14 soniyadan oshmaydi
  useEffect(() => {
    if (stage !== "letter" || complete) return;
    const id = window.setTimeout(() => setShown((value) => value + 1), Math.min(190, 14000 / Math.max(1, total)));
    return () => window.clearTimeout(id);
  }, [stage, shown, total, complete]);
  useEffect(() => {
    const node = sheet.current;
    if (node && !complete) node.querySelector(`[data-word="${shown}"]`)?.scrollIntoView?.({ block: "nearest" });
  }, [shown, complete]);

  const open = () => {
    if (opened) return;
    setStage("opening");
    setMusicVolume(0.4);
    onMusic?.();
    playPaper();
    timers.current.push(
      window.setTimeout(playMagic, 500),
      window.setTimeout(() => fireHeartConfetti(["#ff8fa8", "#ffd98a", "#fff"]), 900),
      window.setTimeout(() => { setStage("letter"); playPaper(); }, 2100),
    );
  };
  const leave = () => {
    if (leaving) return;
    setLeaving(true);
    onReveal?.();
    timers.current.push(window.setTimeout(onOpen, 800));
  };

  return (
    <motion.div data-story-gate={stage} className="absolute inset-0 z-50 overflow-hidden" style={{ background: theme.background, color: theme.ink }} animate={{ opacity: leaving ? 0 : 1, scale: leaving ? 1.08 : 1 }} transition={{ duration: 0.8 }}>
      <Backdrop template={template} compact />

      <AnimatePresence>
        {stage !== "letter" && (
          <motion.div exit={{ opacity: 0, scale: 1.3 }} transition={{ duration: 0.6 }} className="absolute inset-0 flex flex-col items-center justify-center px-5 pt-[var(--notch,0px)] text-center">
            <p className="text-[12px] font-semibold" style={{ color: theme.accent }}>{tl({ uz: "Senga maktub keldi", ru: "Тебе письмо" }, lang)}</p>
            <h2 className="script-accent mt-2 text-[2.5rem] leading-tight" style={{ color: theme.ink }}>{love.to}</h2>

            <motion.button
              type="button"
              onClick={open}
              aria-label={tl({ uz: "Maktubni ochish", ru: "Открыть письмо" }, lang)}
              className="relative mt-24 h-[200px] w-[300px] max-w-full outline-none focus-visible:ring-4 focus-visible:ring-white/50"
              style={{ perspective: 900 }}
              animate={opened ? { y: 60 } : { y: [0, -9, 0], rotate: [0, -1.2, 1.2, 0] }}
              transition={opened ? { duration: 0.9 } : { duration: 4.5, repeat: Infinity, ease: "easeInOut" }}
            >
              <span className="absolute inset-x-4 -bottom-5 h-7 rounded-[50%] bg-black/35 blur-lg" />
              <span className="absolute inset-0 rounded-xl" style={{ background: "linear-gradient(160deg,#c98a78,#a85f58)" }} />
              {/* Konvertdan chiqayotgan varaq */}
              <motion.span className="absolute inset-x-4 top-3 flex h-[176px] flex-col items-center rounded-lg pt-6" style={{ background: PAPER, boxShadow: "0 6px 20px rgba(60,20,20,.35)" }} animate={{ y: opened ? -150 : 0 }} transition={{ delay: 0.75, duration: 1.2, ease: [0.3, 0.9, 0.3, 1] }}>
                <span className="script-accent text-[1.6rem] text-[#9c3350]">{love.to}</span>
                {[78, 88, 70].map((width) => <span key={width} className="mt-3 h-[3px] rounded-full bg-[#b98a76]/40" style={{ width: `${width}%` }} />)}
              </motion.span>
              <span className="absolute inset-0 rounded-xl" style={{ background: "linear-gradient(140deg,#fbe4da,#eec0b2)", clipPath: "polygon(0 4%,50% 56%,100% 4%,100% 100%,0 100%)", borderRadius: 12 }} />
              <span className="absolute inset-0" style={{ background: "linear-gradient(0deg,#f6d3c6,#fbe9e1)", clipPath: "polygon(0 100%,50% 48%,100% 100%)", filter: "drop-shadow(0 -2px 3px rgba(120,50,40,.35))", borderRadius: 12 }} />
              <motion.span className="absolute inset-x-0 top-0 h-[62%]" style={{ transformOrigin: "50% 0%", background: "linear-gradient(180deg,#fff0e9,#eab8a9)", clipPath: "polygon(0 0,100% 0,50% 100%)" }} initial={{ zIndex: 5 }} animate={opened ? { rotateX: 178, zIndex: -1 } : { rotateX: 0, zIndex: 5 }} transition={{ rotateX: { duration: 0.75, ease: "easeInOut" }, zIndex: { delay: 0.4, duration: 0 } }} />
              <motion.span className="absolute left-1/2 top-[54%] z-10 h-[74px] w-[74px]" style={{ x: "-50%", y: "-50%", filter: "drop-shadow(0 5px 8px rgba(90,0,20,.55))" }} animate={opened ? { scale: [1, 1.3, 0], rotate: 25, opacity: [1, 1, 0] } : { scale: [1, 1.1, 1, 1.07, 1] }} transition={opened ? { duration: 0.55 } : { duration: 1.5, repeat: Infinity }}>
                <svg viewBox="-104 -104 208 208" className="h-full w-full"><GlossyHeart /></svg>
              </motion.span>
            </motion.button>
            <motion.p className="mt-14 text-[13px] font-semibold" style={{ color: theme.muted }} animate={{ opacity: opened ? 0 : [0.5, 1, 0.5] }} transition={{ duration: 2.2, repeat: opened ? 0 : Infinity }}>
              {tl({ uz: "Yurakchani bosing — maktub ochiladi", ru: "Нажмите на сердечко — письмо откроется" }, lang)}
            </motion.p>
          </motion.div>
        )}
      </AnimatePresence>

      {stage === "letter" && (
        <motion.div initial={{ opacity: 0, y: 130, scale: 0.6, rotate: -3 }} animate={{ opacity: 1, y: 0, scale: 1, rotate: 0 }} transition={{ type: "spring", stiffness: 70, damping: 14 }} className="absolute inset-0 flex flex-col items-center justify-center gap-4 px-5 pb-5 pt-[calc(56px+var(--notch,0px))]">
          <div ref={sheet} onClick={() => setShown(total)} className="thin-scroll relative max-h-full min-h-0 w-full max-w-[390px] overflow-y-auto rounded-2xl px-6 py-7 text-left text-[#4a2a2a]" style={{ background: PAPER, boxShadow: "0 30px 70px -20px rgba(0,0,0,.6), inset 0 0 50px rgba(190,130,90,.2)" }}>
            <p className="script-accent text-[2rem] leading-tight text-[#a32c4d]">{love.to},</p>
            <div className="serif-display mt-3 space-y-3 text-[1.13rem] font-medium leading-[1.62]">
              {paragraphs.map((words, i) => (
                <p key={i}>
                  {words.map(({ word, at }) => <span key={at} data-word={at} className="transition-[opacity,filter] duration-500" style={{ opacity: at < shown ? 1 : 0, filter: at < shown ? "none" : "blur(4px)" }}>{word} </span>)}
                </p>
              ))}
            </div>
            <div className="mt-5 flex items-end justify-between transition-opacity duration-700" style={{ opacity: complete ? 1 : 0 }}>
              <span className="script-accent text-[1.6rem] text-[#a32c4d]">{love.from}</span>
              <svg viewBox="-104 -104 208 208" className="w-12 rotate-12"><GlossyHeart /></svg>
            </div>
          </div>
          <div className="flex min-h-[92px] shrink-0 flex-col items-center gap-2.5">
            {complete && (
              <>
                <motion.button type="button" onClick={() => setStars(true)} initial={{ opacity: 0, y: 16 }} animate={{ opacity: 1, y: 0 }} className="inline-flex items-center gap-2 rounded-full px-6 py-3.5 text-[13px] font-semibold text-white" style={{ background: "linear-gradient(110deg,#4b2ac0,#a13bb8 55%,#ee5c93)", boxShadow: "0 0 34px rgba(170,90,230,.7)" }}>
                  <Rocket size={15} /> {tl({ uz: "Yulduzlarga sayohat", ru: "Путешествие к звёздам" }, lang)}
                </motion.button>
                <motion.button type="button" onClick={leave} initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.5 }} className="inline-flex items-center gap-1.5 px-3 py-1.5 text-[12px] font-semibold underline-offset-4 hover:underline" style={{ color: theme.ink }}>
                  <Heart size={12} /> {tl({ uz: "Taklifnomani ochish", ru: "Открыть приглашение" }, lang)}
                </motion.button>
              </>
            )}
          </div>
        </motion.div>
      )}

      {!stars && (
        <button type="button" onClick={onSkip} className="absolute right-4 top-[calc(14px+var(--notch,0px))] z-20 inline-flex items-center gap-1.5 rounded-full border px-3 py-1.5 text-[9px] font-semibold uppercase tracking-[0.14em] backdrop-blur-md transition hover:opacity-80" style={{ borderColor: `${theme.accent}66`, background: theme.surface, color: theme.ink }}>
          {t("cover.skip", lang)} <ArrowRight size={11} />
        </button>
      )}
      {stars && <StarJourney data={data} lang={lang} onDone={leave} doneLabel={tl({ uz: "Taklifnomani ochish", ru: "Открыть приглашение" }, lang)} />}
    </motion.div>
  );
}
