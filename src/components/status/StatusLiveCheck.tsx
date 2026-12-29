"use client";

import React, { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

type HealthState = {
  loading: boolean;
  status: string;
  apiKeyConfigured: boolean | null;
  mockMode: boolean | null;
  checkedAt: string | null;
  error: string | null;
};

export function StatusLiveCheck() {
  const [state, setState] = useState<HealthState>({
    loading: true,
    status: "Checking...",
    apiKeyConfigured: null,
    mockMode: null,
    checkedAt: null,
    error: null,
  });

  const runProbe = async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    try {
      const res = await fetch("/api/health", { cache: "no-store" });
      if (!res.ok) {
        setState((s) => ({
          ...s,
          loading: false,
          status: "Unavailable",
          error: "Could not confirm live health check.",
        }));
        return;
      }
      const data = (await res.json()) as {
        status?: string;
        timestamp?: string;
        transcription?: {
          apiKeyConfigured?: boolean;
          mockMode?: boolean;
        };
      };
      setState({
        loading: false,
        status: data.status === "ok" ? "Operational" : "Degraded",
        apiKeyConfigured: data.transcription?.apiKeyConfigured ?? false,
        mockMode: data.transcription?.mockMode ?? false,
        checkedAt: data.timestamp ?? new Date().toISOString(),
        error: null,
      });
    } catch {
      setState((s) => ({
        ...s,
        loading: false,
        status: "Unreachable",
        error: "Could not reach /api/health.",
      }));
    }
  };

  useEffect(() => {
    void runProbe();
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
        <div>
          <p className="text-[12px] font-medium uppercase tracking-wider text-[var(--color-fg-subtle)]">
            Kaptions.in Status
          </p>
          <p
            data-testid="status-overall"
            className="heading mt-1 text-[28px] text-[var(--color-fg)]"
          >
            {state.status}
          </p>
          {state.checkedAt && (
            <p className="mt-1 text-[13px] text-[var(--color-fg-muted)]">
              Last checked: {new Date(state.checkedAt).toLocaleTimeString()}
            </p>
          )}
        </div>

        <button
          type="button"
          onClick={() => void runProbe()}
          disabled={state.loading}
          className="inline-flex items-center gap-2 rounded-[14px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-4 py-2.5 text-[14px] font-medium text-[var(--color-fg)] hover:bg-[var(--color-card-hover)]"
        >
          <RefreshCw className={`h-4 w-4 ${state.loading ? "animate-spin" : ""}`} />
          Re-check
        </button>
      </div>

      {state.error && (
        <p role="alert" className="text-[14px] text-red-500">
          {state.error}
        </p>
      )}

      <div className="grid gap-4 md:grid-cols-3">
        <div className="rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)] p-5">
          <p className="text-[13px] font-medium text-[var(--color-fg-muted)]">
            Video &amp; Caption Studio
          </p>
          <p className="heading mt-2 text-[20px] text-[var(--color-fg)]">
            Browser-Only
          </p>
          <p className="mt-1 text-[13px] text-[var(--color-fg-subtle)]">
            Video processing, preview, and exports run directly on your device.
          </p>
        </div>

        <div className="rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)] p-5">
          <p className="text-[13px] font-medium text-[var(--color-fg-muted)]">
            Speech Recognition
          </p>
          <p className="heading mt-2 text-[20px] text-[var(--color-fg)]">
            {state.mockMode
              ? "Demo Mode Active"
              : state.apiKeyConfigured
                ? "Ready"
                : "Not Configured"}
          </p>
          <p className="mt-1 text-[13px] text-[var(--color-fg-subtle)]">
            Generates word-timed captions across all supported languages.
          </p>
        </div>

        <div className="rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)] p-5">
          <p className="text-[13px] font-medium text-[var(--color-fg-muted)]">
            Project Saving
          </p>
          <p className="heading mt-2 text-[20px] text-[var(--color-fg)]">
            Local Storage
          </p>
          <p className="mt-1 text-[13px] text-[var(--color-fg-subtle)]">
            Drafts stay in your browser with no cloud storage or sign-up.
          </p>
        </div>
      </div>
    </div>
  );
}
