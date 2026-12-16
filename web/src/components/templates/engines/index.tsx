import type { ReactNode } from "react";
import type { Level } from "@/lib/types";
import { MinimalEngine } from "./MinimalEngine";
import { RevealEngine } from "./RevealEngine";
import { RichEngine } from "./RichEngine";

export { SectionReveal } from "./SectionReveal";
export { useEngineLevel } from "./EngineContext";

export function TemplateEngine({
  level,
  accent,
  children,
}: {
  level: Level;
  accent: string;
  children: ReactNode;
}) {
  if (level === "rich") return <RichEngine accent={accent}>{children}</RichEngine>;
  if (level === "medium") return <RevealEngine accent={accent}>{children}</RevealEngine>;
  return <MinimalEngine>{children}</MinimalEngine>;
}
