import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { SettingsClient } from "@/components/app/SettingsClient";
import { AppWorkspaceShell } from "@/components/app/AppWorkspaceShell";
import { createClient, getVerifiedUserClaims } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Account Settings | KapnCut",
  robots: { index: false, follow: false },
};

export default async function SettingsPage() {
  const claims = await getVerifiedUserClaims();
  if (!claims?.sub) {
    redirect("/login?next=/app/settings");
  }

  const supabase = await createClient();
  const [{ data: profile }, { data: userRes }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", claims.sub).maybeSingle(),
    supabase.auth.getUser(),
  ]);

  const providers =
    userRes.user?.identities?.map((idn) => idn.provider) ?? ["email"];

  return (
    <AppWorkspaceShell
      eyebrow="Account Settings"
      title="Profile, Security & Notifications"
      description="Stored securely in your Supabase Postgres profile protected by Row-Level Security."
      activeTab="settings"
    >
      <SettingsClient
        userId={claims.sub}
        email={claims.email ?? userRes.user?.email ?? ""}
        initialDisplayName={profile?.display_name ?? ""}
        initialLanguage={profile?.default_language ?? "unknown"}
        initialMode={profile?.default_mode ?? "translit"}
        initialMarketingOptIn={profile?.email_marketing_opt_in ?? false}
        initialNotificationsOptIn={profile?.product_notifications_opt_in ?? true}
        providers={providers}
      />
    </AppWorkspaceShell>
  );
}
