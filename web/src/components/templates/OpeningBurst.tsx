"use client";

import { motion } from "framer-motion";
import { useMemo } from "react";

type BurstParticle = {
  dx: number;
  dy: number;
  rotate: number;
  delay: number;
  duration: number;
  kind: number;
  colorIndex: number;
  size: number;
};

const PARTY_COLORS = ["#C5A059", "#E2C98F", "#FAF7F2", "#D98BA4", "#B9C4FF", "#F2C14E"];

function makeParticles(): BurstParticle[] {
  const count = 28;
  let seed = 104729;
  const random = () => {
    seed = (seed * 9301 + 49297) % 233280;
    return seed / 233280;
  };
  return Array.from({ length: count }, (_, index) => {
    const angle = (index / count) * Math.PI * 2 + (random() - 0.5) * 0.5;
    const distance = 96 + random() * 210;
    return {
      dx: Math.round(Math.cos(angle) * distance),
      dy: Math.round(Math.sin(angle) * distance - 46 - random() * 46),
      rotate: Math.round((random() - 0.5) * 320),
      delay: Math.round(random() * 18) / 100,
      duration: 1.35 + random() * 1.0,
      kind: index % 4,
      colorIndex: Math.floor(random() * 6),
      size: 10 + Math.round(random() * 15),
    };
  });
}

function HeartShape({ color, size }: { color: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden="true">
      <path d="M12 21s-7.5-4.7-9.6-9.1C.9 8.5 2.6 4.8 6 4.2c2-.3 3.9.7 6 3 2.1-2.3 4-3.3 6-3 3.4.6 5.1 4.3 3.6 7.7C19.5 16.3 12 21 12 21z" />
    </svg>
  );
}

function SparkShape({ color, size }: { color: string; size: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill={color} aria-hidden="true">
      <path d="M12 0 L14.4 9.6 L24 12 L14.4 14.4 L12 24 L9.6 14.4 L0 12 L9.6 9.6 Z" />
    </svg>
  );
}

/** Celebratory ring and golden confetti sparkles. */
export function OpeningBurst({ accent, dark = false }: { accent: string; dark?: boolean }) {
  const particles = useMemo(() => makeParticles(), []);
  const palette = [accent, ...PARTY_COLORS];

  return (
    <div aria-hidden="true" data-opening-burst="true" className="pointer-events-none absolute inset-0 z-[70] overflow-hidden">
      {/* soft flash */}
      <motion.div
        className="absolute inset-0"
        style={{
          background: `radial-gradient(circle at 50% 52%, ${accent}55 0%, rgba(197,160,89,0.2) 34%, transparent 68%)`,
        }}
        initial={{ opacity: 0 }}
        animate={{ opacity: [0, 0.95, 0] }}
        transition={{ duration: 1.25, ease: "easeOut" }}
      />

      {/* expanding rings */}
      {[0, 0.14].map((delay, index) => (
        <motion.span
          key={index}
          className="absolute left-1/2 top-[52%] block h-28 w-28 -translate-x-1/2 -translate-y-1/2 rounded-full border"
          style={{ borderColor: index === 0 ? accent : "#FAF7F2" }}
          initial={{ scale: 0.3, opacity: 0 }}
          animate={{ scale: [0.35, 4.4], opacity: [0, 0.65, 0] }}
          transition={{ duration: 1.35, delay, ease: "easeOut" }}
        />
      ))}

      {particles.map((particle, index) => {
        const color = palette[particle.colorIndex % palette.length];
        const isSpark = particle.kind === 1;
        const isRect = particle.kind === 2;

        return (
          <motion.span
            key={index}
            className="absolute left-1/2 top-[52%] block"
            style={{ marginLeft: -particle.size / 2, marginTop: -particle.size / 2 }}
            initial={{ x: 0, y: 0, opacity: 0, scale: 0.3, rotate: 0 }}
            animate={{
              x: particle.dx,
              y: particle.dy,
              opacity: [0, 1, 1, 0],
              scale: [0.35, 1.05, 0.85],
              rotate: particle.rotate,
            }}
            transition={{ duration: particle.duration, delay: particle.delay, ease: "easeOut" }}
          >
            {isRect ? (
              <span
                className="block rounded-[3px]"
                style={{
                  width: particle.size,
                  height: particle.size * 0.5,
                  background: `linear-gradient(135deg, ${color}, ${color}aa)`,
                  boxShadow: `0 0 10px ${color}55`,
                }}
              />
                        ) : isSpark ? (
              <SparkShape color={color} size={particle.size * 0.8} />
                        ) : (
              <span style={{ color, filter: dark ? "drop-shadow(0 0 8px rgba(255,255,255,0.25))" : "drop-shadow(0 4px 10px rgba(74,28,36,0.18))" }}>
                <HeartShape color={color} size={particle.size} />
              </span>
            )}
          </motion.span>
        );
      })}
    </div>
  );
}
