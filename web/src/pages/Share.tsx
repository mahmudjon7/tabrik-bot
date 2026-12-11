import { useEffect, useState } from 'react';
import { Fa, I } from '../components/Icon';
import { motion } from 'motion/react';
import { api, cardLink } from '../lib/api';
import { haptic, openLink, tg } from '../lib/tg';
import type { Kind } from '../data/themes';

export async function shareCard(id: string, kind: Kind, mode: 'c' | 'w' = 'c') {
  haptic.tap();
  // 1) Telegram shareMessage: rasmli karta, chat tanlash oynasi (inline rejimsiz ham ishlaydi)
  if (mode === 'c' && tg?.shareMessage && tg.isVersionAtLeast?.('8.0')) {
    try {
      const { id: pid } = await api.prepare(id);
      tg.shareMessage(pid);
      return;
    } catch { /* pastdagi usullarga o'tamiz */ }
  }
  const cfg = await api.config().catch(() => ({ bot: '', inline: false }));
  // Inline rejim yoqilgan bo'lsa — foydalanuvchi chatni tanlaydi, tabrik tugmasi bilan joylanadi.
  // Aks holda oddiy Telegram "ulashish" oynasi (havola bilan).
  if (mode === 'c' && cfg.bot && cfg.inline && tg?.switchInlineQuery && tg.isVersionAtLeast?.('6.7')) {
    tg.switchInlineQuery(id, ['users', 'groups', 'channels']);
    return;
  }
  const link = await cardLink(id, mode);
  const text = mode === 'w'
    ? 'Do\'stimiz uchun tabrik tayyorlayapmiz — o\'z tilagingizni qo\'shing! 🎈'
    : kind === 'wedding' ? 'Sizni to\'yimizga taklif qilamiz! 💌' : 'Sizga tabrik bor! 🎁 Ochib ko\'ring';
  openLink(`https://t.me/share/url?url=${encodeURIComponent(link)}&text=${encodeURIComponent(text)}`);
}

export function CopyBtn({ id, mode = 'c' }: { id: string; mode?: 'c' | 'w' }) {
  const [ok, setOk] = useState(false);
  return (
    <button className="btn light" onClick={async () => {
      const link = await cardLink(id, mode);
      await navigator.clipboard?.writeText(link).catch(() => {});
      haptic.ok(); setOk(true); setTimeout(() => setOk(false), 1600);
    }}>{ok ? <><Fa icon={I.faCheck} /> Nusxalandi</> : <><Fa icon={I.faLink} /> Havolani nusxalash</>}</button>
  );
}

export function Share({ id, kind, collect, onDone }: { id: string; kind: Kind; collect: boolean; onDone: () => void }) {
  const [link, setLink] = useState('');
  useEffect(() => { cardLink(id).then(setLink); }, [id]);
  return (
    <div className="page share">
      <motion.div className="seal-big" initial={{ scale: 3, opacity: 0, rotate: -30 }} animate={{ scale: 1, opacity: 1, rotate: 0 }} transition={{ type: 'spring', stiffness: 160, damping: 12 }}>
        <span><Fa icon={I.faCheck} /></span>
      </motion.div>
      <h1>Muhrlandi!</h1>
      <p className="muted">{kind === 'wedding' ? 'Taklifnoma tayyor. Endi mehmonlarga yuboring.' : 'Tabrik tayyor. Endi uni egasiga yuboring.'}</p>
      <div className="share-btns">
        <button className="btn primary wide" onClick={() => shareCard(id, kind)}><Fa icon={I.faPaperPlane} /> Telegram'da yuborish</button>
        <CopyBtn id={id} />
        {collect && (
          <div className="collect-box">
            <b><Fa icon={I.faUsers} /> Do'stlardan tilak yig'ing</b>
            <p>Bu havolani umumiy guruhga tashlang — har kim tilak yozadi, hammasi sharlarga joylanadi. Tabrik egasi bundan bexabar qoladi.</p>
            <button className="btn light wide" onClick={() => shareCard(id, kind, 'w')}>Do'stlarga tilak havolasini yuborish</button>
          </div>
        )}
      </div>
      {link && <div className="link-preview">{link}</div>}
      <button className="btn ghost" onClick={onDone}><Fa icon={I.faListUl} /> Mening tabriklarim</button>
    </div>
  );
}
