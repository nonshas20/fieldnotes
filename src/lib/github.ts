import { db } from "@/lib/db";
import { toDateKey } from "@/lib/types";

// ---------------------------------------------------------------------------
// GitHub webhook integration helpers.
//
// Used by:
//   - /api/github/config     (CRUD on the single GithubConfig row)
//   - /api/github/simulate   (builds a fake push payload and runs it locally)
//   - /api/webhooks/github   (the actual receiver GitHub calls)
//
// All crypto uses Web Crypto so the same code runs on Node, Workers, and the
// edge runtime. The webhook secret is a 32-byte hex string; GitHub signs the
// raw request body with HMAC-SHA256 and sends the signature in the
// `x-hub-signature-256` header as `sha256=<hex>`.
// ---------------------------------------------------------------------------

export interface RepoMapping {
  /** "owner/repo" — matched against the push event's repository.full_name */
  repo: string;
  /** Project to tag entries against, or null for "unassigned" */
  projectId: string | null;
  /** Reserved for future use — when true, the repo name is appended to the note */
  autoTag: boolean;
}

export interface GithubConfig {
  webhookSecret: string;
  mappings: RepoMapping[];
  enabled: boolean;
}

interface ParsedCommit {
  /** commit SHA */
  id: string;
  /** first line of the commit message */
  message: string;
  /** full commit message (may include body) */
  fullMessage: string;
  /** permalink to the commit */
  url: string;
  /** commit author name */
  author: string;
}

export interface ParsedPushEvent {
  /** "owner/repo" */
  repo: string;
  /** branch name, e.g. "main" */
  branch: string;
  commits: ParsedCommit[];
}

export interface ProcessResult {
  created: number;
  skipped: number;
  /** id of the first entry created this push (for the simulate response) */
  entryId: string | null;
}

// --- config CRUD ------------------------------------------------------------

const DEFAULT_CONFIG: GithubConfig = {
  webhookSecret: "",
  mappings: [],
  enabled: true,
};

function normalizeMappings(raw: unknown): RepoMapping[] {
  if (!Array.isArray(raw)) return [];
  return raw
    .map((m) => {
      if (!m || typeof m !== "object") return null;
      const obj = m as Record<string, unknown>;
      const repo = typeof obj.repo === "string" ? obj.repo : "";
      if (!repo) return null;
      const projectId =
        typeof obj.projectId === "string" && obj.projectId.length > 0
          ? obj.projectId
          : null;
      const autoTag = obj.autoTag !== false; // default true
      return { repo, projectId, autoTag } satisfies RepoMapping;
    })
    .filter((m): m is RepoMapping => m !== null);
}

/** Read the single GithubConfig row (id="default"). Always returns a value. */
export async function getGithubConfig(): Promise<GithubConfig> {
  const row = await db.githubConfig.findUnique({ where: { id: "default" } });
  if (!row) return { ...DEFAULT_CONFIG };
  let mappings: RepoMapping[] = [];
  try {
    mappings = normalizeMappings(JSON.parse(row.repoMappings ?? "[]"));
  } catch {
    mappings = [];
  }
  return {
    webhookSecret: row.webhookSecret ?? "",
    mappings,
    enabled: row.enabled,
  };
}

/**
 * Merge a partial config into the single row. Missing fields are preserved.
 * Returns the full config after saving.
 */
export async function saveGithubConfig(
  patch: Partial<Pick<GithubConfig, "webhookSecret" | "mappings" | "enabled">>
): Promise<GithubConfig> {
  const data: Record<string, unknown> = {};
  if (typeof patch.webhookSecret === "string") {
    data.webhookSecret = patch.webhookSecret;
  }
  if (Array.isArray(patch.mappings)) {
    data.repoMappings = JSON.stringify(
      patch.mappings
        .filter((m) => m && typeof m.repo === "string" && m.repo.length > 0)
        .map((m) => ({
          repo: m.repo,
          projectId: m.projectId ?? null,
          autoTag: m.autoTag !== false,
        }))
    );
  }
  if (typeof patch.enabled === "boolean") {
    data.enabled = patch.enabled;
  }

  const row = await db.githubConfig.upsert({
    where: { id: "default" },
    create: {
      id: "default",
      webhookSecret: typeof data.webhookSecret === "string" ? data.webhookSecret : "",
      repoMappings:
        typeof data.repoMappings === "string" ? data.repoMappings : "[]",
      enabled: typeof data.enabled === "boolean" ? data.enabled : true,
    },
    update: data,
  });

  let mappings: RepoMapping[] = [];
  try {
    mappings = normalizeMappings(JSON.parse(row.repoMappings ?? "[]"));
  } catch {
    mappings = [];
  }
  return {
    webhookSecret: row.webhookSecret,
    mappings,
    enabled: row.enabled,
  };
}

