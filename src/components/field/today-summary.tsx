"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { TrendingUp, Target, Layers, Clock } from "lucide-react";
import { CountUp } from "./count-up";
import { CATEGORY_MAP, toDateKey, type Entry } from "@/lib/types";
import { cn } from "@/lib/utils";

interface TodaySummaryProps {
  entries: Entry[]; // all entries (for project count etc.)
}

export function TodaySummary({ entries }: TodaySummaryProps) {
  const today = toDateKey();
  const todayEntries = React.useMemo(
    () => entries.filter((e) => e.date === today),
    [entries, today]
  );

  const todayCount = todayEntries.length;
  const todayProjects = React.useMemo(() => {
    const s = new Set<string>();
    for (const e of todayEntries) if (e.projectId) s.add(e.projectId);
    return s.size;
  }, [todayEntries]);
  const todayFocus =
    todayEntries.length > 0
      ? Math.round(
          (todayEntries.reduce((s, e) => s + e.focus, 0) /
            todayEntries.length) *
            10
        ) / 10
      : 0;

  // Top category today
  const topCategory = React.useMemo(() => {
    const m = new Map<string, number>();
    for (const e of todayEntries)
      m.set(e.category, (m.get(e.category) ?? 0) + 1);
    let best: string | null = null;
    let bestN = 0;
    for (const [k, n] of m) if (n > bestN) { best = k; bestN = n; }
    return best ? { id: best, count: bestN } : null;
  }, [todayEntries]);

  // Progress toward a "good day" target (5 entries).
  const target = 5;
  const progress = Math.min(todayCount / target, 1);

  // Greeting based on hour
  const hour = new Date().getHours();
  const greeting =
    hour < 5
      ? "Burning the midnight oil"
      : hour < 12
      ? "Good morning"
      : hour < 17
      ? "Good afternoon"
      : hour < 21
      ? "Good evening"
      : "Wrapping up";

  return (
    <motion.section
      initial={{ opacity: 0, y: 12 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.5, ease: [0.22, 1, 0.36, 1] }}
      className="relative overflow-hidden rounded-2xl border border-border bg-card/70 p-5 shadow-sm backdrop-blur-sm sm:p-6"
    >
      {/* soft gradient accent */}
      <div
        aria-hidden
        className="pointer-events-none absolute -right-16 -top-16 h-48 w-48 rounded-full opacity-[0.07] blur-2xl"
        style={{ backgroundColor: "var(--color-primary)" }}
      />

      <div className="relative flex flex-col gap-5 sm:flex-row sm:items-center sm:justify-between">
        {/* left: greeting + headline */}
        <div className="min-w-0 flex-1">
          <p className="font-mono text-[10px] uppercase tracking-[0.25em] text-muted-foreground">
            {greeting}
          </p>
          <h2 className="mt-1 font-serif text-2xl leading-tight text-foreground sm:text-3xl">
            {todayCount === 0
              ? "Nothing logged yet today."
              : todayCount === 1
              ? "One down. Keep the rhythm."
              : `${todayCount} entries logged today.`}
          </h2>
          <p className="mt-1.5 text-sm text-muted-foreground">
            {todayCount === 0
              ? "Your dispatch is open — log what you ship, meet, or fix."
              : todayCount < target
              ? `${target - todayCount} more to hit a full day.`
              : "You've hit a full day — nice work."}
          </p>

          {/* progress bar */}
          <div className="mt-3 flex items-center gap-2">
            <div className="relative h-1.5 flex-1 max-w-[200px] overflow-hidden rounded-full bg-muted">
              <motion.div
                initial={{ width: 0 }}
                animate={{ width: `${progress * 100}%` }}
                transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.2 }}
                className="h-full rounded-full"
                style={{ backgroundColor: "var(--color-primary)" }}
              />
            </div>
            <span className="font-mono text-[10px] tabular-nums text-muted-foreground">
              {todayCount}/{target}
            </span>
          </div>
        </div>

        {/* right: stat tiles */}
        <div className="grid grid-cols-3 gap-2 sm:gap-2.5">
          <StatTile
            icon={Layers}
            label="Projects"
            value={todayProjects}
            accent
          />
          <StatTile
            icon={TrendingUp}
            label="Avg focus"
            value={todayFocus}
            suffix={todayFocus ? "" : "—"}
          />
          <StatTile
            icon={Target}
            label="Top cat"
            value={
              topCategory
                ? (CATEGORY_MAP[topCategory.id]?.label.slice(0, 4) ?? "—")
                : "—"
            }
            isText
          />
        </div>
      </div>
    </motion.section>
  );
}

function StatTile({
  icon: Icon,
  label,
  value,
  suffix,
  accent,
  isText,
}: {
  icon: React.ComponentType<{ className?: string }>;
  label: string;
  value: number | string;
  suffix?: string;
  accent?: boolean;
  isText?: boolean;
}) {
  return (
    <div
      className={cn(
        "flex flex-col items-center justify-center rounded-xl border px-2 py-2.5 text-center transition-colors",
        accent
          ? "border-primary/20 bg-primary/5"
          : "border-border bg-background/40"
      )}
    >
      <Icon
        className={cn(
          "mb-1 h-3.5 w-3.5",
          accent ? "text-primary" : "text-muted-foreground"
        )}
      />
      <span className="font-serif text-lg leading-none tabular-nums text-foreground">
        {isText ? value : <CountUp value={Number(value) || 0} />}
        {suffix && <span className="text-xs text-muted-foreground">{suffix}</span>}
      </span>
      <span className="mt-0.5 font-mono text-[8px] uppercase tracking-wider text-muted-foreground">
        {label}
      </span>
    </div>
  );
}
