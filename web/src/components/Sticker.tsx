import type { CSSProperties } from 'react';
import type { Kind, Theme } from '../data/themes';
import { Fa, I } from './Icon';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';

// Stikerlar: Font Awesome ikonkalari, rangli yaltiroq doira ichida
const ICONS: Record<string, [IconDefinition, string, string]> = {
  balloon: [I.faStar, '#ff5d8f', '#ff9a3d'], blossom: [I.faSeedling, '#ff9ec7', '#ff5fa2'], books: [I.faBookOpen, '#6c8cff', '#3f5bd8'],
  bottle: [I.faBaby, '#7cc7ff', '#4a90e2'], bouquet: [I.faSpa, '#ff7eb6', '#d6336c'], cake: [I.faCakeCandles, '#ff8fab', '#e64980'],
  candle: [I.faFire, '#ffd166', '#ff8a00'], champagne: [I.faChampagneGlasses, '#f6d365', '#c99a2e'], confetti: [I.faWandMagicSparkles, '#a66bff', '#ff5fd2'],
  crown: [I.faCrown, '#ffe08a', '#d4a017'], cupcake: [I.faIceCream, '#ffb3c7', '#f06595'], dove: [I.faDove, '#9ad0ff', '#4a90e2'],
  fireworks: [I.faWandMagicSparkles, '#ffcf5c', '#ff6b6b'], gem: [I.faGem, '#7ee0ff', '#4c6ef5'], gift: [I.faGift, '#ff6b8b', '#e03159'],
  glasses: [I.faChampagneGlasses, '#f6d365', '#c99a2e'], gradcap: [I.faGraduationCap, '#6c7cff', '#2f3a99'], heart: [I.faHeart, '#ff6b8b', '#e03159'],
  heartgift: [I.faHeartCircleCheck, '#ff8fab', '#e64980'], lantern: [I.faStarAndCrescent, '#ffd56b', '#e0a100'], letter: [I.faEnvelopeOpenText, '#ff8fab', '#e64980'],
  moon: [I.faMoon, '#ffe08a', '#e0a100'], mosque: [I.faMosque, '#5fd3b5', '#0f7d5a'], notes: [I.faMusic, '#c77dff', '#7b2ff7'],
  partyface: [I.faFaceGrinStars, '#ffd166', '#ff9f1c'], popper: [I.faWandMagicSparkles, '#ffb347', '#ff5e62'], rainbow: [I.faRainbow, '#7cc7ff', '#b06bff'],
  ribbon: [I.faRibbon, '#ff6b8b', '#c2255c'], ring: [I.faRing, '#ffe08a', '#c99a2e'], rocket: [I.faRocket, '#7ee0ff', '#5a4fff'],
  rose: [I.faFeatherPointed, '#ff6b8b', '#c2255c'], sparkler: [I.faStar, '#ffe08a', '#ff9f1c'], sparkles: [I.faStar, '#ffe08a', '#f5a524'],
  star: [I.faStar, '#ffe08a', '#f5a524'], sunflower: [I.faSun, '#ffd43b', '#f08c00'], teddy: [I.faHeart, '#ffb3c7', '#e64980'],
  tree: [I.faTree, '#69db7c', '#2b8a3e'], tulip: [I.faSeedling, '#ff8787', '#e03131'], snowflake: [I.faSnowflake, '#a5d8ff', '#4dabf7'],
  snowman: [I.faSnowman, '#d0ebff', '#74c0fc'],
};

export function Sticker({ name, size = 64, className = '', style }: { name: string; size?: number; className?: string; style?: CSSProperties }) {
  const [icon, c1, c2] = ICONS[name] || ICONS.gift;
  return (
    <span className={`sticker fa-st ${className}`} style={{ width: size, height: size, fontSize: size * 0.46, background: `linear-gradient(145deg, ${c1}, ${c2})`, ...style }}>
      <Fa icon={icon} />
    </span>
  );
}

function BalloonImg({ size, className, style }: { size: number; className: string; style?: CSSProperties }) {
  return <img className={`sticker ${className}`} src="/emoji/balloon.webp" width={size} height={size} alt="" draggable={false} decoding="async" style={style} />;
}

