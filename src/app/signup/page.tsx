import type { Metadata } from "next";
import { AuthFormCard } from "@/components/auth/AuthFormCard";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Sign Up | ${SITE_CONFIG.productName}`,
  robots: { index: false, follow: false },
};

export default function SignupPage() {
  return (
    <PublicPageShell
      eyebrow="Create Account"
      title={`Start Free With ${SITE_CONFIG.productName}.`}
      description="Create an account backed by Supabase Auth & Postgres RLS to sync projects and export SRT/WebVTT cleanly."
    >
      <div className="grid gap-8 md:grid-cols-[1.2fr_1fr]">
        <AuthFormCard mode="signup" nextPath="/onboarding" />

        <aside className="space-y-3 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 text-[14px] text-[var(--color-fg-muted)]">
          <h2 className="heading text-[20px] text-[var(--color-fg)]">
            What happens on signup
          </h2>
          <p>
            · A protected row in <code className="font-mono">profiles</code> and{" "}
            <code className="font-mono">subscriptions</code> (Free tier) is
            provisioned automatically by Postgres trigger.
          </p>
          <p>
            · Row-Level Security guarantees only your authenticated JWT can read
            or update your caption projects and exports.
          </p>
          <p>
            · You must be 18+ or have guardian authorization under DPDP rules.
          </p>
        </aside>
      </div>
    </PublicPageShell>
  );
}
