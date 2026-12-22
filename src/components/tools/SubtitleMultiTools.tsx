"use client";

import React, { useMemo, useState } from "react";
import { Download, Plus, Trash2, Upload } from "lucide-react";
import {
  cuesToSrt,
  formatSrtTimecodeFromSeconds,
  mergeSrtFiles,
  parseSrt,
  srtToTxt,
  vttToSrt,
  type SubtitleCue,
} from "@/engine/vtt";

function downloadFile(content: string, filename: string, mime = "text/plain;charset=utf-8") {
  if (!content) return;
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

const SAMPLE_VTT = `WEBVTT

00:00:01.000 --> 00:00:03.400
Welcome to KapnCut Browser Studio.

00:00:03.600 --> 00:00:06.100
Telugu, Hindi and English captions stay in sync.`;

export function VttToSrtTool() {
  const [input, setInput] = useState(SAMPLE_VTT);
  const { srt, cueCount } = useMemo(() => vttToSrt(input), [input]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)] p-4">
        <label className="inline-flex cursor-pointer items-center gap-2 rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3.5 py-2 text-[13px] font-medium text-[var(--color-fg)]">
          <Upload className="h-4 w-4" />
          Load .vtt file
          <input
            type="file"
            accept=".vtt,text/vtt,text/plain"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (f) setInput(await f.text());
            }}
            className="sr-only"
          />
        </label>
        <button
          type="button"
          disabled={!srt}
          onClick={() => downloadFile(srt, "converted.srt")}
          className="inline-flex items-center gap-1.5 rounded-[12px] bg-[#0568fd] px-4 py-2 text-[13px] font-medium text-white disabled:opacity-40"
        >
          <Download className="h-4 w-4" />
          Download .srt ({cueCount} cues)
        </button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <textarea
          rows={11}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          data-testid="vtt-input-textarea"
          className="rounded-[18px] border border-[var(--color-line-strong)] bg-[var(--color-card)] p-4 font-mono text-[13px] text-[var(--color-fg)]"
        />
        <textarea
          rows={11}
          readOnly
          value={srt}
          data-testid="vtt-to-srt-output"
          className="rounded-[18px] border border-[var(--color-line)] bg-[var(--color-card)] p-4 font-mono text-[13px] text-[var(--color-fg-muted)]"
        />
      </div>
    </div>
  );
}

const SAMPLE_SRT_SHORT = `1
00:00:00,500 --> 00:00:02,600
Ee video lo Telugu mariyu English

2
00:00:02,750 --> 00:00:05,000
captions sync lo unnai.`;

export function SrtToTxtTool() {
  const [input, setInput] = useState(SAMPLE_SRT_SHORT);
  const [withTimestamps, setWithTimestamps] = useState(false);
  const { txt, cueCount } = useMemo(
    () => srtToTxt(input, withTimestamps),
    [input, withTimestamps]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)] p-4">
        <label className="flex items-center gap-2 text-[13px] font-medium text-[var(--color-fg)]">
          <input
            type="checkbox"
            checked={withTimestamps}
            onChange={(e) => setWithTimestamps(e.target.checked)}
            className="h-4 w-4 accent-[#0568fd]"
          />
          Include `[HH:MM:SS.mmm]` timestamps
        </label>
        <button
          type="button"
          disabled={!txt}
          onClick={() => downloadFile(txt, "transcript.txt")}
          className="inline-flex items-center gap-1.5 rounded-[12px] bg-[#0568fd] px-4 py-2 text-[13px] font-medium text-white disabled:opacity-40"
        >
          <Download className="h-4 w-4" />
          Download .txt ({cueCount} lines)
        </button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <textarea
          rows={11}
          value={input}
          onChange={(e) => setInput(e.target.value)}
          data-testid="srt-to-txt-input"
          className="rounded-[18px] border border-[var(--color-line-strong)] bg-[var(--color-card)] p-4 font-mono text-[13px] text-[var(--color-fg)]"
        />
        <textarea
          rows={11}
          readOnly
          value={txt}
          data-testid="srt-to-txt-output"
          className="rounded-[18px] border border-[var(--color-line)] bg-[var(--color-card)] p-4 text-[14px] text-[var(--color-fg-muted)]"
        />
      </div>
    </div>
  );
}

