import { NextRequest, NextResponse } from "next/server";
import {
  createSessionCookie,
  createUser,
  sessionCookieConfig,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

// POST /api/auth/signup  { name, email, password }
export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const name = String(body.name ?? "");
  const email = String(body.email ?? "");
  const password = String(body.password ?? "");

  if (!name || !email || !password) {
    return NextResponse.json(
      { error: "Name, email, and password are required." },
      { status: 400 }
    );
  }

  try {
    const user = await createUser({ name, email, password });
    const cookie = await createSessionCookie(user);
    const res = NextResponse.json({ user }, { status: 201 });
    res.cookies.set(cookie.name, cookie.value, sessionCookieConfig);
    return res;
  } catch (e) {
    const msg = e instanceof Error ? e.message : "Failed to create account.";
    return NextResponse.json({ error: msg }, { status: 400 });
  }
}
