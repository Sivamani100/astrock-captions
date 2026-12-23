import type { Metadata } from "next";
import { AuthFormCard } from "@/components/auth/AuthFormCard";
import { AuthPageShell } from "@/components/auth/AuthPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Sign Up | ${SITE_CONFIG.productName}`,
  robots: { index: false, follow: false },
};

export default function SignupPage() {
  return (
    <AuthPageShell
      eyebrow="Create Account"
      title={`Start Free With ${SITE_CONFIG.productName}.`}
      description="Create an account backed by Supabase Auth & Postgres RLS to sync projects and export SRT/WebVTT cleanly."
    >
      <div className="space-y-4">
        <AuthFormCard mode="signup" nextPath="/onboarding" />

        <div className="rounded-[16px] border border-[var(--color-line)] bg-[var(--color-card)] p-4 text-[12px] leading-relaxed text-[var(--color-fg-muted)]">
          Protected <code className="font-mono">profiles</code> and{" "}
          <code className="font-mono">subscriptions</code> (Free tier) rows are provisioned automatically with Postgres RLS. By signing up you confirm you are 18+ or authorized under DPDP rules.
        </div>
      </div>
    </AuthPageShell>
  );
}
