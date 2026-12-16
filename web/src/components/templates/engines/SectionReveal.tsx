"use client";

import { motion, type Variants } from "framer-motion";
import type { ReactNode } from "react";
import { useEngineLevel } from "./EngineContext";

export function SectionReveal({
  children,
  className,
  delay = 0,
  amount = 0.18,
}: {
  children: ReactNode;
  className?: string;
  delay?: number;
  amount?: number;
}) {
  const level = useEngineLevel();

  const variants: Variants =
    level === "calm"
      ? {
          hidden: { opacity: 0 },
          visible: { opacity: 1, transition: { duration: 1.1, delay, ease: "easeOut" } },
        }
      : level === "medium"
        ? {
            hidden: { opacity: 0, y: 28 },
            visible: {
              opacity: 1,
              y: 0,
              transition: { duration: 0.85, delay, ease: [0.16, 1, 0.3, 1] },
            },
          }
        : {
            hidden: { opacity: 0, y: 38, scale: 0.985, filter: "blur(5px)" },
            visible: {
              opacity: 1,
              y: 0,
              scale: 1,
              filter: "blur(0px)",
              transition: { type: "spring", stiffness: 90, damping: 18, delay },
            },
          };

  return (
    <motion.div
      className={className}
      variants={variants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, amount }}
    >
      {children}
    </motion.div>
  );
}
