"use client";

import React, { useMemo, useState } from "react";
import { Download, Upload } from "lucide-react";
import { shiftSrtTimestamps } from "@/engine/vtt";

const SAMPLE_SRT = `1
00:00:02,000 --> 00:00:04,500
Ee video lo Telugu mariyu English

2
00:00:04,600 --> 00:00:07,000
captions sync lo unnai.`;

export function SrtTimeShifterTool() {
  const [srtInput, setSrtInput] = useState(SAMPLE_SRT);
  const [offsetStr, setOffsetStr] = useState("1.5");

  const offsetSeconds = Number.parseFloat(offsetStr);
  const safeOffset = Number.isFinite(offsetSeconds) ? offsetSeconds : 0;
  const { srt: shiftedOutput, cueCount } = useMemo(
    () => shiftSrtTimestamps(srtInput, safeOffset),
    [srtInput, safeOffset]
  );

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setSrtInput(await file.text());
  };

  const handleDownload = () => {
    if (!shiftedOutput) return;
    const blob = new Blob([shiftedOutput], { type: "text/plain;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "shifted.srt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)] p-4">
        <div className="flex flex-wrap items-center gap-3">
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3.5 py-2 text-[13px] font-medium text-[var(--color-fg)] hover:bg-[var(--color-card-hover)]">
            <Upload className="h-4 w-4" />
            Load .srt file
            <input
              type="file"
              accept=".srt,text/plain"
              onChange={(e) => void handleFile(e)}
              className="sr-only"
            />
          </label>

          <label className="flex items-center gap-2 text-[13px]">
            <span className="font-medium text-[var(--color-fg)]">
              Offset (seconds):
            </span>
            <input
              type="number"
              step="0.1"
              value={offsetStr}
              onChange={(e) => setOffsetStr(e.target.value)}
              data-testid="srt-shift-offset-input"
              className="w-28 rounded-[10px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3 py-1.5 font-mono text-[14px] text-[var(--color-fg)]"
            />
          </label>
        </div>

        <button
          type="button"
          onClick={handleDownload}
          disabled={!shiftedOutput}
          data-testid="download-shifted-srt"
          className="inline-flex items-center gap-1.5 rounded-[12px] bg-[#0568fd] px-4 py-2 text-[13px] font-medium text-white hover:opacity-90 disabled:opacity-40"
        >
          <Download className="h-4 w-4" />
          Download shifted .srt
        </button>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-2">
          <span className="text-[13px] font-medium text-[var(--color-fg)]">
            Original SubRip (.srt)
          </span>
          <textarea
            rows={12}
            value={srtInput}
            onChange={(e) => setSrtInput(e.target.value)}
            data-testid="shift-srt-input"
            className="rounded-[18px] border border-[var(--color-line-strong)] bg-[var(--color-card)] p-4 font-mono text-[13px] text-[var(--color-fg)] focus:border-[var(--color-accent)] focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-[13px] font-medium text-[var(--color-fg)]">
            Shifted SubRip (.srt) Output · {cueCount} cue
            {cueCount === 1 ? "" : "s"}
          </span>
          <textarea
            rows={12}
            readOnly
            value={shiftedOutput}
            data-testid="shift-srt-output"
            className="rounded-[18px] border border-[var(--color-line)] bg-[var(--color-card)] p-4 font-mono text-[13px] text-[var(--color-fg-muted)] focus:outline-none"
          />
        </label>
      </div>
    </div>
  );
}
