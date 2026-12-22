"use client";

import React, { useMemo, useState } from "react";
import { Copy, Download, Upload } from "lucide-react";
import { srtToVtt } from "@/engine/vtt";

const SAMPLE_SRT = `1
00:00:00,400 --> 00:00:02,850
Ee video lo Telugu mariyu English

2
00:00:02,900 --> 00:00:05,200
captions sync lo unnai.`;

export function SrtToVttTool() {
  const [srtInput, setSrtInput] = useState(SAMPLE_SRT);
  const [copied, setCopied] = useState(false);

  const { vtt: vttOutput, cueCount } = useMemo(
    () => srtToVtt(srtInput),
    [srtInput]
  );

  const handleFile = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const text = await file.text();
    setSrtInput(text);
  };

  const handleDownload = () => {
    if (!vttOutput) return;
    const blob = new Blob([vttOutput], { type: "text/vtt;charset=utf-8" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "converted.vtt";
    a.click();
    setTimeout(() => URL.revokeObjectURL(url), 1000);
  };

  const handleCopy = async () => {
    if (!vttOutput) return;
    try {
      await navigator.clipboard.writeText(vttOutput);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3 rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)] p-4">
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

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            onClick={() => void handleCopy()}
            disabled={!vttOutput}
            className="inline-flex items-center gap-1.5 rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3.5 py-2 text-[13px] font-medium text-[var(--color-fg)] hover:bg-[var(--color-card-hover)] disabled:opacity-40"
          >
            <Copy className="h-4 w-4" />
            {copied ? "Copied VTT" : "Copy VTT"}
          </button>
          <button
            type="button"
            onClick={handleDownload}
            disabled={!vttOutput}
            data-testid="download-converted-vtt"
            className="inline-flex items-center gap-1.5 rounded-[12px] bg-[#0568fd] px-4 py-2 text-[13px] font-medium text-white hover:opacity-90 disabled:opacity-40"
          >
            <Download className="h-4 w-4" />
            Download .vtt
          </button>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <label className="flex flex-col gap-2">
          <span className="text-[13px] font-medium text-[var(--color-fg)]">
            Input SubRip (.srt)
          </span>
          <textarea
            rows={12}
            value={srtInput}
            onChange={(e) => setSrtInput(e.target.value)}
            data-testid="srt-input-textarea"
            className="rounded-[18px] border border-[var(--color-line-strong)] bg-[var(--color-card)] p-4 font-mono text-[13px] text-[var(--color-fg)] focus:border-[var(--color-accent)] focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-2">
          <span className="text-[13px] font-medium text-[var(--color-fg)]">
            WebVTT (.vtt) Output · {cueCount} cue{cueCount === 1 ? "" : "s"}
          </span>
          <textarea
            rows={12}
            readOnly
            value={vttOutput}
            data-testid="vtt-output-textarea"
            className="rounded-[18px] border border-[var(--color-line)] bg-[var(--color-card)] p-4 font-mono text-[13px] text-[var(--color-fg-muted)] focus:outline-none"
          />
        </label>
      </div>
    </div>
  );
}
