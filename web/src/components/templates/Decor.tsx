import { cn } from "@/lib/cn";
import type { Motif, TemplateTheme } from "@/lib/types";

const STARS = [
  [42, 60, 1.6], [88, 120, 1.1], [140, 42, 1.9], [198, 96, 1.2], [260, 58, 1.5],
  [322, 128, 1.1], [358, 74, 1.8], [60, 210, 1.2], [120, 250, 1.6], [300, 224, 1.3],
  [350, 286, 1.7], [36, 330, 1.4], [86, 424, 1.1], [146, 372, 1.5], [248, 336, 1.2],
  [332, 402, 1.6], [378, 470, 1.2], [58, 520, 1.5], [150, 560, 1.1], [292, 540, 1.4],
];

function Stars({ color, opacity = 0.7 }: { color: string; opacity?: number }) {
  return (
    <g fill={color} opacity={opacity}>
      {STARS.map(([x, y, r], index) => (
        <circle key={index} cx={x} cy={y} r={r} opacity={0.35 + ((index * 13) % 60) / 100} />
      ))}
    </g>
  );
}

function Branch({ x, y, flip = false, color, scale = 1 }: { x: number; y: number; flip?: boolean; color: string; scale?: number }) {
  const leaves = [
    [8, 40, -32], [22, 62, 24], [12, 84, -26], [34, 104, 30],
    [20, 128, -20], [44, 148, 26], [30, 172, -16], [50, 194, 20],
    [38, 216, -12], [54, 238, 14],
  ];
  return (
    <g transform={`translate(${x} ${y}) scale(${(flip ? -1 : 1) * scale} ${scale})`}>
      <path d="M0 0 C 18 56, 40 96, 42 150 C 44 200, 30 240, 22 276" stroke={color} strokeWidth="1.1" opacity="0.75" />
      {leaves.map(([lx, ly, rot], index) => (
        <ellipse
          key={index}
          cx={lx}
          cy={ly}
          rx="11"
          ry="3.6"
          transform={`rotate(${rot} ${lx} ${ly})`}
          fill={color}
          opacity={0.28 + (index % 3) * 0.1}
        />
      ))}
      {[[20, 70], [34, 134], [30, 200], [18, 250]].map(([cx, cy], index) => (
        <circle key={`b${index}`} cx={cx} cy={cy} r={index % 2 ? 3 : 4.4} fill={color} opacity="0.55" />
      ))}
    </g>
  );
}

function Rose({ x, y, r, color, soft }: { x: number; y: number; r: number; color: string; soft: string }) {
  return (
    <g transform={`translate(${x} ${y})`}>
      <circle r={r} fill={soft} opacity="0.5" />
      <circle r={r * 0.78} fill="none" stroke={color} strokeWidth="0.9" opacity="0.65" />
      <path d={`M ${-r * 0.55} 0 A ${r * 0.55} ${r * 0.55} 0 1 1 ${r * 0.2} ${-r * 0.48}`} stroke={color} strokeWidth="0.9" fill="none" opacity="0.7" />
      <path d={`M ${-r * 0.3} ${r * 0.16} A ${r * 0.34} ${r * 0.34} 0 1 0 ${r * 0.34} ${-r * 0.1}`} stroke={color} strokeWidth="0.8" fill="none" opacity="0.6" />
      <circle r={r * 0.1} fill={color} opacity="0.7" />
    </g>
  );
}

function OrnamentCorner({ x, y, rotate = 0, color }: { x: number; y: number; rotate?: number; color: string }) {
  return (
    <g transform={`translate(${x} ${y}) rotate(${rotate})`} stroke={color} fill="none" opacity="0.65">
      <path d="M0 34 L0 0 L34 0" strokeWidth="1.1" />
      <path d="M7 26 C 18 26, 26 18, 26 7" strokeWidth="0.8" />
      <path d="M0 16 C 10 16, 16 10, 16 0" strokeWidth="0.6" opacity="0.7" />
      <circle cx="30" cy="30" r="1.3" fill={color} stroke="none" />
    </g>
  );
}

