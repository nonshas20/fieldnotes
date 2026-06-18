"use client";

import * as React from "react";
import { motion, useScroll, useSpring } from "framer-motion";

/** A thin clay-colored bar at the very top showing reading progress. */
export function ScrollProgress() {
  const { scrollYProgress } = useScroll();
  const scaleX = useSpring(scrollYProgress, {
    stiffness: 120,
    damping: 30,
    mass: 0.4,
  });
  return (
    <motion.div
      style={{ scaleX }}
      className="fixed inset-x-0 top-0 z-[60] h-0.5 origin-left bg-primary"
    />
  );
}

/** Editorial section label like "01 / Features". */
export function SectionLabel({
  index,
  children,
  className,
}: {
  index: string;
  children: React.ReactNode;
  className?: string;
}) {
  return (
    <div className={"flex items-center gap-3 " + (className ?? "")}>
      <span className="font-mono text-[11px] tabular-nums text-primary">
        {index}
      </span>
      <span className="h-px w-8 bg-primary/40" />
      <span className="font-mono text-[10px] uppercase tracking-[0.3em] text-muted-foreground">
        {children}
      </span>
    </div>
  );
}
