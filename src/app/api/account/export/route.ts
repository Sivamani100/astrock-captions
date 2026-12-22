import { NextResponse } from "next/server";
import { createClient, getVerifiedUserClaims } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function GET() {
  const claims = await getVerifiedUserClaims();
  if (!claims?.sub) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await createClient();
  const userId = claims.sub;

  const [profileRes, subsRes, projectsRes, jobsRes, usageRes, ticketsRes, paymentsRes, invoicesRes] =
    await Promise.all([
      supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
      supabase.from("subscriptions").select("*").eq("user_id", userId),
      supabase.from("projects").select("*").eq("user_id", userId),
      supabase.from("transcription_jobs").select("*").eq("user_id", userId),
      supabase.from("usage_ledger").select("*").eq("user_id", userId),
      supabase.from("support_tickets").select("*").eq("user_id", userId),
      supabase.from("payments").select("*").eq("user_id", userId),
      supabase.from("invoices").select("*").eq("user_id", userId),
    ]);

  const payload = {
    exportedAt: new Date().toISOString(),
    accountId: userId,
    profile: profileRes.data,
    subscriptions: subsRes.data ?? [],
    projects: projectsRes.data ?? [],
    transcriptionJobs: jobsRes.data ?? [],
    usageLedger: usageRes.data ?? [],
    supportTickets: ticketsRes.data ?? [],
    payments: paymentsRes.data ?? [],
    invoices: invoicesRes.data ?? [],
  };

  return new NextResponse(JSON.stringify(payload, null, 2), {
    status: 200,
    headers: {
      "Content-Type": "application/json; charset=utf-8",
      "Content-Disposition": `attachment; filename="kapncut-data-export-${userId.slice(0, 8)}.json"`,
    },
  });
}
