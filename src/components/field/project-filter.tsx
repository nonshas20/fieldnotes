"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { useProjects } from "@/components/providers";
import { PROJECT_COLOR_MAP, type Entry, type Project } from "@/lib/types";
import { cn } from "@/lib/utils";

interface ProjectFilterProps {
  selected: string | null; // projectId or null for "all"
  onSelect: (projectId: string | null) => void;
  entries: Entry[]; // all entries, to compute counts
}

export function ProjectFilter({
  selected,
  onSelect,
  entries,
}: ProjectFilterProps) {
  const { data: projects = [] } = useProjects();
  const active = projects.filter((p) => !p.archived);

  // count entries per project (all-time, unfiltered)
  const counts = React.useMemo(() => {
    const m = new Map<string, number>();
    for (const e of entries) {
      if (e.projectId) m.set(e.projectId, (m.get(e.projectId) ?? 0) + 1);
    }
    return m;
  }, [entries]);

  const untagged = entries.filter((e) => !e.projectId).length;

  if (active.length === 0) {
    return (
      <div className="rounded-xl border border-border bg-card/50 p-4">
        <h3 className="mb-2 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          Projects
        </h3>
        <p className="text-xs leading-relaxed text-muted-foreground">
          No projects yet. Open{" "}
          <span className="font-mono text-foreground">Projects</span> in the
          top bar to add some.
        </p>
      </div>
    );
  }

  return (
    <div className="rounded-xl border border-border bg-card/50 p-4">
      <h3 className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        Filter by project
      </h3>
      <div className="flex flex-col gap-1">
        <FilterRow
          active={selected === null}
          onClick={() => onSelect(null)}
          label="All projects"
          count={entries.length}
        />
        {active.map((p) => (
          <FilterRow
            key={p.id}
            active={selected === p.id}
            onClick={() => onSelect(selected === p.id ? null : p.id)}
            project={p}
            count={counts.get(p.id) ?? 0}
          />
        ))}
        {untagged > 0 && (
          <FilterRow
            active={selected === "__untagged__"}
            onClick={() =>
              onSelect(selected === "__untagged__" ? null : "__untagged__")
            }
            label="Untagged"
            count={untagged}
            muted
          />
        )}
      </div>
    </div>
  );
}

function FilterRow({
  active,
  onClick,
  label,
  count,
  project,
  muted,
}: {
  active: boolean;
  onClick: () => void;
  label: string;
  count: number;
  project?: Project;
  muted?: boolean;
}) {
  const color = project
    ? `var(--color-${PROJECT_COLOR_MAP[project.color]?.colorVar ?? "proj-stone"})`
    : undefined;
  return (
    <button
      type="button"
      onClick={onClick}
      className={cn(
        "group flex items-center gap-2.5 rounded-lg px-2 py-1.5 text-left transition-colors",
        active
          ? "bg-accent text-accent-foreground"
          : "text-muted-foreground hover:bg-accent/50 hover:text-foreground"
      )}
    >
      {project ? (
        <motion.span
          layout
          aria-hidden
          className="h-2.5 w-2.5 shrink-0 rounded-full"
          style={{ backgroundColor: color }}
        />
      ) : (
        <span
          aria-hidden
          className={cn(
            "flex h-2.5 w-2.5 shrink-0 items-center justify-center text-[8px]",
            muted && "text-muted-foreground/60"
          )}
        >
          ○
        </span>
      )}
      <span
        className={cn(
          "min-w-0 flex-1 truncate text-sm",
          muted && "italic text-muted-foreground/70"
        )}
      >
        {label}
      </span>
      <span className="font-mono text-[11px] tabular-nums text-muted-foreground">
        {count}
      </span>
    </button>
  );
}
