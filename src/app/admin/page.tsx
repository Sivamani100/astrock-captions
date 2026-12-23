import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { AdminConsoleClient } from "@/components/admin/AdminConsoleClient";
import { AppWorkspaceShell } from "@/components/app/AppWorkspaceShell";
import { getBillingSyncDiagnostics } from "@/lib/billing/syncDiagnostics";
import { createClient, getVerifiedUserClaims } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Admin Console (Restricted) | KapnCut",
  robots: { index: false, follow: false },
};

export default async function AdminPage() {
  const claims = await getVerifiedUserClaims();
  if (!claims?.sub) {
    redirect("/login?next=/admin");
  }
  if (claims.app_metadata?.role !== "admin") {
    redirect("/403");
  }

  const supabase = await createClient();
  const { data: aalData } = await supabase.auth.mfa.getAuthenticatorAssuranceLevel();
  const needsMfaUpgrade = aalData?.currentLevel !== "aal2";
  if (process.env.ENFORCE_ADMIN_MFA === "true" && needsMfaUpgrade) {
    redirect("/403");
  }

  const [
    profilesRes,
    projectsRes,
    paymentsCountRes,
    recentPaymentsRes,
    receivingRes,
    ticketsRes,
    flagsRes,
    jobsRes,
    abuseRes,
  ] = await Promise.all([
    supabase.from("profiles").select("id", { count: "exact", head: true }),
    supabase.from("projects").select("id", { count: "exact", head: true }),
    supabase.from("payments").select("id", { count: "exact", head: true }),
    supabase
      .from("payments")
      .select(
        "id, user_id, order_id, plan_id, amount, currency, billing_interval, status, utr, gateway_payment_id, verification_note, metadata, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(30),
    supabase
      .from("receiving_accounts")
      .select("*")
      .order("is_active", { ascending: false })
      .order("created_at", { ascending: false }),
    supabase
      .from("support_tickets")
      .select("id, reference_id, email, topic, status, message, created_at")
      .order("created_at", { ascending: false })
      .limit(30),
    supabase.from("feature_flags").select("key, enabled, description"),
    supabase
      .from("transcription_jobs")
      .select(
        "id, user_id, audio_seconds, language_code, mode, is_mock, status, estimated_cost_inr, created_at"
      )
      .order("created_at", { ascending: false })
      .limit(30),
    supabase
      .from("abuse_reports")
      .select("id, reference_id, category, reporter_email, status, details")
      .order("created_at", { ascending: false })
      .limit(20),
  ]);

  return (
    <AppWorkspaceShell
      eyebrow="Restricted Admin"
      title="Operations & Support Console"
      description="Protected by Proxy + JWT app_metadata.role = 'admin' + Postgres RLS."
      activeTab="admin"
    >
      <AdminConsoleClient
        userCount={profilesRes.count ?? 0}
        projectCount={projectsRes.count ?? 0}
        paymentCount={paymentsCountRes.count ?? 0}
        payments={recentPaymentsRes.data ?? []}
        receivingAccounts={receivingRes.data ?? []}
        syncDiagnostics={getBillingSyncDiagnostics()}
        tickets={ticketsRes.data ?? []}
        flags={flagsRes.data ?? []}
        jobs={jobsRes.data ?? []}
        abuseReports={abuseRes.data ?? []}
      />
    </AppWorkspaceShell>
  );
}
