import { NextRequest, NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import {
  getGithubConfig,
  saveGithubConfig,
  generateWebhookSecret,
  type RepoMapping,
} from "@/lib/github";

export const dynamic = "force-dynamic";

async function requireUser() {
  const user = await getSession();
  if (!user) return null;
  return user;
}

// GET /api/github/config — returns the single webhook config row.
export async function GET() {
  if (!(await requireUser())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }
  const config = await getGithubConfig();
  return NextResponse.json(config);
}

// PUT /api/github/config — patch { webhookSecret?, mappings?, enabled? }.
export async function PUT(req: NextRequest) {
  if (!(await requireUser())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  let body: Record<string, unknown>;
  try {
    body = await req.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON" }, { status: 400 });
  }

  const patch: {
    webhookSecret?: string;
    mappings?: RepoMapping[];
    enabled?: boolean;
  } = {};

  if (typeof body.webhookSecret === "string") {
    patch.webhookSecret = body.webhookSecret;
  }

  if (Array.isArray(body.mappings)) {
    const mappings: RepoMapping[] = [];
    for (const m of body.mappings) {
      if (!m || typeof m !== "object") continue;
      const obj = m as Record<string, unknown>;
      const repo = typeof obj.repo === "string" ? obj.repo.trim() : "";
      if (!repo) continue;
      const projectId =
        typeof obj.projectId === "string" && obj.projectId.length > 0
          ? obj.projectId
          : null;
      const autoTag = obj.autoTag !== false;
      mappings.push({ repo, projectId, autoTag });
    }
    patch.mappings = mappings;
  }

  if (typeof body.enabled === "boolean") {
    patch.enabled = body.enabled;
  }

  if (Object.keys(patch).length === 0) {
    return NextResponse.json(
      { error: "No fields to update." },
      { status: 400 }
    );
  }

  const config = await saveGithubConfig(patch);
  return NextResponse.json(config);
}

// POST /api/github/config — generate a fresh 32-byte hex webhook secret,
// persist it, and return it. (The frontend sends { generateSecret: true }.)
export async function POST(req: NextRequest) {
  if (!(await requireUser())) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  // The body is optional; if present we accept { generateSecret: true } but
  // don't require it — POSTing with no body is treated the same way. We drain
  // the body so the underlying connection can be reused, but ignore its value.
  try {
    await req.json();
  } catch {
    /* no body or invalid JSON — generate either way */
  }

  const webhookSecret = generateWebhookSecret();
  await saveGithubConfig({ webhookSecret });
  return NextResponse.json({ webhookSecret });
}