export function MotifArt({
  motif,
  theme,
  className,
  opacity = 0.55,
}: {
  motif: Motif;
  theme: TemplateTheme;
  className?: string;
  opacity?: number;
}) {
  const c = theme.accent;
  const ink = theme.ink;
  const soft = theme.accentSoft;
  const dark = theme.dark;

  let art: React.ReactNode = null;

  switch (motif) {
    case "silk":
      art = (
        <>
          <path d="M-20 0 C 60 180, 20 360, 90 620" stroke={c} strokeWidth="0.7" opacity="0.35" />
          <path d="M40 0 C 120 190, 70 380, 150 620" stroke={c} strokeWidth="0.5" opacity="0.22" />
          <path d="M420 0 C 340 190, 390 400, 320 620" stroke={c} strokeWidth="0.7" opacity="0.32" />
          <path d="M370 0 C 290 210, 340 390, 270 620" stroke={c} strokeWidth="0.5" opacity="0.2" />
          <circle cx="200" cy="160" r="110" fill={c} opacity="0.05" />
          <circle cx="310" cy="400" r="80" fill={c} opacity="0.035" />
        </>
      );
      break;
    case "olive":
      art = (
        <>
          <Branch x={22} y={118} color={c} scale={1.35} />
          <Branch x={382} y={92} flip color={c} scale={1.2} />
          <Branch x={44} y={430} flip color={c} scale={0.9} />
          <circle cx="330" cy="470" r="60" fill={c} opacity="0.05" />
          <path d="M 66 320 Q 200 286 338 316" stroke={c} strokeWidth="0.6" opacity="0.35" />
        </>
      );
      break;
    case "roseLine":
      art = (
        <>
          <rect x="16" y="16" width="368" height="568" rx="12" stroke={c} strokeWidth="0.6" opacity="0.35" />
          <rect x="24" y="24" width="352" height="552" rx="8" stroke={c} strokeWidth="0.4" opacity="0.2" />
          <Branch x={28} y={70} flip color={c} scale={1.15} />
          <Branch x={372} y={70} color={c} scale={1.15} />
          <Branch x={28} y={640} color={c} scale={-1.05} />
          <Branch x={372} y={640} flip color={c} scale={-1.05} />
          <Rose x={56} y={240} r={16} color={c} soft={soft} />
          <Rose x={344} y={240} r={16} color={c} soft={soft} />
          <Rose x={200} y={40} r={12} color={c} soft={soft} />
        </>
      );
      break;
    case "goldFrame":
      art = (
        <>
          <rect x="14" y="14" width="372" height="572" stroke={c} strokeWidth="1.2" opacity="0.55" />
          <rect x="23" y="23" width="354" height="554" stroke={c} strokeWidth="0.5" opacity="0.4" />
          <OrnamentCorner x={30} y={30} color={c} />
          <OrnamentCorner x={370} y={30} rotate={90} color={c} />
          <OrnamentCorner x={370} y={570} rotate={180} color={c} />
          <OrnamentCorner x={30} y={570} rotate={270} color={c} />
          <path d="M 160 64 Q 200 44 240 64" stroke={c} strokeWidth="0.8" opacity="0.6" />
          <circle cx="200" cy="56" r="2" fill={c} />
          <path d="M 140 548 Q 200 574 260 548" stroke={c} strokeWidth="0.8" opacity="0.5" />
        </>
      );
      break;
    case "lavender":
      art = (
        <>
          <Branch x={40} y={180} color={c} scale={1.1} />
          {[0, 1, 2, 3, 4, 5].map((index) => (
            <ellipse
              key={index}
              cx={56 + index * 4}
              cy={190 + index * 12}
              rx="4.2"
              ry="7"
              fill={c}
              opacity={0.3 + index * 0.07}
              transform={`rotate(${-18 + index * 6} ${56 + index * 4} ${190 + index * 12})`}
            />
          ))}
          <Branch x={360} y={220} flip color={c} scale={1.25} />
          {[0, 1, 2, 3, 4, 5, 6].map((index) => (
            <ellipse
              key={`r${index}`}
              cx={344 - index * 4}
              cy={230 + index * 12}
              rx="4.6"
              ry="7.6"
              fill={c}
              opacity={0.26 + index * 0.06}
              transform={`rotate(${20 - index * 6} ${344 - index * 4} ${230 + index * 12})`}
            />
          ))}
          <circle cx="200" cy="520" r="90" fill={c} opacity="0.05" />
        </>
      );
      break;
    case "terracotta":
      art = (
        <>
          <path d="M 90 600 L 90 280 Q 90 160 200 110 Q 310 160 310 280 L 310 600" stroke={c} strokeWidth="1" opacity="0.4" />
          <path d="M 108 600 L 108 288 Q 108 178 200 132 Q 292 178 292 288 L 292 600" stroke={c} strokeWidth="0.5" opacity="0.25" />
          <circle cx="200" cy="196" r="34" fill="none" stroke={c} strokeWidth="0.8" opacity="0.45" />
          <circle cx="200" cy="196" r="24" fill={c} opacity="0.08" />
          <path d="M 154 312 Q 200 292 246 312" stroke={c} strokeWidth="0.7" opacity="0.4" />
          <path d="M 154 326 Q 200 306 246 326" stroke={c} strokeWidth="0.5" opacity="0.28" />
          <circle cx="330" cy="80" r="1.4" fill={c} opacity="0.5" />
        </>
      );
      break;
    case "pearl":
      art = (
        <>
          <rect x="14" y="14" width="372" height="572" rx="20" stroke={c} strokeWidth="0.6" opacity="0.35" />
          {[
            [200, 26], [374, 100], [374, 500], [200, 574], [26, 500], [26, 100],
          ].map(([x, y], index) => (
            <g key={index}>
              <circle cx={x} cy={y} r="5.5" fill={c} opacity="0.18" />
              <circle cx={x} cy={y} r="3.2" fill={c} opacity="0.4" />
              <circle cx={x - 0.8} cy={y - 1} r="1" fill="#fff" opacity="0.8" />
            </g>
          ))}
          <circle cx="120" cy="150" r="90" fill={c} opacity="0.045" />
          <circle cx="290" cy="420" r="120" fill={c} opacity="0.035" />
          <path d="M 130 86 Q 200 62 270 86" stroke={c} strokeWidth="0.6" opacity="0.35" />
        </>
      );
      break;
    case "dew":
      art = (
        <>
          <path d="M 0 420 Q 100 380 200 412 T 400 396" stroke={c} strokeWidth="0.6" opacity="0.3" />
          <path d="M 0 444 Q 120 408 220 436 T 400 424" stroke={c} strokeWidth="0.4" opacity="0.2" />
          {[[80, 240, 12], [316, 186, 9], [260, 320, 15], [120, 480, 10], [340, 500, 7]].map(([x, y, r], index) => (
            <g key={index} opacity="0.5">
              <path d={`M ${x} ${y - r} Q ${x + r} ${y} ${x} ${y + r} Q ${x - r} ${y} ${x} ${y - r}`} stroke={c} strokeWidth="0.8" fill={c} fillOpacity="0.06" />
              <circle cx={x - r * 0.25} cy={y - r * 0.3} r="1.2" fill="#fff" opacity="0.6" />
            </g>
          ))}
          <circle cx="200" cy="120" r="70" fill={c} opacity="0.05" />
        </>
      );
      break;
    case "swiss":
      art = (
        <>
          <path d="M 32 0 L 32 600 M 368 0 L 368 600" stroke={ink} strokeWidth="0.5" opacity="0.12" />
          <path d="M 0 96 L 400 96 M 0 508 L 400 508" stroke={ink} strokeWidth="0.5" opacity="0.12" />
          <circle cx="310" cy="168" r="56" fill={c} opacity="0.14" />
          <circle cx="310" cy="168" r="56" fill="none" stroke={c} strokeWidth="0.8" opacity="0.5" />
          <rect x="32" y="536" width="64" height="6" fill={c} opacity="0.7" />
          <text x="32" y="80" fontFamily="'Plus Jakarta Sans', sans-serif" fontSize="11" letterSpacing="3" fill={ink} opacity="0.35">26</text>
        </>
      );
      break;
    case "mihrab":
    case "emeraldArch":
    case "sapphire":
      art = (
        <>
          <path
            d="M 84 600 L 84 268 Q 84 170 200 96 Q 316 170 316 268 L 316 600"
            stroke={c}
            strokeWidth={motif === "sapphire" ? 1.4 : 1}
            opacity="0.6"
          />
          <path
            d="M 104 600 L 104 276 Q 104 184 200 116 Q 296 184 296 276 L 296 600"
            stroke={c}
            strokeWidth="0.5"
            opacity="0.3"
          />
          {motif !== "sapphire" && (
            <g stroke={c} strokeWidth="0.5" opacity="0.22">
              <path d="M 200 130 L 200 470" />
              <path d="M 138 220 L 262 220" />
              <path d="M 138 300 L 262 300" />
              <path d="M 138 220 L 200 130 L 262 220" />
              <path d="M 138 300 L 138 220 L 200 160 L 262 220 L 262 300" />
              <circle cx="200" cy="220" r="42" />
              <path d="M 200 178 L 236 220 L 200 262 L 164 220 Z" />
            </g>
          )}
          {motif === "sapphire" && (
            <g stroke={c} strokeWidth="0.6" opacity="0.3">
              <path d="M 200 60 L 200 128 M 178 84 L 200 64 L 222 84" />
              <path d="M 146 340 L 254 340 M 146 358 L 254 358" />
              <circle cx="200" cy="400" r="48" />
              <circle cx="200" cy="400" r="36" />
              <circle cx="200" cy="400" r="6" fill={c} opacity="0.5" />
            </g>
          )}
          <Stars color={c} opacity={dark ? 0.6 : 0.22} />
        </>
      );
      break;
    case "gate":
      art = (
        <>
          <path d="M 66 600 L 66 210 Q 66 120 200 84 Q 334 120 334 210 L 334 600" stroke={c} strokeWidth="1.2" opacity="0.55" />
          <path d="M 82 600 L 82 218 Q 82 132 200 98 Q 318 132 318 218 L 318 600" stroke={c} strokeWidth="0.5" opacity="0.3" />
          {[110, 138, 166, 194, 222, 250, 278].map((x) => (
            <path key={x} d={`M ${x} 600 L ${x} 214`} stroke={c} strokeWidth="0.5" opacity="0.18" />
          ))}
          <path d="M 84 300 L 316 300 M 84 330 L 316 330" stroke={c} strokeWidth="0.5" opacity="0.24" />
          <g stroke={c} strokeWidth="0.6" opacity="0.4">
            <path d="M 200 300 L 232 332 L 200 364 L 168 332 Z" />
            <path d="M 200 316 L 216 332 L 200 348 L 184 332 Z" fill={c} fillOpacity="0.1" />
            <circle cx="200" cy="140" r="9" />
            <path d="M 188 140 L 200 122 L 212 140" />
          </g>
          <path d="M 40 600 Q 40 540 66 520 M 360 600 Q 360 540 334 520" stroke={c} strokeWidth="0.8" opacity="0.35" />
        </>
      );
      break;
    case "moon":
      art = (
        <>
          <Stars color={c} />
          <path d="M 278 124 A 62 62 0 1 0 278 248 A 48 48 0 1 1 278 124 Z" fill={c} opacity="0.2" />
          <path d="M 278 124 A 62 62 0 1 0 278 248 A 48 48 0 1 1 278 124 Z" stroke={c} strokeWidth="0.9" opacity="0.6" />
          <circle cx="278" cy="186" r="100" fill={c} opacity="0.05" />
          <path d="M 0 470 L 60 470 L 60 430 L 108 430 L 108 470 L 292 470 L 292 420 L 340 420 L 340 470 L 400 470 L 400 600 L 0 600 Z" fill={ink} opacity="0.12" />
          <path d="M 0 500 Q 200 470 400 500" stroke={c} strokeWidth="0.5" opacity="0.25" />
        </>
      );
      break;
    case "burgundyRose":
      art = (
        <>
          <Rose x={54} y={130} r={42} color={c} soft={soft} />
          <Rose x={342} y={90} r={30} color={c} soft={soft} />
          <Rose x={372} y={420} r={52} color={c} soft={soft} />
          <Rose x={30} y={470} r={34} color={c} soft={soft} />
          <Branch x={12} y={190} color={c} scale={1.1} />
          <Branch x={388} y={440} flip color={c} scale={1.2} />
          <circle cx="200" cy="280" r="140" fill={c} opacity="0.035" />
        </>
      );
      break;
    case "eiffel":
      art = (
        <>
          <g stroke={ink} strokeWidth="1.1" fill="none" opacity="0.5" transform="translate(200 380)">
            <path d="M -10 -260 L 0 -300 L 10 -260 L 44 0 L 20 0 L 0 -150 L -20 0 L -44 0 Z" fill={ink} fillOpacity="0.05" />
            <path d="M -54 0 L -26 -130 L -12 -130 M 54 0 L 26 -130 L 12 -130" strokeWidth="0.6" />
            <path d="M -32 -86 L 32 -86 M -44 -40 L 44 -40 M -18 -190 L 18 -190" strokeWidth="0.6" />
            <path d="M 0 -300 L 0 -326" strokeWidth="0.8" />
          </g>
          <path d="M 90 520 Q 200 484 310 520" stroke={c} strokeWidth="0.7" opacity="0.4" />
          {[[70, 120], [120, 90], [310, 108], [352, 150], [300, 60]].map(([x, y], index) => (
            <circle key={index} cx={x} cy={y} r="1.6" fill={c} opacity="0.7" />
          ))}
          <Rose x={330} y={330} r={22} color={c} soft={soft} />
          <path d="M 330 352 L 330 430" stroke={c} strokeWidth="0.8" opacity="0.5" />
        </>
      );
      break;
    case "boarding":
      art = (
        <>
          <rect x="30" y="80" width="340" height="440" rx="14" stroke={c} strokeWidth="0.8" opacity="0.4" />
          <path d="M 30 300 L 370 300" stroke={c} strokeWidth="0.6" strokeDasharray="5 6" opacity="0.35" />
          <path d="M 288 300 L 288 520" stroke={c} strokeWidth="0.6" strokeDasharray="4 7" opacity="0.3" />
          <path d="M 70 160 Q 180 120 320 160" stroke={c} strokeWidth="0.7" strokeDasharray="3 5" opacity="0.4" />
          <g transform="translate(268 126) rotate(-18)" stroke={c} strokeWidth="1.1" fill={c} fillOpacity="0.08" opacity="0.65">
            <path d="M 0 0 L 34 10 L 0 20 L 8 10 Z" />
            <path d="M 10 10 L -10 -10 M 10 10 L -10 22" />
          </g>
          <circle cx="80" cy="136" r="3" fill={c} opacity="0.5" />
          <path d="M 70 210 L 200 210 M 70 226 L 160 226" stroke={ink} strokeWidth="2" opacity="0.12" />
          <path d="M 70 380 L 140 380 M 70 396 L 120 396" stroke={ink} strokeWidth="2" opacity="0.1" />
        </>
      );
      break;
    case "blossom":
      art = (
        <>
          <Branch x={10} y={60} color={c} scale={1.2} />
          <Branch x={390} y={40} flip color={c} scale={1.35} />
          <Branch x={0} y={430} flip color={c} scale={1.1} />
          {[[60, 150], [100, 108], [46, 230], [340, 160], [372, 220], [320, 96], [90, 500], [330, 500]].map(
            ([x, y], index) => (
              <g key={index} opacity="0.55">
                {[0, 72, 144, 216, 288].map((angle) => (
                  <ellipse
                    key={angle}
                    cx={x + Math.cos((angle * Math.PI) / 180) * 7}
                    cy={y + Math.sin((angle * Math.PI) / 180) * 7}
                    rx="5.5"
                    ry="3.4"
                    fill={c}
                    opacity="0.5"
                    transform={`rotate(${angle} ${x + Math.cos((angle * Math.PI) / 180) * 7} ${y + Math.sin((angle * Math.PI) / 180) * 7})`}
                  />
                ))}
                <circle cx={x} cy={y} r="2.4" fill={c} opacity="0.8" />
              </g>
            ),
          )}
        </>
      );
      break;
    case "crown":
      art = (
        <>
          <path d="M 120 170 L 120 230 L 280 230 L 280 170 L 244 204 L 200 138 L 156 204 Z" fill={c} fillOpacity="0.13" stroke={c} strokeWidth="1.1" opacity="0.7" />
          <circle cx="200" cy="124" r="4" fill={c} opacity="0.8" />
          <circle cx="120" cy="160" r="3.4" fill={c} opacity="0.7" />
          <circle cx="280" cy="160" r="3.4" fill={c} opacity="0.7" />
          <path d="M 132 252 Q 200 232 268 252" stroke={c} strokeWidth="0.7" opacity="0.5" />
          <path d="M 76 600 L 76 330 Q 76 268 200 232 Q 324 268 324 330 L 324 600" stroke={c} strokeWidth="0.9" opacity="0.35" />
          <OrnamentCorner x={30} y={330} color={c} />
          <OrnamentCorner x={370} y={330} rotate={90} color={c} />
          <OrnamentCorner x={370} y={570} rotate={180} color={c} />
          <OrnamentCorner x={30} y={570} rotate={270} color={c} />
        </>
      );
      break;
    case "balloons":
      art = (
        <>
          {[[76, 170, 34], [128, 120, 26], [322, 150, 30], [270, 96, 22]].map(([x, y, r], index) => (
            <g key={index} opacity="0.4">
              <ellipse cx={x} cy={y} rx={r} ry={r * 1.22} fill={c} fillOpacity="0.14" stroke={c} strokeWidth="0.8" />
              <path d={`M ${x} ${y + r * 1.22} Q ${x + 10} ${y + r * 1.7} ${x - 6} ${y + r * 2.4}`} stroke={c} strokeWidth="0.7" fill="none" />
              <circle cx={x - r * 0.3} cy={y - r * 0.35} r={r * 0.14} fill="#fff" opacity="0.5" />
            </g>
          ))}
          <circle cx="200" cy="540" r="130" fill={c} opacity="0.06" />
          <circle cx="300" cy="440" r="80" fill={c} opacity="0.05" />
          <path d="M 140 480 Q 200 452 260 480" stroke={c} strokeWidth="0.7" opacity="0.4" />
        </>
      );
      break;
    case "curtain":
      art = (
        <>
          <path d="M 0 0 L 400 0 L 400 64 Q 300 96 200 68 Q 100 96 0 64 Z" fill={c} opacity="0.18" />
          <path d="M 0 0 C 90 140, 54 340, 96 600 L 0 600 Z" fill={c} opacity="0.16" />
          <path d="M 400 0 C 310 140, 346 340, 304 600 L 400 600 Z" fill={c} opacity="0.16" />
          <path d="M 0 0 C 60 160, 30 380, 66 600 M 400 0 C 340 160, 370 380, 334 600" stroke={c} strokeWidth="0.8" opacity="0.4" />
          <path d="M 40 0 C 100 160, 60 380, 110 600 M 360 0 C 300 160, 340 380, 290 600" stroke={c} strokeWidth="0.5" opacity="0.25" />
          <Stars color={c} opacity={0.35} />
        </>
      );
      break;
    case "waxSeal":
      art = (
        <>
          <Stars color={c} opacity={0.55} />
          <rect x="58" y="196" width="284" height="190" rx="8" fill={c} fillOpacity="0.05" stroke={c} strokeWidth="0.8" opacity="0.45" />
          <path d="M 58 196 L 200 304 L 342 196" stroke={c} strokeWidth="0.8" fill="none" opacity="0.5" />
          <circle cx="200" cy="386" r="36" fill={c} fillOpacity="0.18" stroke={c} strokeWidth="1" opacity="0.7" />
          <circle cx="200" cy="386" r="26" stroke={c} strokeWidth="0.5" opacity="0.5" />
          <text x="200" y="394" textAnchor="middle" fontFamily="'Cormorant Garamond', serif" fontSize="20" fill={c} opacity="0.8">B</text>
          <path d="M 200 60 L 200 120 M 176 88 L 200 60 L 224 88" stroke={c} strokeWidth="0.7" opacity="0.3" />
        </>
      );
      break;
    case "playful":
      art = (
        <>
          <path d="M 120 180 C 100 150, 60 170, 74 200 C 88 228, 120 236, 120 236 C 120 236, 152 228, 166 200 C 180 170, 140 150, 120 180 Z" fill={c} fillOpacity="0.12" stroke={c} strokeWidth="0.9" opacity="0.35" transform="rotate(-12 120 190)" />
          <path d="M 300 420 C 286 400, 258 414, 268 434 C 278 454, 300 460, 300 460 C 300 460, 322 454, 332 434 C 342 414, 314 400, 300 420 Z" fill={c} fillOpacity="0.1" stroke={c} strokeWidth="0.8" opacity="0.3" />
          <path d="M 40 480 Q 90 450 140 480 T 240 480" stroke={c} strokeWidth="0.8" strokeDasharray="4 6" opacity="0.3" fill="none" />
          <circle cx="340" cy="130" r="7" fill="none" stroke={c} strokeWidth="0.8" opacity="0.3" />
          <path d="M 70 300 L 76 316 L 92 322 L 76 328 L 70 344 L 64 328 L 48 322 L 64 316 Z" fill={c} opacity="0.3" />
        </>
      );
      break;
    case "cake":
      art = (
        <>
          <rect x="110" y="360" width="180" height="90" rx="10" fill={c} fillOpacity="0.12" stroke={c} strokeWidth="0.8" opacity="0.45" />
          <rect x="88" y="440" width="224" height="96" rx="12" fill={c} fillOpacity="0.16" stroke={c} strokeWidth="0.8" opacity="0.4" />
          <path d="M 110 360 Q 130 344 150 360 T 190 360 T 230 360 T 270 360" stroke={c} strokeWidth="0.8" fill="none" opacity="0.5" />
          <path d="M 88 440 Q 110 420 132 440 T 176 440 T 220 440 T 264 440 T 308 440" stroke={c} strokeWidth="0.8" fill="none" opacity="0.45" />
          {[140, 200, 260].map((x) => (
            <g key={x} opacity="0.6">
              <rect x={x - 2} y="316" width="4" height="40" rx="2" fill={c} />
              <path d={`M ${x} 306 C ${x - 7} 316, ${x - 7} 326, ${x} 326 C ${x + 7} 326, ${x + 7} 316, ${x} 306 Z`} fill={c} opacity="0.7" />
            </g>
          ))}
          <circle cx="330" cy="180" r="60" fill={c} opacity="0.05" />
          <Stars color={c} opacity={0.2} />
        </>
      );
      break;
    case "foil":
      art = (
        <>
          <defs>
            <radialGradient id="foilGrad" cx="50%" cy="30%" r="80%">
              <stop offset="0%" stopColor={c} stopOpacity="0.25" />
              <stop offset="55%" stopColor={c} stopOpacity="0.06" />
              <stop offset="100%" stopColor={c} stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="400" height="600" fill="url(#foilGrad)" />
          {[40, 90, 140, 190].map((r, index) => (
            <circle key={index} cx={index % 2 ? 320 : 80} cy={140 + index * 110} r={r} stroke={c} strokeWidth="0.6" opacity="0.18" />
          ))}
          <path d="M 30 30 L 370 30 L 370 570 L 30 570 Z" stroke={c} strokeWidth="0.8" opacity="0.35" />
          <path d="M 40 40 L 360 40 L 360 560 L 40 560 Z" stroke={c} strokeWidth="0.4" opacity="0.2" />
          <Stars color={c} opacity={0.25} />
        </>
      );
      break;
    case "ribbon":
      art = (
        <>
          <path d="M 200 210 C 140 150, 70 170, 80 230 C 90 290, 170 280, 200 240 C 230 280, 310 290, 320 230 C 330 170, 260 150, 200 210 Z" fill={c} fillOpacity="0.16" stroke={c} strokeWidth="0.9" opacity="0.45" />
          <path d="M 196 232 L 150 420 L 194 400 L 206 420 L 250 232" fill={c} fillOpacity="0.08" stroke={c} strokeWidth="0.7" opacity="0.35" />
          <circle cx="200" cy="228" r="15" fill={c} fillOpacity="0.2" stroke={c} strokeWidth="0.8" opacity="0.5" />
          <rect x="70" y="280" width="260" height="200" rx="12" stroke={c} strokeWidth="0.7" opacity="0.3" fill={c} fillOpacity="0.04" />
          <path d="M 200 280 L 200 480" stroke={c} strokeWidth="0.6" strokeDasharray="4 6" opacity="0.25" />
          <Stars color={c} opacity={0.18} />
        </>
      );
      break;
    case "galaxy":
      art = (
        <>
          <defs>
            <radialGradient id="nebula" cx="50%" cy="40%" r="60%">
              <stop offset="0%" stopColor="#7C6BFF" stopOpacity="0.28" />
              <stop offset="55%" stopColor="#3D4BB5" stopOpacity="0.1" />
              <stop offset="100%" stopColor="#050817" stopOpacity="0" />
            </radialGradient>
          </defs>
          <rect width="400" height="600" fill="url(#nebula)" />
          <Stars color="#EEF0FF" opacity={0.9} />
          <ellipse cx="200" cy="300" rx="150" ry="60" stroke="#B9C4FF" strokeWidth="0.5" opacity="0.12" transform="rotate(-18 200 300)" />
          <ellipse cx="200" cy="300" rx="120" ry="44" stroke="#B9C4FF" strokeWidth="0.4" opacity="0.1" transform="rotate(-18 200 300)" />
        </>
      );
      break;
    case "chest":
      art = (
        <>
          <path d="M 96 300 Q 96 236 200 226 Q 304 236 304 300 L 304 330 L 96 330 Z" fill={c} fillOpacity="0.1" stroke={c} strokeWidth="1" opacity="0.45" />
          <rect x="96" y="330" width="208" height="150" rx="6" fill={c} fillOpacity="0.07" stroke={c} strokeWidth="0.9" opacity="0.4" />
          <path d="M 96 330 L 304 330 M 96 366 L 304 366" stroke={c} strokeWidth="0.6" opacity="0.3" />
          <rect x="184" y="314" width="32" height="48" rx="5" fill={c} fillOpacity="0.2" stroke={c} strokeWidth="0.9" opacity="0.6" />
          <circle cx="200" cy="332" r="4" fill={c} opacity="0.7" />
          <path d="M 116 296 Q 200 260 284 296" stroke={c} strokeWidth="0.6" opacity="0.3" fill="none" />
          <ellipse cx="200" cy="520" rx="120" ry="16" fill={c} opacity="0.07" />
          <Stars color={c} opacity={0.22} />
        </>
      );
      break;
    case "wheel":
      art = (
        <>
          <circle cx="200" cy="300" r="120" stroke={c} strokeWidth="0.8" opacity="0.25" />
          <circle cx="200" cy="300" r="92" stroke={c} strokeWidth="0.5" opacity="0.2" />
          {Array.from({ length: 8 }).map((_, index) => {
            const angle = (index * Math.PI) / 4;
            return (
              <path
                key={index}
                d={`M 200 300 L ${200 + Math.cos(angle) * 120} ${300 + Math.sin(angle) * 120}`}
                stroke={c}
                strokeWidth="0.5"
                opacity="0.16"
              />
            );
          })}
          <circle cx="200" cy="300" r="8" fill={c} opacity="0.4" />
          <path d="M 200 166 L 194 186 L 206 186 Z" fill={c} opacity="0.6" />
          <path d="M 60 520 Q 200 480 340 520" stroke={c} strokeWidth="0.7" opacity="0.3" fill="none" />
          <Stars color={c} opacity={0.18} />
        </>
      );
      break;
    case "origami":
      art = (
        <>
          <path d="M 200 80 L 320 220 L 200 360 L 80 220 Z" fill={c} fillOpacity="0.06" stroke={c} strokeWidth="0.8" opacity="0.35" />
          <path d="M 200 80 L 200 360 M 80 220 L 320 220" stroke={c} strokeWidth="0.5" opacity="0.22" />
          <path d="M 80 360 L 200 420 L 320 360 L 320 520 L 200 580 L 80 520 Z" fill={c} fillOpacity="0.05" stroke={c} strokeWidth="0.7" opacity="0.3" />
          <path d="M 80 360 L 200 420 L 320 360 M 200 420 L 200 580" stroke={c} strokeWidth="0.5" opacity="0.2" />
          <circle cx="200" cy="220" r="6" fill={c} opacity="0.3" />
          <path d="M 30 120 L 70 100 L 70 140 Z" fill={c} opacity="0.08" />
          <path d="M 370 470 L 330 450 L 330 490 Z" fill={c} opacity="0.08" />
        </>
      );
      break;
    default:
      art = <Stars color={c} opacity={0.5} />;
  }

  return (
    <div className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)} aria-hidden="true">
      <svg viewBox="0 0 400 600" preserveAspectRatio="xMidYMid slice" className="h-full w-full" fill="none" style={{ opacity }}>
        {art}
      </svg>
    </div>
  );
}

