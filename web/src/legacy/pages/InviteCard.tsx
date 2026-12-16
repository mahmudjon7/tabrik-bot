import { Fa, I } from '../components/Icon';
import { api, type Card } from '../lib/api';
import { confirmBox, haptic } from '../lib/tg';
import { ago } from './My';
import { CopyBtn, shareCard } from './Share';

// Taklifnoma egasi uchun: kim ochdi, kim keladi
export function InviteCard({ c, back }: { c: Card; back: () => void }) {
  if (!c.mine) { location.replace(`/invite?c=${c.id}`); return null; }
  const inv = (c.data as unknown as { invite: { names: string; eventTitle: string } }).invite;
  const rsvps = c.rsvps || [];
  const guests = rsvps.filter((r) => r.status === 'yes').reduce((s, r) => s + r.people, 0);
  const del = async () => {
    if (!(await confirmBox('Taklifnoma butunlay o\'chirilsinmi? Javoblar ham o\'chadi.'))) return;
    await api.del(c.id);
    haptic.ok();
    back();
  };
  return (
    <div className="page mycard">
      <div className="mc-head" style={{ background: 'linear-gradient(160deg, #6B2A35, #32121A)' }}>
        <div className="mc-kind">{inv.eventTitle}</div>
        <h2>{inv.names}</h2>
        <div className="mc-stats">
          <div><b>{c.openCount || 0}</b><span>marta ochildi</span></div>
          <div><b>{guests}</b><span>mehmon keladi</span></div>
          <div><b>{rsvps.length}</b><span>javob</span></div>
        </div>
      </div>
      <div className="mc-actions">
        <button className="btn primary" onClick={() => shareCard(c.id, 'wedding')}><Fa icon={I.faPaperPlane} /> Yuborish</button>
        <CopyBtn id={c.id} />
        <a className="btn light" href={`/invite?c=${c.id}`}><Fa icon={I.faEye} /> Ko'rish</a>
      </div>
      <section>
        <h3 className="sec-title"><Fa icon={I.faClipboardList} /> Mehmonlar ro'yxati</h3>
        {!rsvps.length && <p className="muted">Hali javob yo'q.</p>}
        {rsvps.map((r, i) => (
          <div key={i} className={`msg rsvp-${r.status}`}>
            <div className="msg-head"><b><Fa icon={r.status === 'yes' ? I.faCircleCheck : I.faCircleXmark} className={r.status === 'yes' ? 'ok-ico' : 'no-ico'} /> {r.name}</b><span>{r.status === 'yes' ? `${r.people} kishi` : 'kela olmaydi'}</span></div>
            {r.note && <p>«{r.note}»</p>}
          </div>
        ))}
      </section>
      {!!c.replies?.length && (
        <section>
          <h3 className="sec-title"><Fa icon={I.faComments} /> Javoblar</h3>
          {c.replies.map((r, i) => <div key={i} className="msg"><div className="msg-head"><b>{r.name}</b><span>{ago(r.created)}</span></div><p>{r.text}</p></div>)}
        </section>
      )}
      <button className="btn danger-ghost" onClick={del}><Fa icon={I.faTrashCan} /> O'chirish</button>
    </div>
  );
}
