import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import { enhanceEntry, AIError } from "@/lib/ai";

export const dynamic = "force-dynamic";

// POST /api/enhance  { text, category?, note? }
// Returns { text: "<polished sentence>" }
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

  const text = String(body.text ?? "").trim();
  if (!text) {
    return NextResponse.json(
      { error: "Nothing to enhance yet — write something first." },
      { status: 400 }
    );
  }
  if (text.length > 600) {
    return NextResponse.json(
      { error: "Draft is too long to enhance." },
      { status: 400 }
    );
  }

  try {
    const enhanced = await enhanceEntry({
      text,
      category: typeof body.category === "string" ? body.category : undefined,
      note: typeof body.note === "string" ? body.note : null,
    });
    return NextResponse.json({ text: enhanced });
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Failed to enhance.";
    const status = (e as AIError).status;
    return NextResponse.json(
      { error: msg },
      { status: status && status >= 400 && status < 600 ? status : 502 }
    );
  }
}
