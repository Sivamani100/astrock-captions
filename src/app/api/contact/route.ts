import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { z } from "zod";
import type { Database } from "@/lib/supabase/database.types";
import { checkRateLimit, getClientIp } from "@/lib/security";
import { getVerifiedUserClaims } from "@/lib/supabase/server";

export const runtime = "nodejs";

const ContactSchema = z.object({
  name: z.string().trim().min(2, "Please enter your name (min 2 chars).").max(100),
  email: z.string().trim().email("Please enter a valid email address.").max(160),
  topic: z.enum([
    "support",
    "billing",
    "sales",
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

  let userId: string | null = null;
  try {
    const claims = await getVerifiedUserClaims();
    userId = claims?.sub ?? null;
  } catch {
    userId = null;
  }

  let savedToSupabase = false;
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;

  if (supabaseUrl && supabaseKey) {
    try {
      const sb = createSupabaseClient<Database>(supabaseUrl, supabaseKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { error } = await sb.from("support_tickets").insert({
        reference_id: referenceId,
        user_id: userId,
        name: parsed.data.name,
        email: parsed.data.email,
        topic: parsed.data.topic,
        order_ref: parsed.data.orderRef ?? null,
        message: parsed.data.message,
        status: "open",
      });
      if (!error) {
        savedToSupabase = true;
      }
    } catch {
      savedToSupabase = false;
    }
  }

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
      savedToSupabase,
      deliveryMode: savedToSupabase
        ? webhookConfigured
          ? "supabase+webhook"
          : "supabase-saved"
        : "preview-validated",
      notice: savedToSupabase
        ? `Ticket ${referenceId} has been stored in Supabase support_tickets.${
            webhookConfigured
              ? " Outbound alert dispatched."
              : " Outbound email forwarding awaits SMTP/Resend configuration."
          }`
        : "Request validated, but Supabase or outbound email keys were not available in this test environment.",
    },
    { status: 200 }
  );
}
