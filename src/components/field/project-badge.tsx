"use client";

import * as React from "react";
import { PROJECT_COLOR_MAP, type Project } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ProjectBadgeProps {
  project: Project;
  className?: string;
  size?: "sm" | "md";
}

/** Small inline chip showing a project's color dot + name. */
export function ProjectBadge({ project, className, size = "sm" }: ProjectBadgeProps) {
  const meta = PROJECT_COLOR_MAP[project.color];
  const color = `var(--color-${meta?.colorVar ?? "proj-stone"})`;
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-border/70 bg-card/50 font-mono uppercase tracking-wide",
        size === "sm" ? "px-2 py-0.5 text-[10px]" : "px-2.5 py-1 text-[11px]",
        className
      )}
    >
      <span
        aria-hidden
        className={size === "sm" ? "h-1.5 w-1.5 rounded-full" : "h-2 w-2 rounded-full"}
        style={{ backgroundColor: color }}
      />
      <span className="text-muted-foreground">{project.name}</span>
    </span>
  );
}

/** Just the color dot, useful in compact lists. */
export function ProjectDot({ project }: { project: Project }) {
  const meta = PROJECT_COLOR_MAP[project.color];
  return (
    <span
      aria-hidden
      className="h-2.5 w-2.5 rounded-full"
      style={{ backgroundColor: `var(--color-${meta?.colorVar ?? "proj-stone"})` }}
    />
  );
}
