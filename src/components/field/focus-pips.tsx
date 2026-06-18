"use client";

import * as React from "react";
import { cn } from "@/lib/utils";

interface FocusPipsProps {
  value: number; // 1..5
  onChange?: (v: number) => void;
  readOnly?: boolean;
  size?: "sm" | "md";
  className?: string;
  label?: string;
}

const FOCUS_LABELS = ["", "drained", "low", "steady", "sharp", "in flow"];

/** A 1-5 focus/energy marker rendered as a row of pips. */
export function FocusPips({
  value,
  onChange,
  readOnly,
  size = "md",
  className,
  label = "Focus",
}: FocusPipsProps) {
  const [hover, setHover] = React.useState<number | null>(null);
  const shown = hover ?? value;

  return (
    <div
      className={cn("inline-flex items-center gap-2", className)}
      onMouseLeave={() => setHover(null)}
    >
      <span className="font-mono uppercase text-[10px] tracking-wider text-muted-foreground">
        {label}
      </span>
      <div className="flex items-center gap-1" role="group" aria-label="Focus level">
        {[1, 2, 3, 4, 5].map((n) => {
          const active = n <= shown;
          return (
            <button
              key={n}
              type="button"
              disabled={readOnly}
              aria-label={`Focus ${n} of 5`}
              onMouseEnter={() => !readOnly && setHover(n)}
              onClick={() => !readOnly && onChange?.(n === value ? n : n)}
              className={cn(
                "rounded-sm transition-all duration-200",
                size === "sm" ? "h-3.5 w-1.5" : "h-4 w-2",
                active
                  ? "bg-primary"
                  : "bg-border hover:bg-muted-foreground/50",
                readOnly ? "cursor-default" : "cursor-pointer hover:scale-y-110"
              )}
            />
          );
        })}
      </div>
      {!readOnly && shown > 0 && (
        <span className="font-mono text-[10px] text-muted-foreground tabular-nums w-12">
          {FOCUS_LABELS[shown]}
        </span>
      )}
    </div>
  );
}
