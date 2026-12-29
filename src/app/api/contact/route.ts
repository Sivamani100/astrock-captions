import { NextResponse } from "next/server";
import { z } from "zod";
import { checkRateLimit, getClientIp } from "@/lib/security";

export const runtime = "nodejs";

const ContactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name (min 2 chars).").max(100),
  email: z.string().trim().email("Please enter a valid email address.").max(160),
  topic: z.enum([
    "support",
    "bug",
    "feature",
    "grievance",
    "privacy",
  ]),
  message: z
    .string()
    .trim()
    .min(10, "Please describe your question or feedback (min 10 chars).")
    .max(2000),
  orderRef: z.string().trim().max(80).optional(),
});

export async function POST(request: Request) {
  const clientIp = getClientIp(request);
  const rate = checkRateLimit({
    key: `contact:${clientIp}`,
    maxRequests: 20,
    windowMs: 60_000,
  });
  if (!rate.allowed) {
    return NextResponse.json(
      { ok: false, error: "Too many support requests. Please try again shortly." },
      { status: 429, headers: { "Retry-After": String(rate.retryAfterSeconds) } }
    );
  }

  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json(
      { ok: false, error: "Invalid JSON payload." },
      { status: 400 }
    );
  }

  const parsed = ContactSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error: parsed.error.issues[0]?.message ?? "Invalid form input.",
        issues: parsed.error.issues.map((issue) => ({
          path: issue.path.join("."),
          message: issue.message,
        })),
      },
      { status: 400 }
    );
  }

  const referenceId = `REQ-${Date.now().toString(36).toUpperCase()}-${Math.random()
    .toString(36)
    .slice(2, 6)
    .toUpperCase()}`;

  const webhookConfigured = Boolean(process.env.SUPPORT_WEBHOOK_URL?.trim());
  if (webhookConfigured && process.env.SUPPORT_WEBHOOK_URL) {
    try {
      await fetch(process.env.SUPPORT_WEBHOOK_URL, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          referenceId,
          topic: parsed.data.topic,
          email: parsed.data.email,
          name: parsed.data.name,
          message: parsed.data.message,
        }),
      });
    } catch {
      // Non-blocking webhook notification
    }
  }

  return NextResponse.json(
    {
      ok: true,
      referenceId,
      receivedAt: new Date().toISOString(),
      topic: parsed.data.topic,
      deliveryMode: webhookConfigured ? "webhook" : "validated",
      notice: webhookConfigured
        ? `Your message (${referenceId}) has been sent to the Kaptions team.`
        : `Your message (${referenceId}) has been recorded. You can also reach us at support@kaptions.in.`,
    },
    { status: 200 }
  );
}
