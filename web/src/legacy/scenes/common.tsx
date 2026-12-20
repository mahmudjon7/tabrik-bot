import { useEffect, useRef, useState } from 'react';
import { Fa, I } from '../components/Icon';
import { motion, AnimatePresence } from 'motion/react';
import { useFX } from '../components/Stage';
import { haptic } from '../lib/tg';
import { sfx } from '../lib/music';
import { api, type CardData, type Wish } from '../lib/api';
import { HOLIDAYS, REPLY_CHIPS, type Kind } from '../data/themes';
import { Balloon3D, HOLIDAY_STICKER, Sticker } from '../components/Sticker';

export type View = { id?: string; kind: Kind; theme: string; data: CardData; wishList: Wish[]; guestWishes?: Wish[]; mine?: boolean };
export type SceneProps = { card: View; next: () => void; preview?: boolean; onBegin?: () => void };

export function Title({ children, small }: { children: React.ReactNode; small?: string }) {
  return (
    <motion.div className="scene-title" initial={{ opacity: 0, y: -14 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.15 }}>
      {small && <div className="eyebrow">{small}</div>}
      <h2>{children}</h2>
    </motion.div>
  );
}

export function NextBtn({ onClick, children = 'Davom etish →', delay = 0.6 }: { onClick: () => void; children?: React.ReactNode; delay?: number }) {
  return (
    <motion.button className="btn primary next" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} transition={{ delay }} onClick={() => { haptic.tap(); onClick(); }}>
      {children}
    </motion.button>
  );
}

// ---------- Konvert ----------
export function Envelope({ card, next, onBegin }: SceneProps) {
  const [open, setOpen] = useState(false);
  const fx = useFX();
  const name = card.kind === 'wedding' ? `${card.data.groom || ''} & ${card.data.bride || ''}` : card.data.to;
  const initials = card.kind === 'wedding'
    ? `${(card.data.groom || ' ')[0]}${(card.data.bride || ' ')[0]}`.toUpperCase()
    : (card.data.from || '♥')[0].toUpperCase();
  const tap = () => {
    if (open) return;
    onBegin?.();
    setOpen(true);
    haptic.heavy();
    sfx('whoosh');
    setTimeout(() => { sfx('chime'); fx.current?.burst(innerWidth / 2, innerHeight * 0.45, 140); }, 650);
    setTimeout(next, 1900);
  };
  return (
    <div className="scene center">
      <motion.div className="eyebrow light" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        {card.kind === 'wedding' ? 'Sizga taklifnoma keldi' : 'Sizga tabrik keldi'}
      </motion.div>
      <motion.div className={`envelope${open ? ' open' : ''}`} onClick={tap} initial={{ scale: 0.6, opacity: 0, rotate: -6 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 120, damping: 12 }}>
        <div className="env-back" />
        <div className="env-letter">
          <Sticker name={card.kind === 'wedding' ? 'ring' : card.kind === 'holiday' ? HOLIDAY_STICKER[card.data.sub] || 'sparkles' : 'gift'} size={74} className="env-letter-inner" />
        </div>
        <div className="env-front" />
        <div className="env-flap" />
        <div className="seal">
          <span>{initials}</span>
        </div>
      </motion.div>
      <motion.div className="env-name" initial={{ opacity: 0 }} animate={{ opacity: open ? 0 : 1 }} transition={{ delay: 0.4 }}>
        {name}
      </motion.div>
      {!open && <div className="hint pulse">Muhrni bosib oching</div>}
    </div>
  );
}

// ---------- Qulf (vaqti kelmagan) ----------
export function Locked({ until, onDone }: { until: number; onDone: () => void }) {
  const [t, setT] = useState(until - Date.now());
  useEffect(() => {
    const i = setInterval(() => {
      const left = until - Date.now();
      setT(left);
      if (left <= 0) { clearInterval(i); onDone(); }
    }, 1000);
    return () => clearInterval(i);
  }, [until, onDone]);
  const s = Math.max(0, Math.floor(t / 1000));
  const parts = [[Math.floor(s / 86400), 'kun'], [Math.floor(s / 3600) % 24, 'soat'], [Math.floor(s / 60) % 60, 'daqiqa'], [s % 60, 'soniya']] as const;
  return (
    <div className="scene center">
      <Sticker name="gift" size={120} className="hero-sticker wobble" />
      <Title small="Sabr qiling">Tabrik hali yopiq</Title>
      <p className="muted-light">U belgilangan vaqtda o'zi ochiladi</p>
      <div className="countdown">
        {parts.map(([v, l]) => (
          <div key={l} className="cd-cell"><b>{String(v).padStart(2, '0')}</b><span>{l}</span></div>
        ))}
      </div>
    </div>
  );
}

