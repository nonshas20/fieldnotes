"use client";

import * as React from "react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { PROJECT_COLOR_MAP, type Project } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ProjectSelectProps {
  projects: Project[];
  value: string | null; // projectId or null for "no project"
  onChange: (projectId: string | null) => void;
  className?: string;
  size?: "sm" | "default";
}

const NONE = "__none__";

export function ProjectSelect({
  projects,
  value,
  onChange,
  className,
  size = "sm",
}: ProjectSelectProps) {
  const active = projects.filter((p) => !p.archived);
  const current = projects.find((p) => p.id === value) ?? null;

  return (
    <Select
      value={value ?? NONE}
      onValueChange={(v) => onChange(v === NONE ? null : v)}
    >
      <SelectTrigger
        size={size}
        aria-label="Project"
        className={cn(
          "min-w-[8.5rem] gap-1.5 font-mono uppercase tracking-wide",
          size === "sm" ? "text-[10px]" : "text-xs",
          className
        )}
      >
        {current ? (
          <span className="inline-flex items-center gap-1.5">
            <span
              aria-hidden
              className="h-2 w-2 rounded-full"
              style={{
                backgroundColor: `var(--color-${PROJECT_COLOR_MAP[current.color]?.colorVar ?? "proj-stone"})`,
              }}
            />
            <span className="truncate">{current.name}</span>
          </span>
        ) : (
          <span className="text-muted-foreground">No project</span>
        )}
      </SelectTrigger>
      <SelectContent>
        <SelectItem value={NONE}>
          <span className="font-mono text-[11px] uppercase tracking-wide text-muted-foreground">
            No project
          </span>
        </SelectItem>
        {active.map((p) => {
          const meta = PROJECT_COLOR_MAP[p.color];
          return (
            <SelectItem key={p.id} value={p.id}>
              <span className="inline-flex items-center gap-2">
                <span
                  aria-hidden
                  className="h-2 w-2 rounded-full"
                  style={{
                    backgroundColor: `var(--color-${meta?.colorVar ?? "proj-stone"})`,
                  }}
                />
                <span className="truncate">{p.name}</span>
              </span>
            </SelectItem>
          );
        })}
      </SelectContent>
    </Select>
  );
}
