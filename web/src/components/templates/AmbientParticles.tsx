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
/** Romance gets extra particles on top of the regular count for a richer, dreamier scene. */
const ROMANCE_EXTRA = 5;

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

function HeartParticle({ color, size }: { color: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden="true">
      <path d="M12 21s-7.5-4.7-9.6-9.1C.9 8.5 2.6 4.8 6 4.2c2-.3 3.9.7 6 3 2.1-2.3 4-3.3 6-3 3.4.6 5.1 4.3 3.6 7.7C19.5 16.3 12 21 12 21z" />
    </svg>
  );
}

function PetalParticle({ color, size }: { color: string; size: number }) {
  return (
    <svg width={size} height={size * 1.18} viewBox="0 0 24 28" fill={color} aria-hidden="true">
      <path d="M12 1 C 19 6, 22.5 15, 17.5 23.5 C 14.2 29, 6.5 26.5, 4.5 19 C 2.6 11.5, 6.5 5, 12 1 Z" opacity="0.94" />
      <path
        d="M12 5 C 13.2 10.5, 12.4 16, 9.6 21.5"
        stroke="rgba(255,255,255,0.6)"
        strokeWidth="1.2"
        fill="none"
        strokeLinecap="round"
      />
    </svg>
  );
}

function BlossomParticle({ color, size, soft = "#FFF1F5" }: { color: string; size: number; soft?: string }) {
  return (
    <svg width={size} height={size} viewBox="0 0 40 40" aria-hidden="true">
      {[0, 72, 144, 216, 288].map((deg) => (
        <ellipse
          key={deg}
          cx="20"
          cy="11.5"
          rx="6.4"
          ry="9.2"
          fill={color}
          opacity="0.9"
          transform={`rotate(${deg} 20 20)`}
        />
      ))}
      <circle cx="20" cy="20" r="4" fill={soft} opacity="0.95" />
      <circle cx="20" cy="20" r="1.8" fill="#E2C98F" />
    </svg>
  );
}

function SparkParticle({ color, size }: { color: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden="true">
      <path d="M12 0 L14.4 9.6 L24 12 L14.4 14.4 L12 24 L9.6 14.4 L0 12 L9.6 9.6 Z" />
    </svg>
  );
}

const ROMANCE_KINDS = ["heart", "petal", "blossom", "petal", "spark", "heart"] as const;
/** Soft rose / blush / champagne palette for romance particles. */
const ROMANCE_PALETTE = ["#F26D8C", "#E84A6F", "#F6A6B8", "#F9C6D3", "#FFE3EA", "#D98BA4"];
const ROMANCE_GOLD = "#F0D8A6";

/** Floating petals, hearts, blossoms and gold dust that match each category. */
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
  const count = COUNTS[level] + (category === "romance" ? ROMANCE_EXTRA : 0);
  const particles = useMemo(() => makeParticles(`${category}-${level}`, count), [category, level, count]);

  const palette =
    category === "romance"
      ? [accent, ...ROMANCE_PALETTE]
      : category === "birthday"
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

        if (category === "romance") {
          const kind = ROMANCE_KINDS[index % ROMANCE_KINDS.length];

          if (kind === "spark") {
            const sparkSize = particle.size + 2;
            return (
              <span
                key={index}
                className="amb-particle amb-twinkle absolute block"
                style={{
                  ...common,
                  left: `${Math.min(94, particle.left)}%`,
                  top: `${6 + ((particle.left * 7) % 82)}%`,
                  width: sparkSize,
                  height: sparkSize,
                  opacity: 1,
                }}
              >
                <SparkParticle color={ROMANCE_GOLD} size={sparkSize} />
              </span>
            );
          }

          const falling = kind === "petal";
          const height = kind === "petal" ? particle.size * 1.3 : particle.size;
          return (
            <span
              key={index}
              className={cn("amb-particle absolute block", falling ? "amb-fall" : "amb-rise")}
              style={{
                ...common,
                ...(falling ? { top: "-8%" } : { bottom: 0 }),
                width: particle.size,
                height,
                opacity: kind === "blossom" ? Math.min(0.95, particle.opacity + 0.2) : particle.opacity,
                filter: kind === "heart" ? `drop-shadow(0 0 6px ${color}55)` : undefined,
              }}
            >
              {kind === "heart" ? (
                <HeartParticle color={color} size={particle.size} />
              ) : kind === "petal" ? (
                <PetalParticle color={color} size={particle.size} />
              ) : (
                <BlossomParticle color={color} size={particle.size} />
              )}
            </span>
          );
        }

        if (category === "birthday") {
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
