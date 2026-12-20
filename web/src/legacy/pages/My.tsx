import { useEffect, useState } from 'react';
import { Fa, I } from '../components/Icon';
import { HOLIDAY_STICKER, KIND_STICKER, Sticker } from '../components/Sticker';
import { motion } from 'motion/react';
import { api, type Card, type MyItem } from '../lib/api';
import { HOLIDAYS, KINDS, themeBg, themeById } from '../data/themes';
import { confirmBox, haptic } from '../lib/tg';
import { CopyBtn, shareCard } from './Share';
import { OwnNote } from '../scenes/common';
import { Viewer } from './Viewer';
import { InviteCard } from './InviteCard';

export const ago = (ms: number) => {
  const m = Math.floor((Date.now() - ms) / 60000);
  if (m < 1) return 'hozirgina';
  if (m < 60) return `${m} daqiqa oldin`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h} soat oldin`;
  return `${Math.floor(h / 24)} kun oldin`;
};

export function MyList({ open }: { open: (id: string) => void }) {
  const [items, setItems] = useState<MyItem[] | null>(null);
  useEffect(() => { api.my().then(setItems).catch(() => setItems([])); }, []);
  if (!items) return <div className="page"><div className="loader" /></div>;
  return (
    <div className="page my">
      <h2>Mening taklifnomalarim</h2>
      {!items.length && <div className="empty"><div className="big-ico"><Fa icon={I.faInbox} /></div><p>Hali taklifnoma yo'q. Birinchisini tayyorlang!</p><a className="btn primary" href="/?h=1"><Fa icon={I.faGift} /> Taklifnoma tayyorlash</a></div>}
      {items.map((c, i) => {
        const t = themeById(c.theme);
        const icon = c.kind === 'holiday' ? HOLIDAY_STICKER[c.sub] : KIND_STICKER[c.kind] || 'ring';
        return (
          <motion.button key={c.id} className="my-item" onClick={() => open(c.id)} initial={{ opacity: 0, y: 10 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: i * 0.04 }}>
            <span className="my-thumb" style={{ background: themeBg(t, true) }}><Sticker name={icon || 'gift'} size={36} /></span>
            <span className="my-txt">
              <b>{c.title}</b>
              <small>{c.openedAt ? <><Fa icon={I.faEye} /> Ochildi · {ago(c.openedAt)}</> : <><Fa icon={I.faEnvelope} /> Hali ochilmagan</>} · {ago(c.created)}</small>
            </span>
            <span className="my-badges">
              {c.counts.replies > 0 && <em><Fa icon={I.faComment} /> {c.counts.replies}</em>}
              {c.counts.wishes > 0 && <em><Fa icon={I.faStar} /> {c.counts.wishes}</em>}
              {c.counts.rsvps > 0 && <em><Fa icon={I.faUserCheck} /> {c.counts.guests}</em>}
            </span>
          </motion.button>
        );
      })}
    </div>
  );
}

export function MyCard({ id, edit, back }: { id: string; edit: (c: Card) => void; back: () => void }) {
  const [c, setC] = useState<Card | null>(null);
  const [err, setErr] = useState('');
  const [view, setView] = useState(false);
  useEffect(() => { api.card(id).then(setC).catch(() => setErr('Tabrik topilmadi')); }, [id]);
  if (err) return <div className="page"><p className="err">{err}</p></div>;
  if (!c) return <div className="page"><div className="loader" /></div>;
  if ((c.kind as string) === 'invite') return <InviteCard c={c} back={back} />;
  if (view) return <Viewer card={c} preview onClose={() => setView(false)} />;
  if (!c.mine) return <Viewer card={c} />;
  const d = c.data;
  const title = c.kind === 'wedding' ? `${d.groom} & ${d.bride}` : d.to;
  const yes = (c.rsvps || []).filter((r) => r.status === 'yes');
  const guests = yes.reduce((s, r) => s + r.people, 0);
  const del = async () => {
    if (!(await confirmBox('Tabrik butunlay o\'chirilsinmi? Javoblar ham o\'chadi.'))) return;
    await api.del(c.id);
    haptic.ok();
    back();
  };
  return (
    <div className="page mycard">
      <div className="mc-head" style={{ background: themeBg(themeById(c.theme), true) }}>
        <div className="mc-kind">{c.kind === 'holiday' ? HOLIDAYS[d.sub]?.title : KINDS[c.kind].title}</div>
        <h2>{title}</h2>
        <div className="mc-stats">
          <div><b>{c.openCount || 0}</b><span>marta ochildi</span></div>
          {c.kind === 'wedding'
            ? <><div><b>{guests}</b><span>mehmon keladi</span></div><div><b>{(c.rsvps || []).length}</b><span>javob</span></div></>
            : <><div><b>{(c.replies || []).length}</b><span>javob</span></div><div><b>{c.wishList.length}</b><span>do'st tilagi</span></div></>}
        </div>
      </div>

      <div className="mc-actions">
        <button className="btn primary" onClick={() => shareCard(c.id, c.kind)}><Fa icon={I.faPaperPlane} /> Yuborish</button>
        <CopyBtn id={c.id} />
        <button className="btn light" onClick={() => setView(true)}><Fa icon={I.faEye} /> Ko'rish</button>
        <button className="btn light" onClick={() => edit(c)}><Fa icon={I.faPen} /> Tahrirlash</button>
      </div>

      {d.collect && c.kind !== 'wedding' && (
        <div className="collect-box">
          <b><Fa icon={I.faUsers} /> Do'stlardan tilak yig'ish</b>
          <p>Havolani do'stlaringizga yuboring — tilaklari sharlarga joylanadi.</p>
          <button className="btn light wide" onClick={() => shareCard(c.id, c.kind, 'w')}>Tilak havolasini yuborish</button>
        </div>
      )}

      {!!c.replies?.length && (
        <section>
          <h3 className="sec-title"><Fa icon={I.faComments} /> Javoblar</h3>
          {c.replies.map((r, i) => (
            <div key={i} className="msg">
              <div className="msg-head"><b>{r.name}</b><span>{ago(r.created)}</span></div>
              {!!r.chips.length && <div className="chips small">{r.chips.map((x) => <span key={x} className="chip on">{x}</span>)}</div>}
              {r.text && <p>{r.text}</p>}
            </div>
          ))}
        </section>
      )}

      {c.kind === 'wedding' && (
        <section>
          <h3 className="sec-title"><Fa icon={I.faClipboardList} /> Mehmonlar ro'yxati</h3>
          {!c.rsvps?.length && <p className="muted">Hali javob yo'q.</p>}
          {c.rsvps?.map((r, i) => (
            <div key={i} className={`msg rsvp-${r.status}`}>
              <div className="msg-head"><b><Fa icon={r.status === 'yes' ? I.faCircleCheck : I.faCircleXmark} className={r.status === 'yes' ? 'ok-ico' : 'no-ico'} /> {r.name}</b><span>{r.status === 'yes' ? `${r.people} kishi` : 'kela olmaydi'}</span></div>
              {r.note && <p>«{r.note}»</p>}
            </div>
          ))}
        </section>
      )}

      {!!c.wishList.length && (
        <section>
          <h3 className="sec-title"><Fa icon={I.faStar} /> Do'stlar tilaklari</h3>
          {c.wishList.map((w, i) => <div key={i} className="msg"><div className="msg-head"><b>{w.name}</b></div><p>{w.text}</p></div>)}
        </section>
      )}

      <button className="btn danger-ghost" onClick={del}><Fa icon={I.faTrashCan} /> O'chirish</button>
    </div>
  );
}

export function WishForm({ id }: { id: string }) {
  const [c, setC] = useState<Card | null>(null);
  const [name, setName] = useState('');
  const [text, setText] = useState('');
  const [sent, setSent] = useState(false);
  const [busy, setBusy] = useState(false);
  useEffect(() => { api.card(id).then(setC).catch(() => {}); }, [id]);
  if (!c) return <div className="page"><div className="loader" /></div>;
  const t = themeById(c.theme);
  const send = async () => {
    setBusy(true);
    try { await api.wish(id, { name, text }); setSent(true); haptic.ok(); } catch { alert('Yuborilmadi'); }
    setBusy(false);
  };
  if (c.mine) return <div className="page wishform" style={{ background: themeBg(t) }}><OwnNote what="tabrik" /></div>;
  return (
    <div className="page wishform" style={{ background: themeBg(t) }}>
      <div className="paper-card">
        {sent ? (
          <>
            <div className="big-ico"><Fa icon={I.faCircleCheck} /></div>
            <h3>Tilagingiz sharga joylandi!</h3>
            <p className="muted">{c.data.to} tabrikni ochganda uni o'qiydi. Sir saqlang!</p>
            <a className="btn primary" href="/?h=1"><Fa icon={I.faGift} /> O'zim ham tabrik tayyorlayman</a>
          </>
        ) : (
          <>
            <div className="eyebrow">{c.data.from} tabrik tayyorlayapti</div>
            <h3><span className="script">{c.data.to}</span> uchun tilagingiz</h3>
            <p className="muted">Tilagingiz shar ichiga joylanadi — {c.data.to} uni yorib o'qiydi.</p>
            <input placeholder="Ismingiz" value={name} onChange={(e) => setName(e.target.value)} maxLength={40} />
            <textarea placeholder="Tilagingiz…" rows={4} value={text} onChange={(e) => setText(e.target.value)} maxLength={300} />
            <button className="btn primary wide" disabled={busy || !name.trim() || !text.trim()} onClick={send}><Fa icon={I.faPaperPlane} /> Sharga joylash</button>
          </>
        )}
      </div>
    </div>
  );
}
