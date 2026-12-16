import type { ReactNode } from "react";
import { EngineProvider } from "./EngineContext";

const DUST = [
  [8, 12, 3, 0.5], [22, 34, 2, 0.35], [38, 8, 2.5, 0.4], [54, 46, 3.5, 0.3],
  [70, 16, 2, 0.5], [86, 38, 3, 0.4], [14, 62, 2.5, 0.35], [44, 72, 2, 0.5],
  [76, 66, 3.5, 0.3], [92, 82, 2, 0.45], [30, 90, 3, 0.3], [62, 94, 2.5, 0.4],
  [50, 24, 1.6, 0.6], [82, 56, 1.8, 0.5],
];

/** Group B — floating gold dust, parallax-friendly layers. */
export function RevealEngine({ children, accent }: { children: ReactNode; accent: string }) {
  return (
    <EngineProvider value="medium">
      <div aria-hidden="true" className="pointer-events-none absolute inset-0 z-[1] overflow-hidden">
        {DUST.map(([left, top, size, opacity], index) => (
          <span
            key={index}
            className="absolute rounded-full"
            style={{
              left: `${left}%`,
              top: `${top}%`,
              width: size,
              height: size,
              background: index % 3 === 0 ? "#fff8e8" : accent,
              opacity,
              boxShadow: `0 0 ${size * 5}px ${accent}`,
              animation: `soft-float ${6 + (index % 5) * 1.4}s ease-in-out ${index * 0.35}s infinite`,
            }}
          />
        ))}
      </div>
      {children}
    </EngineProvider>
  );
}
