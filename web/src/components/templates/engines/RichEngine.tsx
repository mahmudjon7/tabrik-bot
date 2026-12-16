import type { ReactNode } from "react";
import { EngineProvider } from "./EngineContext";

const SPARKS = [
  [6, 10, 4], [18, 28, 2.5], [32, 6, 2], [46, 40, 4.5], [58, 14, 2.5],
  [72, 32, 3], [88, 8, 2], [12, 52, 3.5], [26, 74, 2], [42, 62, 2.6],
  [64, 82, 3.2], [82, 58, 2.2], [94, 88, 3], [52, 92, 2], [8, 86, 2.8],
  [76, 72, 1.8], [36, 20, 1.6], [66, 48, 1.8], [90, 40, 1.5], [22, 44, 1.4],
];

/** Group C — cinematic aurora, richer sparkle field and interactive atmosphere. */
export function RichEngine({ children, accent }: { children: ReactNode; accent: string }) {
  return (
    <EngineProvider value="rich">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
        <span
          className="absolute -left-1/4 top-[10%] h-[55%] w-[150%] opacity-[0.16] blur-3xl"
          style={{
            background: `radial-gradient(ellipse at center, ${accent} 0%, transparent 65%)`,
            animation: "orb-pulse 9s ease-in-out infinite",
          }}
        />
        {SPARKS.map(([left, top, size], index) => (
          <span
            key={index}
            className="absolute rounded-full"
            style={{
              left: `${left}%`,
              top: `${top}%`,
              width: size,
              height: size,
              background: index % 4 === 0 ? "#ffffff" : accent,
              opacity: 0.55,
              boxShadow: `0 0 ${size * 7}px ${accent}`,
              animation: `soft-float ${5.5 + (index % 6) * 1.2}s ease-in-out ${index * 0.22}s infinite`,
            }}
          />
        ))}
      </div>
      {children}
    </EngineProvider>
  );
}
