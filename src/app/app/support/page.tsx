import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { ContactForm } from "@/components/contact/ContactForm";
import { AppWorkspaceShell } from "@/components/app/AppWorkspaceShell";
import { createClient, getVerifiedUserClaims } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Account Support | KapnCut",
  robots: { index: false, follow: false },
};

export default async function AppSupportPage() {
  const claims = await getVerifiedUserClaims();
  if (!claims?.sub) {
    redirect("/login?next=/app/support");
  }

  const supabase = await createClient();
  const { data: tickets } = await supabase
    .from("support_tickets")
    .select("reference_id, topic, status, created_at, message")
    .eq("user_id", claims.sub)
    .order("created_at", { ascending: false })
    .limit(15);

  return (
    <AppWorkspaceShell
      eyebrow="Account Support"
      title="Open & Past Support Requests"
      description="Submit a ticket attached to your account ID and view previous requests."
      activeTab="support"
    >
      <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
        <ContactForm />

        <aside className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
          <h2 className="heading text-[20px] text-[var(--color-fg)]">
            Your Supabase Ticket History
          </h2>
          {!tickets || tickets.length === 0 ? (
            <p className="mt-3 text-[14px] text-[var(--color-fg-muted)]">
              No tickets created while signed in yet.
            </p>
          ) : (
            <ul className="mt-4 space-y-3">
              {tickets.map((t) => (
                <li
                  key={t.reference_id}
                  className="rounded-[14px] border border-[var(--color-line)] bg-[var(--color-bg)] p-4 text-[13px]"
                >
                  <div className="flex items-center justify-between font-mono text-[12px]">
                    <span className="text-[var(--color-accent)]">{t.reference_id}</span>
                    <span className="uppercase">{t.status}</span>
                  </div>
                  <p className="mt-1 font-medium text-[var(--color-fg)]">{t.topic}</p>
                  <p className="mt-1 line-clamp-2 text-[var(--color-fg-muted)]">{t.message}</p>
                </li>
              ))}
            </ul>
          )}
        </aside>
      </div>
    </AppWorkspaceShell>
  );
}
