import { NextRequest, NextResponse } from "next/server";
import {
  getGithubConfig,
  verifyGithubSignature,
  parsePushEvent,
  processPushEvent,
} from "@/lib/github";

export const dynamic = "force-dynamic";

// POST /api/webhooks/github
//
// Public endpoint — called by GitHub (not by the authenticated user), so no
// session check. Authenticity is established via the HMAC-SHA256 signature in
// the `x-hub-signature-256` header instead.
export async function POST(req: NextRequest) {
  const signature = req.headers.get("x-hub-signature-256");
  const event = req.headers.get("x-github-event") ?? "";
  // x-github-delivery is the unique delivery ID; we don't currently use it for
  // dedup (we dedup by commit SHA instead), but we read it for completeness.
  const _delivery = req.headers.get("x-github-delivery");

  // Read the RAW body — the signature is computed over the exact bytes GitHub
  // sent, so we must not round-trip through JSON first.
  const body = await req.text();

  const config = await getGithubConfig();

  // Verify the HMAC signature. If no secret is configured yet, or the
  // signature is missing/wrong, reject. We use a 401 so misconfigured
  // webhooks surface clearly in GitHub's delivery log.
  const valid = await verifyGithubSignature(body, signature, config.webhookSecret);
  if (!valid) {
    return NextResponse.json(
      { ok: false, error: "Invalid signature." },
      { status: 401 }
    );
  }

  // Only `push` events produce entries; ignore everything else.
  if (event !== "push") {
    return NextResponse.json({
      ok: true,
      message: "Ignored event type",
      event,
    });
  }

  const payload = safeParse(body);
  const parsed = parsePushEvent(payload);
  if (!parsed) {
    return NextResponse.json(
      { ok: false, error: "Could not parse push payload." },
      { status: 400 }
    );
  }

  const result = await processPushEvent(parsed, config);

  return NextResponse.json({
    ok: true,
    repo: parsed.repo,
    branch: parsed.branch,
    commits: parsed.commits.length,
    created: result.created,
    skipped: result.skipped,
  });
}

function safeParse(s: string): unknown {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
}
