"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { ThemeToggle } from "./theme-toggle";

interface MastheadProps {
  streak: number;
  weekCount: number;
}

export function Masthead({ streak, weekCount }: MastheadProps) {
  const now = new Date();
  const weekday = now.toLocaleDateString("en-US", { weekday: "long" });
  const monthDay = now.toLocaleDateString("en-US", {
    month: "long",
    day: "numeric",
  });

  return (
    <header className="sticky top-0 z-30 border-b border-border/60 bg-background/80 backdrop-blur-md">
      {/* top utility bar */}
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-2 sm:px-6">
        <span className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
          Field Notes
        </span>
        <ThemeToggle />
      </div>

      {/* masthead rule */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="rule-line h-px w-full" />
      </div>

      {/* big editorial date + edition meta */}
      <div className="mx-auto grid max-w-6xl grid-cols-1 gap-3 px-4 py-5 sm:grid-cols-[1fr_auto] sm:items-end sm:px-6 sm:py-6">
        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
        >
          <p className="font-mono text-[11px] uppercase tracking-[0.2em] text-muted-foreground">
            {weekday}
          </p>
          <h1 className="font-serif text-4xl leading-[1.05] tracking-tight text-foreground sm:text-5xl lg:text-6xl">
            {monthDay}
          </h1>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.08, ease: [0.22, 1, 0.36, 1] }}
          className="flex flex-col items-start gap-1 sm:items-end"
        >
          <div className="flex items-baseline gap-1.5">
            <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
              Edition No.
            </span>
            <span className="font-serif text-2xl text-foreground tabular-nums">
              {streak > 0 ? streak : 1}
            </span>
          </div>
          <p className="font-mono text-[10px] uppercase tracking-wider text-muted-foreground">
            {weekCount} this week{streak > 0 ? ` · ${streak}-day streak` : ""}
          </p>
        </motion.div>
      </div>

      {/* double rule */}
      <div className="mx-auto max-w-6xl px-4 sm:px-6">
        <div className="rule-line h-px w-full" />
      </div>
    </header>
  );
}
