import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { AppWorkspaceShell } from "@/components/app/AppWorkspaceShell";
import { createClient, getVerifiedUserClaims } from "@/lib/supabase/server";

export const metadata: Metadata = {
  title: "Usage & Remaining Minutes | KapnCut",
  robots: { index: false, follow: false },
};

export default async function UsagePage() {
  const claims = await getVerifiedUserClaims();
  if (!claims?.sub) {
    redirect("/login?next=/app/usage");
  }

  const supabase = await createClient();
  const [{ data: sub }, { data: ledger }, { data: jobs }] = await Promise.all([
    supabase
      .from("subscriptions")
      .select("plan_id, status, current_period_end")
      .eq("user_id", claims.sub)
      .order("created_at", { ascending: false })
      .limit(1)
      .maybeSingle(),
    supabase
      .from("usage_ledger")
      .select("delta_seconds, reason, created_at")
      .eq("user_id", claims.sub)
      .order("created_at", { ascending: false })
      .limit(30),
    supabase
      .from("transcription_jobs")
      .select("id, chunk_index, audio_seconds, language_code, mode, is_mock, status, created_at")
      .eq("user_id", claims.sub)
      .order("created_at", { ascending: false })
      .limit(25),
  ]);

  const planId = sub?.plan_id ?? "browser-free";
  const { data: plan } = await supabase
    .from("plans")
    .select("name, monthly_seconds_limit")
    .eq("id", planId)
    .maybeSingle();

  const limitSeconds = plan?.monthly_seconds_limit ?? 1800;
  const usedSeconds = (ledger ?? []).reduce((sum, r) => sum + r.delta_seconds, 0);
  const remainingSeconds = Math.max(0, limitSeconds - usedSeconds);

  return (
    <AppWorkspaceShell
      eyebrow="Account Usage"
      title="Minutes & Transcription Ledger"
      description="Live Postgres tally of transcribed audio seconds on your account."
      activeTab="usage"
    >
      <div className="space-y-8">
        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
            <p className="text-[12px] uppercase tracking-wider text-[var(--color-fg-subtle)]">
              Current Plan
            </p>
            <p className="heading mt-2 text-[24px] text-[var(--color-fg)]">
              {plan?.name ?? planId}
            </p>
            <p className="mt-1 text-[13px] text-[var(--color-fg-muted)]">
              Status: {sub?.status ?? "active"}
            </p>
          </div>

          <div className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
            <p className="text-[12px] uppercase tracking-wider text-[var(--color-fg-subtle)]">
              Remaining Seconds
            </p>
            <p className="heading mt-2 text-[24px] text-[var(--color-fg)]">
              {(remainingSeconds / 60).toFixed(1)} min
            </p>
            <p className="mt-1 text-[13px] text-[var(--color-fg-muted)]">
              {usedSeconds}s used of {limitSeconds}s
            </p>
          </div>

          <div className="flex flex-col justify-between rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
            <p className="text-[14px] text-[var(--color-fg-muted)]">
              Mock STT runs do not consume paid seconds.
            </p>
            <Link
              href="/app"
              className="mt-4 inline-flex w-fit rounded-[12px] bg-[#0568fd] px-4 py-2 text-[13px] font-medium text-white"
            >
              Open App →
            </Link>
          </div>
        </div>

        <section className="overflow-x-auto rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
          <h2 className="heading mb-4 text-[20px] text-[var(--color-fg)]">
            Recent Transcription Chunks
          </h2>
          {!jobs || jobs.length === 0 ? (
            <p className="text-[14px] text-[var(--color-fg-muted)]">
              No transcription chunks logged while signed in yet.
            </p>
          ) : (
            <table className="w-full min-w-[540px] border-collapse text-left text-[13px]">
              <thead>
                <tr className="border-b border-[var(--color-line)] text-[var(--color-fg)]">
                  <th className="py-2 pr-4">Time</th>
                  <th className="py-2 pr-4">Chunk #</th>
                  <th className="py-2 pr-4">Seconds</th>
                  <th className="py-2 pr-4">Language / Mode</th>
                  <th className="py-2 pr-4">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--color-line)] text-[var(--color-fg-muted)]">
                {jobs.map((job) => (
                  <tr key={job.id}>
                    <td className="py-2 pr-4">{new Date(job.created_at).toLocaleString()}</td>
                    <td className="py-2 pr-4 font-mono">#{job.chunk_index + 1}</td>
                    <td className="py-2 pr-4 font-mono">{job.audio_seconds}s</td>
                    <td className="py-2 pr-4">
                      {job.language_code} · {job.mode}
                    </td>
                    <td className="py-2 pr-4">
                      {job.status} {job.is_mock ? "(MOCK)" : ""}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
        </section>
      </div>
    </AppWorkspaceShell>
  );
}
