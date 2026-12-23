import { NextResponse } from "next/server";
import { z } from "zod";
import { createClient, getVerifiedUserClaims } from "@/lib/supabase/server";
import { isValidVpa } from "@/lib/youpi";

export const runtime = "nodejs";

const CreateAccountSchema = z.object({
  label: z.string().trim().min(2).max(80),
  accountHolderName: z.string().trim().min(2).max(80),
  bankName: z.string().trim().min(2).max(80),
  accountLast4: z
    .string()
    .trim()
    .regex(/^\d{0,4}$/, "Account last 4 must be up to 4 digits only.")
    .optional(),
  ifscCode: z
    .string()
    .trim()
    .transform((s) => s.toUpperCase())
    .refine(
      (s) => s === "" || /^[A-Z]{4}0[A-Z0-9]{6}$/.test(s),
      "Invalid IFSC format (expected e.g. HDFC0001234)."
    )
    .optional(),
  upiId: z
    .string()
    .trim()
    .refine((v) => isValidVpa(v), "Invalid UPI ID / VPA (e.g. name@okicici)."),
  payeeDisplayName: z.string().trim().min(2).max(64),
  makeActive: z.boolean().default(true),
});

const PatchAccountSchema = z.object({
  id: z.string().uuid(),
  action: z.enum(["activate"]),
});

async function requireAdmin() {
  const claims = await getVerifiedUserClaims();
  if (!claims?.sub) {
    return { error: NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 }) };
  }
  if (claims.app_metadata?.role !== "admin") {
    return { error: NextResponse.json({ ok: false, error: "Forbidden" }, { status: 403 }) };
  }
  return { claims };
}

export async function POST(request: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = CreateAccountSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json(
      {
        ok: false,
        error:
          parsed.error.issues[0]?.message ?? "Invalid bank / UPI details.",
      },
      { status: 400 }
    );
  }

  const supabase = await createClient();
  const data = parsed.data;

  // Ensure single active constraint holds before inserting as active
  if (data.makeActive) {
    await supabase
      .from("receiving_accounts")
      .update({ is_active: false, updated_at: new Date().toISOString() })
      .eq("is_active", true);
  }

  const { data: inserted, error } = await supabase
    .from("receiving_accounts")
    .insert({
      label: data.label,
      account_holder_name: data.accountHolderName,
      bank_name: data.bankName,
      account_last4: data.accountLast4 ? data.accountLast4 : null,
      ifsc_code: data.ifscCode ? data.ifscCode : null,
      upi_id: data.upiId.trim(),
      payee_display_name: data.payeeDisplayName,
      is_active: data.makeActive,
      added_by: auth.claims.sub,
    })
    .select("*")
    .single();

  if (error || !inserted) {
    return NextResponse.json(
      { ok: false, error: error?.message ?? "Failed to save receiving account." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, account: inserted });
}

export async function PATCH(request: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  let json: unknown;
  try {
    json = await request.json();
  } catch {
    return NextResponse.json({ ok: false, error: "Invalid JSON." }, { status: 400 });
  }

  const parsed = PatchAccountSchema.safeParse(json);
  if (!parsed.success) {
    return NextResponse.json({ ok: false, error: "Invalid account ID." }, { status: 400 });
  }

  const supabase = await createClient();
  const nowIso = new Date().toISOString();

  await supabase
    .from("receiving_accounts")
    .update({ is_active: false, updated_at: nowIso })
    .eq("is_active", true);

  const { data: activated, error } = await supabase
    .from("receiving_accounts")
    .update({ is_active: true, updated_at: nowIso })
    .eq("id", parsed.data.id)
    .select("*")
    .single();

  if (error || !activated) {
    return NextResponse.json(
      { ok: false, error: error?.message ?? "Could not activate receiving account." },
      { status: 500 }
    );
  }

  return NextResponse.json({ ok: true, account: activated });
}

export async function DELETE(request: Request) {
  const auth = await requireAdmin();
  if ("error" in auth) return auth.error;

  const url = new URL(request.url);
  const id = url.searchParams.get("id")?.trim();
  if (!id || !z.string().uuid().safeParse(id).success) {
    return NextResponse.json({ ok: false, error: "Invalid UUID." }, { status: 400 });
  }

  const supabase = await createClient();
  const { error } = await supabase
    .from("receiving_accounts")
    .delete()
    .eq("id", id);

  if (error) {
    return NextResponse.json({ ok: false, error: error.message }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
