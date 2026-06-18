"use client";

import * as React from "react";
import { QueryProvider, useEntries } from "@/components/providers";
import { Masthead } from "@/components/field/masthead";
import { Composer } from "@/components/field/composer";
import { EntryList } from "@/components/field/entry-list";
import { StatsRail } from "@/components/field/stats-rail";
import { computeStats } from "@/lib/stats";

function FieldNotesApp() {
  const { data: entries = [], isLoading } = useEntries(60);
  const stats = React.useMemo(() => computeStats(entries), [entries]);

  return (
    <div className="relative z-10 flex min-h-screen flex-col">
      <Masthead streak={stats.streak} weekCount={stats.weekCount} />

      <main className="mx-auto w-full max-w-6xl flex-1 px-4 py-8 sm:px-6 sm:py-10">
        <div className="grid grid-cols-1 gap-8 lg:grid-cols-[minmax(0,1fr)_320px]">
          {/* main column */}
          <div className="flex flex-col gap-8">
            <Composer />
            {isLoading ? (
              <EntriesSkeleton />
            ) : (
              <EntryList entries={entries} />
            )}
          </div>

          {/* right rail */}
          <div className="lg:sticky lg:top-36 lg:self-start">
            <StatsRail stats={stats} />
          </div>
        </div>
      </main>

      <footer className="mt-auto border-t border-border/60 bg-background/60">
        <div className="mx-auto flex max-w-6xl flex-col items-center justify-between gap-2 px-4 py-5 text-center sm:flex-row sm:px-6 sm:text-left">
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground">
            Field Notes · a daily work dispatch
          </p>
          <p className="font-mono text-[10px] uppercase tracking-[0.2em] text-muted-foreground/70">
            Built for Supabase + Cloudflare
          </p>
        </div>
      </footer>
    </div>
  );
}

function EntriesSkeleton() {
  return (
    <div className="flex flex-col gap-8">
      {[0, 1].map((g) => (
        <div key={g} className="flex flex-col gap-3">
          <div className="h-6 w-40 animate-pulse rounded bg-muted" />
          <div className="flex flex-col gap-2.5">
            {[0, 1, 2].map((i) => (
              <div
                key={i}
                className="h-20 animate-pulse rounded-xl border border-border bg-card/40"
              />
            ))}
          </div>
        </div>
      ))}
    </div>
  );
}

export default function Page() {
  return (
    <QueryProvider>
      <FieldNotesApp />
    </QueryProvider>
  );
}
