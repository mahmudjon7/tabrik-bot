import { cn } from "@/lib/cn";
import type { TemplateTheme } from "@/lib/types";

type FloralPalette = {
  petals: [string, string, string];
  soft: string;
  deep: string;
  gold: string;
  leaf: string;
  leafSoft: string;
  glowA: string;
  glowB: string;
  stemOpacity: number;
};

function paletteFor(theme: TemplateTheme): FloralPalette {
  if (theme.dark) {
    return {
      petals: ["#C86A88", "#E08CA5", "#B9537A"],
      soft: "#F4C3D1",
      deep: "#9A4563",
      gold: theme.accent,
      leaf: "#6D9276",
      leafSoft: "#8FB093",
      glowA: "rgba(236,150,178,0.24)",
      glowB: "rgba(197,160,89,0.18)",
      stemOpacity: 0.42,
    };
  }
  return {
    petals: ["#ECA9BB", "#F3BCCB", "#DE8AA5"],
    soft: "#FCE4EB",
    deep: "#D47B97",
    gold: theme.accent,
    leaf: "#9DB290",
    leafSoft: "#C4D3B8",
    glowA: "rgba(242,166,184,0.36)",
    glowB: "rgba(197,160,89,0.24)",
    stemOpacity: 0.5,
  };
}

function Rose({
  x,
  y,
  r,
  petal,
  soft,
  deep,
  gold,
}: {
  x: number;
  y: number;
  r: number;
  petal: string;
  soft: string;
  deep: string;
  gold: string;
}) {
  const outer = [0, 60, 120, 180, 240, 300];
  const inner = [30, 90, 150, 210, 270, 330];
  return (
    <g transform={`translate(${x} ${y})`}>
      {outer.map((deg) => (
        <ellipse
          key={`o-${deg}`}
          cx="0"
          cy={-r * 0.5}
          rx={r * 0.44}
          ry={r * 0.6}
          fill={petal}
          opacity="0.88"
          transform={`rotate(${deg})`}
        />
      ))}
      {inner.map((deg) => (
        <ellipse
          key={`i-${deg}`}
          cx="0"
          cy={-r * 0.3}
          rx={r * 0.33}
          ry={r * 0.44}
          fill={soft}
          opacity="0.94"
          transform={`rotate(${deg})`}
        />
      ))}
      <circle r={r * 0.3} fill={deep} opacity="0.92" />
      <path
        d={`M ${-r * 0.21} 0 A ${r * 0.21} ${r * 0.21} 0 1 1 ${r * 0.1} ${-r * 0.19}`}
        fill="none"
        stroke={soft}
        strokeWidth="1.3"
        opacity="0.9"
      />
      <circle r={r * 0.09} fill={gold} opacity="0.95" />
    </g>
  );
}

function Bud({ x, y, r, petal, leaf, rotate = 0 }: { x: number; y: number; r: number; petal: string; leaf: string; rotate?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      <path d={`M 0 ${-r * 1.35} C ${r * 0.9} ${-r * 0.4}, ${r * 0.9} ${r * 0.5}, 0 ${r * 1.1} C ${-r * 0.9} ${r * 0.5}, ${-r * 0.9} ${-r * 0.4}, 0 ${-r * 1.35} Z`} fill={petal} opacity="0.92" />
      <path d={`M 0 ${-r * 1.1} C ${r * 0.4} ${-r * 0.2}, ${r * 0.4} ${r * 0.5}, 0 ${r} `} fill="none" stroke="#FFF0F3" strokeWidth="1.2" opacity="0.65" />
      <path d={`M ${-r * 0.8} ${r * 0.6} C ${-r * 0.2} ${r * 0.2}, ${r * 0.2} ${r * 0.5}, 0 ${r * 1.2} C ${-r * 0.5} ${r * 1.2}, ${-r * 0.8} ${r * 0.9}, ${-r * 0.8} ${r * 0.6} Z`} fill={leaf} opacity="0.85" />
      <path d={`M ${r * 0.8} ${r * 0.6} C ${r * 0.2} ${r * 0.2}, ${-r * 0.2} ${r * 0.5}, 0 ${r * 1.2} C ${r * 0.5} ${r * 1.2}, ${r * 0.8} ${r * 0.9}, ${r * 0.8} ${r * 0.6} Z`} fill={leaf} opacity="0.75" />
    </g>
  );
}

