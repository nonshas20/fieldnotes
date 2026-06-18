"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { Feather } from "lucide-react";

export function EmptyState() {
  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border bg-card/40 px-6 py-16 text-center"
    >
      <div className="relative mb-5">
        <div className="absolute inset-0 -z-10 rounded-full bg-primary/10 blur-xl" />
        <div className="inline-flex h-14 w-14 items-center justify-center rounded-full border border-border bg-card text-primary">
          <Feather className="h-6 w-6" />
        </div>
      </div>
      <h3 className="font-serif text-2xl text-foreground">
        A blank page awaits.
      </h3>
      <p className="mt-2 max-w-sm text-sm leading-relaxed text-muted-foreground">
        Log your first accomplishment above — a shipped feature, a useful
        meeting, a hard-won fix. Small notes compound into a record you'll be
        glad to read back.
      </p>
    </motion.div>
  );
}
