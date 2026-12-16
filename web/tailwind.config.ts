import type { Config } from "tailwindcss";

const config: Config = {
  content: [
    "./src/app/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/components/**/*.{js,ts,jsx,tsx,mdx}",
    "./src/lib/**/*.{js,ts,jsx,tsx,mdx}",
  ],
  theme: {
    extend: {
      colors: {
        ivory: {
          DEFAULT: "#FAF7F2",
          50: "#FDFBF8",
          100: "#FAF7F2",
          200: "#F3EDE3",
          300: "#E9DFD1",
        },
        burgundy: {
          DEFAULT: "#4A1C24",
          light: "#6B2A35",
          deep: "#32121A",
        },
        sapphire: {
          DEFAULT: "#16263E",
          light: "#22395B",
          deep: "#0D1728",
        },
        emerald: {
          DEFAULT: "#14362B",
          light: "#1E4A3B",
          deep: "#0C221B",
        },
        champagne: {
          DEFAULT: "#C5A059",
          light: "#E2C98F",
          pale: "#F1E5CB",
          deep: "#A37F3B",
        },
      },
      fontFamily: {
        serif: ["'Cormorant Garamond'", "Georgia", "serif"],
        sans: ["'Plus Jakarta Sans'", "system-ui", "sans-serif"],
        script: ["'Great Vibes'", "cursive"],
      },
      boxShadow: {
        glass: "0 24px 70px -30px rgba(74, 28, 36, 0.28), 0 2px 10px rgba(74, 28, 36, 0.04)",
        luxe: "0 40px 120px -40px rgba(74, 28, 36, 0.35)",
        gold: "0 10px 40px -12px rgba(197, 160, 89, 0.55)",
      },
      borderRadius: {
        "4xl": "2rem",
        "5xl": "2.75rem",
      },
      keyframes: {
        drift: {
          "0%, 100%": { transform: "translate3d(0,0,0) scale(1)" },
          "33%": { transform: "translate3d(40px,-30px,0) scale(1.08)" },
          "66%": { transform: "translate3d(-30px,24px,0) scale(0.96)" },
        },
        floaty: {
          "0%, 100%": { transform: "translateY(0) rotate(0deg)" },
          "50%": { transform: "translateY(-14px) rotate(3deg)" },
        },
        shimmer: {
          "0%": { backgroundPosition: "-200% 0" },
          "100%": { backgroundPosition: "200% 0" },
        },
        spinSlow: {
          to: { transform: "rotate(360deg)" },
        },
        pulseSoft: {
          "0%, 100%": { opacity: "0.45" },
          "50%": { opacity: "0.9" },
        },
        fall: {
          "0%": { transform: "translateY(-10%) rotate(0deg)", opacity: "0" },
          "10%": { opacity: "0.8" },
          "100%": { transform: "translateY(110vh) rotate(320deg)", opacity: "0" },
        },
        twinkle: {
          "0%, 100%": { opacity: "0.15", transform: "scale(0.8)" },
          "50%": { opacity: "1", transform: "scale(1.15)" },
        },
        sheen: {
          "0%": { transform: "translateX(-120%) skewX(-18deg)" },
          "100%": { transform: "translateX(220%) skewX(-18deg)" },
        },
      },
      animation: {
        drift: "drift 22s ease-in-out infinite",
        "drift-slow": "drift 38s ease-in-out infinite",
        floaty: "floaty 7s ease-in-out infinite",
        shimmer: "shimmer 6s linear infinite",
        "spin-slow": "spinSlow 18s linear infinite",
        pulseSoft: "pulseSoft 5s ease-in-out infinite",
        fall: "fall 14s linear infinite",
        twinkle: "twinkle 4s ease-in-out infinite",
        sheen: "sheen 3.2s ease-in-out infinite",
      },
    },
  },
  plugins: [],
};

export default config;
