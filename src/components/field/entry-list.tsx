"use client";

import * as React from "react";
import { AnimatePresence, motion } from "framer-motion";
import { EntryCard } from "./entry-card";
import { EmptyState } from "./empty-state";
import { prettyDateLabel, type Entry } from "@/lib/types";

interface EntryListProps {
  entries: Entry[];
}

export function EntryList({ entries }: EntryListProps) {
  // group by date (entries arrive sorted desc by date then createdAt desc)
  const groups = React.useMemo(() => {
    const map = new Map<string, Entry[]>();
    for (const e of entries) {
      const arr = map.get(e.date) ?? [];
      arr.push(e);
      map.set(e.date, arr);
    }
    return Array.from(map.entries()).map(([date, items]) => ({
      date,
      label: prettyDateLabel(date),
      entries: items,
    }));
  }, [entries]);

  if (entries.length === 0) {
    return <EmptyState />;
  }

  return (
    <div className="flex flex-col gap-8">
      <AnimatePresence initial={false}>
        {groups.map((group) => (
          <motion.section
            key={group.date}
            layout
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
            className="flex flex-col gap-3"
          >
            <div className="flex items-baseline gap-3">
              <h2 className="font-serif text-xl text-foreground">
                {group.label}
              </h2>
              <span className="font-mono text-[11px] uppercase tracking-wider text-muted-foreground">
                {group.entries.length}{" "}
                {group.entries.length === 1 ? "entry" : "entries"}
              </span>
              <span className="h-px flex-1 rule-line" aria-hidden />
            </div>
            <div className="flex flex-col gap-2.5">
              <AnimatePresence initial={false}>
                {group.entries.map((e) => (
                  <EntryCard key={e.id} entry={e} />
                ))}
              </AnimatePresence>
            </div>
          </motion.section>
        ))}
      </AnimatePresence>
    </div>
  );
}
