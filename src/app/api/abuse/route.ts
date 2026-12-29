import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/security";

export const runtime = "nodejs";

const AbuseSchema = z.object({
  email: z.string().trim().email("Please enter a valid contact email.").max(160),
  category: z.enum(["copyright", "abuse", "privacy", "other"]),
  targetRef: z.string().trim().max(300).optional(),
  details: z
    .string()
    .trim()
    .min(10, "Please describe the report in at least 10 characters.")
    .max(3000),
});

export async function POST(request: Request) {
  const rate = checkRateLimit({
    key: `abuse:${getClientIp(request)}`,
    maxRequests: 15,
    windowMs: 60_000,
  });
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many submissions. Please wait a minute." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON" }, { status: 400 });
  }

  const parsed = AbuseSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      { ok: false, error: parsed.error.issues[0]?.message ?? "Invalid report" },
      { status: 400 }
    );
  }

  const referenceId = `RPT-${Date.now().toString(36).toUpperCase()}`;

  return NextResponse.json({
    ok: true,
    referenceId,
  });
}
