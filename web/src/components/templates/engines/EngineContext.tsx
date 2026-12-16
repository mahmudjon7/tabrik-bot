"use client";

import { createContext, useContext } from "react";
import type { Level } from "@/lib/types";

const EngineContext = createContext<Level>("calm");

export const EngineProvider = EngineContext.Provider;

export function useEngineLevel(): Level {
  return useContext(EngineContext);
}
