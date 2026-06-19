import { cookies } from "next/headers";
import { db } from "@/lib/db";

// ---------------------------------------------------------------------------
// Lightweight, edge-safe session auth.
//
// Uses an HMAC-signed httpOnly cookie (Web Crypto) + PBKDF2 password hashing.
// No NextAuth dependency, works on Cloudflare Workers as-is. To migrate to
// Supabase Auth, replace getSession() with a Supabase server client
// getUser() call and keep the same SessionUser shape — the rest is unchanged.
// ---------------------------------------------------------------------------

const SECRET =
  process.env.AUTH_SECRET ?? "field-notes-dev-secret-change-me-please";
const COOKIE_NAME = "fn_session";
const COOKIE_MAX_AGE = 60 * 60 * 24 * 30; // 30 days

// PBKDF2 settings — edge-safe via Web Crypto.
const PBKDF2_ITERATIONS = 100_000;
const SALT_BYTES = 16;
const HASH_BYTES = 32;

export interface SessionUser {
  email: string;
  name: string;
}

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

function encode(s: string): Uint8Array {
  return new TextEncoder().encode(s);
}

// --- HMAC sign/verify (session tokens) ------------------------------------
async function getKey(): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    encode(SECRET),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign", "verify"]
  );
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
    const valid = await crypto.subtle.verify("HMAC", key, sig, payloadBytes);
    if (!valid) return null;
    const payload = new TextDecoder().decode(payloadBytes);
    return JSON.parse(payload) as SessionUser;
  } catch {
    return null;
  }
}

// --- PBKDF2 password hashing (edge-safe) ----------------------------------

async function pbkdf2Key(password: string, salt: Uint8Array): Promise<CryptoKey> {
  return crypto.subtle.importKey(
    "raw",
    encode(password),
    { name: "PBKDF2" },
    false,
    ["deriveBits"]
  );
}

/** Hash a password. Returns "iterations.salt_b64.hash_b64". */
export async function hashPassword(password: string): Promise<string> {
  const salt = crypto.getRandomValues(new Uint8Array(SALT_BYTES));
  const key = await pbkdf2Key(password, salt);
  const bits = new Uint8Array(
    await crypto.subtle.deriveBits(
      {
        name: "PBKDF2",
        salt,
        iterations: PBKDF2_ITERATIONS,
        hash: "SHA-256",
      },
      key,
      HASH_BYTES * 8
    )
  );
  return `${PBKDF2_ITERATIONS}.${toB64url(salt)}.${toB64url(bits)}`;
}

/** Verify a password against a stored "iterations.salt.hash" string. */
export async function verifyPassword(
  password: string,
  stored: string
): Promise<boolean> {
  const parts = stored.split(".");
  if (parts.length !== 3) return false;
  const iterations = Number(parts[0]);
  const salt = fromB64url(parts[1]);
  const expected = fromB64url(parts[2]);
  if (isNaN(iterations) || !salt || !expected) return false;
  const key = await pbkdf2Key(password, salt);
  const bits = new Uint8Array(
    await crypto.subtle.deriveBits(
      { name: "PBKDF2", salt, iterations, hash: "SHA-256" },
      key,
      expected.length * 8
    )
  );
  // constant-time-ish comparison
  if (bits.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < bits.length; i++) diff |= bits[i] ^ expected[i];
  return diff === 0;
}

// --- public API ------------------------------------------------------------

/**
 * Validate credentials against the database (registered users).
 * Returns the SessionUser on success, or null.
 */
export async function validateCredentials(
  email: string,
  password: string
): Promise<SessionUser | null> {
  const normalized = email.trim().toLowerCase();
  if (!normalized) return null;

  const user = await db.user.findUnique({
    where: { email: normalized },
  });
  if (!user) return null;

  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) return null;

  return { email: user.email, name: user.name };
}

/**
 * Register a new user. Throws an Error with a user-facing message on failure
 * (e.g. email already taken). Returns the SessionUser on success.
 */
export async function createUser(input: {
  name: string;
  email: string;
  password: string;
}): Promise<SessionUser> {
  const name = input.name.trim();
  const email = input.email.trim().toLowerCase();

  if (!name) throw new Error("Name is required.");
  if (name.length > 80) throw new Error("Name must be 80 characters or fewer.");
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email))
    throw new Error("Please enter a valid email address.");
  if (input.password.length < 6)
    throw new Error("Password must be at least 6 characters.");
  if (input.password.length > 200)
    throw new Error("Password is too long.");

  const existing = await db.user.findUnique({
    where: { email },
    select: { id: true },
  });
  if (existing) {
    throw new Error("An account with that email already exists.");
  }

  const passwordHash = await hashPassword(input.password);
  const user = await db.user.create({
    data: { name, email, passwordHash },
  });
  return { email: user.email, name: user.name };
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
