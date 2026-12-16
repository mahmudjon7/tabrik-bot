import { useEffect, useState } from 'react';
import { Fa, I } from '../components/Icon';
import { motion } from 'motion/react';
import { useFX } from '../components/Stage';
import { haptic, myName, openLink } from '../lib/tg';
import { api } from '../lib/api';
import { links, parseCoords } from '../lib/geo';
import { NextBtn, Title, type SceneProps } from './common';
import { Sticker } from '../components/Sticker';

const MONTHS = ['yanvar', 'fevral', 'mart', 'aprel', 'may', 'iyun', 'iyul', 'avgust', 'sentabr', 'oktabr', 'noyabr', 'dekabr'];
const WEEKDAYS = ['yakshanba', 'dushanba', 'seshanba', 'chorshanba', 'payshanba', 'juma', 'shanba'];

export function parseDate(s?: string): Date | null {
  if (!s) return null;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function fmtDate(s?: string) {
  const d = parseDate(s);
  if (!d) return { day: '', month: '', year: '', week: '', time: '' };
  return {
    day: String(d.getDate()), month: MONTHS[d.getMonth()], year: String(d.getFullYear()),
    week: WEEKDAYS[d.getDay()], time: `${String(d.getHours()).padStart(2, '0')}:${String(d.getMinutes()).padStart(2, '0')}`,
  };
}

export function Invite({ card, next }: SceneProps) {
  const d = card.data;
  const f = fmtDate(d.date);
  const fx = useFX();
  useEffect(() => { const t = setTimeout(() => fx.current?.burst(innerWidth / 2, innerHeight * 0.3, 90, ['#e8c36a', '#fff1b8', '#ffffff']), 400); return () => clearTimeout(t); }, [fx]);
  return (
    <div className="scene center">
      <motion.div className="invite" initial={{ y: 60, opacity: 0, scale: 0.95 }} animate={{ y: 0, opacity: 1, scale: 1 }} transition={{ duration: 0.9, ease: [0.2, 0.8, 0.2, 1] }}>
        <Sticker name="ring" size={64} className="corner-st r" />
        {d.hosts && <div className="inv-hosts">{d.hosts}</div>}
        <div className="eyebrow">Nikoh to'yi taklifnomasi</div>
        <div className="inv-names">
          <motion.span initial={{ opacity: 0, x: -30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.5 }}>{d.groom}</motion.span>
          <motion.i initial={{ scale: 0 }} animate={{ scale: 1 }} transition={{ delay: 0.9, type: 'spring' }}>&</motion.i>
          <motion.span initial={{ opacity: 0, x: 30 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.7 }}>{d.bride}</motion.span>
        </div>
        <div className="ornament"><span /><i>❦</i><span /></div>
        <p className="inv-text">{d.text}</p>
        {f.day && (
          <div className="inv-date">
            <div><small>{f.week}</small></div>
            <div className="inv-day"><span>{f.month}</span><b>{f.day}</b><span>{f.year}</span></div>
            <div><small>soat {f.time}</small></div>
          </div>
        )}
        {d.venue && <div className="inv-venue"><Fa icon={I.faLocationDot} /> {d.venue}</div>}
      </motion.div>
      <NextBtn onClick={next} delay={1.4} />
    </div>
  );
}

export function Countdown({ card, next }: SceneProps) {
  const target = parseDate(card.data.date)?.getTime() || 0;
  const [now, setNow] = useState(Date.now());
  useEffect(() => { const i = setInterval(() => setNow(Date.now()), 1000); return () => clearInterval(i); }, []);
  const s = Math.max(0, Math.floor((target - now) / 1000));
  const parts = [[Math.floor(s / 86400), 'kun'], [Math.floor(s / 3600) % 24, 'soat'], [Math.floor(s / 60) % 60, 'daqiqa'], [s % 60, 'soniya']] as const;
  const f = fmtDate(card.data.date);
  return (
    <div className="scene center">
      <Title small={target > now ? 'To\'ygacha qoldi' : 'Bugun — o\'sha kun!'}>{f.day} {f.month}</Title>
      <div className="countdown big">
        {parts.map(([v, l]) => (
          <motion.div key={l} className="cd-cell" initial={{ rotateX: 90 }} animate={{ rotateX: 0 }}>
            <b key={v}>{String(v).padStart(2, '0')}</b><span>{l}</span>
          </motion.div>
        ))}
      </div>
      <button className="btn light" onClick={() => downloadICS(card.data)}><Fa icon={I.faCalendarPlus} /> Kalendarga qo'shish</button>
      <NextBtn onClick={next} />
    </div>
  );
}

function downloadICS(d: SceneProps['card']['data']) {
  const start = parseDate(d.date);
  if (!start) return;
  const end = new Date(start.getTime() + 4 * 3600e3);
  const z = (x: Date) => x.toISOString().replace(/[-:]/g, '').replace(/\.\d+/, '');
  const ics = ['BEGIN:VCALENDAR', 'VERSION:2.0', 'PRODID:-//Tabrik//UZ', 'BEGIN:VEVENT', `UID:${Date.now()}@tabrik`, `DTSTAMP:${z(new Date())}`,
    `DTSTART:${z(start)}`, `DTEND:${z(end)}`, `SUMMARY:${d.groom} & ${d.bride} to'yi`, `LOCATION:${[d.venue, d.address].filter(Boolean).join(', ')}`,
    'BEGIN:VALARM', 'TRIGGER:-PT3H', 'ACTION:DISPLAY', 'DESCRIPTION:To\'y', 'END:VALARM', 'END:VEVENT', 'END:VCALENDAR'].join('\r\n');
  const a = document.createElement('a');
  a.href = URL.createObjectURL(new Blob([ics], { type: 'text/calendar' }));
  a.download = 'toy.ics';
  a.click();
}

export function Venue({ card, next }: SceneProps) {
  const d = card.data;
  const q = [d.venue, d.address].filter(Boolean).join(', ');
  const pt = parseCoords(d.map);
  const go = (url: string) => { haptic.tap(); openLink(url); };
  return (
    <div className="scene center">
      <Title small="Manzil">{d.venue || 'To\'yxona'}</Title>
      <motion.div className="paper-card venue-card" initial={{ y: 30, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        {pt ? <iframe className="map-mini" src={links.embed(pt)} title="Xarita" loading="lazy" /> : <div className="venue-pin"><Fa icon={I.faLocationDot} /></div>}
        {d.address && <p>{d.address}</p>}
        <div className="venue-btns">
          {pt ? (
            <>
              <button className="btn primary" onClick={() => go(links.yandexRoute(pt))}><Fa icon={I.faDiamondTurnRight} /> Yo'l ko'rsatish (Yandex)</button>
              <button className="btn light" onClick={() => go(links.googleRoute(pt))}><Fa icon={I.faDiamondTurnRight} /> Google xaritada yo'l</button>
            </>
          ) : d.map ? (
            <>
              <button className="btn primary" onClick={() => go(d.map!)}><Fa icon={I.faMapLocationDot} /> Xaritada ochish</button>
              {q && <button className="btn light" onClick={() => go(links.googleSearch(q))}>Google xaritada qidirish</button>}
            </>
          ) : (
            <>
              <button className="btn primary" onClick={() => go(links.yandexSearch(q))}><Fa icon={I.faMapLocationDot} /> Yandex xaritada ochish</button>
              <button className="btn light" onClick={() => go(links.googleSearch(q))}>Google xaritada ochish</button>
            </>
          )}
        </div>
      </motion.div>
      <NextBtn onClick={next} />
    </div>
  );
}

export function RsvpScene({ card, preview }: SceneProps) {
  const fx = useFX();
  const [name, setName] = useState(myName());
  const [status, setStatus] = useState<'yes' | 'no'>('yes');
  const [people, setPeople] = useState(1);
  const [note, setNote] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  const send = async () => {
    if (!name.trim()) return;
    setBusy(true);
    try {
      if (!preview && card.id) await api.rsvp(card.id, { name, status, people, note });
      setSent(true);
      haptic.ok();
      if (status === 'yes') fx.current?.cannons();
    } catch { alert('Yuborilmadi, qayta urinib ko\'ring'); }
    setBusy(false);
  };
  const wall = card.guestWishes || [];
  if (sent) {
    return (
      <div className="scene center">
        <motion.div className="paper-card" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>
          <Sticker name={status === 'yes' ? 'glasses' : 'dove'} size={96} className="hero-sticker" />
          <h3>{status === 'yes' ? 'Sizni kutamiz!' : 'Rahmat, xabar berdingiz'}</h3>
          <p className="muted">Javobingiz {card.data.groom} va {card.data.bride}ga yetkazildi.</p>
          <a className="btn primary" href="/?h=1"><Fa icon={I.faRing} /> Men ham taklifnoma tayyorlayman</a>
        </motion.div>
      </div>
    );
  }
  return (
    <div className="scene">
      <motion.div className="paper-card" initial={{ y: 40, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
        <div className="eyebrow">Javobingiz</div>
        <h3>Tashrif buyurasizmi?</h3>
        <input placeholder="Ismingiz" value={name} onChange={(e) => setName(e.target.value)} maxLength={60} />
        <div className="seg">
          <button className={status === 'yes' ? 'on' : ''} onClick={() => setStatus('yes')}><Fa icon={I.faCircleCheck} /> Albatta kelaman</button>
          <button className={status === 'no' ? 'on' : ''} onClick={() => setStatus('no')}><Fa icon={I.faCircleXmark} /> Kela olmayman</button>
        </div>
        {status === 'yes' && (
          <div className="stepper">
            <span>Necha kishi?</span>
            <button onClick={() => setPeople((p) => Math.max(1, p - 1))}><Fa icon={I.faMinus} /></button>
            <b>{people}</b>
            <button onClick={() => setPeople((p) => Math.min(20, p + 1))}><Fa icon={I.faPlus} /></button>
          </div>
        )}
        <textarea placeholder="Yoshlarga tilagingiz (ixtiyoriy)" value={note} onChange={(e) => setNote(e.target.value)} rows={2} maxLength={300} />
        <button className="btn primary wide" disabled={busy || !name.trim()} onClick={send}>{busy ? 'Yuborilmoqda…' : 'Yuborish'}</button>
      </motion.div>
      {wall.length > 0 && (
        <div className="wall">
          <div className="eyebrow light">Mehmonlar tilaklari</div>
          {wall.slice(-12).reverse().map((w, i) => (
            <motion.div key={i} className="wall-item" initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.05 }}>
              <p>{w.text}</p><span>— {w.name}</span>
            </motion.div>
          ))}
        </div>
      )}
    </div>
  );
}
