import type { Metadata } from "next";
import Link from "next/link";
import { AuthFormCard } from "@/components/auth/AuthFormCard";
import { AuthPageShell } from "@/components/auth/AuthPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Log In | ${SITE_CONFIG.productName}`,
  robots: { index: false, follow: false },
};

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ next?: string }>;
}) {
  const { next } = await searchParams;

  return (
    <AuthPageShell
      eyebrow="Supabase Account"
      title={`Log in to ${SITE_CONFIG.productName}.`}
      description="Access your saved Supabase caption projects, monthly usage ledger, and preferences across devices."
    >
      <div className="space-y-4">
        <AuthFormCard mode="login" nextPath={next ?? "/app"} />

        <div className="flex flex-wrap items-center justify-between gap-2 rounded-[16px] border border-[var(--color-line)] bg-[var(--color-card)] px-4 py-3 text-[13px] text-[var(--color-fg-muted)]">
          <span>New to KapnCut? Create a free account to open App.</span>
          <Link
            href="/signup"
            className="font-medium text-[var(--color-accent)] hover:underline"
          >
            Sign up free →
          </Link>
        </div>
      </div>
    </AuthPageShell>
  );
}
