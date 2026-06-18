import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { toDateKey } from "@/lib/types";

export const dynamic = "force-dynamic";

async function requireUser() {
  const user = await getSession();
  if (!user) return null;
  return user;
}

// GET /api/entries?days=60  — returns entries (most recent first)
export async function GET(req: NextRequest) {
  if (!(await requireUser())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const daysParam = Number(req.nextUrl.searchParams.get("days") ?? "30");
  const days = Math.min(Math.max(isNaN(daysParam) ? 30 : daysParam, 1), 365);

  const since = new Date();
  since.setDate(since.getDate() - (days - 1));
  since.setHours(0, 0, 0, 0);

  const rows = await db.entry.findMany({
    where: { date: { gte: toDateKey(since) } },
    orderBy: [{ date: "desc" }, { createdAt: "desc" }],
  });

  return NextResponse.json({ entries: rows });
}

// POST /api/entries  — create a new entry
export async function POST(req: NextRequest) {
  if (!(await requireUser())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const title = String(body.title ?? "").trim();
  if (!title) {
    return NextResponse.json({ error: "Title is required" }, { status: 400 });
  }
  if (title.length > 400) {
    return NextResponse.json(
      { error: "Title must be 400 characters or fewer" },
      { status: 400 }
    );
  }

  const category = String(body.category ?? "shipped");
  const note = String(body.note ?? "").trim() || null;
  if (note && note.length > 2000) {
    return NextResponse.json(
      { error: "Note must be 2000 characters or fewer" },
      { status: 400 }
    );
  }

  const focusRaw = Number(body.focus ?? 3);
  const focus = Math.min(Math.max(isNaN(focusRaw) ? 3 : focusRaw, 1), 5);

  // projectId (optional). Validate it exists when provided.
  let projectId: string | null = null;
  if (typeof body.projectId === "string" && body.projectId.length > 0) {
    const exists = await db.project.findUnique({
      where: { id: body.projectId },
      select: { id: true },
    });
    if (exists) projectId = exists.id;
  }

  const dateRaw = body.date ? String(body.date) : toDateKey();
  const dateMatch = /^(\d{4})-(\d{2})-(\d{2})$/.exec(dateRaw);
  let date = toDateKey();
  if (dateMatch) {
    const [y, m, d] = dateMatch.slice(1).map(Number);
    const parsed = new Date(y, m - 1, d);
    if (!isNaN(parsed.getTime())) {
      date = `${y}-${dateMatch[2]}-${dateMatch[3]}`;
    }
  }

  const entry = await db.entry.create({
    data: {
      title: title.slice(0, 400),
      note: note?.slice(0, 2000) ?? null,
      category,
      focus,
      projectId,
      date,
    },
  });

  return NextResponse.json({ entry }, { status: 201 });
}