// --- secret generation ------------------------------------------------------

/** Generate a fresh 32-byte hex webhook secret using Web Crypto. */
export function generateWebhookSecret(): string {
  const bytes = crypto.getRandomValues(new Uint8Array(32));
  let hex = "";
  for (const b of bytes) hex += b.toString(16).padStart(2, "0");
  return hex;
}

// --- HMAC signature (edge-safe via Web Crypto) ------------------------------

async function hmacSha256(key: string, message: string): Promise<string> {
  const enc = new TextEncoder();
  const cryptoKey = await crypto.subtle.importKey(
    "raw",
    enc.encode(key),
    { name: "HMAC", hash: "SHA-256" },
    false,
    ["sign"]
  );
  const sig = new Uint8Array(
    await crypto.subtle.sign("HMAC", cryptoKey, enc.encode(message))
  );
  let hex = "";
  for (const b of sig) hex += b.toString(16).padStart(2, "0");
  return hex;
}

/**
 * Verify the `x-hub-signature-256` header against the raw body.
 * `signature` is the raw header value, e.g. "sha256=abc123…".
 * Constant-time-ish comparison to avoid timing leaks.
 */
export async function verifyGithubSignature(
  body: string,
  signature: string | null | undefined,
  secret: string
): Promise<boolean> {
  if (!signature || !secret) return false;
  const prefix = "sha256=";
  if (!signature.startsWith(prefix)) return false;
  const provided = signature.slice(prefix.length);
  const expected = await hmacSha256(secret, body);
  if (provided.length !== expected.length) return false;
  let diff = 0;
  for (let i = 0; i < expected.length; i++) {
    diff |= expected.charCodeAt(i) ^ provided.charCodeAt(i);
  }
  return diff === 0;
}

/** Sign a body with the webhook secret — used by the simulator self-test. */
export async function signGithubBody(
  body: string,
  secret: string
): Promise<string> {
  return `sha256=${await hmacSha256(secret, body)}`;
}

// --- push event parsing -----------------------------------------------------

function firstLine(s: string): string {
  const idx = s.indexOf("\n");
  return (idx === -1 ? s : s.slice(0, idx)).trim();
}

/**
 * Parse a GitHub `push` webhook payload into a normalized shape.
 * Tolerates missing fields so a malformed payload never throws.
 */
export function parsePushEvent(payload: unknown): ParsedPushEvent | null {
  if (!payload || typeof payload !== "object") return null;
  const p = payload as Record<string, unknown>;

  const ref = typeof p.ref === "string" ? p.ref : "";
  const branch = ref.startsWith("refs/heads/")
    ? ref.slice("refs/heads/".length)
    : ref;

  const repoObj = p.repository as Record<string, unknown> | undefined;
  const repo =
    (repoObj && typeof repoObj.full_name === "string" && repoObj.full_name) ||
    (repoObj && typeof repoObj.name === "string" && repoObj.name) ||
    "";

  const rawCommits = Array.isArray(p.commits) ? p.commits : [];
  const commits: ParsedCommit[] = [];
  for (const c of rawCommits) {
    if (!c || typeof c !== "object") continue;
    const co = c as Record<string, unknown>;
    const id = typeof co.id === "string" ? co.id : "";
    const fullMessage =
      typeof co.message === "string" ? co.message : id || "(no message)";
    const url = typeof co.url === "string" ? co.url : "";
    const authorObj = co.author as Record<string, unknown> | undefined;
    const author =
      (authorObj && typeof authorObj.name === "string" && authorObj.name) ||
      "unknown";
    if (!id) continue;
    commits.push({
      id,
      message: firstLine(fullMessage),
      fullMessage,
      url,
      author,
    });
  }

  return { repo, branch, commits };
}

// --- push event processing --------------------------------------------------

/**
 * Turn parsed commits into Entry rows.
 *
 * - Looks up the repo in the config mappings to pick a projectId.
 * - Dedupes by commit SHA via the EntrySource table (skips commits already
 *   logged).
 * - Each commit becomes one Entry with category="shipped", focus=3, and a link
 *   back to the commit permalink.
 *
 * Returns counts + the first created entry id.
 */
