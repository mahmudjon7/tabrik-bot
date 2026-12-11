import { useCallback, useEffect, useMemo, useState } from 'react';
import { Fa, I } from '../components/Icon';
import { AnimatePresence, motion } from 'motion/react';
import { Stage } from '../components/Stage';
import { SCENES, themeById } from '../data/themes';
import { play, stop } from '../lib/music';
import { api } from '../lib/api';
import { haptic } from '../lib/tg';
import { Balloons, Envelope, Gift, Locked, Photos, ReplyScene, Show, type View, type SceneProps } from '../scenes/common';
import { Cake, CardScene } from '../scenes/birthday';
import { Countdown, Invite, RsvpScene, Venue } from '../scenes/wedding';

const MAP: Record<string, (p: SceneProps) => React.ReactNode> = {
  envelope: Envelope, card: CardScene, photos: Photos, cake: Cake, balloons: Balloons, gift: Gift, reply: ReplyScene,
  show: Show, invite: Invite, countdown: Countdown, venue: Venue, rsvp: RsvpScene,
};

export function sceneList(card: View) {
  const all = SCENES[card.kind];
  const chosen = card.data.scenes?.length ? card.data.scenes : all.map((s) => s.id);
  return all.filter((s) => {
    if (s.needs === 'photos' && !card.data.photos.length) return false;
    if (s.needs === 'gift' && !card.data.gift) return false;
    if (s.id === 'countdown' && !card.data.date) return false;
    if (s.id === 'venue' && !card.data.venue && !card.data.address) return false;
    return s.fixed || chosen.includes(s.id);
  });
}

export function Viewer({ card, preview, onClose }: { card: View; preview?: boolean; onClose?: () => void }) {
  const theme = themeById(card.theme);
  const scenes = useMemo(() => sceneList(card), [card]);
  const [i, setI] = useState(0);
  const [visited, setVisited] = useState(1);
  const [music, setMusic] = useState(false);
  const [locked, setLocked] = useState(!preview && !!card.data.unlockAt && card.data.unlockAt > Date.now());
  const track = card.data.music || theme.music;

  useEffect(() => () => stop(), []);
  const begin = useCallback(() => {
    // Tabrik olgan odamda konvert ochilganda musiqa o'zi chalinadi; ko'rib chiqishda (preview) jim
    if (!preview && track !== 'none') { play(track); setMusic(true); }
    if (!preview && card.id) api.open(card.id).catch(() => {});
  }, [track, preview, card.id]);

  const next = useCallback(() => {
    setI((v) => {
      const n = Math.min(scenes.length - 1, v + 1);
      setVisited((m) => Math.max(m, n + 1));
      return n;
    });
  }, [scenes.length]);

  const toggleMusic = () => {
    haptic.tap();
    if (music) { stop(); setMusic(false); } else if (track !== 'none') { play(track); setMusic(true); }
  };

  const Scene = MAP[scenes[i].id];
  return (
    <Stage theme={theme}>
      {locked ? (
        <Locked until={card.data.unlockAt!} onDone={() => setLocked(false)} />
      ) : (
        <>
          {i > 0 && (
            <motion.nav className="scene-tabs" initial={{ y: -40, opacity: 0 }} animate={{ y: 0, opacity: 1 }}>
              {scenes.slice(1).map((s, k) => (
                <button key={s.id} className={`${k + 1 === i ? 'on' : ''}`} disabled={k + 1 >= visited} onClick={() => { haptic.select(); setI(k + 1); }}>
                  <Fa icon={s.icon} />{k + 1 === i && <em>{s.title}</em>}
                </button>
              ))}
            </motion.nav>
          )}
          {i > 0 && track !== 'none' && (
            <button className="music-btn" onClick={toggleMusic} aria-label="Musiqa"><Fa icon={music ? I.faVolumeHigh : I.faVolumeXmark} /></button>
          )}
          {preview && onClose && <button className="close-btn" onClick={() => { stop(); onClose(); }}><Fa icon={I.faXmark} /></button>}
          <AnimatePresence mode="wait">
            <motion.div key={scenes[i].id} className="scene-holder" initial={{ opacity: 0, scale: 0.98 }} animate={{ opacity: 1, scale: 1 }} exit={{ opacity: 0, scale: 1.02 }} transition={{ duration: 0.35 }}>
              <Scene card={card} next={next} preview={preview} onBegin={begin} />
            </motion.div>
          </AnimatePresence>
        </>
      )}
    </Stage>
  );
}
