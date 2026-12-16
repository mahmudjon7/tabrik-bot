import type { TemplateDef } from "./types";

export function theme(partial: Partial<TemplateDef["theme"]> & Pick<TemplateDef["theme"], "background" | "ink" | "accent">): TemplateDef["theme"] {
  const dark = partial.dark ?? false;
  return {
    surface: dark ? "rgba(255,255,255,0.07)" : "rgba(255,255,255,0.62)",
    surfaceStrong: dark ? "rgba(255,255,255,0.12)" : "rgba(255,255,255,0.86)",
    border: dark ? "rgba(197,160,89,0.32)" : "rgba(197,160,89,0.28)",
    muted: dark ? "rgba(244,238,228,0.66)" : "rgba(66,54,46,0.62)",
    accentSoft: dark ? "rgba(197,160,89,0.16)" : "rgba(197,160,89,0.13)",
    glow: dark ? "rgba(197,160,89,0.34)" : "rgba(197,160,89,0.30)",
    ...partial,
    dark,
  };
}

const SCRIM = "linear-gradient(180deg,rgba(8,6,16,.5) 0%,rgba(8,6,16,.34) 42%,rgba(8,6,16,.68) 100%)";

/** Surat ustiga fonning o'z rangidan parda: och suratda rang xiralashmaydi, yozuv esa o'qiladi. */
export const tintScrim = (base: string, pale: boolean) => {
  const [top, mid, low] = pale ? ["b0", "a0", "cc"] : ["80", "4d", "b8"];
  return `linear-gradient(180deg,${base}${top} 0%,${base}${mid} 45%,${base}${low} 100%)`;
};

export function photoTheme(url: string, accent: string, base: string, scrim = SCRIM): TemplateDef["theme"] {
  return theme({
    dark: true,
    background: `${scrim}, url("${url}") center / cover no-repeat, ${base}`,
    ink: "#FFF8EF",
    accent,
    muted: "rgba(255,246,236,0.78)",
    surface: "rgba(12,8,20,0.42)",
    surfaceStrong: "rgba(12,8,20,0.6)",
    accentSoft: "rgba(255,255,255,0.1)",
    border: "rgba(255,255,255,0.24)",
    glow: `${accent}66`,
  });
}
