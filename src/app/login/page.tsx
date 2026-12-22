import type { Metadata } from "next";
import Link from "next/link";
import { AuthFormCard } from "@/components/auth/AuthFormCard";
import { PublicPageShell } from "@/components/site/PublicPageShell";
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
    <PublicPageShell
      eyebrow="Supabase Account"
      title={`Log in to ${SITE_CONFIG.productName}.`}
      description="Access your saved Supabase caption projects, monthly usage ledger, and preferences across devices."
    >
      <div className="grid gap-8 md:grid-cols-[1.2fr_1fr]">
        <AuthFormCard mode="login" nextPath={next ?? "/app"} />

        <aside className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
          <h2 className="heading text-[20px] text-[var(--color-fg)]">
            Try Studio first without logging in
          </h2>
          <p className="mt-2 text-[14px] leading-relaxed text-[var(--color-fg-muted)]">
            Browser Studio processes MP4, MOV, and WebM locally without requiring
            an account first. Sign in whenever you want cloud draft persistence
            in Supabase Postgres and cross-device usage tracking.
          </p>
          <Link
            href="/studio"
            className="mt-4 inline-block rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-4 py-2 text-[14px] font-medium text-[var(--color-fg)] hover:bg-[var(--color-card-hover)]"
          >
            Open Studio →
          </Link>
        </aside>
      </div>
    </PublicPageShell>
  );
}
