import type { Theme } from '../data/themes';
import { Sticker, stickersFor } from './Sticker';

// Burchaklarda sekin suzib yuradigan ikonkalar
function Floaters({ theme }: { theme: Theme }) {
  const list = stickersFor(theme);
  const spots = [{ left: '3%', bottom: '4%', size: 74, r: -12 }, { right: '4%', bottom: '7%', size: 66, r: 10 }, { right: '6%', top: '13%', size: 50, r: 8 }];
  return (
    <>
      {list.slice(0, 3).map((n, i) => {
        const { size, r, ...pos } = spots[i];
        return <Sticker key={n + i} name={n} size={size} className={`floater d${i}`} style={{ ...pos, rotate: `${r}deg` }} />;
      })}
    </>
  );
}

// Fon — haqiqiy surat (Stage'da). Bu yerda faqat burchakdagi suzuvchi ikonkalar.
export function Deco({ theme }: { theme: Theme }) {
  return <div className="deco"><Floaters theme={theme} /></div>;
}
