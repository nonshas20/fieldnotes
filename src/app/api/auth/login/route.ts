import { NextRequest, NextResponse } from "next/server";
import {
  createSessionCookie,
  sessionCookieConfig,
  validateCredentials,
} from "@/lib/auth";

export const dynamic = "force-dynamic";

// POST /api/auth/login  { email, password }
export async function POST(req: NextRequest) {
  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const email = String(body.email ?? "").trim();
  const password = String(body.password ?? "");

  if (!email || !password) {
    return NextResponse.json(
      { error: "Email and password are required" },
      { status: 400 }
    );
  }

  const user = await validateCredentials(email, password);
  if (!user) {
    return NextResponse.json(
      { error: "Invalid email or password" },
      { status: 401 }
    );
  }

  const cookie = await createSessionCookie(user);
  const res = NextResponse.json({ user });
  res.cookies.set(cookie.name, cookie.value, sessionCookieConfig);
  return res;
}
