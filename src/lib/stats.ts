import { CATEGORIES, toDateKey, type Category, type Entry } from "./types";

export interface Stats {
  weekCount: number;
  totalCount: number;
  streak: number; // consecutive days with >=1 entry, ending today (or yesterday)
  categoryCounts: { category: Category; count: number }[];
  /** last 7 days activity, oldest -> newest */
  activity: { date: string; label: string; count: number }[];
  avgFocus: number | null;
}

export function computeStats(entries: Entry[]): Stats {
  const today = toDateKey();

  // total
  const totalCount = entries.length;

  // week count (last 7 calendar days including today)
  const weekDates = new Set<string>();
  for (let i = 0; i < 7; i++) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    weekDates.add(toDateKey(d));
  }
  const weekCount = entries.filter((e) => weekDates.has(e.date)).length;

  // streak: walk back from today; if today has none, allow yesterday to keep streak
  const datesWithEntries = new Set(entries.map((e) => e.date));
  let streak = 0;
  const cursor = new Date();
  // if today empty, start from yesterday so streak doesn't break before EOD
  if (!datesWithEntries.has(toDateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1);
  }
  while (datesWithEntries.has(toDateKey(cursor))) {
    streak++;
    cursor.setDate(cursor.getDate() - 1);
  }

  // category counts (this week)
  const catCounts = new Map<string, number>();
  for (const e of entries) {
    if (weekDates.has(e.date)) {
      catCounts.set(e.category, (catCounts.get(e.category) ?? 0) + 1);
    }
  }
  const categoryCounts = CATEGORIES.map((c) => ({
    category: c.id,
    count: catCounts.get(c.id) ?? 0,
  }))
    .filter((c) => c.count > 0)
    .sort((a, b) => b.count - a.count);

  // activity last 7 days oldest -> newest
  const activity = [];
  for (let i = 6; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = toDateKey(d);
    const count = entries.filter((e) => e.date === key).length;
    const label = d.toLocaleDateString("en-US", { weekday: "narrow" });
    activity.push({ date: key, label, count });
  }

  // avg focus this week
  const weekEntries = entries.filter((e) => weekDates.has(e.date));
  const avgFocus =
    weekEntries.length > 0
      ? Math.round(
          (weekEntries.reduce((s, e) => s + e.focus, 0) / weekEntries.length) *
            10
        ) / 10
      : null;

  return {
    weekCount,
    totalCount,
    streak,
    categoryCounts,
    activity,
    avgFocus,
  };
}
