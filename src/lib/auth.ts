import { cookies } from "next/headers";

// ---------------------------------------------------------------------------
// Lightweight, edge-safe session auth.
//
// Uses an HMAC-signed httpOnly cookie (Web Crypto). No NextAuth dependency,
// works on Cloudflare Workers as-is. To migrate to Supabase Auth, replace
// getSession() with a Supabase server client getUser() call and keep the
// same SessionUser shape — the rest of the app is unchanged.
// ---------------------------------------------------------------------------

const SECRET =
  process.env.AUTH_SECRET ?? "field-notes-dev-secret-change-me-please";
const COOKIE_NAME = "fn_session";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

const DEMO_EMAIL = process.env.AUTH_EMAIL ?? "demo@fieldnotes.app";
const DEMO_PASSWORD = process.env.AUTH_PASSWORD ?? "dispatch";

export interface SessionUser {
  email: string;
  name: string;
}

export const DEMO_USER = {
  email: DEMO_EMAIL,
  password: DEMO_PASSWORD,
  name: "You",
};

// --- base64url helpers (work in Node + Workers) ---------------------------
function toB64url(bytes: Uint8Array): string {
  let bin = "";
  for (const b of bytes) bin += String.fromCharCode(b);
  return btoa(bin).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}
function fromB64url(s: string): Uint8Array {
  const pad = s.length % 4 === 0 ? "" : "=".repeat(4 - (s.length % 4));
  const bin = atob(s.replace(/-/g, "+").replace(/_/g, "/") + pad);
  const bytes = new Uint8Array(bin.length);
  for (let i = 0; i < bin.length; i++) bytes[i] = bin.charCodeAt(i);
  return bytes;
}

// --- HMAC sign/verify ------------------------------------------------------
async function getKey(): Promise<CryptoKey> {
  const enc = new TextEncoder();
  return crypto.subtle.importKey(
    "raw",
    enc.encode(SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
}

function encode(s: string): Uint8Array {
  return new TextEncoder().encode(s);
}

async function signToken(user: SessionUser): Promise<string> {
  const payload = JSON.stringify(user);
  const key = await getKey();
  const sig = new Uint8Array(
    await crypto.subtle.sign("HMAC", key, encode(payload))
  );
  return `${toB64url(encode(payload))}.${toB64url(sig)}`;
}

async function verifyToken(token: string): Promise<SessionUser | null> {
  const [payloadB64, sigB64] = token.split(".");
  if (!payloadB64 || !sigB64) return null;
  try {
    const payloadBytes = fromB64url(payloadB64);
    const sig = fromB64url(sigB64);
    const key = await getKey();
    const valid = await crypto.subtle.verify(
      "HMAC",
      key,
      sig,
      payloadBytes
    );
    if (!valid) return null;
    const payload = new TextDecoder().decode(payloadBytes);
    return JSON.parse(payload) as SessionUser;
  } catch {
    return null;
  }
}

// --- public API ------------------------------------------------------------

export function validateCredentials(
  email: string,
  password: string
): SessionUser | null {
  if (
    email.trim().toLowerCase() === DEMO_EMAIL.toLowerCase() &&
    password === DEMO_PASSWORD
  ) {
    return { email: DEMO_EMAIL, name: DEMO_USER.name };
  }
  return null;
}

export async function createSessionCookie(user: SessionUser): Promise<{
  name: string;
  value: string;
  maxAge: number;
}> {
  return {
    name: COOKIE_NAME,
    value: await signToken(user),
    maxAge: COOKIE_MAX_AGE,
  };
}

export const SESSION_COOKIE = COOKIE_NAME;

export async function getSession(): Promise<SessionUser | null> {
  const store = await cookies();
  const token = store.get(COOKIE_NAME)?.value;
  if (!token) return null;
  return verifyToken(token);
}

/** Config used when setting the cookie on a NextResponse. */
export const sessionCookieConfig = {
  httpOnly: true,
  sameSite: "lax" as const,
  path: "/",
  secure: process.env.NODE_ENV === "production",
  maxAge: COOKIE_MAX_AGE,
};
