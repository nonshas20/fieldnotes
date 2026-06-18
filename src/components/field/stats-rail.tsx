"use client";

import * as React from "react";
import { motion } from "framer-motion";
import { CountUp } from "./count-up";
import { CATEGORY_MAP } from "@/lib/types";
import type { Stats } from "@/lib/stats";

export function StatsRail({ stats }: { stats: Stats }) {
  const maxActivity = Math.max(1, ...stats.activity.map((a) => a.count));
  const maxCat = Math.max(1, ...stats.categoryCounts.map((c) => c.count));

  return (
    <aside className="flex flex-col gap-4">
      {/* headline numbers */}
      <div className="grid grid-cols-3 gap-2">
        <StatBlock label="Streak" value={stats.streak} suffix="d" />
        <StatBlock label="This wk" value={stats.weekCount} />
        <StatBlock
          label="Focus"
          value={stats.avgFocus ?? 0}
          suffix={stats.avgFocus ? "" : "—"}
          decimals={stats.avgFocus ? 1 : 0}
        />
      </div>

      {/* 7-day activity */}
      <Panel title="Last 7 days">
        <div className="flex items-end justify-between gap-1.5 pt-1" style={{ height: 84 }}>
          {stats.activity.map((a, i) => {
            const isToday = i === stats.activity.length - 1;
            const h = (a.count / maxActivity) * 100;
            return (
              <div
                key={a.date}
                className="flex flex-1 flex-col items-center gap-1.5"
              >
                <div className="relative flex w-full flex-1 items-end justify-center">
                  <motion.div
                    initial={{ height: 0 }}
                    animate={{ height: `${Math.max(h, a.count > 0 ? 8 : 2)}%` }}
                    transition={{
                      duration: 0.5,
                      delay: i * 0.05,
                      ease: [0.22, 1, 0.36, 1],
                    }}
                    className="w-full max-w-[18px] rounded-sm"
                    style={{
                      backgroundColor: a.count > 0
                        ? "var(--color-primary)"
                        : "var(--color-border)",
                      opacity: isToday ? 1 : 0.85,
                    }}
                  />
                </div>
                <span
                  className="font-mono text-[9px] uppercase tracking-wide"
                  style={{
                    color: isToday
                      ? "var(--color-foreground)"
                      : "var(--color-muted-foreground)",
                  }}
                >
                  {a.label}
                </span>
              </div>
            );
          })}
        </div>
      </Panel>

      {/* category breakdown */}
      <Panel title="By category · this week">
        {stats.categoryCounts.length === 0 ? (
          <p className="py-3 text-xs text-muted-foreground">
            Nothing logged this week yet.
          </p>
        ) : (
          <div className="flex flex-col gap-2.5 pt-1">
            {stats.categoryCounts.map((c, i) => {
              const meta = CATEGORY_MAP[c.category];
              const pct = (c.count / maxCat) * 100;
              return (
                <div key={c.category} className="flex items-center gap-2.5">
                  <span
                    className="inline-flex w-20 shrink-0 items-center gap-1 font-mono text-[10px] uppercase tracking-wide"
                    style={{ color: `var(--color-${meta?.colorVar})` }}
                  >
                    <span aria-hidden>{meta?.glyph}</span>
                    {meta?.label}
                  </span>
                  <div className="relative h-2 flex-1 overflow-hidden rounded-full bg-muted">
                    <motion.div
                      initial={{ width: 0 }}
                      animate={{ width: `${pct}%` }}
                      transition={{
                        duration: 0.5,
                        delay: 0.1 + i * 0.05,
                        ease: [0.22, 1, 0.36, 1],
                      }}
                      className="h-full rounded-full"
                      style={{
                        backgroundColor: `var(--color-${meta?.colorVar})`,
                      }}
                    />
                  </div>
                  <span className="w-5 text-right font-mono text-[11px] tabular-nums text-muted-foreground">
                    {c.count}
                  </span>
                </div>
              );
            })}
          </div>
        )}
      </Panel>

      {/* total */}
      <div className="flex items-center justify-between rounded-xl border border-border bg-card/50 px-4 py-3">
        <span className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
          All-time entries
        </span>
        <span className="font-serif text-2xl tabular-nums text-foreground">
          <CountUp value={stats.totalCount} />
        </span>
      </div>
    </aside>
  );
}

function StatBlock({
  label,
  value,
  suffix,
  decimals = 0,
}: {
  label: string;
  value: number;
  suffix?: string;
  decimals?: number;
}) {
  return (
    <div className="flex flex-col rounded-xl border border-border bg-card/50 px-3 py-3">
      <span className="font-mono text-[9px] uppercase tracking-[0.18em] text-muted-foreground">
        {label}
      </span>
      <span className="mt-1 font-serif text-2xl leading-none tabular-nums text-foreground">
        {decimals > 0 ? (
          <CountUp value={value} />
        ) : (
          <CountUp value={value} />
        )}
        {suffix && <span className="text-base text-muted-foreground">{suffix}</span>}
      </span>
    </div>
  );
}

function Panel({
  title,
  children,
}: {
  title: string;
  children: React.ReactNode;
}) {
  return (
    <div className="rounded-xl border border-border bg-card/50 p-4">
      <h3 className="mb-3 font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
        {title}
      </h3>
      {children}
    </div>
  );
}
