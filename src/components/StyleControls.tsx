"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertTriangle, BookmarkPlus, Check, Download } from "lucide-react";
import { GROUPING_MAX_WORDS, GROUPING_MIN_WORDS } from "@/config/limits";
import { captionsToSrt } from "@/engine/srt";
import { captionsToVtt } from "@/engine/vtt";
import { useCaptionStore } from "@/store/captionStore";
import { useProjectsStore } from "@/store/projectsStore";
import type { CaptionStylePreset, GroupingConfig } from "@/types/caption";

const PRESETS: ReadonlyArray<{
  value: CaptionStylePreset;
  label: string;
  hint: string;
}> = [
  { value: "clean", label: "Clean", hint: "White text, dark outline" },
  { value: "highlight", label: "Highlight", hint: "Spoken word in yellow" },
  { value: "pop", label: "Pop", hint: "Spoken word scales 1.15×" },
];

export function StyleControls() {
  const style = useCaptionStore((s) => s.style);
  const grouping = useCaptionStore((s) => s.grouping);
  const words = useCaptionStore((s) => s.words);
  const captions = useCaptionStore((s) => s.captions);
  const video = useCaptionStore((s) => s.video);
  const languageCode = useCaptionStore((s) => s.languageCode);
  const mode = useCaptionStore((s) => s.mode);
  const forcedSplits = useCaptionStore((s) => s.forcedSplits);
  const forcedJoins = useCaptionStore((s) => s.forcedJoins);

  const setStyle = useCaptionStore((s) => s.setStyle);
  const updateGroupingConfig = useCaptionStore((s) => s.updateGroupingConfig);
  const saveDraft = useProjectsStore((s) => s.saveDraft);

  const [pendingGroupingPatch, setPendingGroupingPatch] =
    useState<Partial<GroupingConfig> | null>(null);
  const [savedDraftId, setSavedDraftId] = useState<string | null>(null);

  const hasManualEdits = forcedSplits.size > 0 || forcedJoins.size > 0;

  const applyGroupingChange = (patch: Partial<GroupingConfig>) => {
    const applied = updateGroupingConfig(patch, false);
    if (!applied) {
      setPendingGroupingPatch(patch);
    }
  };

  const confirmGroupingReset = () => {
    if (!pendingGroupingPatch) return;
    updateGroupingConfig(pendingGroupingPatch, true);
    setPendingGroupingPatch(null);
  };

  const handleDownloadText = (content: string, extension: "srt" | "vtt") => {
    if (!content) return;
    const blob = new Blob([content], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const baseName = (video?.fileName ?? "captions").replace(/\.[^.]+$/, "");
    const a = document.createElement("a");
    a.href = url;
    a.download = `${baseName}.${extension}`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleDownloadSrt = () => {
    handleDownloadText(captionsToSrt(captions), "srt");
  };

  const handleDownloadVtt = () => {
    handleDownloadText(captionsToVtt(captions), "vtt");
  };

  const handleSaveDraft = () => {
    if (captions.length === 0 || !video) return;
    const saved = saveDraft({
      id: savedDraftId ?? undefined,
      name: video.fileName,
      duration: video.duration,
      languageCode,
      mode,
      words,
      captions,
    });
    setSavedDraftId(saved.id);
  };

  return (
    <div className="flex flex-col gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/70 p-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <h2 className="text-sm font-semibold text-zinc-100">Caption Style</h2>
        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            disabled={captions.length === 0 || !video}
            onClick={handleSaveDraft}
            data-testid="save-draft-button"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-2.5 py-1.5 text-xs font-medium text-zinc-100 hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            {savedDraftId ? (
              <>
                <Check className="h-3.5 w-3.5 text-emerald-400" />
                Saved
              </>
            ) : (
              <>
                <BookmarkPlus className="h-3.5 w-3.5" />
                Save Draft
              </>
            )}
          </button>
          <button
            type="button"
            disabled={captions.length === 0}
            onClick={handleDownloadVtt}
            data-testid="download-vtt-button"
            className="inline-flex items-center gap-1.5 rounded-lg border border-zinc-700 bg-zinc-800 px-2.5 py-1.5 text-xs font-medium text-zinc-100 hover:bg-zinc-700 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            VTT
          </button>
          <button
            type="button"
            disabled={captions.length === 0}
            onClick={handleDownloadSrt}
            data-testid="download-srt-button"
            className="inline-flex items-center gap-1.5 rounded-lg bg-emerald-500 px-3 py-1.5 text-xs font-semibold text-zinc-950 hover:bg-emerald-400 disabled:cursor-not-allowed disabled:opacity-40"
          >
            <Download className="h-3.5 w-3.5" />
            Download SRT
          </button>
        </div>
      </div>

      {savedDraftId && (
        <p className="text-xs text-emerald-300">
          Draft saved in this browser.{" "}
          <Link href="/app" className="underline hover:text-emerald-200">
            Open in Projects
          </Link>
        </p>
      )}

      <div className="grid grid-cols-3 gap-2">
        {PRESETS.map((preset) => {
          const active = style.preset === preset.value;
          return (
            <button
              key={preset.value}
              type="button"
              onClick={() => setStyle({ preset: preset.value })}
              data-testid={`style-preset-${preset.value}`}
              className={`flex flex-col items-start rounded-xl border px-3 py-2 text-left transition-colors ${
                active
                  ? "border-amber-400 bg-amber-400/15 text-amber-200"
                  : "border-zinc-800 bg-zinc-950/60 text-zinc-300 hover:border-zinc-700"
              }`}
            >
              <span className="text-xs font-semibold">{preset.label}</span>
              <span className="mt-0.5 text-[10px] text-zinc-400">
                {preset.hint}
              </span>
            </button>
          );
        })}
      </div>

      <div className="grid gap-3 sm:grid-cols-2">
        <label htmlFor="vertical-pos-slider" className="flex flex-col gap-1">
          <div className="flex justify-between text-xs text-zinc-400">
            <span>Vertical Position</span>
            <span data-testid="vertical-pos-value">
              {style.verticalPositionPercent}%
            </span>
          </div>
          <input
            id="vertical-pos-slider"
            name="verticalPosition"
            type="range"
            min={10}
            max={92}
            step={1}
            value={style.verticalPositionPercent}
            onChange={(e) =>
              setStyle({
                verticalPositionPercent: Number.parseInt(e.target.value, 10),
              })
            }
            data-testid="vertical-pos-slider"
            className="accent-amber-400"
          />
        </label>

        <label htmlFor="font-size-slider" className="flex flex-col gap-1">
          <div className="flex justify-between text-xs text-zinc-400">
            <span>Font Size</span>
            <span data-testid="font-size-value">
              {style.fontSizePercent.toFixed(1)}%
            </span>
          </div>
          <input
            id="font-size-slider"
            name="fontSize"
            type="range"
            min={3}
            max={10}
            step={0.5}
            value={style.fontSizePercent}
            onChange={(e) =>
              setStyle({ fontSizePercent: Number.parseFloat(e.target.value) })
            }
            data-testid="font-size-slider"
            className="accent-amber-400"
          />
        </label>
      </div>

      <div className="border-t border-zinc-800 pt-3">
        <div className="mb-2 flex items-center justify-between">
          <span className="text-xs font-medium text-zinc-300">
            Grouping Rules
          </span>
          {hasManualEdits && (
            <span className="text-[11px] text-amber-400">
              Manual splits/merges active
            </span>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          <label htmlFor="max-words-input" className="flex flex-col gap-1 text-xs">
            <span className="text-zinc-400">Max Words</span>
            <input
              id="max-words-input"
              name="maxWords"
              type="number"
              min={GROUPING_MIN_WORDS}
              max={GROUPING_MAX_WORDS}
              value={grouping.maxWords}
              onChange={(e) =>
                applyGroupingChange({
                  maxWords: Number.parseInt(e.target.value, 10) || 4,
                })
              }
              data-testid="max-words-input"
              className="rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-xs text-zinc-100"
            />
          </label>

          <label htmlFor="max-chars-input" className="flex flex-col gap-1 text-xs">
            <span className="text-zinc-400">Max Chars</span>
            <input
              id="max-chars-input"
              name="maxChars"
              type="number"
              min={8}
              max={80}
              value={grouping.maxChars}
              onChange={(e) =>
                applyGroupingChange({
                  maxChars: Number.parseInt(e.target.value, 10) || 24,
                })
              }
              data-testid="max-chars-input"
              className="rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-xs text-zinc-100"
            />
          </label>

          <label htmlFor="max-pause-input" className="flex flex-col gap-1 text-xs">
            <span className="text-zinc-400">Pause (s)</span>
            <input
              id="max-pause-input"
              name="maxPause"
              type="number"
              min={0.1}
              max={3}
              step={0.1}
              value={grouping.maxPauseSeconds}
              onChange={(e) =>
                applyGroupingChange({
                  maxPauseSeconds: Number.parseFloat(e.target.value) || 0.5,
                })
              }
              data-testid="max-pause-input"
              className="rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-xs text-zinc-100"
            />
          </label>

          <label htmlFor="max-dur-input" className="flex flex-col gap-1 text-xs">
            <span className="text-zinc-400">Max Dur (s)</span>
            <input
              id="max-dur-input"
              name="maxDuration"
              type="number"
              min={1}
              max={10}
              step={0.5}
              value={grouping.maxDurationSeconds}
              onChange={(e) =>
                applyGroupingChange({
                  maxDurationSeconds: Number.parseFloat(e.target.value) || 3,
                })
              }
              data-testid="max-dur-input"
              className="rounded-lg border border-zinc-700 bg-zinc-950 px-2.5 py-1 text-xs text-zinc-100"
            />
          </label>
        </div>

        {pendingGroupingPatch && (
          <div
            role="alert"
            data-testid="grouping-reset-warning"
            className="mt-3 flex flex-col gap-2 rounded-lg border border-amber-500/40 bg-amber-950/40 p-3 text-xs text-amber-100"
          >
            <div className="flex items-start gap-2">
              <AlertTriangle className="mt-0.5 h-4 w-4 shrink-0 text-amber-400" />
              <span>
                Changing grouping settings will reset your manual caption splits
                and merges. Continue?
              </span>
            </div>
            <div className="flex justify-end gap-2">
              <button
                type="button"
                onClick={() => setPendingGroupingPatch(null)}
                data-testid="cancel-grouping-reset"
                className="rounded border border-zinc-700 bg-zinc-900 px-2.5 py-1 text-zinc-200 hover:bg-zinc-800"
              >
                Keep edits
              </button>
              <button
                type="button"
                onClick={confirmGroupingReset}
                data-testid="confirm-grouping-reset"
                className="rounded bg-amber-400 px-2.5 py-1 font-semibold text-zinc-950 hover:bg-amber-300"
              >
                Reset & re-group
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
