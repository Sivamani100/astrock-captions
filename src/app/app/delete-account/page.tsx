"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { AlertTriangle } from "lucide-react";
import { AppWorkspaceShell } from "@/components/app/AppWorkspaceShell";
import { useProjectsStore } from "@/store/projectsStore";

export default function DeleteAccountPage() {
  const router = useRouter();
  const clearAll = useProjectsStore((s) => s.clearAll);
  const [confirmText, setConfirmText] = useState("");
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleDelete = async (e: React.FormEvent) => {
    e.preventDefault();
    if (confirmText.trim().toUpperCase() !== "DELETE") {
      setError("Please type DELETE to confirm permanent removal.");
      return;
    }
    setLoading(true);
    setError(null);
    try {
      const res = await fetch("/api/account/delete", { method: "POST" });
      const data = (await res.json()) as { ok?: boolean; message?: string; error?: string };
      if (!res.ok || !data.ok) {
        setError(data.error ?? "Failed to process deletion.");
      } else {
        clearAll();
        setResult(data.message ?? "Deleted.");
        setTimeout(() => router.push("/logout"), 1800);
      }
    } catch {
      setError("Network error while deleting account.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <AppWorkspaceShell
      eyebrow="DPDP / GDPR Erasure"
      title="Delete Account & Data"
      description="Permanently erase saved cloud projects, storage files, and profile PII."
      activeTab="settings"
    >
      <div className="max-w-xl space-y-5 rounded-[24px] border border-red-500/35 bg-[var(--color-card)] p-6 sm:p-8">
        <div className="flex items-start gap-3">
          <AlertTriangle className="mt-0.5 h-5 w-5 shrink-0 text-red-500" />
          <p className="text-[14px] text-[var(--color-fg-muted)]">
            Export any needed `.srt` / `.vtt` files or{" "}
            <a href="/api/account/export" className="text-[var(--color-accent)] underline">
              JSON backup
            </a>{" "}
            first. This erases cloud projects immediately.
          </p>
        </div>

        <form onSubmit={handleDelete} className="space-y-4">
          <label className="flex flex-col gap-1.5 text-[13px]">
            <span className="font-medium text-[var(--color-fg)]">
              Type <code className="font-mono">DELETE</code> to confirm
            </span>
            <input
              type="text"
              value={confirmText}
              onChange={(e) => setConfirmText(e.target.value)}
              placeholder="DELETE"
              className="rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3.5 py-2.5 font-mono text-[14px] text-[var(--color-fg)]"
            />
          </label>
          {error && <p className="text-[13px] text-red-500">{error}</p>}
          {result && <p className="text-[13px] text-emerald-600">{result}</p>}
          <button
            type="submit"
            disabled={loading}
            className="rounded-[12px] bg-red-600 px-5 py-2.5 text-[14px] font-medium text-white hover:bg-red-500 disabled:opacity-50"
          >
            {loading ? "Erasing account..." : "Delete account permanently"}
          </button>
        </form>
      </div>
    </AppWorkspaceShell>
  );
}