export function MotifDivider({ motif, theme }: { motif: Motif; theme: TemplateTheme }) {
  const c = theme.accent;
  return (
    <svg viewBox="0 0 200 24" className="mx-auto h-5 w-40" fill="none" aria-hidden="true">
      <path d="M 0 12 L 70 12" stroke={c} strokeWidth="0.7" opacity="0.45" />
      <path d="M 130 12 L 200 12" stroke={c} strokeWidth="0.7" opacity="0.45" />
      {motif === "olive" || motif === "blossom" ? (
        <g stroke={c} strokeWidth="0.8" fill={c} fillOpacity="0.15">
          <path d="M 100 12 C 92 6, 86 4, 80 4 C 86 8, 90 12, 100 12 Z" />
          <path d="M 100 12 C 108 6, 114 4, 120 4 C 114 8, 110 12, 100 12 Z" />
          <path d="M 100 12 C 92 18, 86 20, 80 20 C 86 16, 90 12, 100 12 Z" />
          <path d="M 100 12 C 108 18, 114 20, 120 20 C 114 16, 110 12, 100 12 Z" />
        </g>
      ) : motif === "moon" || motif === "galaxy" || motif === "waxSeal" ? (
        <g stroke={c} strokeWidth="0.7" fill="none">
          <path d="M 100 16 A 6 6 0 1 0 100 4 A 4.6 4.6 0 1 1 100 16 Z" fill={c} fillOpacity="0.2" />
          <circle cx="90" cy="8" r="0.9" fill={c} />
          <circle cx="112" cy="15" r="0.7" fill={c} />
        </g>
      ) : motif === "terracotta" || motif === "mihrab" || motif === "sapphire" || motif === "emeraldArch" ? (
        <g stroke={c} strokeWidth="0.8">
          <path d="M 88 18 L 88 12 Q 100 4 112 12 L 112 18" fill={c} fillOpacity="0.1" />
          <circle cx="100" cy="12" r="1" fill={c} />
        </g>
      ) : (
        <g stroke={c} strokeWidth="0.7">
          <path d="M 100 4 L 106 12 L 100 20 L 94 12 Z" fill={c} fillOpacity="0.14" />
          <circle cx="100" cy="12" r="1.2" fill={c} />
        </g>
      )}
    </svg>
  );
}
