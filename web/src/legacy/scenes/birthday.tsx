import { useEffect, useRef, useState } from 'react';
import { Fa, I } from '../components/Icon';
import { motion, AnimatePresence } from 'motion/react';
import { useFX } from '../components/Stage';
import { haptic } from '../lib/tg';
import { sfx } from '../lib/music';
import { HOLIDAYS, themeById } from '../data/themes';
import { NextBtn, type SceneProps } from './common';
import { HOLIDAY_STICKER, Sticker } from '../components/Sticker';

// ---------- Tabrik kartasi ----------
export function CardScene({ card, next }: SceneProps) {
  const fx = useFX();
  const d = card.data;
  const holiday = card.kind === 'holiday' ? HOLIDAYS[d.sub] : null;
  useEffect(() => {
    const t = [200, 700, 1300, 2000].map((ms) => setTimeout(() => fx.current?.firework(), ms));
    return () => t.forEach(clearTimeout);
  }, [fx]);
  return (
    <div className="scene center">
      <motion.div className="greet-card" initial={{ rotateX: 70, y: 80, opacity: 0 }} animate={{ rotateX: 0, y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 80, damping: 14 }}>
        <Sticker name={holiday ? HOLIDAY_STICKER[d.sub] || 'sparkles' : 'popper'} size={70} className="corner-st l" />
        <Sticker name={holiday ? 'sparkles' : 'confetti'} size={60} className="corner-st r" />
        <div className="eyebrow">{holiday ? holiday.title : 'Tug\'ilgan kuningiz bilan!'}</div>
        <h1 className="script">{d.to || 'Aziz insonim'}</h1>
        {!!d.age && <div className="age-pill">{d.age} yosh</div>}
        <div className="ornament"><span /><i>◆</i><span /></div>
        <p className="greet-text">{d.text}</p>
        {!!d.wishes.length && (
          <div className="wish-tags">{d.wishes.map((w) => <span key={w}>✦ {w}</span>)}</div>
        )}
        {d.from && <div className="sign">— {d.from}</div>}
      </motion.div>
      <NextBtn onClick={next} delay={1.2} />
    </div>
  );
}

// ---------- Tort va shamlar (mikrofonga puflash) ----------
const CAKES: Record<string, { tiers: string[]; drip: string; plate: string; deco: string }> = {
  choco: { tiers: ['#5a3220', '#4a2817'], drip: '#e8c36a', plate: '#e9e4dc', deco: '#e8c36a' },
  strawberry: { tiers: ['#ffc2d6', '#ffb0c9'], drip: '#e63e74', plate: '#ffffff', deco: '#e63e74' },
  neon: { tiers: ['#2b1145', '#1f0a35'], drip: '#ff4fd8', plate: '#3a1d5c', deco: '#7ee0ff' },
  blackgold: { tiers: ['#1f1f1f', '#141414'], drip: '#d4af37', plate: '#2b2b2b', deco: '#d4af37' },
  rainbow: { tiers: ['#fff3d6', '#ffe7b0'], drip: '#ff6b6b', plate: '#ffffff', deco: '#4cc9f0' },
  pastel: { tiers: ['#e7dcff', '#d5c4ff'], drip: '#ffffff', plate: '#ffffff', deco: '#ff9ec7' },
  galaxy: { tiers: ['#2b1d5c', '#1c1240'], drip: '#7ee0ff', plate: '#3a3470', deco: '#ffd166' },
  lavender: { tiers: ['#ece2ff', '#d8c8ff'], drip: '#8a6fdf', plate: '#ffffff', deco: '#8a6fdf' },
  mango: { tiers: ['#ffd56b', '#ffc23d'], drip: '#ff7b54', plate: '#ffffff', deco: '#0f7d5a' },
  mint: { tiers: ['#c9f5e4', '#a8ebd2'], drip: '#5a3220', plate: '#ffffff', deco: '#ff6b9a' },
  redvelvet: { tiers: ['#9b1b30', '#7c1325'], drip: '#fff3e6', plate: '#f4eee6', deco: '#ffb3c6' },
};

