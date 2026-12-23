import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Download } from "lucide-react";
import { AppWorkspaceShell } from "@/components/app/AppWorkspaceShell";
import { getVerifiedUserClaims } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Data Export | KapnCut",
  robots: { index: false, follow: false },
};

export default async function DataExportPage() {
  const claims = await getVerifiedUserClaims();
  if (!claims?.sub) {
    redirect("/login?next=/app/data-export");
  }

  return (
    <AppWorkspaceShell
      eyebrow="Data Portability"
      title="Export All Your Account Data"
      description="Download a machine-readable JSON archive of your profile, projects, captions, usage ledger, tickets, and invoices."
      activeTab="settings"
    >
      <div className="max-w-xl space-y-5 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
        <p className="text-[15px] text-[var(--color-fg-muted)]">
          Signed in as <strong className="text-[var(--color-fg)]">{claims.email}</strong>.
          Your export queries only your own RLS-protected records cleanly on the server.
        </p>

        <div className="flex flex-wrap gap-3">
          <a
            href="/api/account/export"
            className="inline-flex items-center gap-2 rounded-[12px] bg-[#0568fd] px-5 py-2.5 text-[14px] font-medium text-white hover:opacity-90"
          >
            <Download className="h-4 w-4" />
            Download JSON Archive
          </a>
          <Link
            href="/app/settings"
            className="rounded-[12px] border border-[var(--color-line-strong)] px-4 py-2.5 text-[14px] font-medium text-[var(--color-fg)]"
          >
            Back to Settings
          </Link>
        </div>
      </div>
    </AppWorkspaceShell>
  );
}
