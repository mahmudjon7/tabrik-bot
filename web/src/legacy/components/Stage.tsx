import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from 'react';
import { FX } from '../lib/fx';
import { themeBg, type Theme } from '../data/themes';
import { Deco } from './Deco';

const FXContext = createContext<{ current: FX | null }>({ current: null });
export const useFX = () => useContext(FXContext);

// Sahna: fon + bezaklar + zarrachalar. Ichidagi hamma narsa shu dizaynda ko'rinadi.
export function Stage({ theme, children, compact }: { theme: Theme; children?: ReactNode; compact?: boolean }) {
  const canvas = useRef<HTMLCanvasElement>(null);
  const fx = useRef<FX | null>(null);
  const [, force] = useState(0);

  useEffect(() => {
    if (!canvas.current) return;
    fx.current = new FX(canvas.current);
    force((n) => n + 1);
    return () => fx.current?.destroy();
  }, []);

  useEffect(() => {
    fx.current?.setAmbient(theme.fx, theme.accent);
  }, [theme.fx, theme.accent, fx.current]);

  return (
    <FXContext.Provider value={fx}>
      <div
        className={`stage card-${theme.card}${compact ? ' compact' : ''}`}
        style={{ background: themeBg(theme), '--accent': theme.accent, '--font': `'${theme.font}', serif`, '--ink': theme.ink || '#2b2118' } as React.CSSProperties}
      >
        <Deco theme={theme} />
        <canvas ref={canvas} className="fx" />
        <div className="stage-body">{children}</div>
      </div>
    </FXContext.Provider>
  );
}