export function SrtMergerTool() {
  const [first, setFirst] = useState("1\n00:00:00,500 --> 00:00:02,000\nPart one intro.\n");
  const [second, setSecond] = useState("1\n00:00:00,500 --> 00:00:02,500\nPart two chapter.\n");
  const [offsetStr, setOffsetStr] = useState("10");

  const offset = Number.parseFloat(offsetStr);
  const { srt, cueCount } = useMemo(
    () => mergeSrtFiles(first, second, Number.isFinite(offset) ? offset : 0),
    [first, second, offset]
  );

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)] p-4">
        <label className="flex items-center gap-2 text-[13px]">
          <span className="font-medium text-[var(--color-fg)]">
            Offset Part 2 (seconds):
          </span>
          <input
            type="number"
            step="0.5"
            value={offsetStr}
            onChange={(e) => setOffsetStr(e.target.value)}
            className="w-24 rounded-[10px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3 py-1.5 font-mono text-[14px]"
          />
        </label>
        <button
          type="button"
          disabled={!srt}
          onClick={() => downloadFile(srt, "merged.srt")}
          className="inline-flex items-center gap-1.5 rounded-[12px] bg-[#0568fd] px-4 py-2 text-[13px] font-medium text-white disabled:opacity-40"
        >
          <Download className="h-4 w-4" />
          Download merged .srt ({cueCount} cues)
        </button>
      </div>
      <div className="grid gap-4 md:grid-cols-2">
        <textarea
          rows={7}
          value={first}
          onChange={(e) => setFirst(e.target.value)}
          aria-label="Part 1 SRT"
          className="rounded-[18px] border border-[var(--color-line-strong)] bg-[var(--color-card)] p-4 font-mono text-[13px]"
        />
        <textarea
          rows={7}
          value={second}
          onChange={(e) => setSecond(e.target.value)}
          aria-label="Part 2 SRT"
          className="rounded-[18px] border border-[var(--color-line-strong)] bg-[var(--color-card)] p-4 font-mono text-[13px]"
        />
      </div>
      <textarea
        rows={8}
        readOnly
        value={srt}
        data-testid="srt-merger-output"
        className="w-full rounded-[18px] border border-[var(--color-line)] bg-[var(--color-card)] p-4 font-mono text-[13px] text-[var(--color-fg-muted)]"
      />
    </div>
  );
}

export function SrtEditorTool() {
  const [cues, setCues] = useState<SubtitleCue[]>(() => parseSrt(SAMPLE_SRT_SHORT));

  const updateCue = (index: number, patch: Partial<SubtitleCue>) => {
    setCues((prev) =>
      prev.map((c, idx) => (idx === index ? { ...c, ...patch } : c))
    );
  };

  const addCue = () => {
    const last = cues[cues.length - 1];
    const start = last ? last.endSeconds + 0.2 : 0.5;
    setCues((prev) => [
      ...prev,
      {
        index: prev.length + 1,
        startSeconds: start,
        endSeconds: start + 2,
        text: "New caption line",
      },
    ]);
  };

  const exportedSrt = useMemo(() => cuesToSrt(cues), [cues]);

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)] p-4">
        <div className="flex flex-wrap gap-2">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3.5 py-2 text-[13px] font-medium">
            <Upload className="h-4 w-4" />
            Import .srt
            <input
              type="file"
              accept=".srt,text/plain"
              onChange={async (e) => {
                const f = e.target.files?.[0];
                if (f) setCues(parseSrt(await f.text()));
              }}
              className="sr-only"
            />
          </label>
          <button
            type="button"
            onClick={addCue}
            className="inline-flex items-center gap-1.5 rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3.5 py-2 text-[13px] font-medium"
          >
            <Plus className="h-4 w-4" />
            Add cue
          </button>
        </div>

        <button
          type="button"
          disabled={!exportedSrt}
          onClick={() => downloadFile(exportedSrt, "edited.srt")}
          className="inline-flex items-center gap-1.5 rounded-[12px] bg-[#0568fd] px-4 py-2 text-[13px] font-medium text-white disabled:opacity-40"
        >
          <Download className="h-4 w-4" />
          Export edited .srt ({cues.length})
        </button>
      </div>

      <div className="space-y-3">
        {cues.map((cue, idx) => (
          <div
            key={`${cue.index}-${idx}`}
            className="grid gap-3 rounded-[18px] border border-[var(--color-line)] bg-[var(--color-card)] p-4 sm:grid-cols-[120px_120px_1fr_auto]"
          >
            <label className="flex flex-col gap-1 text-[12px]">
              <span className="text-[var(--color-fg-subtle)]">
                Start ({formatSrtTimecodeFromSeconds(cue.startSeconds)})
              </span>
              <input
                type="number"
                step="0.1"
                min={0}
                value={cue.startSeconds}
                onChange={(e) =>
                  updateCue(idx, {
                    startSeconds: Math.max(0, Number.parseFloat(e.target.value) || 0),
                  })
                }
                className="rounded-[10px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-2.5 py-1.5 font-mono text-[13px]"
              />
            </label>

            <label className="flex flex-col gap-1 text-[12px]">
              <span className="text-[var(--color-fg-subtle)]">
                End ({formatSrtTimecodeFromSeconds(cue.endSeconds)})
              </span>
              <input
                type="number"
                step="0.1"
                min={0.1}
                value={cue.endSeconds}
                onChange={(e) =>
                  updateCue(idx, {
                    endSeconds: Math.max(
                      cue.startSeconds + 0.05,
                      Number.parseFloat(e.target.value) || 0.5
                    ),
                  })
                }
                className="rounded-[10px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-2.5 py-1.5 font-mono text-[13px]"
              />
            </label>

            <label className="flex flex-col gap-1 text-[12px]">
              <span className="text-[var(--color-fg-subtle)]">Cue #{idx + 1} Text</span>
              <input
                type="text"
                value={cue.text}
                onChange={(e) => updateCue(idx, { text: e.target.value })}
                className="rounded-[10px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3 py-1.5 text-[14px]"
              />
            </label>

            <button
              type="button"
              onClick={() => setCues((prev) => prev.filter((_, i) => i !== idx))}
              aria-label={`Remove cue ${idx + 1}`}
              className="self-end rounded-[10px] p-2 text-[var(--color-fg-muted)] hover:bg-red-500/10 hover:text-red-500"
            >
              <Trash2 className="h-4 w-4" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
