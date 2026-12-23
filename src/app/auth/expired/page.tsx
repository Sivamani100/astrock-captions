import type { Metadata } from "next";
import Link from "next/link";
import { AuthPageShell } from "@/components/auth/AuthPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Link Expired | ${SITE_CONFIG.productName}`,
  robots: { index: false, follow: false },
};

export default function AuthExpiredPage() {
  return (
    <AuthPageShell
      eyebrow="Verification Expired"
      title="This Email Link Expired."
      description="Security links expire quickly. Request a fresh verification or password reset email."
    >
      <div className="flex flex-wrap gap-3 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
        <Link
          href="/verify-email"
          className="rounded-[14px] bg-[#0568fd] px-5 py-3 text-[14px] font-medium text-white"
        >
          Resend Signup Verification
        </Link>
        <Link
          href="/forgot-password"
          className="rounded-[14px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-5 py-3 text-[14px] font-medium text-[var(--color-fg)]"
        >
          Request Password Reset
        </Link>
        <Link
          href="/login"
          className="rounded-[14px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-5 py-3 text-[14px] font-medium text-[var(--color-fg)]"
        >
          Back to Log in
        </Link>
      </div>
    </AuthPageShell>
  );
}