// ---------- Rasmlar ----------
export function Photos({ card, next }: SceneProps) {
  const photos = card.data.photos;
  const [i, setI] = useState(0);
  const last = i >= photos.length - 1;
  return (
    <div className="scene center">
      <Title small="Esdalik">Eng yaxshi lahzalar</Title>
      <div className="polaroids" onClick={() => { haptic.tap(); setI((v) => (v + 1) % photos.length); }}>
        <AnimatePresence initial={false}>
          {photos.map((p, k) => k >= i && k < i + 3 && (
            <motion.div key={p} className="polaroid"
              style={{ zIndex: 10 - (k - i) }}
              initial={{ scale: 0.8, opacity: 0, rotate: 0 }}
              animate={{ scale: 1 - (k - i) * 0.04, opacity: 1, rotate: k === i ? -2 : (k % 2 ? 5 : -6), y: (k - i) * 8 }}
              exit={{ x: 400, rotate: 25, opacity: 0, transition: { duration: 0.45 } }}>
              <img src={p} alt="" draggable={false} />
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
      <div className="dots">{photos.map((_, k) => <span key={k} className={k === i ? 'on' : ''} />)}</div>
      {last ? <NextBtn onClick={next} /> : <div className="hint">Keyingisi uchun rasmni bosing</div>}
    </div>
  );
}

// ---------- Tilakli sharlar ----------
export function Balloons({ card, next }: SceneProps) {
  const fx = useFX();
  const items: Wish[] = [
    ...card.data.wishes.map((w) => ({ name: card.data.from || '', text: w })),
    ...card.wishList,
  ].slice(0, 14);
  const [popped, setPopped] = useState<number[]>([]);
  const [shown, setShown] = useState<Wish | null>(null);
  const colors = ['#ff3b6b', '#3aa0ff', '#5cc94a', '#a66bff', '#ff8a3d', '#ff5fd2', '#20c9b8'];
  const pop = (k: number, e: React.MouseEvent) => {
    if (popped.includes(k)) return;
    sfx('pop');
    haptic.bump();
    fx.current?.burst(e.clientX, e.clientY, 40, [colors[k % colors.length], '#fff']);
    setPopped((p) => [...p, k]);
    setShown(items[k]);
  };
  const all = items.length > 0 && popped.length === items.length;
  useEffect(() => { if (all) setTimeout(() => fx.current?.cannons(), 400); }, [all, fx]);
  if (!items.length) {
    return <div className="scene center"><Title>Tilaklar</Title><NextBtn onClick={next} /></div>;
  }
  return (
    <div className="scene">
      <Title small={`${popped.length} / ${items.length} shar yorildi`}>Sharlarni yoring — ichida tilaklar bor!</Title>
      <div className="balloon-field">
        {items.map((w, k) => (
          <motion.button key={k} className={`wish-balloon${popped.includes(k) ? ' popped' : ''}`}
            style={{ left: `${2 + ((k * 37) % 72)}%`, '--c': colors[k % colors.length] } as React.CSSProperties}
            initial={{ y: 500 }} animate={{ y: [(k % 4) * 40 + 30, (k % 4) * 40 + 10, (k % 4) * 40 + 30] }}
            transition={{ y: { duration: 4 + (k % 3), repeat: Infinity, ease: 'easeInOut', delay: k * 0.15 } }}
            onClick={(e) => pop(k, e)}>
            <Balloon3D color={colors[k % colors.length]} size={116} />
            {w.name && <span className="wb-name">{w.name.split(' ')[0]}</span>}
          </motion.button>
        ))}
      </div>
      <AnimatePresence>
        {shown && (
          <motion.div className="wish-pop" initial={{ scale: 0.5, opacity: 0 }} animate={{ scale: 1, opacity: 1 }} exit={{ scale: 0.8, opacity: 0 }} onClick={() => setShown(null)}>
            <div className="wish-pop-card">
              <div className="wish-quote">“</div>
              <p>{shown.text}</p>
              {shown.name && <div className="sign">— {shown.name}</div>}
              <div className="hint dark">Yopish uchun bosing</div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>
      {all && !shown && <NextBtn onClick={next} delay={0.3} />}
      {!all && <button className="btn ghost skip" onClick={next}>O'tkazib yuborish</button>}
    </div>
  );
}

// ---------- Sovg'a (quti + qirib ochiladigan karta) ----------
export function Gift({ card, next }: SceneProps) {
  const fx = useFX();
  const [taps, setTaps] = useState(0);
  const [revealed, setRevealed] = useState(false);
  const opened = taps >= 3;
  const tap = () => {
    if (opened) return;
    haptic.bump();
    const n = taps + 1;
    setTaps(n);
    if (n >= 3) { sfx('pop'); haptic.heavy(); setTimeout(() => fx.current?.burst(innerWidth / 2, innerHeight * 0.45, 160), 250); }
  };
  return (
    <div className="scene center">
      <Title small="Siz uchun">{opened ? 'Qirib oching!' : 'Sovg\'ani ochish uchun 3 marta bosing'}</Title>
      {!opened ? (
        <div className="gift-stage" onClick={tap}>
          <div className="rays" />
          <div className="gift-glow" />
          <motion.div className="giftbox3d" animate={{ rotate: taps ? [0, -10, 10, -6, 6, 0] : [0, -2, 2, 0], scale: 1 + taps * 0.08, y: taps ? [0, -18, 0] : [0, -8, 0] }}
            transition={taps ? { duration: 0.5 } : { duration: 2.4, repeat: Infinity, ease: 'easeInOut' }} key={taps}>
            <Sticker name="gift" size={210} />
          </motion.div>
          <div className="gift-taps">{[0, 1, 2].map((k) => <span key={k} className={k < taps ? 'on' : ''} />)}</div>
        </div>
      ) : (
        <Scratch text={card.data.gift} onReveal={() => { setRevealed(true); sfx('chime'); haptic.ok(); fx.current?.cannons(); }} />
      )}
      {revealed && <NextBtn onClick={next} />}
    </div>
  );
}

function Scratch({ text, onReveal }: { text: string; onReveal: () => void }) {
  const ref = useRef<HTMLCanvasElement>(null);
  const done = useRef(false);
  useEffect(() => {
    const c = ref.current!;
    // offsetWidth animatsiya (scale) ta'sirisiz haqiqiy o'lchamni beradi
    const r = { width: c.offsetWidth, height: c.offsetHeight };
    c.width = r.width * 2; c.height = r.height * 2;
    const ctx = c.getContext('2d')!;
    ctx.scale(2, 2);
    const g = ctx.createLinearGradient(0, 0, r.width, r.height);
    g.addColorStop(0, '#c9a24a'); g.addColorStop(0.5, '#f6e08f'); g.addColorStop(1, '#b8862f');
    ctx.fillStyle = g;
    ctx.fillRect(0, 0, r.width, r.height);
    ctx.fillStyle = 'rgba(80,50,10,.55)';
    ctx.font = '600 16px Montserrat, sans-serif';
    ctx.textAlign = 'center';
    ctx.fillText('Barmog\'ingiz bilan qiring', r.width / 2, r.height / 2 + 5);
    ctx.globalCompositeOperation = 'destination-out';
    let last: [number, number] | null = null;
    let moves = 0;
    const scratch = (e: PointerEvent) => {
      const b = c.getBoundingClientRect();
      const k = c.offsetWidth / b.width;
      const x = (e.clientX - b.left) * k, y = (e.clientY - b.top) * k;
      ctx.lineWidth = 38; ctx.lineCap = 'round';
      ctx.beginPath();
      ctx.moveTo(...(last || [x, y]));
      ctx.lineTo(x, y);
      ctx.stroke();
      last = [x, y];
      if (++moves % 12 === 0) { haptic.select(); check(); }
    };
    const check = () => {
      if (done.current) return;
      const d = ctx.getImageData(0, 0, c.width, c.height).data;
      let clear = 0;
      for (let i = 3; i < d.length; i += 64) if (d[i] === 0) clear++;
      if (clear / (d.length / 64) > 0.5) {
        done.current = true;
        c.style.transition = 'opacity .6s'; c.style.opacity = '0';
        onReveal();
      }
    };
    const down = (e: PointerEvent) => { last = null; c.setPointerCapture(e.pointerId); scratch(e); c.addEventListener('pointermove', scratch); };
    const up = () => { c.removeEventListener('pointermove', scratch); check(); };
    c.addEventListener('pointerdown', down);
    c.addEventListener('pointerup', up);
    return () => { c.removeEventListener('pointerdown', down); c.removeEventListener('pointerup', up); c.removeEventListener('pointermove', scratch); };
  }, [onReveal]);
  return (
    <motion.div className="scratch" initial={{ scale: 0.4, rotate: -10, opacity: 0 }} animate={{ scale: 1, rotate: 0, opacity: 1 }} transition={{ type: 'spring', stiffness: 140, damping: 12 }}>
      <div className="scratch-under">
        <Sticker name="heartgift" size={58} />
        <div className="eyebrow">Sizning sovg'angiz</div>
        <p>{text}</p>
      </div>
      <canvas ref={ref} />
    </motion.div>
  );
}

// Yuborgan odam o'zinikini ochganda javob maydoni o'rnida turadi
export function OwnNote({ what }: { what: string }) {
  return (
    <motion.div className="paper-card" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
      <div className="big-ico"><Fa icon={I.faEye} /></div>
      <h3>Bu siz yuborgan {what}</h3>
      <p className="muted">O'zingizga javob yoza olmaysiz. Bu yerda siz yuborgan odamlar javob yozadi.</p>
    </motion.div>
  );
}

// ---------- Javob ----------
export function ReplyScene({ card, preview }: SceneProps) {
  const [chips, setChips] = useState<string[]>([]);
  const [text, setText] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const fx = useFX();
  const send = async () => {
    if (!chips.length && !text.trim()) return;
    setBusy(true);
    try {
      if (!preview && card.id) await api.reply(card.id, { text, chips });
      setSent(true);
      haptic.ok();
      fx.current?.cannons();
    } catch { alert('Yuborilmadi, qayta urinib ko\'ring'); }
    setBusy(false);
  };
  if (card.mine) return <div className="scene center"><OwnNote what="tabrik" /></div>;
  if (sent) {
    return (
      <div className="scene center">
        <motion.div className="paper-card" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <Sticker name="letter" size={96} className="hero-sticker" />
          <h3>Javobingiz yuborildi!</h3>
          <p className="muted">{card.data.from || 'Jo\'natuvchi'} uni hozir Telegram'da o'qiydi.</p>
          <a className="btn primary" href="/?h=1"><Fa icon={I.faGift} /> Men ham tabrik yuboraman</a>
        </motion.div>
      </div>
    );
  }
  return (
    <div className="scene center">
      <motion.div className="paper-card" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <div className="eyebrow">Javob</div>
        <h3 className="script">{card.data.from || 'Jo\'natuvchi'} <small>uchun bir-ikki so'z</small></h3>
        <div className="chips">
          {REPLY_CHIPS.map(({ text: c, icon }) => (
            <button key={c} className={`chip${chips.includes(c) ? ' on' : ''}`} onClick={() => { haptic.select(); setChips((s) => (s.includes(c) ? s.filter((x) => x !== c) : [...s, c])); }}><Fa icon={icon} /> {c}</button>
          ))}
        </div>
        <textarea placeholder="Yoki o'zingiz yozing..." value={text} onChange={(e) => setText(e.target.value)} maxLength={800} rows={3} />
        <button className="btn primary wide" disabled={busy || (!chips.length && !text.trim())} onClick={send}>{busy ? 'Yuborilmoqda…' : <><Fa icon={I.faPaperPlane} /> Yuborish</>}</button>
      </motion.div>
    </div>
  );
}

// ---------- Bayram: mushakbozlik ----------
export function Show({ card, next }: SceneProps) {
  const fx = useFX();
  const [n, setN] = useState(0);
  const h = HOLIDAYS[card.data.sub];
  useEffect(() => {
    const t = [300, 900, 1500].map((d) => setTimeout(() => fx.current?.firework(), d));
    return () => t.forEach(clearTimeout);
  }, [fx]);
  return (
    <div className="scene center" onClick={(e) => { fx.current?.firework(e.clientX, e.clientY); haptic.tap(); setN((v) => v + 1); }}>
      <Title small="Osmonni bezang">{h?.greet || 'Bayramingiz muborak!'}</Title>
      <div className="hint">Ekranning istalgan joyini bosing — mushak otiladi</div>
      <div className="show-count">{n > 0 && `${n} ta mushak`}</div>
      {n >= 5 && <NextBtn onClick={next} delay={0} />}
    </div>
  );
}
