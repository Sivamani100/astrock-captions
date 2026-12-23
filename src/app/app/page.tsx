import type { Metadata } from "next";
import { redirect } from "next/navigation";
import type { AccountSnapshot } from "@/components/studio/StudioAccountMenu";
import { UnifiedStudioWorkspace } from "@/components/studio/UnifiedStudioWorkspace";
import { SITE_CONFIG } from "@/config/site";
import { getEffectiveAccountQuota } from "@/lib/billing/fulfill";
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
      const [{ data: profile }, quota, { data: userRes }] = await Promise.all([
        supabase
          .from("profiles")
          .select("display_name, avatar_url, email")
          .eq("id", claims.sub)
          .maybeSingle(),
        getEffectiveAccountQuota(supabase, claims.sub),
        supabase.auth.getUser(),
      ]);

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

      initialAccount = {
        authenticated: true,
        displayName: rawName,
        email: profile?.email ?? claims.email ?? null,
        avatarUrl: rawAvatar,
        planName: quota.planName,
        planId: quota.planId,
        remainingSeconds: quota.remainingSeconds,
        limitSeconds: quota.limitSeconds + quota.bonusSeconds,
        isAdmin: claims.app_metadata?.role === "admin",
      };
    }
  } catch {
    initialAccount = null;
  }

  return <UnifiedStudioWorkspace initialAccount={initialAccount} />;
}