function CakeSVG({ kind, digits, lit }: { kind: string; digits: string; lit: boolean[] }) {
  const c = CAKES[kind] || CAKES.choco;
  const n = lit.length;
  return (
    <svg className="cake-svg" viewBox="0 0 300 330">
      <defs>
        <linearGradient id="tierShade" x1="0" x2="1">
          <stop offset="0" stopColor="#000" stopOpacity=".28" />
          <stop offset=".35" stopColor="#fff" stopOpacity=".1" />
          <stop offset=".7" stopColor="#000" stopOpacity="0" />
          <stop offset="1" stopColor="#000" stopOpacity=".35" />
        </linearGradient>
        <radialGradient id="flame" cx="50%" cy="70%" r="60%">
          <stop offset="0" stopColor="#fff" />
          <stop offset=".35" stopColor="#ffe066" />
          <stop offset=".8" stopColor="#ff8c1a" />
          <stop offset="1" stopColor="#ff5a00" stopOpacity="0" />
        </radialGradient>
        <radialGradient id="glow"><stop offset="0" stopColor="#ffcf66" stopOpacity=".55" /><stop offset="1" stopColor="#ffcf66" stopOpacity="0" /></radialGradient>
      </defs>
      {/* tarelka */}
      <ellipse cx="150" cy="300" rx="140" ry="24" fill="#000" opacity=".25" />
      <ellipse cx="150" cy="292" rx="132" ry="22" fill={c.plate} />
      <ellipse cx="150" cy="288" rx="118" ry="16" fill={c.plate} opacity=".7" />
      {/* pastki qavat */}
      <path d="M40 210 V280 Q150 310 260 280 V210 Z" fill={c.tiers[1]} />
      <path d="M40 210 V280 Q150 310 260 280 V210 Z" fill="url(#tierShade)" />
      <ellipse cx="150" cy="210" rx="110" ry="20" fill={c.tiers[0]} />
      <path d={drip(40, 260, 212, 7)} fill={c.drip} />
      {/* yuqori qavat */}
      <path d="M75 140 V205 Q150 228 225 205 V140 Z" fill={c.tiers[0]} />
      <path d="M75 140 V205 Q150 228 225 205 V140 Z" fill="url(#tierShade)" />
      <ellipse cx="150" cy="140" rx="75" ry="15" fill={c.tiers[0]} />
      <ellipse cx="150" cy="140" rx="75" ry="15" fill="#fff" opacity=".08" />
      <path d={drip(75, 225, 142, 6)} fill={c.drip} />
      {/* bezak marjonlari */}
      {Array.from({ length: 11 }, (_, i) => <circle key={i} cx={50 + i * 20} cy={276 + Math.sin((i / 10) * Math.PI) * 10} r="4" fill={c.deco} />)}
      {Array.from({ length: 8 }, (_, i) => <circle key={`u${i}`} cx={85 + i * 19} cy={201 + Math.sin((i / 7) * Math.PI) * 7} r="3.2" fill={c.deco} />)}
      {/* shamlar */}
      {digits ? (
        digits.split('').map((ch, i) => {
          const w = 46;
          const x = 150 - (digits.length * w) / 2 + i * w + w / 2;
          return (
            <g key={i}>
              <text x={x} y="132" textAnchor="middle" fontSize="78" fontWeight="800" fontFamily="Montserrat, sans-serif" fill="#e8c36a" stroke="#a87b22" strokeWidth="2" paintOrder="stroke">{ch}</text>
              <line x1={x} y1="62" x2={x} y2="72" stroke="#333" strokeWidth="2" />
              {lit[i] && <Flame x={x} y={60} />}
            </g>
          );
        })
      ) : (
        Array.from({ length: n }, (_, i) => {
          const x = 150 - ((n - 1) * 22) / 2 + i * 22;
          return (
            <g key={i}>
              <rect x={x - 4} y="92" width="8" height="46" rx="2" fill={['#ff6b9a', '#4cc9f0', '#ffd166', '#8ac926'][i % 4]} />
              <rect x={x - 4} y="92" width="8" height="46" rx="2" fill="url(#tierShade)" />
              <line x1={x} y1="84" x2={x} y2="92" stroke="#333" strokeWidth="1.5" />
              {lit[i] && <Flame x={x} y={82} />}
            </g>
          );
        })
      )}
    </svg>
  );
}

