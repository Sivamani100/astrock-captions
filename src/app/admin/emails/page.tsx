import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AppWorkspaceShell } from "@/components/app/AppWorkspaceShell";
import { EMAIL_TEMPLATES } from "@/emails/templates";
import { getVerifiedUserClaims } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Transactional Email Templates | Admin",
  robots: { index: false, follow: false },
};

export default async function AdminEmailsPage() {
  const claims = await getVerifiedUserClaims();
  if (!claims?.sub) redirect("/login?next=/admin/emails");
  if (claims.app_metadata?.role !== "admin") redirect("/403");

  return (
    <AppWorkspaceShell
      eyebrow="Admin · Transactional Emails"
      title="All 11 System & Billing Email Templates"
      description="Defined cleanly in src/emails/templates.ts for Supabase Auth, processing events, and Razorpay receipts."
      activeTab="admin"
    >
      <div className="mb-6">
        <Link href="/admin" className="text-[14px] text-[var(--color-accent)] underline">
          ← Back to Admin Overview
        </Link>
      </div>

      <div className="space-y-6">
        {EMAIL_TEMPLATES.map((tpl) => (
          <section
            key={tpl.key}
            className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <h2 className="heading text-[20px] text-[var(--color-fg)]">
                {tpl.title}
              </h2>
              <span className="rounded-full bg-[var(--color-bg-overlay)] px-3 py-1 font-mono text-[11px]">
                {tpl.trigger}
              </span>
            </div>
            <p className="mt-1 text-[13px] text-[var(--color-fg-muted)]">
              Subject: <strong className="text-[var(--color-fg)]">{tpl.subject}</strong>
            </p>
            <details className="mt-3">
              <summary className="cursor-pointer text-[13px] font-medium text-[var(--color-accent)]">
                Preview HTML template source
              </summary>
              <pre className="mt-3 overflow-x-auto rounded-[12px] bg-black/85 p-4 text-[12px] text-zinc-200">
                {tpl.htmlBody}
              </pre>
            </details>
          </section>
        ))}
      </div>
    </AppWorkspaceShell>
  );
}