export async function processPushEvent(
  parsed: ParsedPushEvent,
  config: GithubConfig
): Promise<ProcessResult> {
  let created = 0;
  let skipped = 0;
  let entryId: string | null = null;

  if (!config.enabled) {
    return { created, skipped: parsed.commits.length, entryId };
  }

  const mapping = config.mappings.find(
    (m) => m.repo.toLowerCase() === parsed.repo.toLowerCase()
  );
  const projectId = mapping?.projectId ?? null;
  const today = toDateKey();

  for (const commit of parsed.commits) {
    // Dedupe by commit SHA.
    const existing = await db.entrySource.findFirst({
      where: { source: "github", externalId: commit.id },
      select: { entryId: true },
    });
    if (existing) {
      skipped++;
      continue;
    }

    const noteParts: string[] = [];
    if (commit.fullMessage && commit.fullMessage !== commit.message) {
      const body = commit.fullMessage.slice(commit.message.length).trim();
      if (body) noteParts.push(body);
    }
    noteParts.push(`— ${commit.author} on ${parsed.repo}:${parsed.branch}`);
    const note = noteParts.join("\n\n").slice(0, 2000) || null;

    const links = commit.url ? JSON.stringify([commit.url]) : "[]";

    const entry = await db.entry.create({
      data: {
        title: (commit.message || "GitHub push").slice(0, 400),
        note,
        category: "shipped",
        focus: 3,
        projectId,
        links,
        date: today,
      },
    });

    await db.entrySource.create({
      data: {
        entryId: entry.id,
        source: "github",
        externalId: commit.id,
      },
    });

    if (!entryId) entryId = entry.id;
    created++;
  }

  return { created, skipped, entryId };
}

// --- simulated push payload -------------------------------------------------

/**
 * Build a realistic-looking GitHub `push` webhook payload with three default
 * commits. Used by /api/github/simulate so the user can test their mappings
 * without touching a real repository.
 */
export function buildSimulatedPushPayload(): {
  body: string;
  parsed: ParsedPushEvent;
} {
  const repo = "field-notes/demo";
  const branch = "main";
  const baseUrl = `https://github.com/${repo}`;
  const now = Date.now();
  const shas = [
    "a1b2c3d4e5f60718293a4b5c6d7e8f9012345a6b",
    "b2c3d4e5f60718293a4b5c6d7e8f9012345a6b7",
    "c3d4e5f60718293a4b5c6d7e8f9012345a6b789",
  ];
  const messages = [
    "feat: add GitHub webhook integration",
    "fix: timezone offset in date picker",
    "refactor: clean up search utilities",
  ];

  const commits = messages.map((message, i) => {
    const id = shas[i];
    return {
      id,
      // distinct_tree_id isn't used by us but is part of a real payload
      tree_id: shas[i].slice(0, 40),
      distinct: true,
      message,
      timestamp: new Date(now - (2 - i) * 60_000).toISOString(),
      url: `${baseUrl}/commit/${id}`,
      author: {
        name: "Demo Dev",
        email: "demo@field-notes.app",
        username: "demodev",
      },
      committer: {
        name: "Demo Dev",
        email: "demo@field-notes.app",
        username: "demodev",
      },
      added: [] as string[],
      removed: [] as string[],
      modified: ["src/app/page.tsx"],
    };
  });

  const payload = {
    ref: `refs/heads/${branch}`,
    before: shas[0],
    after: shas[2],
    created: false,
    deleted: false,
    forced: false,
    base_ref: null,
    compare: `${baseUrl}/compare/${shas[0].slice(0, 7)}…${shas[2].slice(0, 7)}`,
    commits,
    head_commit: commits[commits.length - 1],
    repository: {
      id: 123456789,
      node_id: "R_kgDOAAABdemo",
      name: "demo",
      full_name: repo,
      private: false,
      html_url: baseUrl,
      description: "Simulated repo for Field Notes webhook testing",
      fork: false,
      url: `${baseUrl}`,
      default_branch: branch,
      master_branch: branch,
    },
    pusher: {
      name: "demodev",
      email: "demo@field-notes.app",
    },
    sender: {
      login: "demodev",
      id: 1,
      avatar_url: "https://avatars.githubusercontent.com/u/1?v=4",
      html_url: "https://github.com/demodev",
      type: "User",
    },
  };

  const body = JSON.stringify(payload);
  const parsed: ParsedPushEvent = {
    repo,
    branch,
    commits: commits.map((c) => ({
      id: c.id,
      message: c.message,
      fullMessage: c.message,
      url: c.url,
      author: c.author.name,
    })),
  };

  return { body, parsed };
}
