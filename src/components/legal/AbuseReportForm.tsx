"use client";

import React, { useState } from "react";
import { CheckCircle2, Send } from "lucide-react";

export function AbuseReportForm() {
  const [email, setEmail] = useState("");
  const [category, setCategory] = useState<"copyright" | "abuse" | "privacy" | "other">("copyright");
  const [targetRef, setTargetRef] = useState("");
  const [details, setDetails] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [refId, setRefId] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/abuse", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, category, targetRef, details }),
      });
      const json = (await res.json()) as { ok?: boolean; error?: string; referenceId?: string };
      if (!res.ok || !json.ok) {
        setError(json.error ?? "Failed to submit report.");
      } else {
        setRefId(json.referenceId ?? "RPT-OK");
        setDetails("");
      }
    } catch {
      setError("Network error while submitting report.");
    } finally {
      setLoading(false);
    }
  };

  if (refId) {
    return (
      <div className="rounded-[20px] border border-emerald-500/35 bg-emerald-500/10 p-5 text-[14px]">
        <p className="flex items-center gap-2 font-semibold text-[var(--color-fg)]">
          <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          Notice Recorded ({refId})
        </p>
        <p className="mt-1 text-[var(--color-fg-muted)]">
          Your report has been stored in Supabase <code className="font-mono">abuse_reports</code> for review.
        </p>
      </div>
    );
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-[20px] border border-[var(--color-line)] bg-[var(--color-bg)] p-6">
      <h3 className="heading text-[19px] text-[var(--color-fg)]">
        File Takedown or Abuse Report
      </h3>
      <div className="grid gap-3 sm:grid-cols-2">
        <label className="flex flex-col gap-1 text-[13px]">
          <span>Your contact email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            className="rounded-[10px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-3 py-2 text-[14px]"
          />
        </label>
        <label className="flex flex-col gap-1 text-[13px]">
          <span>Category</span>
          <select
            value={category}
            onChange={(e) => setCategory(e.target.value as "copyright" | "abuse" | "privacy" | "other")}
            className="rounded-[10px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-3 py-2 text-[14px]"
          >
            <option value="copyright">Copyright / DMCA</option>
            <option value="privacy">Privacy / Impersonation</option>
            <option value="abuse">Abuse / Policy Violation</option>
            <option value="other">Other</option>
          </select>
        </label>
      </div>
      <label className="flex flex-col gap-1 text-[13px]">
        <span>URL or Work Reference (optional)</span>
        <input
          type="text"
          value={targetRef}
          onChange={(e) => setTargetRef(e.target.value)}
          className="rounded-[10px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-3 py-2 text-[14px]"
        />
      </label>
      <label className="flex flex-col gap-1 text-[13px]">
        <span>Details &amp; Ownership Statement</span>
        <textarea
          required
          minLength={10}
          rows={4}
          value={details}
          onChange={(e) => setDetails(e.target.value)}
          className="rounded-[10px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-3 py-2 text-[14px]"
        />
      </label>
      {error && <p className="text-[13px] text-red-500">{error}</p>}
      <button
        type="submit"
        disabled={loading}
        className="inline-flex items-center gap-2 rounded-[12px] bg-[#0568fd] px-4 py-2 text-[14px] font-medium text-white"
      >
        <Send className="h-4 w-4" />
        {loading ? "Submitting..." : "Submit Takedown Notice"}
      </button>
    </form>
  );
}
