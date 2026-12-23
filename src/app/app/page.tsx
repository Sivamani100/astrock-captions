import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { AccountSnapshot } from "@/components/studio/StudioAccountMenu";
import { UnifiedStudioWorkspace } from "@/components/studio/UnifiedStudioWorkspace";
import { SITE_CONFIG } from "@/config/site";
import { createClient, getVerifiedUserClaims, hasSupabaseEnv } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: `App & Studio | ${SITE_CONFIG.productName}`,
  robots: { index: false, follow: false },
};

export default async function AppProjectsPage() {
  let initialAccount: AccountSnapshot | null = null;

  const claims = await getVerifiedUserClaims();
  if (hasSupabaseEnv() && !claims?.sub) {
    redirect("/login?next=/app");
  }

  try {
    if (claims?.sub) {
      const supabase = await createClient();
      const [{ data: profile }, { data: sub }, { data: ledger }, { data: userRes }] =
        await Promise.all([
          supabase
            .from("profiles")
            .select("display_name, avatar_url, email")
            .eq("id", claims.sub)
            .maybeSingle(),
          supabase
            .from("subscriptions")
            .select("plan_id")
            .eq("user_id", claims.sub)
            .order("created_at", { ascending: false })
            .limit(1)
            .maybeSingle(),
          supabase
            .from("usage_ledger")
            .select("delta_seconds")
            .eq("user_id", claims.sub),
          supabase.auth.getUser(),
        ]);

      const planId = sub?.plan_id ?? "browser-free";
      const { data: planRow } = await supabase
        .from("plans")
        .select("name, monthly_seconds_limit")
        .eq("id", planId)
        .maybeSingle();

      const meta = (userRes.user?.user_metadata ?? {}) as Record<string, unknown>;
      const rawName =
        profile?.display_name ||
        (typeof meta.full_name === "string" ? meta.full_name : "") ||
        claims.email?.split("@")[0] ||
        "Creator";

      const rawAvatar =
        profile?.avatar_url ||
        (typeof meta.avatar_url === "string" ? meta.avatar_url : null) ||
        (typeof meta.picture === "string" ? meta.picture : null);

      const limitSeconds = planRow?.monthly_seconds_limit ?? 1800;
      const usedSeconds = (ledger ?? []).reduce(
        (sum, row) => sum + (row.delta_seconds ?? 0),
        0
      );

      initialAccount = {
        authenticated: true,
        displayName: rawName,
        email: profile?.email ?? claims.email ?? null,
        avatarUrl: rawAvatar,
        planName:
          planRow?.name === "Browser Studio" ? "Free" : (planRow?.name ?? "Free"),
        planId,
        remainingSeconds: Math.max(0, limitSeconds - usedSeconds),
        limitSeconds,
      };
    }
  } catch {
    initialAccount = null;
  }

  return <UnifiedStudioWorkspace initialAccount={initialAccount} />;
}
