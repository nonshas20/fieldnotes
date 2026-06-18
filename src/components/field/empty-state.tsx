"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Feather, ArrowUp } from "lucide-react";

export function EmptyState({ onAction }: { onAction?: () => void }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="relative flex flex-col items-center justify-center overflow-hidden rounded-2xl border border-dashed border-border bg-card/40 px-6 py-16 text-center"
    >
      {/* soft radial glow */}
      <div
        aria-hidden
        className="pointer-events-none absolute -top-20 left-1/2 h-40 w-40 -translate-x-1/2 rounded-full opacity-[0.06] blur-3xl"
        style={{ backgroundColor: "var(--color-primary)" }}
      />
      <motion.div
        initial={{ scale: 0.8, opacity: 0 }}
        animate={{ scale: 1, opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.1, ease: [0.22, 1, 0.36, 1] }}
        className="relative mb-5"
      >
        <div className="absolute inset-0 -z-10 rounded-full bg-primary/10 blur-xl" />
        <div className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-border bg-card text-primary">
          <Feather className="h-6 w-6" />
        </div>
      </motion.div>
      <h3 className="font-serif text-2xl text-foreground">
        A blank page awaits.
      </h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
        Log your first accomplishment above — a shipped feature, a useful
        meeting, a hard-won fix. Small notes compound into a record you'll be
        glad to read back.
      </p>
      {onAction && (
        <button
          type="button"
          onClick={onAction}
          className="group mt-5 inline-flex items-center gap-1.5 rounded-full bg-primary px-4 py-2 text-sm font-medium text-primary-foreground shadow-sm transition-all hover:brightness-105 active:scale-[0.98] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring/50"
        >
          <ArrowUp className="h-3.5 w-3.5 transition-transform group-hover:-translate-y-0.5" />
          Write your first entry
        </button>
      )}
    </motion.div>
  );
}

