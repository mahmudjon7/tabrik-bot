import { useEffect, useState } from 'react';
import { Fa, I } from '../components/Icon';
import { api, type AdminStats } from '../lib/api';

const fmt = (ms: number) => {
  const d = new Date(ms);
  const p = (n: number) => String(n).padStart(2, '0');
  return `${p(d.getDate())}.${p(d.getMonth() + 1)} ${p(d.getHours())}:${p(d.getMinutes())}`;
};

// Admin panel: foydalanuvchilar soni va faollik (faqat .env dagi ADMIN_IDS uchun)
export function Admin() {
  const [s, setS] = useState<AdminStats | null>(null);
  const [err, setErr] = useState(false);
  const load = () => { setErr(false); api.adminStats().then(setS).catch(() => setErr(true)); };
  useEffect(load, []);

  if (err) return <div className="page center-page"><div className="big-ico"><Fa icon={I.faLock} /></div><p>Bu sahifa faqat adminlar uchun.</p></div>;
  if (!s) return <div className="page"><div className="loader" /></div>;
  const max = Math.max(1, ...s.days.map((d) => d.users));
  const tiles: [string, number, string, typeof I.faUsers][] = [
    ['Foydalanuvchilar', s.users, `bugun +${s.usersToday} · 7 kun +${s.usersWeek}`, I.faUsers],
    ['Faol', s.activeToday, `bugun · 7 kunda ${s.activeWeek}`, I.faBolt],
    ['Tabriklar', s.cards, `bugun +${s.cardsToday} · ochilgan ${s.opened}`, I.faGift],
    ['Javoblar', s.replies, `tilaklar ${s.wishes} · mehmonlar ${s.guests}`, I.faComments],
  ];
  return (
    <div className="page admin">
      <div className="admin-head">
        <h1><Fa icon={I.faChartColumn} /> Admin panel</h1>
        <button className="btn light" onClick={load}><Fa icon={I.faRotate} /> Yangilash</button>
      </div>
      <div className="admin-tiles">
        {tiles.map(([t, n, sub, ic]) => (
          <div key={t} className="admin-tile"><span className="at-ico"><Fa icon={ic} /></span><b>{n}</b><em>{t}</em><small>{sub}</small></div>
        ))}
      </div>

      <h3 className="sec-title"><Fa icon={I.faChartLine} /> Yangi foydalanuvchilar (14 kun)</h3>
      <div className="admin-chart">
        {s.days.map((d) => (
          <div key={d.day} className="ac-col" title={`${d.day}: ${d.users} foydalanuvchi, ${d.cards} tabrik`}>
            <span className="ac-n">{d.users || ''}</span>
            <i style={{ height: `${(d.users / max) * 100}%` }} />
            <small>{d.day.slice(3)}</small>
          </div>
        ))}
      </div>

      <h3 className="sec-title"><Fa icon={I.faLayerGroup} /> Tabrik turlari</h3>
      <div className="admin-kinds">
        <span><Fa icon={I.faEnvelopeOpenText} /> Taklifnoma <b>{s.byKind.invite || 0}</b></span>
        <span><Fa icon={I.faCakeCandles} /> Tug'ilgan kun <b>{s.byKind.birthday || 0}</b></span>
        <span><Fa icon={I.faRing} /> To'y <b>{s.byKind.wedding || 0}</b></span>
        <span><Fa icon={I.faWandMagicSparkles} /> Bayram <b>{s.byKind.holiday || 0}</b></span>
      </div>

      <h3 className="sec-title"><Fa icon={I.faUserClock} /> Oxirgi faol foydalanuvchilar</h3>
      <div className="admin-users">
        {s.recent.length === 0 && <p className="muted">Hali hech kim yo'q.</p>}
        {s.recent.map((u) => (
          <div key={u.id} className="au-row">
            <div className="au-name"><b>{u.name || 'Nomsiz'}</b><small>{u.username ? '@' + u.username : 'ID ' + u.id}</small></div>
            <div className="au-meta"><span><Fa icon={I.faGift} /> {u.cards}</span><small>{fmt(u.lastSeen)}</small></div>
          </div>
        ))}
      </div>
    </div>
  );
}
