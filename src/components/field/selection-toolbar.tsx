"use client";

import * as React from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Trash2, X, CheckSquare } from "lucide-react";
import { cn } from "@/lib/utils";

interface SelectionToolbarProps {
  count: number;
  onSelectAll: () => void;
  onDelete: () => void;
  onCancel: () => void;
  deleting?: boolean;
}

/** A floating toolbar that appears when in selection mode. */
export function SelectionToolbar({
  count,
  onSelectAll,
  onDelete,
  onCancel,
  deleting,
}: SelectionToolbarProps) {
  return (
    <AnimatePresence>
      {count >= 0 && (
        <motion.div
          initial={{ y: 80, opacity: 0 }}
          animate={{ y: 0, opacity: 1 }}
          exit={{ y: 80, opacity: 0 }}
          transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
          className="fixed inset-x-0 bottom-0 z-50 flex justify-center px-4 pb-[max(1rem,env(safe-area-inset-bottom))] lg:pb-6"
        >
          <div className="flex w-full max-w-md items-center gap-2 rounded-full border border-border/60 bg-card/90 px-3 py-2 shadow-2xl backdrop-blur-xl">
            {/* count */}
            <span className="flex shrink-0 items-center gap-1.5 px-1 font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
              {count} {count === 1 ? "selected" : "selected"}
            </span>

            <div className="flex-1" />

            {/* select all */}
            <button
              type="button"
              onClick={onSelectAll}
              className="inline-flex items-center gap-1.5 rounded-full border border-border bg-background/60 px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
            >
              <CheckSquare className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">All</span>
            </button>

            {/* delete */}
            <button
              type="button"
              onClick={onDelete}
              disabled={count === 0 || deleting}
              className={cn(
                "inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 font-mono text-[10px] uppercase tracking-wider transition-all disabled:opacity-40",
                count > 0
                  ? "bg-destructive text-white hover:brightness-105 active:scale-95"
                  : "bg-muted text-muted-foreground"
              )}
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Delete</span>
            </button>

            {/* cancel */}
            <button
              type="button"
              onClick={onCancel}
              aria-label="Cancel selection"
              className="inline-flex h-7 w-7 shrink-0 items-center justify-center rounded-full border border-border bg-background/60 text-muted-foreground transition-colors hover:border-foreground/30 hover:text-foreground"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  );
}
