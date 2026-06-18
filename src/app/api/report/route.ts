import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { generateReport, type ReportEntry } from "@/lib/ai";

export const dynamic = "force-dynamic";

// POST /api/report  { from: "YYYY-MM-DD", to: "YYYY-MM-DD" }
// Returns an AI-generated editorial summary of entries in [from, to].
export async function POST(req: NextRequest) {
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const fromRaw = String(body.from ?? "");
  const toRaw = String(body.to ?? "");

  const parseKey = (s: string): string | null => {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(s);
    if (!m) return null;
    const [y, mo, d] = m.slice(1).map(Number);
    const dt = new Date(y, mo - 1, d);
    return isNaN(dt.getTime()) ? null : `${y}-${m[2]}-${m[3]}`;
  };

  const from = parseKey(fromRaw);
  const to = parseKey(toRaw);
  if (!from || !to) {
    return NextResponse.json(
      { error: "Provide 'from' and 'to' as YYYY-MM-DD." },
      { status: 400 }
    );
  }
  if (from > to) {
    return NextResponse.json(
      { error: "'from' must be on or before 'to'." },
      { status: 400 }
    );
  }

  // Cap the range to avoid huge prompts.
  const fromD = new Date(from.slice(0, 4), Number(from.slice(5, 7)) - 1, Number(from.slice(8, 10)));
  const toD = new Date(to.slice(0, 4), Number(to.slice(5, 7)) - 1, Number(to.slice(8, 10)));
  const daySpan = Math.round((toD.getTime() - fromD.getTime()) / 86400000) + 1;
  if (daySpan > 90) {
    return NextResponse.json(
      { error: "Range is too wide — keep it under 90 days." },
      { status: 400 }
    );
  }

  const rows = await db.entry.findMany({
    where: { date: { gte: from, lte: to } },
    orderBy: [{ date: "asc" }, { createdAt: "asc" }],
  });

  if (rows.length === 0) {
    return NextResponse.json(
      { error: "No entries logged in that range." },
      { status: 404 }
    );
  }

  // Resolve project names for the prompt.
  const projectIds = Array.from(
    new Set(rows.map((r) => r.projectId).filter(Boolean) as string[])
  );
  const projects = projectIds.length
    ? await db.project.findMany({ where: { id: { in: projectIds } } })
    : [];
  const projectName = new Map(projects.map((p) => [p.id, p.name]));

  const reportEntries: ReportEntry[] = rows.map((r) => ({
    date: r.date,
    title: r.title,
    note: r.note,
    category: r.category,
    focus: r.focus,
    projectName: r.projectId ? (projectName.get(r.projectId) ?? null) : null,
  }));

  const rangeLabel =
    from === to
      ? from
      : `${from} to ${to}`;

  try {
    const report = await generateReport(reportEntries, rangeLabel);
    return NextResponse.json({
      report,
      meta: {
        from,
        to,
        entryCount: rows.length,
        model: process.env.AI_MODEL ?? "nex-agi/nex-n2-pro:free",
        generatedAt: new Date().toISOString(),
      },
    });
  } catch (e) {
    const msg =
      e instanceof Error ? e.message : "Failed to generate report.";
    const status = (e as { status?: number }).status;
    return NextResponse.json(
      { error: msg },
      { status: status && status >= 400 && status < 600 ? status : 502 }
    );
  }
}
