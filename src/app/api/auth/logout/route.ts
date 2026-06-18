import { NextResponse } from "next/server";
import { SESSION_COOKIE, sessionCookieConfig } from "@/lib/auth";

export const dynamic = "force-dynamic";

// POST /api/auth/logout
export async function POST() {
  const res = NextResponse.json({ ok: true });
  res.cookies.set(SESSION_COOKIE, "", { ...sessionCookieConfig, maxAge: 0 });
  return res;
}
