import { cn } from "@/lib/cn";

type OrbTone = "warm" | "sapphire" | "emerald" | "burgundy" | "custom";

const TONES: Record<Exclude<OrbTone, "custom">, string[]> = {
  warm: [
    "radial-gradient(circle, rgba(197,160,89,0.55) 0%, rgba(197,160,89,0) 70%)",
    "radial-gradient(circle, rgba(217,171,160,0.45) 0%, rgba(217,171,160,0) 70%)",
    "radial-gradient(circle, rgba(22,38,62,0.22) 0%, rgba(22,38,62,0) 72%)",
    "radial-gradient(circle, rgba(20,54,43,0.18) 0%, rgba(20,54,43,0) 72%)",
  ],
  sapphire: [
    "radial-gradient(circle, rgba(197,160,89,0.4) 0%, rgba(197,160,89,0) 70%)",
    "radial-gradient(circle, rgba(70,112,180,0.4) 0%, rgba(70,112,180,0) 72%)",
    "radial-gradient(circle, rgba(226,201,143,0.25) 0%, rgba(226,201,143,0) 70%)",
  ],
  emerald: [
    "radial-gradient(circle, rgba(197,160,89,0.36) 0%, rgba(197,160,89,0) 70%)",
    "radial-gradient(circle, rgba(54,120,94,0.4) 0%, rgba(54,120,94,0) 72%)",
    "radial-gradient(circle, rgba(226,201,143,0.22) 0%, rgba(226,201,143,0) 70%)",
  ],
  burgundy: [
    "radial-gradient(circle, rgba(197,160,89,0.4) 0%, rgba(197,160,89,0) 70%)",
    "radial-gradient(circle, rgba(150,50,66,0.42) 0%, rgba(150,50,66,0) 72%)",
    "radial-gradient(circle, rgba(226,201,143,0.22) 0%, rgba(226,201,143,0) 70%)",
  ],
};

const LAYOUT = [
  { top: "-10%", left: "-8%", w: "46vw", h: "46vw", max: 620, delay: "0s", anim: "animate-drift" },
  { top: "18%", right: "-12%", w: "38vw", h: "38vw", max: 520, delay: "-7s", anim: "animate-drift-slow" },
  { bottom: "-16%", left: "18%", w: "42vw", h: "42vw", max: 560, delay: "-13s", anim: "animate-drift" },
  { top: "48%", left: "34%", w: "22vw", h: "22vw", max: 320, delay: "-4s", anim: "animate-drift-slow" },
];

export function AmbientOrbs({
  tone = "warm",
  colors,
  className,
  opacity = 0.7,
  count = 4,
}: {
  tone?: OrbTone;
  colors?: string[];
  className?: string;
  opacity?: number;
  count?: number;
}) {
  const palette = colors && colors.length ? colors : tone === "custom" ? TONES.warm : TONES[tone];
  return (
    <div aria-hidden="true" className={cn("pointer-events-none absolute inset-0 overflow-hidden", className)}>
      {LAYOUT.slice(0, count).map((orb, index) => (
        <span
          key={index}
          className={cn("orb", orb.anim)}
          style={{
            top: orb.top,
            left: orb.left,
            right: orb.right,
            bottom: orb.bottom,
            width: orb.w,
            height: orb.h,
            maxWidth: orb.max,
            maxHeight: orb.max,
            background: palette[index % palette.length],
            opacity,
            animationDelay: orb.delay,
          }}
        />
      ))}
    </div>
  );
}
