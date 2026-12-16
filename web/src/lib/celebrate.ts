import confetti from "canvas-confetti";

export function celebrate(options?: { colors?: string[]; origin?: { x: number; y: number }; count?: number }): void {
  if (typeof window === "undefined") return;
  try {
    const colors = options?.colors ?? ["#C5A059", "#E2C98F", "#FAF7F2", "#D98BA4", "#A37F3B"];
    const origin = options?.origin ?? { x: 0.5, y: 0.62 };
    const count = options?.count ?? 90;
    confetti({
      particleCount: count,
      spread: 78,
      startVelocity: 34,
      gravity: 0.9,
      scalar: 0.95,
      ticks: 190,
      origin,
      colors,
      disableForReducedMotion: true,
    });
    window.setTimeout(() => {
      confetti({
        particleCount: Math.round(count * 0.55),
        spread: 110,
        startVelocity: 22,
        gravity: 0.75,
        scalar: 0.7,
        ticks: 160,
        origin: { x: 0.5, y: 0.5 },
        colors,
        disableForReducedMotion: true,
      });
    }, 260);
  } catch {
    /* confetti is decorative only */
  }
}

export function fireHeartConfetti(colors?: string[]): void {
  if (typeof window === "undefined") return;
  try {
    const palette = colors ?? ["#E05D5D", "#D98BA4", "#C5A059", "#FAF7F2"];
    for (let i = 0; i < 3; i += 1) {
      window.setTimeout(() => {
        confetti({
          particleCount: 36,
          angle: 60 + i * 30,
          spread: 55,
          startVelocity: 45,
          origin: { x: 0.15 + i * 0.35, y: 0.75 },
          colors: palette,
          scalar: 0.9,
          ticks: 200,
          disableForReducedMotion: true,
        });
      }, i * 160);
    }
  } catch {
    /* decorative only */
  }
}
