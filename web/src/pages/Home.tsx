import { useState } from 'react';
import { Fa, I } from '../components/Icon';
import { motion, AnimatePresence } from 'motion/react';
import { HOLIDAYS, KINDS, THEMES, type Kind } from '../data/themes';
import { haptic } from '../lib/tg';
import { ThemeThumb } from './Editor';
import { Viewer } from './Viewer';
import type { View } from '../scenes/common';
import { HOLIDAY_STICKER, KIND_STICKER, Sticker } from '../components/Sticker';

const DEMO: View = {
  kind: 'birthday', theme: 'bd-curtain', wishList: [{ name: 'Aziza', text: 'Har kuning bugungidek quvnoq o\'tsin!' }, { name: 'Bekzod', text: 'Orzularing ushalsin, do\'stim!' }],
  data: {
    sub: '', to: 'Saloom', from: 'Mahmudjon', age: 22, text: 'Tug\'ilgan kuningiz bilan! Bugun siz uchun eng yorqin kun bo\'lsin — kulgi, iliqlik va quvonchga to\'la.',
    wishes: ['Mustahkam sog\'liq', 'Cheksiz baxt', 'Orzularingiz ushalsin'], gift: 'Sizga 2 ta kino chiptasi! Shanba, soat 19:00', music: '', scenes: [], collect: false, photos: [],
  },
};

export function Home({ go }: { go: (kind: Kind, sub?: string) => void; }) {
  const [holidays, setHolidays] = useState(false);
  const [demo, setDemo] = useState(false);
  if (demo) return <Viewer card={DEMO} preview onClose={() => setDemo(false)} />;
  const pick = (k: Kind) => {
    haptic.tap();
    if (k === 'holiday') setHolidays(true);
    else go(k);
  };
  return (
    <div className="page home">
      <header className="hero">
        <Sticker name="popper" size={70} className="hero-st l" />
        <Sticker name="gift" size={62} className="hero-st r" />
        <motion.div className="logo" initial={{ scale: 0.8, opacity: 0 }} animate={{ scale: 1, opacity: 1 }}>Tabrik</motion.div>
        <p>Sevimli insonlaringiz uchun interaktiv tabriklar. Konvert, sham puflash, sovg'a, mushakbozlik — hammasi bepul.</p>
        <button className="btn light" onClick={() => { haptic.tap(); setDemo(true); }}><Fa icon={I.faPlay} /> Namunani ko'rish</button>
      </header>

      <section className="kinds">
        {(Object.keys(KINDS) as Kind[]).map((k, i) => (
          <motion.button key={k} className={`kind-card k-${k}`} onClick={() => pick(k)} initial={{ y: 20, opacity: 0 }} animate={{ y: 0, opacity: 1 }} transition={{ delay: 0.1 + i * 0.08 }}>
            <Sticker name={KIND_STICKER[k]} size={58} className="kind-ico" />
            <span className="kind-txt"><b>{KINDS[k].title}</b><small>{KINDS[k].hint}</small></span>
            <span className="kind-n">{THEMES.filter((t) => t.kinds.includes(k)).length} dizayn →</span>
          </motion.button>
        ))}
      </section>

      <section>
        <h3 className="sec-title">Dizaynlar galereyasi</h3>
        <div className="gallery">
          {THEMES.filter((_, i) => i % 3 === 0).map((t) => <ThemeThumb key={t.id} t={t} label={t.name} onClick={() => go(t.kinds[0], t.subs?.[0])} />)}
        </div>
      </section>

      <AnimatePresence>
        {holidays && (
          <motion.div className="sheet-bg" initial={{ opacity: 0 }} animate={{ opacity: 1 }} exit={{ opacity: 0 }} onClick={() => setHolidays(false)}>
            <motion.div className="sheet" initial={{ y: 400 }} animate={{ y: 0 }} exit={{ y: 400 }} transition={{ type: 'spring', damping: 24, stiffness: 260 }} onClick={(e) => e.stopPropagation()}>
              <div className="sheet-grip" />
              <h3>Qaysi bayram?</h3>
              <div className="hol-grid">
                {Object.entries(HOLIDAYS).map(([id, h]) => (
                  <button key={id} className="hol" onClick={() => { haptic.tap(); go('holiday', id); }}>
                    <Sticker name={HOLIDAY_STICKER[id]} size={48} />{h.title}
                  </button>
                ))}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
