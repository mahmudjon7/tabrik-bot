"use client";

import { useMemo } from "react";
import type { CSSProperties } from "react";
import type { Category, Level } from "@/lib/types";
import { cn } from "@/lib/cn";

type Particle = {
  left: number;
  size: number;
  delay: number;
  duration: number;
  drift: number;
  rotate: number;
  opacity: number;
  tint: number;
};

const COUNTS: Record<Level, number> = { calm: 7, medium: 11, rich: 17 };

function makeParticles(seedKey: string, count: number): Particle[] {
  let seed = 0;
  for (let i = 0; i < seedKey.length; i += 1) seed = (seed * 31 + seedKey.charCodeAt(i)) % 100000;
  const random = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  return Array.from({ length: count }, (_, index) => ({
    left: Math.round(random() * 96),
    size: 6 + Math.round(random() * 12),
    delay: -Math.round(random() * 24),
    duration: 14 + Math.round(random() * 14),
    drift: Math.round((random() - 0.5) * 120),
    rotate: Math.round(random() * 360),
    opacity: 0.35 + random() * 0.5,
    tint: index % 4,
  }));
}

/** Floating petals, balloons and gold dust that match each category. */
export function AmbientParticles({
  category,
  level,
  accent,
  className,
  fixed = false,
}: {
  category: Category;
  level: Level;
  accent: string;
  className?: string;
  fixed?: boolean;
}) {
  const count = COUNTS[level];
  const particles = useMemo(() => makeParticles(`${category}-${level}`, count), [category, level, count]);

  const birthday = category === "birthday" || category === "mom" || category === "girl";
  const palette =
    birthday
        ? [accent, "#E4573D", "#F2C14E", "#7FB7BE", "#B48EAD"]
        : category === "celebration"
          ? [accent, "#E2C98F", "#F5E7C0", "#D9B872"]
          : [accent, "#F4E6E0", "#E8D3A0", "#F7EFE7"];

  return (
    <div
      aria-hidden="true"
      className={cn(
        "pointer-events-none z-[1] overflow-hidden",
        fixed ? "fixed inset-0" : "absolute inset-0",
        className,
      )}
    >
      {particles.map((particle, index) => {
        const color = palette[particle.tint % palette.length];
        const common = {
          left: `${particle.left}%`,
          animationDelay: `${particle.delay}s`,
          animationDuration: `${particle.duration}s`,
          opacity: particle.opacity,
          ["--amb-drift" as string]: `${particle.drift}px`,
          ["--amb-rotate" as string]: `${particle.rotate}deg`,
          ["--amb-opacity" as string]: particle.opacity,
        } as CSSProperties;

        if (birthday) {
          return (
            <span
              key={index}
              className="amb-particle amb-rise absolute bottom-0 block"
              style={{ ...common, width: particle.size, height: particle.size * 1.25 }}
            >
              <span
                className="block h-full w-full rounded-[50%_50%_48%_48%/42%_42%_58%_58%]"
                style={{
                  background: `radial-gradient(circle at 32% 28%, rgba(255,255,255,0.75), ${color} 55%, ${color} 100%)`,
                  boxShadow: `0 0 12px ${color}44`,
                }}
              />
              <span className="mx-auto block h-3 w-px" style={{ background: `${color}88` }} />
            </span>
          );
        }

        if (category === "celebration" && index % 3 === 0) {
          return (
            <span
              key={index}
              className="amb-particle amb-twinkle absolute top-0 block h-1 w-1 rounded-full"
              style={{ ...common, top: `${8 + (particle.left % 80)}%`, background: color, boxShadow: `0 0 10px ${color}` }}
            />
          );
        }

        return (
          <span
            key={index}
            className={cn("amb-particle absolute top-0 block", index % 4 === 0 ? "amb-rise" : "amb-fall")}
            style={{
              ...common,
              top: particle.left % 5 === 0 ? "60%" : "-6%",
              width: particle.size * 0.72,
              height: particle.size,
              background: `linear-gradient(135deg, ${color}, ${color}aa)`,
              borderRadius: "62% 38% 58% 42% / 46% 62% 38% 54%",
              boxShadow: `0 0 8px ${color}33`,
            }}
          />
        );
      })}
    </div>
  );
}
