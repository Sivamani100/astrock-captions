"use client";

import React, { useRef, useState } from "react";
import Link from "next/link";
import { AlertCircle, Film, Upload } from "lucide-react";
import {
  LANGUAGE_OPTIONS,
  MAX_FILE_SIZE_BYTES,
  MAX_KEYTERM_LENGTH,
  MAX_KEYTERMS,
  MAX_VIDEO_DURATION_SECONDS,
  MODE_OPTIONS,
} from "@/config/limits";
import { formatBytes, formatDuration } from "@/engine/validate";
import { parseKeytermsInput, useCaptionStore } from "@/store/captionStore";
import type { LanguageCode, TranscriptionMode } from "@/types/caption";

export function UploadZone() {
  const inputRef = useRef<HTMLInputElement>(null);
  const [isDragging, setIsDragging] = useState(false);

  const languageCode = useCaptionStore((s) => s.languageCode);
  const mode = useCaptionStore((s) => s.mode);
  const keytermsRaw = useCaptionStore((s) => s.keytermsRaw);
  const stage = useCaptionStore((s) => s.stage);
  const error = useCaptionStore((s) => s.error);

  const setLanguageCode = useCaptionStore((s) => s.setLanguageCode);
  const setMode = useCaptionStore((s) => s.setMode);
  const setKeytermsRaw = useCaptionStore((s) => s.setKeytermsRaw);
  const loadVideo = useCaptionStore((s) => s.loadVideo);
  const clearError = useCaptionStore((s) => s.clearError);

  const isValidating = stage === "validating";
  const parsedKeyterms = parseKeytermsInput(keytermsRaw);

  const handleFile = (file: File | undefined | null) => {
    if (!file || isValidating) return;
    void loadVideo(file);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    const droppedFile = e.dataTransfer.files[0];
    handleFile(droppedFile);
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    if (!isDragging) setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  return (
    <div className="mx-auto flex w-full max-w-2xl flex-col gap-6">
      {error && (
        <div
          role="alert"
          className="flex items-start gap-3 rounded-xl border border-red-500/40 bg-red-950/50 p-4 text-sm text-red-200"
        >
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-400" />
          <div className="flex-1">
            <p className="font-medium text-red-100">Upload could not be loaded</p>
            <p className="mt-1 text-red-200/90" data-testid="validation-error">
              {error.message}
            </p>
          </div>
          <button
            type="button"
            onClick={clearError}
            className="rounded-md px-2.5 py-1 text-xs font-medium text-red-200 hover:bg-red-900/50"
          >
            Dismiss
          </button>
        </div>
      )}

      <div
        onDrop={handleDrop}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onClick={() => !isValidating && inputRef.current?.click()}
        onKeyDown={(e) => {
          if ((e.key === "Enter" || e.key === " ") && !isValidating) {
            e.preventDefault();
            inputRef.current?.click();
          }
        }}
        role="button"
        tabIndex={0}
        aria-label="Upload a video file"
        data-testid="drop-zone"
        className={`flex cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed px-6 py-14 text-center transition-colors ${
          isDragging
            ? "border-amber-400 bg-amber-500/10"
            : "border-zinc-700 bg-zinc-900/70 hover:border-zinc-500 hover:bg-zinc-900"
        } ${isValidating ? "pointer-events-none opacity-60" : ""}`}
      >
        <input
          ref={inputRef}
          id="video-file-input"
          name="videoFile"
          type="file"
          accept=".mp4,.mov,.webm,video/mp4,video/quicktime,video/webm"
          className="hidden"
          data-testid="file-input"
          onChange={(e) => {
            handleFile(e.target.files?.[0]);
            e.target.value = "";
          }}
        />
        <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-zinc-800 text-amber-400">
          {isValidating ? (
            <Film className="h-7 w-7 animate-pulse" />
          ) : (
            <Upload className="h-7 w-7" />
          )}
        </div>
        <p className="text-base font-semibold text-zinc-100">
          {isValidating
            ? "Checking video file…"
            : "Drop your video here, or click to select"}
        </p>
        <p className="mt-2 text-sm text-zinc-400">
          MP4, MOV, or WebM · Up to {formatBytes(MAX_FILE_SIZE_BYTES)} · Max{" "}
          {formatDuration(MAX_VIDEO_DURATION_SECONDS)}
        </p>
        <p className="mt-1 text-xs text-zinc-500">
          Your video stays in your browser. Supports 16:9, 9:16 vertical, and rotated phone clips.
        </p>
      </div>

      <div className="grid gap-4 rounded-2xl border border-zinc-800 bg-zinc-900/60 p-5 sm:grid-cols-2">
        <label htmlFor="language-select" className="flex flex-col gap-1.5">
          <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            Language
          </span>
          <select
            id="language-select"
            name="languageCode"
            value={languageCode}
            onChange={(e) => setLanguageCode(e.target.value as LanguageCode)}
            data-testid="language-select"
            className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-amber-400 focus:outline-none"
          >
            {LANGUAGE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label} ({opt.value})
              </option>
            ))}
          </select>
        </label>

        <label htmlFor="mode-select" className="flex flex-col gap-1.5">
          <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
            Caption Script Mode
          </span>
          <select
            id="mode-select"
            name="mode"
            value={mode}
            onChange={(e) => setMode(e.target.value as TranscriptionMode)}
            data-testid="mode-select"
            className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 focus:border-amber-400 focus:outline-none"
          >
            {MODE_OPTIONS.map((opt) => (
              <option key={opt.value} value={opt.value}>
                {opt.label} — {opt.description}
              </option>
            ))}
          </select>
        </label>

        <label htmlFor="keyterms-input" className="flex flex-col gap-1.5 sm:col-span-2">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium uppercase tracking-wider text-zinc-400">
              Keyterms (optional)
            </span>
            <span className="text-xs text-zinc-500">
              {parsedKeyterms.terms.length}/{MAX_KEYTERMS} terms · max{" "}
              {MAX_KEYTERM_LENGTH} chars each
            </span>
          </div>
          <input
            id="keyterms-input"
            name="keyterms"
            type="text"
            value={keytermsRaw}
            onChange={(e) => setKeytermsRaw(e.target.value)}
            placeholder="Names, brands, terms separated by commas (e.g. Sarvam, Hyderabad, Next.js)"
            data-testid="keyterms-input"
            className="rounded-lg border border-zinc-700 bg-zinc-950 px-3 py-2 text-sm text-zinc-100 placeholder:text-zinc-600 focus:border-amber-400 focus:outline-none"
          />
          {(parsedKeyterms.tooMany || parsedKeyterms.tooLongTerms.length > 0) && (
            <p className="text-xs text-amber-400">
              {parsedKeyterms.tooMany
                ? `Only the first ${MAX_KEYTERMS} unique terms will be sent. `
                : ""}
              {parsedKeyterms.tooLongTerms.length > 0
                ? `${parsedKeyterms.tooLongTerms.length} term(s) exceed ${MAX_KEYTERM_LENGTH} characters.`
                : ""}
            </p>
          )}
        </label>
      </div>

      <p className="text-center text-xs leading-relaxed text-zinc-500">
        Your video stays on this device; only audio chunks under 30s are sent
        to speech-to-text without permanent storage. By uploading, you confirm
        you hold rights to the content under our{" "}
        <Link href="/terms" className="text-zinc-300 underline hover:text-zinc-100">
          Terms
        </Link>
        ,{" "}
        <Link href="/privacy" className="text-zinc-300 underline hover:text-zinc-100">
          Privacy Policy
        </Link>{" "}
        and{" "}
        <Link href="/security" className="text-zinc-300 underline hover:text-zinc-100">
          Security overview
        </Link>
        .
      </p>
    </div>
  );
}
