import type { Metadata } from "next";
import Link from "next/link";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Signed Out | ${SITE_CONFIG.productName}`,
  robots: { index: false, follow: false },
};

export default function LogoutConfirmationPage() {
  return (
    <PublicPageShell
      eyebrow="Session Ended"
      title="You Are Signed Out."
      description="Your Supabase session cookie has been cleared cleanly. Saved cloud projects stay protected under your account."
    >
      <div className="flex flex-wrap gap-3">
        <Link
          href="/login"
          className="rounded-[14px] bg-[#0568fd] px-5 py-3 text-[14px] font-medium text-white"
        >
          Log back in
        </Link>
        <Link
          href="/studio"
          className="rounded-[14px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-5 py-3 text-[14px] font-medium text-[var(--color-fg)]"
        >
          Continue in Local Studio
        </Link>
        <Link
          href="/"
          className="rounded-[14px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-5 py-3 text-[14px] font-medium text-[var(--color-fg)]"
        >
          Home
        </Link>
      </div>
    </PublicPageShell>
  );
}