function Flame({ x, y }: { x: number; y: number }) {
  return (
    <g className="flame" style={{ transformOrigin: `${x}px ${y}px` }}>
      <circle cx={x} cy={y - 8} r="26" fill="url(#glow)" />
      <path d={`M${x} ${y - 26} C ${x + 9} ${y - 12}, ${x + 8} ${y}, ${x} ${y + 2} C ${x - 8} ${y}, ${x - 9} ${y - 12}, ${x} ${y - 26} Z`} fill="url(#flame)" />
    </g>
  );
}

function drip(x1: number, x2: number, y: number, n: number) {
  const w = (x2 - x1) / n;
  let p = `M${x1} ${y - 4} `;
  for (let i = 0; i < n; i++) {
    const a = x1 + i * w;
    const len = 14 + ((i * 7) % 13);
    p += `L${a + w * 0.2} ${y} Q${a + w * 0.3} ${y + len} ${a + w * 0.45} ${y + len} Q${a + w * 0.6} ${y + len} ${a + w * 0.65} ${y} L${a + w} ${y - 2} `;
  }
  return `${p} L${x2} ${y - 8} Q${(x1 + x2) / 2} ${y - 14} ${x1} ${y - 8} Z`;
}

export function Cake({ card, next }: SceneProps) {
  const fx = useFX();
  const theme = themeById(card.theme);
  const age = card.data.age || 0;
  const digits = age > 0 && age < 100 ? String(age) : '';
  const count = digits ? digits.length : 5;
  const [lit, setLit] = useState<boolean[]>(() => Array(count).fill(true));
  const [mic, setMic] = useState<'off' | 'on' | 'denied'>('off');
  const stopMic = useRef<() => void>(() => {});
  const done = lit.every((l) => !l);

  const blowOne = () => {
    setLit((prev) => {
      const k = prev.findIndex((l) => l);
      if (k < 0) return prev;
      const n = [...prev]; n[k] = false;
      return n;
    });
    haptic.bump();
  };

  useEffect(() => {
    if (!done) return;
    stopMic.current();
    sfx('chime');
    haptic.ok();
    fx.current?.cannons();
    const t = setTimeout(() => fx.current?.cannons(), 900);
    return () => clearTimeout(t);
  }, [done, fx]);

  useEffect(() => () => stopMic.current(), []);

  const listen = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const ac = new AudioContext();
      const src = ac.createMediaStreamSource(stream);
      const an = ac.createAnalyser();
      an.fftSize = 512;
      src.connect(an);
      const buf = new Uint8Array(an.fftSize);
      let loud = 0;
      let raf = 0;
      const tick = () => {
        an.getByteTimeDomainData(buf);
        let sum = 0;
        for (const v of buf) sum += (v - 128) ** 2;
        const rms = Math.sqrt(sum / buf.length);
        loud = rms > 22 ? loud + 1 : Math.max(0, loud - 1);
        if (loud > 6) { loud = 0; blowOne(); }
        raf = requestAnimationFrame(tick);
      };
      tick();
      setMic('on');
      stopMic.current = () => { cancelAnimationFrame(raf); stream.getTracks().forEach((t) => t.stop()); ac.close(); setMic('off'); };
    } catch {
      setMic('denied');
    }
  };

  return (
    <div className="scene center">
      <AnimatePresence mode="wait">
        <motion.div key={String(done)} className="scene-title" initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0 }}>
          <h2>{done ? 'Tilagingiz ushalsin!' : 'Tilak tilang va shamlarni puflang'}</h2>
        </motion.div>
      </AnimatePresence>
      <motion.div className="cake-wrap" initial={{ y: 120, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 70, damping: 13 }}
        onClick={() => !done && blowOne()}>
        <CakeSVG kind={theme.cake || 'choco'} digits={digits} lit={lit} />
      </motion.div>
      {!done && (
        <div className="cake-actions">
          {mic === 'on'
            ? <div className="mic-live"><Fa icon={I.faMicrophone} className="mic-dot-ico" /> Telefonga puflang…</div>
            : <button className="btn light" onClick={listen}><Fa icon={I.faWind} /> Telefonga puflab o'chiraman</button>}
          {mic === 'denied' && <div className="hint">Mikrofon ruxsati yo'q — shamni barmog'ingiz bilan bosing</div>}
          {mic !== 'denied' && <div className="hint">yoki shamlarni bosing</div>}
        </div>
      )}
      {done && <NextBtn onClick={next} delay={1.2} />}
    </div>
  );
}
