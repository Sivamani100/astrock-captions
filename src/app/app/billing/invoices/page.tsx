import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AppWorkspaceShell } from "@/components/app/AppWorkspaceShell";
import { createClient, getVerifiedUserClaims } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Invoices | KapnCut",
  robots: { index: false, follow: false },
};

export default async function InvoicesPage() {
  const claims = await getVerifiedUserClaims();
  if (!claims?.sub) {
    redirect("/login?next=/app/billing/invoices");
  }

  const supabase = await createClient();
  const { data: invoices } = await supabase
    .from("invoices")
    .select("*")
    .eq("user_id", claims.sub)
    .order("issued_at", { ascending: false });

  return (
    <AppWorkspaceShell
      eyebrow="Billing Archive"
      title="Invoices & Receipts"
      description="Digital tax invoices stored cleanly per order under your account."
      activeTab="billing"
    >
      <div className="space-y-6">
        {!invoices || invoices.length === 0 ? (
          <div className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-8">
            <p className="text-[15px] text-[var(--color-fg-muted)]">
              No paid invoices issued yet. Browser Studio runs free today.
            </p>
            <Link
              href="/app/billing"
              className="mt-4 inline-block text-[14px] text-[var(--color-accent)] underline"
            >
              ← Back to Billing
            </Link>
          </div>
        ) : (
          <div className="overflow-x-auto rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
            <table className="w-full min-w-[500px] border-collapse text-left text-[14px]">
              <thead>
                <tr className="border-b border-[var(--color-line)] text-[var(--color-fg)]">
                  <th className="py-2 pr-4">Invoice #</th>
                  <th className="py-2 pr-4">Issued</th>
                  <th className="py-2 pr-4">Tax</th>
                  <th className="py-2 pr-4">Total</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-line)] text-[var(--color-fg-muted)]">
                {invoices.map((inv) => (
                  <tr key={inv.id}>
                    <td className="py-2 pr-4 font-mono">{inv.invoice_number}</td>
                    <td className="py-2 pr-4">
                      {new Date(inv.issued_at).toLocaleDateString()}
                    </td>
                    <td className="py-2 pr-4">
                      {inv.currency} {(inv.tax_amount / 100).toFixed(2)}
                    </td>
                    <td className="py-2 pr-4 font-semibold text-[var(--color-fg)]">
                      {inv.currency} {(inv.total / 100).toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </AppWorkspaceShell>
  );
}
