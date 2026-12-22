"use client";

import React, { useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

type TicketRow = {
  id: number;
  reference_id: string;
  email: string;
  topic: string;
  status: string;
  message: string;
  created_at: string;
};

type FlagRow = {
  key: string;
  enabled: boolean;
  description: string;
};

type JobRow = {
  id: number;
  user_id: string | null;
  audio_seconds: number;
  language_code: string;
  mode: string;
  is_mock: boolean;
  status: string;
  estimated_cost_inr: number;
  created_at: string;
};

type AbuseRow = {
  id: number;
  reference_id: string;
  category: string;
  reporter_email: string;
  status: string;
  details: string;
};

export function AdminConsoleClient(props: {
  userCount: number;
  projectCount: number;
  paymentCount: number;
  tickets: TicketRow[];
  flags: FlagRow[];
  jobs: JobRow[];
  abuseReports: AbuseRow[];
}) {
  const [tickets, setTickets] = useState(props.tickets);
  const [flags, setFlags] = useState(props.flags);
  const [abuseReports, setAbuseReports] = useState(props.abuseReports);

  const toggleFlag = async (flag: FlagRow) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("feature_flags")
      .update({ enabled: !flag.enabled })
      .eq("key", flag.key);
    if (!error) {
      setFlags((prev) =>
        prev.map((f) => (f.key === flag.key ? { ...f, enabled: !flag.enabled } : f))
      );
    }
  };

  const updateTicketStatus = async (id: number, status: string) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("support_tickets")
      .update({ status })
      .eq("id", id);
    if (!error) {
      setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
    }
  };

  const resolveAbuse = async (id: number, status: string) => {
    const supabase = createClient();
    const { error } = await supabase
      .from("abuse_reports")
      .update({ status })
      .eq("id", id);
    if (!error) {
      setAbuseReports((prev) =>
        prev.map((r) => (r.id === id ? { ...r, status } : r))
      );
    }
  };

  return (
    <div className="space-y-10">
      <div className="grid gap-4 sm:grid-cols-4">
        <div className="rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)] p-5">
          <p className="text-[12px] text-[var(--color-fg-subtle)]">Profiles</p>
          <p className="heading mt-1 text-[28px]">{props.userCount}</p>
        </div>
        <div className="rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)] p-5">
          <p className="text-[12px] text-[var(--color-fg-subtle)]">Saved Projects</p>
          <p className="heading mt-1 text-[28px]">{props.projectCount}</p>
        </div>
        <div className="rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)] p-5">
          <p className="text-[12px] text-[var(--color-fg-subtle)]">Recent Jobs</p>
          <p className="heading mt-1 text-[28px]">{props.jobs.length}</p>
        </div>
        <div className="rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)] p-5">
          <p className="text-[12px] text-[var(--color-fg-subtle)]">Payments</p>
          <p className="heading mt-1 text-[28px]">{props.paymentCount}</p>
        </div>
      </div>

      <div className="flex flex-wrap gap-3">
        <Link
          href="/admin/emails"
          className="rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-4 py-2 text-[14px] font-medium text-[var(--color-fg)]"
        >
          Inspect 11 Email Templates →
        </Link>
      </div>

      <section className="space-y-3 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
        <h2 className="heading text-[20px] text-[var(--color-fg)]">Feature Flags</h2>
        <div className="divide-y divide-[var(--color-line)]">
          {flags.map((flag) => (
            <div key={flag.key} className="flex flex-wrap items-center justify-between gap-4 py-3 text-[14px]">
              <div>
                <p className="font-mono font-semibold text-[var(--color-fg)]">{flag.key}</p>
                <p className="text-[13px] text-[var(--color-fg-muted)]">{flag.description}</p>
              </div>
              <button
                type="button"
                onClick={() => void toggleFlag(flag)}
                className={`rounded-full px-3.5 py-1 text-[12px] font-semibold ${
                  flag.enabled ? "bg-emerald-500/15 text-emerald-600" : "bg-[var(--color-bg-overlay)] text-[var(--color-fg-muted)]"
                }`}
              >
                {flag.enabled ? "ENABLED" : "DISABLED"}
              </button>
            </div>
          ))}
        </div>
      </section>

      <section className="space-y-3 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
        <h2 className="heading text-[20px] text-[var(--color-fg)]">Support Inbox</h2>
        {tickets.length === 0 ? (
          <p className="text-[14px] text-[var(--color-fg-muted)]">No open tickets.</p>
        ) : (
          <div className="space-y-3">
            {tickets.map((t) => (
              <div key={t.id} className="rounded-[14px] border border-[var(--color-line)] bg-[var(--color-bg)] p-4 text-[13px]">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <span className="font-mono font-semibold text-[var(--color-accent)]">
                    {t.reference_id} · {t.topic}
                  </span>
                  <select
                    value={t.status}
                    onChange={(e) => void updateTicketStatus(t.id, e.target.value)}
                    className="rounded border border-[var(--color-line-strong)] bg-[var(--color-card)] px-2 py-1 text-[12px]"
                  >
                    <option value="open">open</option>
                    <option value="in_progress">in_progress</option>
                    <option value="resolved">resolved</option>
                    <option value="closed">closed</option>
                  </select>
                </div>
                <p className="mt-1 text-[var(--color-fg-muted)]">From: {t.email}</p>
                <p className="mt-1 text-[var(--color-fg)]">{t.message}</p>
              </div>
            ))}
          </div>
        )}
      </section>

      <section className="space-y-3 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
        <h2 className="heading text-[20px] text-[var(--color-fg)]">Abuse &amp; Takedown Reports</h2>
        {abuseReports.length === 0 ? (
          <p className="text-[14px] text-[var(--color-fg-muted)]">No reports filed.</p>
        ) : (
          <div className="space-y-3">
            {abuseReports.map((r) => (
              <div key={r.id} className="rounded-[14px] border border-[var(--color-line)] bg-[var(--color-bg)] p-4 text-[13px]">
                <div className="flex items-center justify-between">
                  <span className="font-mono font-semibold">{r.reference_id} ({r.category})</span>
                  <button
                    type="button"
                    onClick={() => void resolveAbuse(r.id, r.status === "resolved" ? "open" : "resolved")}
                    className="rounded border border-[var(--color-line-strong)] px-2 py-1 text-[12px]"
                  >
                    {r.status}
                  </button>
                </div>
                <p className="mt-1 text-[var(--color-fg-muted)]">{r.reporter_email}</p>
                <p className="mt-1 text-[var(--color-fg)]">{r.details}</p>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
