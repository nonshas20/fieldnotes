"use client";

import * as React from "react";
import { motion, useMotionValue, useSpring, useTransform } from "framer-motion";

interface CountUpProps {
  value: number;
  duration?: number;
  className?: string;
}

/** Smoothly animates a number from its previous value to the new one. */
export function CountUp({ value, className }: CountUpProps) {
  const mv = useMotionValue(value);
  const spring = useSpring(mv, { stiffness: 120, damping: 22, mass: 0.6 });
  const display = useTransform(spring, (v) => Math.round(v).toString());

  React.useEffect(() => {
    mv.set(value);
  }, [value, mv]);

  return <motion.span className={className}>{display}</motion.span>;
}
