import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";
import { PROJECT_COLOR_KEYS } from "@/lib/types";

export const dynamic = "force-dynamic";

async function requireUser() {
  const user = await getSession();
  if (!user) return null;
  return user;
}

// GET /api/projects  — list all (non-archived first, then archived)
export async function GET() {
  if (!(await requireUser())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const projects = await db.project.findMany({
    orderBy: [{ archived: "asc" }, { createdAt: "asc" }],
  });
  return NextResponse.json({ projects });
}

// POST /api/projects  { name, color }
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

  const name = String(body.name ?? "").trim();
  if (!name) {
    return NextResponse.json({ error: "Name is required" }, { status: 400 });
  }
  if (name.length > 80) {
    return NextResponse.json(
      { error: "Name must be 80 characters or fewer" },
      { status: 400 }
    );
  }

  const colorRaw = String(body.color ?? "pine");
  const color = PROJECT_COLOR_KEYS.includes(colorRaw as never)
    ? colorRaw
    : "pine";

  const project = await db.project.create({
    data: { name: name.slice(0, 80), color },
  });
  return NextResponse.json({ project }, { status: 201 });
}
