import { NextRequest, NextResponse } from "next/server";
import { db } from "@/lib/db";
import { getSession } from "@/lib/auth";

export const dynamic = "force-dynamic";

// POST /api/entries/bulk-delete  { ids: string[] }
// Deletes multiple entries at once. Returns the count deleted.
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

  const ids = body.ids;
  if (!Array.isArray(ids) || ids.length === 0) {
    return NextResponse.json(
      { error: "Provide an 'ids' array with at least one entry ID." },
      { status: 400 }
    );
  }

  // Cap at 100 to prevent abuse.
  const idList = (ids as unknown[])
    .map((id) => String(id))
    .filter((id) => id.length > 0)
    .slice(0, 100);

  if (idList.length === 0) {
    return NextResponse.json({ error: "No valid IDs." }, { status: 400 });
  }

  // Also clean up any EntrySource rows for those entries.
  await db.entrySource.deleteMany({
    where: { entryId: { in: idList } },
  });

  const result = await db.entry.deleteMany({
    where: { id: { in: idList } },
  });

  return NextResponse.json({ deleted: result.count });
}