// Qizil 3D sharni istalgan rangga bo'yash (CSS filtr bilan)
export function balloonFilter(hex: string): string {
  const m = /^#?([0-9a-f]{2})([0-9a-f]{2})([0-9a-f]{2})$/i.exec(hex);
  if (!m) return 'none';
  const [r, g, b] = [m[1], m[2], m[3]].map((x) => parseInt(x, 16) / 255);
  const max = Math.max(r, g, b), min = Math.min(r, g, b);
  const l = (max + min) / 2;
  const d = max - min;
  const s = d === 0 ? 0 : d / (1 - Math.abs(2 * l - 1));
  let h = 0;
  if (d) {
    if (max === r) h = ((g - b) / d) % 6;
    else if (max === g) h = (b - r) / d + 2;
    else h = (r - g) / d + 4;
    h *= 60;
  }
  if (s < 0.12) return l > 0.6 ? 'saturate(0) brightness(1.75) contrast(.85)' : 'saturate(0) brightness(.45) contrast(1.3)';
  // oltin/sariq tuslar: sepia orqali haqiqiy oltin yaltirog'i
  if (h >= 30 && h <= 62) return `saturate(0) sepia(1) saturate(${(2.4 + s).toFixed(2)}) hue-rotate(${Math.round(h - 45)}deg) brightness(${l > 0.6 ? 1.3 : 1.12})`;
  const rot = Math.round((h - 350 + 360) % 360);
  const bright = l > 0.7 ? 1.35 : l < 0.3 ? 0.7 : 1.05;
  return `hue-rotate(${rot}deg) saturate(${Math.max(0.5, s * 1.1).toFixed(2)}) brightness(${bright})`;
}

export function Balloon3D({ color, size = 80, className = '', style }: { color: string; size?: number; className?: string; style?: CSSProperties }) {
  return <BalloonImg size={size} className={`b3d ${className}`} style={{ filter: `${balloonFilter(color)} drop-shadow(0 12px 14px rgba(0,0,0,.3))`, ...style }} />;
}

export const HOLIDAY_STICKER: Record<string, string> = {
  navruz: 'tulip', ramazon: 'moon', qurbon: 'mosque', mart8: 'bouquet', yangiyil: 'tree',
  bitiruv: 'gradcap', chaqaloq: 'teddy', ustoz: 'books', mustaqillik: 'dove',
};
export const KIND_STICKER: Record<Kind, string> = { birthday: 'cake', wedding: 'ring', holiday: 'fireworks' };

// Har bir dizayn atrofida suzib yuradigan stikerlar
export function stickersFor(theme: Theme, sub?: string): string[] {
  const byTheme: Record<string, string[]> = {
    'bd-pink': ['heartgift', 'cupcake', 'sparkles'], 'bd-neon': ['partyface', 'sparkler', 'notes'], 'bd-gold': ['crown', 'champagne', 'gem'],
    'bd-kids': ['teddy', 'rainbow', 'cupcake'], 'bd-pastel': ['cupcake', 'rainbow', 'sparkles'], 'bd-space': ['rocket', 'star', 'sparkles'],
    'bd-lavender': ['bouquet', 'sparkles', 'heartgift'], 'bd-tropic': ['sunflower', 'popper', 'cupcake'], 'bd-mint': ['cupcake', 'popper', 'sparkles'],
    'bd-rose': ['rose', 'heart', 'champagne'], 'bd-sunrise': ['star', 'sparkles', 'popper'],
    'wd-rose': ['rose', 'ring', 'heart'], 'wd-night': ['moon', 'ring', 'star'], 'wd-garden': ['bouquet', 'dove', 'ring'],
    'hd-baby-girl': ['teddy', 'bottle', 'heart'], 'hd-baby-boy': ['teddy', 'bottle', 'star'], 'hd-newyear3': ['snowman', 'snowflake', 'gift'],
    'hd-mart8b': ['sunflower', 'bouquet', 'heart'],
  };
  if (byTheme[theme.id]) return byTheme[theme.id];
  if (theme.kinds.includes('wedding')) return ['ring', 'champagne', 'dove'];
  if (theme.kinds.includes('holiday')) {
    const main = HOLIDAY_STICKER[sub || theme.subs?.[0] || ''] || 'fireworks';
    const extra: Record<string, string[]> = {
      yangiyil: ['snowman', 'gift'], ramazon: ['lantern', 'star'], qurbon: ['moon', 'star'], navruz: ['blossom', 'sunflower'],
      mart8: ['tulip', 'heart'], bitiruv: ['books', 'popper'], chaqaloq: ['bottle', 'heart'], ustoz: ['bouquet', 'star'], mustaqillik: ['fireworks', 'sparkles'],
    };
    return [main, ...(extra[sub || theme.subs?.[0] || ''] || ['sparkles', 'popper'])];
  }
  return ['popper', 'gift', 'confetti'];
}
