import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";

export const dynamic = "force-dynamic";

// PATCH /api/entries/[id]
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const existing = await db.entry.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const data: Record<string, unknown> = {};
  if (typeof body.title === "string") {
    const title = body.title.trim();
    if (!title) {
      return NextResponse.json({ error: "Title cannot be empty" }, { status: 400 });
    }
    data.title = title.slice(0, 240);
  }
  if (typeof body.note === "string") {
    data.note = body.note.trim().slice(0, 2000) || null;
  }
  if (typeof body.category === "string") {
    data.category = body.category;
  }
  if (body.focus !== undefined) {
    const f = Number(body.focus);
    if (!isNaN(f)) data.focus = Math.min(Math.max(f, 1), 5);
  }
  if (typeof body.date === "string") {
    const m = /^(\d{4})-(\d{2})-(\d{2})$/.exec(body.date);
    if (m) {
      const [y, mo, d] = m.slice(1).map(Number);
      const parsed = new Date(y, mo - 1, d);
      if (!isNaN(parsed.getTime())) data.date = body.date;
    }
  }

  const entry = await db.entry.update({ where: { id }, data });
  return NextResponse.json({ entry });
}

// DELETE /api/entries/[id]
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const { id } = await params;
  const existing = await db.entry.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }
  await db.entry.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
