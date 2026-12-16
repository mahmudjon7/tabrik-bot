import type { ReactNode } from "react";
import { EngineProvider } from "./EngineContext";

/** Group A — quiet, typography-led, zero distraction. */
export function MinimalEngine({ children }: { children: ReactNode }) {
  return <EngineProvider value="calm">{children}</EngineProvider>;
}
