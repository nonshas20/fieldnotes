import { NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { toDateKey } from "@/lib/types";

export const dynamic = "force-dynamic";

// GET /api/heatmap
// Returns daily entry counts for the last 365 days, plus summary stats used by
// the contribution-graph component.
export async function GET() {
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // Build the full 365-day window (oldest -> newest). We anchor on "today"
  // (local) so the graph ends on the current day regardless of timezone.
  const days: { date: string; count: number }[] = [];
  const index = new Map<string, number>();
  for (let i = 364; i >= 0; i--) {
    const d = new Date();
    d.setDate(d.getDate() - i);
    const key = toDateKey(d);
    index.set(key, days.length);
    days.push({ date: key, count: 0 });
  }

  const startDate = days[0].date;
  const rows = await db.entry.findMany({
    where: { date: { gte: startDate } },
    select: { date: true },
  });

  let total = 0;
  let activeDays = 0;
  let maxCount = 0;
  for (const row of rows) {
    const idx = index.get(row.date);
    if (idx === undefined) continue; // outside the 365-day window
    const next = days[idx].count + 1;
    days[idx].count = next;
    total++;
    if (next === 1) activeDays++;
    if (next > maxCount) maxCount = next;
  }

  return NextResponse.json({ days, total, activeDays, maxCount });
}
