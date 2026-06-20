"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { toDateKey } from "@/lib/types";
import { cn } from "@/lib/utils";

interface HeatmapDay {
  date: string;
  count: number;
}

interface HeatmapData {
  days: HeatmapDay[];
  total: number;
  activeDays: number;
  maxCount: number;
}

type Cell = HeatmapDay | null;

const CELL = 11;
const GAP = 3;

// Intensity backgrounds using color-mix with the primary token so the
// graph tints toward the clay accent in both light and dark themes.
const LEVEL_BG = [
  "color-mix(in oklch, var(--color-primary) 9%, var(--color-muted))",
  "color-mix(in oklch, var(--color-primary) 32%, var(--color-muted))",
  "color-mix(in oklch, var(--color-primary) 56%, var(--color-muted))",
  "color-mix(in oklch, var(--color-primary) 80%, var(--color-muted))",
  "var(--color-primary)",
];

function levelFor(count: number, max: number): number {
  if (count <= 0 || max <= 0) return 0;
  const r = count / max;
  if (r <= 0.25) return 1;
  if (r <= 0.5) return 2;
  if (r <= 0.75) return 3;
  return 4;
}

function buildWeeks(days: HeatmapDay[]): Cell[][] {
  if (days.length === 0) return [];
  // Parse the first date and pad the start so the first column begins on Sunday.
  const first = new Date(days[0].date + "T00:00:00");
  const pad = first.getDay(); // 0 = Sunday, so no padding needed if it's Sunday
  const padded: Cell[] = [...Array(pad).fill(null), ...days];
  const weeks: Cell[][] = [];
  for (let i = 0; i < padded.length; i += 7) {
    weeks.push(padded.slice(i, i + 7));
  }
  // Ensure every week column has exactly 7 slots.
  return weeks.map((w) => {
    const copy = [...w];
    while (copy.length < 7) copy.push(null);
    return copy;
  });
}

function monthLabelsFor(weeks: Cell[][]): string[] {
  let lastMonth = -1;
  return weeks.map((week) => {
    const first = week.find((d): d is HeatmapDay => d !== null);
    if (!first) return "";
    const d = new Date(first.date + "T00:00:00");
    const m = d.getMonth();
    if (m === lastMonth) return "";
    lastMonth = m;
    return d.toLocaleDateString("en-US", { month: "short" });
  });
}

export function Heatmap() {
  const [data, setData] = React.useState<HeatmapData | null>(null);
  const [loading, setLoading] = React.useState(true);
  const [error, setError] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError(false);
    fetch("/api/heatmap")
      .then(async (res) => {
        if (!res.ok) throw new Error("Failed to load heatmap");
        return (await res.json()) as HeatmapData;
      })
      .then((d) => {
        if (!cancelled) setData(d);
      })
      .catch(() => {
        if (!cancelled) setError(true);
      })
      .finally(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  if (loading) return <HeatmapSkeleton />;
  if (error || !data) {
    return (
      <div className="rounded-xl border border-border bg-card/50 p-4">
        <h3 className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          Activity
        </h3>
        <p className="mt-2 text-xs text-muted-foreground">
          Activity unavailable right now.
        </p>
      </div>
    );
  }

  const weeks = buildWeeks(data.days);
  const monthLabels = monthLabelsFor(weeks);
  const today = toDateKey();

  return (
    <div className="rounded-xl border border-border bg-card/50 p-4 transition-colors hover:border-foreground/15">
      {/* header */}
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <h3 className="font-serif text-base text-foreground">Activity</h3>
        <span className="font-mono text-[10px] uppercase tracking-[0.18em] text-muted-foreground">
          {data.activeDays} active {data.activeDays === 1 ? "day" : "days"} ·{" "}
          {data.total} {data.total === 1 ? "entry" : "entries"}
        </span>
      </div>

      {weeks.length === 0 ? (
        <p className="py-3 text-xs text-muted-foreground">
          No activity yet. Log something today to start the graph.
        </p>
      ) : (
        <>
          {/* graph — horizontally scrollable on small screens */}
          <div className="overflow-x-auto scroll-area-fancy">
            <div className="inline-block min-w-full">
              {/* month labels */}
              <div
                className="mb-1 flex"
                style={{ gap: GAP, height: 12 }}
                aria-hidden
              >
                {monthLabels.map((label, i) => (
                  <div
                    key={i}
                    className="overflow-visible whitespace-nowrap font-mono text-[9px] uppercase tracking-wide text-muted-foreground"
                    style={{ width: CELL }}
                  >
                    {label}
                  </div>
                ))}
              </div>

              {/* grid */}
              <div className="flex" style={{ gap: GAP }}>
                {weeks.map((week, wi) => (
                  <div
                    key={wi}
                    className="flex flex-col"
                    style={{ gap: GAP }}
                  >
                    {week.map((day, di) => {
                      if (!day) {
                        return (
                          <div
                            key={di}
                            style={{ width: CELL, height: CELL }}
                            aria-hidden
                          />
                        );
                      }
                      const lvl = levelFor(day.count, data.maxCount);
                      const isToday = day.date === today;
                      return (
                        <motion.div
                          key={day.date}
                          title={`${day.date} · ${day.count} ${
                            day.count === 1 ? "entry" : "entries"
                          }`}
                          initial={{ scale: 0, opacity: 0 }}
                          animate={{ scale: 1, opacity: 1 }}
                          transition={{
                            duration: 0.28,
                            delay: Math.min(
                              (wi * 7 + di) * 0.003,
                              0.6
                            ),
                            ease: [0.22, 1, 0.36, 1],
                          }}
                          className={cn(
                            "shrink-0 rounded-[2px]",
                            isToday && "ring-1 ring-foreground/50 ring-offset-1 ring-offset-card"
                          )}
                          style={{
                            width: CELL,
                            height: CELL,
                            backgroundColor: LEVEL_BG[lvl],
                          }}
                        />
                      );
                    })}
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* legend */}
          <div className="mt-3 flex items-center justify-end gap-1.5">
            <span className="font-mono text-[9px] uppercase tracking-wide text-muted-foreground">
              Less
            </span>
            {LEVEL_BG.map((bg, i) => (
              <div
                key={i}
                className="rounded-[2px]"
                style={{ width: CELL, height: CELL, backgroundColor: bg }}
              />
            ))}
            <span className="font-mono text-[9px] uppercase tracking-wide text-muted-foreground">
              More
            </span>
          </div>
        </>
      )}
    </div>
  );
}

function HeatmapSkeleton() {
  // Roughly match the grid proportions (53 columns × 7 rows).
  return (
    <div className="rounded-xl border border-border bg-card/50 p-4">
      <div className="mb-3 flex items-baseline justify-between gap-2">
        <div className="h-4 w-16 animate-pulse rounded bg-muted" />
        <div className="h-3 w-28 animate-pulse rounded bg-muted/70" />
      </div>
      <div className="overflow-hidden">
        <div className="flex" style={{ gap: GAP }}>
          {Array.from({ length: 26 }).map((_, wi) => (
            <div
              key={wi}
              className="flex flex-col"
              style={{ gap: GAP }}
            >
              {Array.from({ length: 7 }).map((_, di) => (
                <div
                  key={di}
                  className="animate-pulse rounded-[2px] bg-muted/70"
                  style={{ width: CELL, height: CELL }}
                />
              ))}
            </div>
          ))}
        </div>
      </div>
      <div className="mt-3 h-2 w-40 animate-pulse rounded bg-muted/60" />
    </div>
  );
}
