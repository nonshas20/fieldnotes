import { NextResponse } from "next/server";
import { getSession } from "@/lib/auth";
import {
  buildSimulatedPushPayload,
  parsePushEvent,
  processPushEvent,
  getGithubConfig,
  verifyGithubSignature,
  signGithubBody,
} from "@/lib/github";

export const dynamic = "force-dynamic";

// POST /api/github/simulate
// Builds a fake GitHub `push` payload locally, runs it through the same
// parse + process pipeline the real webhook uses, and reports what happened.
// If a webhook secret is configured, we also sign + verify the payload as a
// self-test of the signature machinery.
export async function POST() {
  const user = await getSession();
  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { body, parsed: built } = buildSimulatedPushPayload();
  const config = await getGithubConfig();

  // Self-test the HMAC signature path when a secret is configured. We sign
  // the body ourselves, then verify it the same way the webhook route would.
  // If verification fails, something is wrong with the crypto and we abort.
  if (config.webhookSecret) {
    const signature = await signGithubBody(body, config.webhookSecret);
    const valid = await verifyGithubSignature(
      body,
      signature,
      config.webhookSecret
    );
    if (!valid) {
      return NextResponse.json(
        { error: "Signature self-test failed." },
        { status: 500 }
      );
    }
  }

  // Parse the JSON body the same way the webhook receiver does, so the
  // simulator exercises the full pipeline.
  const parsed = parsePushEvent(safeParse(body)) ?? built;

  const result = await processPushEvent(parsed, config);

  return NextResponse.json({
    ok: true,
    simulated: true,
    repo: parsed.repo,
    branch: parsed.branch,
    commits: parsed.commits.length,
    commitMessages: parsed.commits.map((c) => c.message),
    created: result.created,
    skipped: result.skipped,
    entryId: result.entryId,
  });
}

function safeParse(s: string): unknown {
  try {
    return JSON.parse(s);
  } catch {
    return null;
  }
}
