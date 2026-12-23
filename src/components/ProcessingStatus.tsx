"use client";

import React from "react";
import { AlertCircle, CheckCircle2, Loader2, RefreshCw, X } from "lucide-react";
import { useCaptionStore } from "@/store/captionStore";
import type { Stage } from "@/types/caption";

const STAGE_LABELS: Record<Stage, string> = {
  idle: "Ready to Process",
  validating: "Validating Video",
  extracting: "Extracting Audio (16 kHz WAV)",
  chunking: "Splitting Audio at Pauses",
  transcribing: "Transcribing Speech",
  grouping: "Merging & Grouping Captions",
  ready: "Captions Ready",
  error: "Processing Error",
};

export function ProcessingStatus({ isDark = false }: { isDark?: boolean } = {}) {
  const stage = useCaptionStore((s) => s.stage);
  const progress = useCaptionStore((s) => s.progress);
  const statusMessage = useCaptionStore((s) => s.statusMessage);
  const error = useCaptionStore((s) => s.error);
  const mockModeServer = useCaptionStore((s) => s.mockModeServer);
  const isMockResult = useCaptionStore((s) => s.isMockResult);

  const startPipeline = useCaptionStore((s) => s.startPipeline);
  const retranscribe = useCaptionStore((s) => s.retranscribe);
  const retryPipeline = useCaptionStore((s) => s.retryPipeline);
  const cancelPipeline = useCaptionStore((s) => s.cancelPipeline);

  const isRunning =
    stage === "validating" ||
    stage === "extracting" ||
    stage === "chunking" ||
    stage === "transcribing" ||
    stage === "grouping";

  const showMockBadge = Boolean(mockModeServer || isMockResult);

  if (stage === "error" && error) {
    return (
      <div
        role="alert"
        data-testid="pipeline-error"
        className="flex flex-col gap-3 rounded-xl border border-red-500/40 bg-red-950/50 p-4 text-sm text-red-100"
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-start gap-2.5">
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
            <div>
              <p className="font-semibold">
                Failed during {STAGE_LABELS[error.stage] ?? error.stage}
              </p>
              <p className="mt-1 text-xs text-red-200">{error.message}</p>
            </div>
          </div>
          {showMockBadge && (
            <span
              data-testid="mock-badge"
              className="shrink-0 rounded bg-amber-400/20 px-2 py-0.5 text-[11px] font-bold tracking-wide text-amber-300"
            >
              MOCK
            </span>
          )}
        </div>
        {error.retryable && (
          <div className="flex justify-end">
            <button
              type="button"
              onClick={() => void retryPipeline()}
              data-testid="retry-button"
              className="inline-flex items-center gap-1.5 rounded-lg bg-red-500 px-3 py-1.5 text-xs font-semibold text-white hover:bg-red-400"
            >
              <RefreshCw className="h-3.5 w-3.5" />
              Retry
            </button>
          </div>
        )}
      </div>
    );
  }

  return (
    <div
      data-testid="processing-status"
      className={`flex flex-col gap-2.5 rounded-xl border p-3.5 ${
        isDark
          ? "border-white/12 bg-zinc-900/70"
          : "border-black/10 bg-[#f3f2ed]"
      }`}
    >
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          {isRunning ? (
            <Loader2 className="h-4 w-4 animate-spin text-[#0568fd]" />
          ) : stage === "ready" ? (
            <CheckCircle2 className="h-4 w-4 text-emerald-500" />
          ) : null}
          <span
            data-testid="stage-label"
            className={`text-xs font-semibold sm:text-sm ${
              isDark ? "text-zinc-100" : "text-[#0b0b0b]"
            }`}
          >
            {STAGE_LABELS[stage]}
          </span>
          {showMockBadge && (
            <span
              data-testid="mock-badge"
              className={`rounded border px-2 py-0.5 text-[10px] font-bold tracking-wide ${
                isDark
                  ? "border-amber-400/40 bg-amber-400/15 text-amber-300"
                  : "border-amber-500/40 bg-amber-500/15 text-amber-800"
              }`}
            >
              MOCK
            </span>
          )}
        </div>

        <div className="flex items-center gap-2">
          {isRunning && (
            <button
              type="button"
              onClick={cancelPipeline}
              data-testid="cancel-button"
              className={`inline-flex items-center gap-1 rounded-lg border px-2.5 py-1 text-xs font-medium ${
                isDark
                  ? "border-zinc-700 bg-zinc-800 text-zinc-200 hover:bg-zinc-700"
                  : "border-black/15 bg-white text-[#0b0b0b] hover:bg-black/5"
              }`}
            >
              <X className="h-3.5 w-3.5" />
              Cancel
            </button>
          )}
          {(stage === "idle" || stage === "ready") && (
            <button
              type="button"
              onClick={() =>
                void (stage === "ready"
                  ? retranscribe()
                  : startPipeline("extracting"))
              }
              data-testid="reprocess-button"
              className="inline-flex items-center gap-1.5 rounded-lg bg-[#0568fd] px-3 py-1 text-xs font-semibold text-white hover:opacity-90"
            >
              <RefreshCw className="h-3 w-3" />
              {stage === "ready" ? "Re-transcribe" : "Generate Captions"}
            </button>
          )}
        </div>
      </div>

      {isRunning && (
        <div className={`h-2 w-full overflow-hidden rounded-full ${isDark ? "bg-zinc-800" : "bg-black/10"}`}>
          <div
            data-testid="progress-bar"
            className="h-full rounded-full bg-[#0568fd] transition-all duration-150"
            style={{ width: `${Math.max(4, Math.min(100, progress))}%` }}
          />
        </div>
      )}

      {statusMessage && (
        <p
          data-testid="status-message"
          className={`text-xs ${isDark ? "text-zinc-400" : "text-black/65"}`}
        >
          {statusMessage}
        </p>
      )}
    </div>
  );
}
