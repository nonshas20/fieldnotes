import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { PROJECT_COLOR_KEYS } from "@/lib/types";

export const dynamic = "force-dynamic";

// PATCH /api/projects/[id]  { name?, color?, archived? }
export async function PATCH(
  req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const existing = await db.project.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  const data: Record<string, unknown> = {};
  if (typeof body.name === "string") {
    const name = body.name.trim();
    if (!name) {
      return NextResponse.json(
        { error: "Name cannot be empty" },
        { status: 400 }
      );
    }
    data.name = name.slice(0, 80);
  }
  if (typeof body.color === "string") {
    data.color = PROJECT_COLOR_KEYS.includes(body.color as never)
      ? body.color
      : "pine";
  }
  if (typeof body.archived === "boolean") {
    data.archived = body.archived;
  }

  const project = await db.project.update({ where: { id }, data });
  return NextResponse.json({ project });
}

// DELETE /api/projects/[id]
export async function DELETE(
  _req: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const { id } = await params;

  const existing = await db.project.findUnique({ where: { id } });
  if (!existing) {
    return NextResponse.json({ error: "Not found" }, { status: 404 });
  }

  // Entries keep their rows but projectId is set null (onDelete: SetNull).
  await db.project.delete({ where: { id } });
  return NextResponse.json({ ok: true });
}
