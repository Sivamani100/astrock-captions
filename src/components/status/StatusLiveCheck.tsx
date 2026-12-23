"use client";

import React, { useEffect, useState } from "react";
import { RefreshCw } from "lucide-react";

type HealthState = {
  loading: boolean;
  latencyMs: number | null;
  status: string;
  provider: string;
  apiKeyConfigured: boolean | null;
  mockMode: boolean | null;
  supabaseConnected: boolean | null;
  supabaseRegion: string | null;
  youpiConfigured: boolean | null;
  youpiPaymentMethod: string | null;
  checkedAt: string | null;
  error: string | null;
};

export function StatusLiveCheck() {
  const [state, setState] = useState<HealthState>({
    loading: true,
    latencyMs: null,
    status: "Checking...",
    provider: "Sarvam Saaras v4",
    apiKeyConfigured: null,
    mockMode: null,
    supabaseConnected: null,
    supabaseRegion: null,
    youpiConfigured: null,
    youpiPaymentMethod: null,
    checkedAt: null,
    error: null,
  });

  const runProbe = async () => {
    setState((s) => ({ ...s, loading: true, error: null }));
    const started = performance.now();
    try {
      const res = await fetch("/api/health", { cache: "no-store" });
      const latencyMs = Math.round(performance.now() - started);
      if (!res.ok) {
        setState((s) => ({
          ...s,
          loading: false,
          status: `HTTP ${res.status}`,
          latencyMs,
          error: "Health probe returned non-200 response.",
        }));
        return;
      }
      const data = (await res.json()) as {
        status?: string;
        timestamp?: string;
        youpiConfigured?: boolean;
        youpiPaymentMethod?: string;
        transcription?: {
          provider?: string;
          apiKeyConfigured?: boolean;
          mockMode?: boolean;
        };
        database?: {
          supabaseConnected?: boolean;
          region?: string;
        };
      };
      setState({
        loading: false,
        latencyMs,
        status: data.status === "ok" ? "Operational" : "Degraded",
        provider: data.transcription?.provider ?? "Sarvam Saaras v4",
        apiKeyConfigured: data.transcription?.apiKeyConfigured ?? false,
        mockMode: data.transcription?.mockMode ?? false,
        supabaseConnected: data.database?.supabaseConnected ?? false,
        supabaseRegion: data.database?.region ?? null,
        youpiConfigured: data.youpiConfigured ?? false,
        youpiPaymentMethod: data.youpiPaymentMethod ?? "UPI",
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
            Live Probe Result
          </p>
          <p
            data-testid="status-overall"
            className="heading mt-1 text-[28px] text-[var(--color-fg)]"
          >
            {state.status}
            {state.latencyMs !== null ? ` · ${state.latencyMs} ms` : ""}
          </p>
          {state.checkedAt && (
            <p className="mt-1 text-[13px] text-[var(--color-fg-muted)]">
              Last checked: {state.checkedAt}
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

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)] p-5">
          <p className="text-[13px] font-medium text-[var(--color-fg-muted)]">
            Browser FFmpeg Worker
          </p>
          <p className="heading mt-2 text-[20px] text-[var(--color-fg)]">
            Local Client-Side
          </p>
          <p className="mt-1 text-[13px] text-[var(--color-fg-subtle)]">
            Scoped COOP/COEP headers on /app.
          </p>
        </div>

        <div className="rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)] p-5">
          <p className="text-[13px] font-medium text-[var(--color-fg-muted)]">
            Supabase Postgres
          </p>
          <p className="heading mt-2 text-[20px] text-[var(--color-fg)]">
            {state.supabaseConnected ? "Connected" : "Checking"}
          </p>
          <p className="mt-1 text-[13px] text-[var(--color-fg-subtle)]">
            Project KapnCut · {state.supabaseRegion ?? "eu-west-1"}
          </p>
        </div>

        <div className="rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)] p-5">
          <p className="text-[13px] font-medium text-[var(--color-fg-muted)]">
            STT (/api/transcribe)
          </p>
          <p className="heading mt-2 text-[20px] text-[var(--color-fg)]">
            {state.mockMode
              ? "Mock STT Active"
              : state.apiKeyConfigured
                ? "Sarvam Configured"
                : "API Key Missing"}
          </p>
          <p className="mt-1 text-[13px] text-[var(--color-fg-subtle)]">
            Provider: {state.provider}
          </p>
        </div>

        <div className="rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)] p-5">
          <p className="text-[13px] font-medium text-[var(--color-fg-muted)]">
            YouPI-PG UPI Gateway
          </p>
          <p className="heading mt-2 text-[20px] text-[var(--color-fg)]">
            {state.youpiConfigured ? `Connected (${state.youpiPaymentMethod})` : "Not Configured Yet"}
          </p>
          <p className="mt-1 text-[13px] text-[var(--color-fg-subtle)]">
            Direct UPI webhook verification ready.
          </p>
        </div>
      </div>
    </div>
  );
}
