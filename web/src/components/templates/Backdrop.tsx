import { useMemo, type CSSProperties } from "react";
import { FloralBackdrop } from "@/components/templates/FloralBackdrop";
import type { TemplateDef } from "@/lib/types";

function seeded(key: string) {
  let seed = 7;
  for (let i = 0; i < key.length; i += 1) seed = (seed * 31 + key.charCodeAt(i)) % 233280;
  return () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
}

const HEART = "M12 21C4 15 1 11 3 7c2-4 7-4 9 0 2-4 7-4 9 0 2 4-1 8-9 14z";

/** Shablon ortidagi jonli manzara: har bir sevgi shabloni va tanlangan fonning o'ziniki bor. */
export function Backdrop({ template, compact = false }: { template: TemplateDef; compact?: boolean }) {
  const { theme, id } = template;
  const kind = template.backdrop ?? "floral";
  const items = useMemo(() => {
    const random = seeded(id + kind);
    const count = { stars: 56, hearts: 14, petals: 16, bokeh: 12, clouds: 5, aurora: 34, floral: 0, none: 0 }[kind];
    return Array.from({ length: compact ? Math.ceil(count / 2) : count }, () => ({ x: random() * 100, y: random() * 100, s: random(), d: random(), c: random() }));
  }, [id, kind, compact]);

  if (kind === "none") return null;
  if (kind === "floral") return <FloralBackdrop theme={theme} seed={id} compact={compact} />;

  const star = (size: number, { x, y, d }: { x: number; y: number; d: number }, key: number) => (
    <span key={key} className="bd-star" style={{ left: `${x}%`, top: `${y}%`, width: size, height: size, animationDelay: `${-d * 5}s`, animationDuration: `${2.4 + d * 3}s` }} />
  );

  return (
    <div aria-hidden="true" data-backdrop={kind} className="pointer-events-none absolute inset-0 z-0 overflow-hidden">
      {kind === "stars" && (
        <>
          <div className="bd-nebula" style={{ background: `radial-gradient(60% 40% at 24% 22%, ${theme.accent}38, transparent 70%), radial-gradient(50% 36% at 82% 66%, rgba(150,110,255,.26), transparent 70%)` }} />
          {items.map((item, i) => star(1 + item.s * 2.4, item, i))}
          {!compact && [0, 1, 2].map((i) => <span key={`s${i}`} className="bd-shoot" style={{ top: `${8 + i * 17}%`, left: `${64 + i * 13}%`, animationDelay: `${i * 4.3 + 1}s` }} />)}
        </>
      )}

      {kind === "aurora" && (
        <>
          {items.map((item, i) => star(1 + item.s * 1.8, { ...item, y: item.y * 0.7 }, i))}
          {["#4ff0c0", "#7a8cff", "#d07bff"].map((color, i) => (
            <span key={color} className="bd-aurora" style={{ top: `${6 + i * 13}%`, background: `linear-gradient(90deg, transparent, ${color}88 30%, ${color}33 62%, transparent)`, animationDelay: `${-i * 5}s`, animationDuration: `${13 + i * 4}s` }} />
          ))}
        </>
      )}

      {kind === "clouds" &&
        items.map((item, i) => (
          <span key={i} className="bd-cloud" style={{ top: `${6 + i * 19}%`, opacity: theme.dark ? 0.16 : 0.75, animationDelay: `${-item.d * 60}s`, animationDuration: `${52 + item.s * 34}s`, ["--s" as string]: 0.7 + item.s * 0.8 } as CSSProperties} />
        ))}

      {kind === "bokeh" &&
        items.map((item, i) => {
          const size = 40 + item.s * 110;
          return <span key={i} className="bd-bokeh" style={{ left: `${item.x - 10}%`, top: `${item.y - 6}%`, width: size, height: size, background: `radial-gradient(circle, ${theme.accent}40 0 55%, ${theme.accent}66 66%, transparent 70%)`, animationDelay: `${-item.d * 12}s` }} />;
        })}

      {(kind === "hearts" || kind === "petals") &&
        items.map((item, i) => {
          const size = 12 + item.s * 22;
          const hearts = kind === "hearts";
          const color = hearts ? ["#ff7f9f", "#e84a6f", "#ffb3c4", theme.accent][i % 4] : ["#f3a8ba", "#e0738f", "#ffd9e1"][i % 3];
          return (
            <span key={i} className={hearts ? "bd-rise" : "bd-fall"} style={{ left: `${item.x}%`, width: size, height: size, animationDelay: `${-item.d * 20}s`, animationDuration: `${12 + item.c * 11}s`, ["--x" as string]: `${(item.c - 0.5) * 160}px` } as CSSProperties}>
              <svg viewBox="0 0 24 24" className="h-full w-full" fill={color} fillOpacity={0.35 + item.c * 0.5}>
                <path d={hearts ? HEART : "M12 1c8 6 11 14 6 20-5 5-13 2-14-6C3 9 7 4 12 1z"} />
                <path d={hearts ? "M6 8c1-2 3-2 4-1" : "M12 5c1 6 0 10-3 14"} fill="none" stroke="#fff" strokeOpacity=".7" strokeWidth="1.3" strokeLinecap="round" />
              </svg>
            </span>
          );
        })}
    </div>
  );
}
