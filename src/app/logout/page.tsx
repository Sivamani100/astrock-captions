import type { Metadata } from "next";
import Link from "next/link";
import { AuthPageShell } from "@/components/auth/AuthPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Signed Out | ${SITE_CONFIG.productName}`,
  robots: { index: false, follow: false },
};

export default function LogoutConfirmationPage() {
  return (
    <AuthPageShell
      eyebrow="Session Ended"
      title="You Are Signed Out."
      description="Your Supabase session cookie has been cleared cleanly. Sign back in anytime to access your KapnCut App workspace and saved projects."
    >
      <div className="flex flex-wrap gap-3 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
        <Link
          href="/login"
          className="rounded-[14px] bg-[#0568fd] px-5 py-3 text-[14px] font-medium text-white"
        >
          Log back in
        </Link>
        <Link
          href="/signup"
          className="rounded-[14px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-5 py-3 text-[14px] font-medium text-[var(--color-fg)]"
        >
          Create account
        </Link>
        <Link
          href="/"
          className="rounded-[14px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-5 py-3 text-[14px] font-medium text-[var(--color-fg)]"
        >
          Home
        </Link>
      </div>
    </AuthPageShell>
  );
}