function Leaf({ x, y, rx, ry, rotate, fill, opacity = 0.75 }: { x: number; y: number; rx: number; ry: number; rotate: number; fill: string; opacity?: number }) {
  return <ellipse cx={x} cy={y} rx={rx} ry={ry} fill={fill} opacity={opacity} transform={`rotate(${rotate} ${x} ${y})`} />;
}

/** Delicate 5-petal blossom used as a small accent. */
function Blossom({ x, y, r, petal, soft, gold, rotate = 0 }: { x: number; y: number; r: number; petal: string; soft: string; gold: string; rotate?: number }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`}>
      {[0, 72, 144, 216, 288].map((deg) => (
        <ellipse
          key={deg}
          cx="0"
          cy={-r * 0.62}
          rx={r * 0.42}
          ry={r * 0.56}
          fill={petal}
          opacity="0.86"
          transform={`rotate(${deg})`}
        />
      ))}
      {[0, 72, 144, 216, 288].map((deg) => (
        <ellipse
          key={`s-${deg}`}
          cx="0"
          cy={-r * 0.4}
          rx={r * 0.24}
          ry={r * 0.34}
          fill={soft}
          opacity="0.9"
          transform={`rotate(${deg})`}
        />
      ))}
      <circle r={r * 0.24} fill={gold} opacity="0.92" />
    </g>
  );
}

/** Corner bouquet anchored to (0,0) inside a 260x300 box. */
function Bouquet({ p, density = 1 }: { p: FloralPalette; density?: number }) {
  const [petalA, petalB, petalC] = p.petals;
  return (
    <g>
      {/* flowing vines */}
      <g fill="none" stroke={p.leaf} strokeLinecap="round" opacity={p.stemOpacity}>
        <path d="M -12 22 C 42 40, 86 82, 106 142 C 118 178, 140 196, 168 204" strokeWidth="2.1" />
        <path d="M 18 -12 C 44 36, 92 56, 154 62 C 186 65, 208 78, 228 98" strokeWidth="1.8" />
        <path d="M -10 92 C 32 110, 48 150, 54 208 C 58 240, 48 268, 32 292" strokeWidth="1.7" />
        <path d="M -8 156 C 12 176, 18 206, 16 246" strokeWidth="1.3" />
        <path d="M 62 14 C 88 34, 118 38, 148 30" strokeWidth="1.2" opacity="0.7" />
      </g>

      {/* leaves along the vines */}
      <g>
        <Leaf x={24} y={28} rx={18} ry={6} rotate={-34} fill={p.leaf} />
        <Leaf x={54} y={50} rx={17} ry={5.6} rotate={18} fill={p.leafSoft} />
        <Leaf x={76} y={84} rx={20} ry={6.4} rotate={38} fill={p.leaf} />
        <Leaf x={60} y={116} rx={18} ry={6} rotate={-22} fill={p.leafSoft} />
        <Leaf x={12} y={104} rx={17} ry={5.6} rotate={24} fill={p.leaf} />
        <Leaf x={34} y={154} rx={20} ry={6.4} rotate={58} fill={p.leafSoft} />
        <Leaf x={46} y={196} rx={18} ry={6} rotate={-38} fill={p.leaf} />
        <Leaf x={26} y={236} rx={17} ry={5.6} rotate={30} fill={p.leafSoft} />
        <Leaf x={104} y={22} rx={16} ry={5} rotate={-12} fill={p.leafSoft} />
        <Leaf x={140} y={38} rx={17} ry={5.4} rotate={22} fill={p.leaf} />
        <Leaf x={176} y={72} rx={16} ry={5} rotate={48} fill={p.leafSoft} />
        <Leaf x={112} y={132} rx={16} ry={5.2} rotate={-30} fill={p.leaf} />
        <Leaf x={84} y={156} rx={17} ry={5.4} rotate={28} fill={p.leafSoft} />
        <Leaf x={122} y={180} rx={15} ry={4.8} rotate={40} fill={p.leaf} />
        <Leaf x={58} y={250} rx={15} ry={4.8} rotate={-42} fill={p.leaf} />
        <Leaf x={190} y={110} rx={14} ry={4.4} rotate={62} fill={p.leafSoft} />
      </g>

      {/* blossoms tucked between roses */}
      <Blossom x={166} y={158} r={16} petal={petalB} soft={p.soft} gold={p.gold} rotate={12} />
      <Blossom x={112} y={242} r={15} petal={petalA} soft={p.soft} gold={p.gold} rotate={-18} />
      <Blossom x={206} y={74} r={14} petal={petalB} soft={p.soft} gold={p.gold} rotate={24} />
      <Blossom x={8} y={272} r={13} petal={petalC} soft={p.soft} gold={p.gold} />

      {/* hero roses */}
      <Rose x={84} y={70} r={33} petal={petalA} soft={p.soft} deep={p.deep} gold={p.gold} />
      <Rose x={40} y={142} r={27} petal={petalB} soft={p.soft} deep={p.deep} gold={p.gold} />
      <Rose x={136} y={112} r={22} petal={petalC} soft={p.soft} deep={p.deep} gold={p.gold} />
      {density > 0.8 && (
        <>
          <Rose x={78} y={196} r={23} petal={petalA} soft={p.soft} deep={p.deep} gold={p.gold} />
          <Rose x={16} y={72} r={17} petal={petalB} soft={p.soft} deep={p.deep} gold={p.gold} />
        </>
      )}

      {/* little buds and gold dewdrops */}
      <Bud x={164} y={44} r={10} petal={petalB} leaf={p.leaf} rotate={38} />
      <Bud x={24} y={226} r={11} petal={petalC} leaf={p.leaf} rotate={-26} />
      <Bud x={122} y={210} r={9} petal={petalA} leaf={p.leaf} rotate={52} />
      <g fill={p.gold} opacity="0.7">
        <circle cx={112} cy={62} r={2.4} />
        <circle cx={58} cy={96} r={2} />
        <circle cx={152} cy={146} r={2.2} />
        <circle cx={44} cy={214} r={2} />
        <circle cx={184} cy={126} r={1.8} />
        <circle cx={96} cy={262} r={2} />
        <circle cx={214} cy={48} r={1.8} />
      </g>
    </g>
  );
}

function hashSeed(seed: string): number {
  let hash = 0;
  for (let i = 0; i < seed.length; i += 1) hash = (hash * 31 + seed.charCodeAt(i)) % 9973;
  return hash;
}

/**
 * Layered roses, blossoms and vines painted behind romance invitations.
 * Theme aware (works on dark midnight and soft blush backgrounds) and purely decorative.
 */
export function FloralBackdrop({
  theme,
  seed = "romance",
  className,
  compact = false,
}: {
  theme: TemplateTheme;
  seed?: string;
  className?: string;
  compact?: boolean;
}) {
  const p = paletteFor(theme);
  const variant = hashSeed(seed) % 3;

  const floats = [
    { left: "8%", top: "26%", size: 30, delay: "0s", rotate: -12, color: p.petals[1] },
    { right: "9%", top: "40%", size: 26, delay: "-2.4s", rotate: 18, color: p.petals[0] },
    { left: "12%", bottom: "20%", size: 28, delay: "-4.1s", rotate: 26, color: p.petals[2] },
    { right: "12%", bottom: "26%", size: 24, delay: "-1.3s", rotate: -22, color: p.petals[1] },
    { right: "22%", top: "14%", size: 20, delay: "-3.2s", rotate: 10, color: p.petals[0] },
    { left: "24%", bottom: "9%", size: 20, delay: "-5.4s", rotate: -8, color: p.petals[2] },
  ];

  const big = compact ? "h-[190px] w-[166px]" : "h-[240px] w-[208px] sm:h-[300px] sm:w-[260px]";
  const mid = compact ? "h-[140px] w-[122px]" : "h-[180px] w-[156px] sm:h-[220px] sm:w-[190px]";

  return (
    <div
      aria-hidden="true"
      data-floral-backdrop="true"
      className={cn("floral-backdrop pointer-events-none absolute inset-0 z-0 overflow-hidden", compact && "opacity-90", className)}
    >
      {/* soft blush + champagne glow pools */}
      <div
        className="absolute -left-12 top-6 h-56 w-56 rounded-full blur-3xl"
        style={{ background: `radial-gradient(circle, ${p.glowA} 0%, transparent 70%)` }}
      />
      <div
        className="absolute -right-16 bottom-16 h-64 w-64 rounded-full blur-3xl"
        style={{ background: `radial-gradient(circle, ${p.glowB} 0%, transparent 72%)` }}
      />
      <div
        className="absolute left-1/2 top-1/3 h-48 w-48 -translate-x-1/2 rounded-full blur-3xl opacity-60"
        style={{ background: `radial-gradient(circle, ${p.glowA} 0%, transparent 72%)` }}
      />

      {/* corner bouquets */}
      {variant === 0 && (
        <>
          <div className={cn("absolute -left-5 -top-5", big)}>
            <svg viewBox="0 0 260 300" className="floral-sway h-full w-full">
              <Bouquet p={p} />
            </svg>
          </div>
          <div className={cn("absolute -bottom-5 -right-5", big)}>
            <svg viewBox="0 0 260 300" className="floral-sway h-full w-full" style={{ animationDelay: "-3.5s" }}>
              <g transform="translate(260 300) rotate(180)">
                <Bouquet p={p} density={0.7} />
              </g>
            </svg>
          </div>
          <div className={cn("absolute -right-3 -top-3", mid)}>
            <svg viewBox="0 0 260 300" className="floral-sway h-full w-full" style={{ animationDelay: "-5s" }}>
              <g transform="translate(260 0) scale(-1 1)" opacity="0.72">
                <Bouquet p={p} density={0.5} />
              </g>
            </svg>
          </div>
        </>
      )}

      {variant === 1 && (
        <>
          <div className={cn("absolute -right-5 -top-5", big)}>
            <svg viewBox="0 0 260 300" className="floral-sway h-full w-full">
              <g transform="translate(260 0) scale(-1 1)">
                <Bouquet p={p} />
              </g>
            </svg>
          </div>
          <div className={cn("absolute -bottom-5 -left-5", big)}>
            <svg viewBox="0 0 260 300" className="floral-sway h-full w-full" style={{ animationDelay: "-4s" }}>
              <g transform="translate(0 300) scale(1 -1)">
                <Bouquet p={p} density={0.7} />
              </g>
            </svg>
          </div>
          <div className={cn("absolute -left-3 -top-3", mid)}>
            <svg viewBox="0 0 260 300" className="floral-sway h-full w-full" style={{ animationDelay: "-2s" }}>
              <g opacity="0.6">
                <Bouquet p={p} density={0.5} />
              </g>
            </svg>
          </div>
        </>
      )}

      {variant === 2 && (
        <>
          <div className={cn("absolute -left-5 -top-5", big)}>
            <svg viewBox="0 0 260 300" className="floral-sway h-full w-full">
              <Bouquet p={p} />
            </svg>
          </div>
          <div className={cn("absolute -right-5 -top-5", big)}>
            <svg viewBox="0 0 260 300" className="floral-sway h-full w-full" style={{ animationDelay: "-3s" }}>
              <g transform="translate(260 0) scale(-1 1)">
                <Bouquet p={p} density={0.8} />
              </g>
            </svg>
          </div>
          <div className={cn("absolute -bottom-5 -left-5", mid)}>
            <svg viewBox="0 0 260 300" className="floral-sway h-full w-full" style={{ animationDelay: "-5s" }}>
              <g transform="translate(0 300) scale(1 -1)">
                <Bouquet p={p} density={0.55} />
              </g>
            </svg>
          </div>
          <div className={cn("absolute -bottom-5 -right-5", mid)}>
            <svg viewBox="0 0 260 300" className="floral-sway h-full w-full" style={{ animationDelay: "-1.5s" }}>
              <g transform="translate(260 300) rotate(180)">
                <Bouquet p={p} density={0.55} />
              </g>
            </svg>
          </div>
        </>
      )}

      {/* floating loose blossoms */}
      {floats.map((item, index) => (
        <span
          key={index}
          className="floral-float absolute block"
          style={{
            left: item.left,
            right: item.right,
            top: item.top,
            bottom: item.bottom,
            width: item.size,
            height: item.size,
            animationDelay: item.delay,
            opacity: compact ? 0.55 : 0.72,
          }}
        >
          <svg viewBox="0 0 60 60" className="h-full w-full" style={{ transform: `rotate(${item.rotate}deg)` }}>
            <Blossom x={30} y={30} r={22} petal={item.color} soft={p.soft} gold={p.gold} />
          </svg>
        </span>
      ))}
    </div>
  );
}
