import type { Metadata } from "next";
import Link from "next/link";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Email Preferences | ${SITE_CONFIG.productName}`,
  robots: { index: false, follow: false },
};

export default function EmailPreferencesPage() {
  return (
    <PublicPageShell
      eyebrow="Notifications"
      title="Email & Unsubscribe Preferences"
      description="Control optional product release emails vs mandatory account/billing receipts stored in Supabase."
    >
      <div className="max-w-xl space-y-4 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8 text-[15px] text-[var(--color-fg-muted)]">
        <p>
          Signed-in users manage marketing opt-in and product notification flags
          directly inside Account Settings (synced to{" "}
          <code className="font-mono">profiles.email_marketing_opt_in</code>).
        </p>
        <div className="flex flex-wrap gap-3 pt-2">
          <Link href="/app/settings" className="rounded-[12px] bg-[#0568fd] px-4 py-2 text-[14px] font-medium text-white">
            Manage Preferences in Settings
          </Link>
          <Link
            href="/contact"
            className="rounded-[12px] border border-[var(--color-line-strong)] px-4 py-2 text-[14px] font-medium text-[var(--color-fg)]"
          >
            Unsubscribe via Support
          </Link>
        </div>
      </div>
    </PublicPageShell>
  );
}
