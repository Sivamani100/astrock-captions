"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Link from "next/link";
import {
  AlertTriangle,
  ArrowLeft,
  ArrowRight,
  AudioLines,
  BookmarkPlus,
  Captions,
  Check,
  Clock,
  CloudUpload,
  Copy,
  Download,
  FileText,
  Film,
  Moon,
  Plus,
  RefreshCw,
  Sliders,
  Sparkles,
  Sun,
  Trash2,
  X,
} from "lucide-react";
import { CaptionEditor } from "@/components/CaptionEditor";
import { ChunkList } from "@/components/ChunkList";
import { ProcessingStatus } from "@/components/ProcessingStatus";
import { BrandLogoMark } from "@/components/site/SiteHeader";
import {
  DEFAULT_VIDEO_TRANSFORM,
  NleStagePreview,
  type VideoFrameTransform,
} from "@/components/studio/NleStagePreview";
import { NleTimelineBar } from "@/components/studio/NleTimelineBar";
import { TemplateGalleryInspector } from "@/components/studio/TemplateGalleryInspector";
import {
  GROUPING_MAX_WORDS,
  GROUPING_MIN_WORDS,
  LANGUAGE_OPTIONS,
  MODE_OPTIONS,
} from "@/config/limits";
import {
  exportCaptionedMp4,
  type ExportMp4Progress,
  type ExportMp4Result,
  type Mp4ExportQuality,
} from "@/engine/exportMp4";
import { captionsToSrt } from "@/engine/srt";
import { detectSilencesFromWav } from "@/engine/silenceDetect";
import { formatDuration } from "@/engine/validate";
import { captionsToVtt } from "@/engine/vtt";
import { resolveStudioFontFamilies } from "@/lib/studio/fonts";
import { useCaptionStore } from "@/store/captionStore";
import { type SavedProjectDraft, useProjectsStore } from "@/store/projectsStore";
import type { GroupingConfig, LanguageCode, TranscriptionMode } from "@/types/caption";

type LeftToolTab = "media" | "text" | "transform" | "silence";

function formatLanguageLabel(code: LanguageCode): string {
  return LANGUAGE_OPTIONS.find((opt) => opt.value === code)?.label ?? "Auto";
}

function formatModeLabel(mode: TranscriptionMode): string {
  return MODE_OPTIONS.find((opt) => opt.value === mode)?.label ?? "Roman";
}

function formatRelativeTime(iso: string): string {
  const diffMs = Date.now() - new Date(iso).getTime();
  if (!Number.isFinite(diffMs) || diffMs < 60_000) return "Just now";
  const mins = Math.floor(diffMs / 60_000);
  if (mins < 60) return `${mins}m ago`;
  const hrs = Math.floor(mins / 60);
  if (hrs < 24) return `${hrs}h ago`;
  return `${Math.floor(hrs / 24)}d ago`;
}

function downloadTextBlob(content: string, filename: string, mime: string) {
  if (!content) return;
  const blob = new Blob([content], { type: mime });
  downloadBinaryBlob(blob, filename);
}

function downloadBinaryBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 60_000);
}

function buildPlainTranscript(captions: SavedProjectDraft["captions"]): string {
  return captions
    .map((c) => c.words.map((w) => w.text).join(" "))
    .filter(Boolean)
    .join("\n");
}

export function UnifiedStudioWorkspace() {
  const fileInputRef = useRef<HTMLInputElement>(null);

  const file = useCaptionStore((s) => s.file);
  const video = useCaptionStore((s) => s.video);
  const languageCode = useCaptionStore((s) => s.languageCode);
  const mode = useCaptionStore((s) => s.mode);
  const keytermsRaw = useCaptionStore((s) => s.keytermsRaw);
  const mockModeServer = useCaptionStore((s) => s.mockModeServer);
  const stage = useCaptionStore((s) => s.stage);
  const error = useCaptionStore((s) => s.error);
  const wavBuffer = useCaptionStore((s) => s.wavBuffer);
  const words = useCaptionStore((s) => s.words);
  const captions = useCaptionStore((s) => s.captions);
  const style = useCaptionStore((s) => s.style);
  const grouping = useCaptionStore((s) => s.grouping);

  const checkServerConfig = useCaptionStore((s) => s.checkServerConfig);
  const setLanguageCode = useCaptionStore((s) => s.setLanguageCode);
  const setMode = useCaptionStore((s) => s.setMode);
  const setKeytermsRaw = useCaptionStore((s) => s.setKeytermsRaw);
  const loadVideo = useCaptionStore((s) => s.loadVideo);
  const retranscribe = useCaptionStore((s) => s.retranscribe);
  const resetAll = useCaptionStore((s) => s.resetAll);
  const clearError = useCaptionStore((s) => s.clearError);
  const setStyle = useCaptionStore((s) => s.setStyle);
  const requestSeek = useCaptionStore((s) => s.requestSeek);
  const updateGroupingConfig = useCaptionStore((s) => s.updateGroupingConfig);
  const shiftAllTimings = useCaptionStore((s) => s.shiftAllTimings);
  const loadDraftIntoEditor = useCaptionStore((s) => s.loadDraftIntoEditor);

  const drafts = useProjectsStore((s) => s.drafts);
  const hydrated = useProjectsStore((s) => s.hydrated);
  const hydrateProjects = useProjectsStore((s) => s.hydrate);
  const saveDraft = useProjectsStore((s) => s.saveDraft);
  const deleteDraft = useProjectsStore((s) => s.deleteDraft);

  const [isDark, setIsDark] = useState(false);
  const [viewMode, setViewMode] = useState<"hub" | "editor">("hub");
  const [activeTool, setActiveTool] = useState<LeftToolTab>("text");
  const [textSubTab, setTextSubTab] = useState<"edit" | "settings">("edit");
  const [isDragging, setIsDragging] = useState(false);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [mp4Quality, setMp4Quality] = useState<Mp4ExportQuality>("1080p");
  const [exportingMp4, setExportingMp4] = useState(false);
  const [mp4Progress, setMp4Progress] = useState<ExportMp4Progress | null>(null);
  const [mp4Error, setMp4Error] = useState<string | null>(null);
  const [lastMp4Result, setLastMp4Result] = useState<ExportMp4Result | null>(null);
  const exportAbortRef = useRef<AbortController | null>(null);

  const [loadedDraft, setLoadedDraft] = useState<SavedProjectDraft | null>(null);
  const [savedDraftId, setSavedDraftId] = useState<string | null>(null);
  const activeDraftIdRef = useRef<string | null>(null);
  const suppressedAutoSaveVideoRef = useRef<string | null>(null);
  const [copiedScript, setCopiedScript] = useState(false);
  const [posterDataUrl, setPosterDataUrl] = useState<string | null>(null);
  const [currentTime, setCurrentTime] = useState(0);

  const [transform, setTransform] = useState<VideoFrameTransform>(
    DEFAULT_VIDEO_TRANSFORM
  );
  const [frameAspect, setFrameAspect] = useState<
    "original" | "9:16" | "16:9" | "1:1"
  >("original");
  const [silenceMinSec, setSilenceMinSec] = useState(0.6);
  const [silenceDb, setSilenceDb] = useState(-38);
  const [pendingGroupingPatch, setPendingGroupingPatch] =
    useState<Partial<GroupingConfig> | null>(null);

  useEffect(() => {
    void checkServerConfig();
    hydrateProjects();

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const draftId = params.get("draft");
      if (draftId) {
        const draft = useProjectsStore.getState().getDraftById(draftId);
        if (draft) {
          setLoadedDraft(draft);
          activeDraftIdRef.current = draft.id;
          setSavedDraftId(draft.id);
          loadDraftIntoEditor(
            draft.words,
            draft.captions,
            draft.languageCode,
            draft.mode
          );
          setViewMode("editor");
        }
      }
    }
  }, [checkServerConfig, hydrateProjects, loadDraftIntoEditor]);

  // Switch cleanly into editor once a video loads
  useEffect(() => {
    if (video) {
      setViewMode("editor");
      setLoadedDraft(null);
    }
  }, [video]);

  // Global Studio NLE Keyboard Shortcuts (Space play/pause, Left/Right 1s scrub)
  useEffect(() => {
    if (viewMode !== "editor" || !video) return;
    const onKeyDown = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      const tag = target?.tagName;
      if (tag === "INPUT" || tag === "TEXTAREA" || tag === "SELECT" || target?.isContentEditable) {
        return;
      }
      if (e.code === "Space") {
        e.preventDefault();
        const videoEl = document.querySelector<HTMLVideoElement>('[data-testid="video-player"]');
        if (videoEl) {
          if (videoEl.paused || videoEl.ended) {
            void videoEl.play();
          } else {
            videoEl.pause();
          }
        }
      } else if (e.code === "ArrowLeft") {
        e.preventDefault();
        const videoEl = document.querySelector<HTMLVideoElement>('[data-testid="video-player"]');
        if (videoEl) requestSeek(Math.max(0, videoEl.currentTime - 1));
      } else if (e.code === "ArrowRight") {
        e.preventDefault();
        const videoEl = document.querySelector<HTMLVideoElement>('[data-testid="video-player"]');
        if (videoEl) requestSeek(Math.min(video.duration, videoEl.currentTime + 1));
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [viewMode, video, requestSeek]);

  const isBusy =
    stage === "validating" ||
    stage === "extracting" ||
    stage === "chunking" ||
    stage === "transcribing" ||
    stage === "grouping";

  const activeCaptions =
    video || captions.length > 0 ? captions : loadedDraft?.captions ?? [];
  const activeWords =
    video || words.length > 0 ? words : loadedDraft?.words ?? [];
  const activeTitle =
    video?.fileName ?? loadedDraft?.name ?? "Untitled project";

  const silences = useMemo(() => {
    if (!wavBuffer) return [];
    return detectSilencesFromWav(wavBuffer, {
      minDurationSeconds: silenceMinSec,
      thresholdDb: silenceDb,
    });
  }, [wavBuffer, silenceMinSec, silenceDb]);

  const handleImmediateUpload = useCallback(
    (selectedFile: File | null | undefined) => {
      if (!selectedFile) return;
      exportAbortRef.current?.abort();
      setExportingMp4(false);
      setMp4Progress(null);
      setMp4Error(null);
      setLastMp4Result(null);
      activeDraftIdRef.current = null;
      suppressedAutoSaveVideoRef.current = null;
      setSavedDraftId(null);
      setLoadedDraft(null);
      setPosterDataUrl(null);
      setTransform(DEFAULT_VIDEO_TRANSFORM);
      setViewMode("editor");
      void loadVideo(selectedFile);
    },
    [loadVideo]
  );

  const handleOpenSavedDraft = (draft: SavedProjectDraft) => {
    const isSameLiveVideo =
      video !== null &&
      (activeDraftIdRef.current === draft.id || savedDraftId === draft.id);
    if (isSameLiveVideo) {
      setViewMode("editor");
      return;
    }
    setLoadedDraft(draft);
    activeDraftIdRef.current = draft.id;
    setSavedDraftId(draft.id);
    loadDraftIntoEditor(draft.words, draft.captions, draft.languageCode, draft.mode);
    setViewMode("editor");
  };

  const handleSaveDraft = useCallback(() => {
    if (!video && !loadedDraft && activeCaptions.length === 0) return;
    const aspectLabel = video
      ? video.orientation === "portrait"
        ? "9:16"
        : video.orientation === "square"
          ? "1:1"
          : "16:9"
      : loadedDraft?.aspectLabel;

    const existingId = activeDraftIdRef.current ?? savedDraftId ?? undefined;
    const saved = saveDraft({
      id: existingId,
      name: activeTitle,
      duration: video?.duration ?? loadedDraft?.duration ?? 0,
      languageCode,
      mode,
      words: activeWords,
      captions: activeCaptions,
      aspectLabel,
      thumbnailDataUrl: posterDataUrl ?? loadedDraft?.thumbnailDataUrl,
    });
    activeDraftIdRef.current = saved.id;
    setSavedDraftId(saved.id);
  }, [
    activeCaptions,
    activeTitle,
    activeWords,
    languageCode,
    loadedDraft,
    mode,
    posterDataUrl,
    saveDraft,
    savedDraftId,
    video,
  ]);

  // Automatically save & keep every project synced in Saved Projects (whether saved manually or not)
  useEffect(() => {
    if (!hydrated) return;
    if (!video && !loadedDraft) return;
    const sessionKey = video?.objectUrl ?? loadedDraft?.id ?? null;
    if (sessionKey && suppressedAutoSaveVideoRef.current === sessionKey) {
      return;
    }
    handleSaveDraft();
  }, [
    hydrated,
    video,
    loadedDraft,
    activeWords,
    activeCaptions,
    languageCode,
    mode,
    posterDataUrl,
    handleSaveDraft,
  ]);

  const handleDownloadSrt = () => {
    const baseName = activeTitle.replace(/\.[^.]+$/, "");
    downloadTextBlob(
      captionsToSrt(activeCaptions),
      `${baseName}.srt`,
      "text/plain;charset=utf-8"
    );
  };

  const handleDownloadVtt = () => {
    const baseName = activeTitle.replace(/\.[^.]+$/, "");
    downloadTextBlob(
      captionsToVtt(activeCaptions),
      `${baseName}.vtt`,
      "text/vtt;charset=utf-8"
    );
  };

  const handleDownloadTxt = () => {
    const baseName = activeTitle.replace(/\.[^.]+$/, "");
    downloadTextBlob(
      buildPlainTranscript(activeCaptions),
      `${baseName}.txt`,
      "text/plain;charset=utf-8"
    );
  };

  const handleExportMp4 = async () => {
    if (!file || !video || exportingMp4) return;
    exportAbortRef.current?.abort();
    const controller = new AbortController();
    exportAbortRef.current = controller;

    setExportingMp4(true);
    setMp4Error(null);
    setLastMp4Result(null);
    setMp4Progress({
      progress: 0.01,
      phase: "preparing",
      message: `Initializing ${mp4Quality} MP4 export…`,
    });

    try {
      const stageEl = document.querySelector<HTMLElement>('[data-testid="video-stage"]');
      const previewWidth = stageEl ? stageEl.getBoundingClientRect().width : undefined;
      const fonts = resolveStudioFontFamilies();

      const result = await exportCaptionedMp4({
        file,
        objectUrl: video.objectUrl,
        videoMeta: video,
        captions: activeCaptions,
        style: {
          ...style,
          fontFamily: fonts.fallbackFamily,
          fontFamilies: fonts.fontMap,
        },
        captionsEnabled: activeCaptions.length > 0,
        frameAspect,
        transform: { ...transform, previewWidth },
        quality: mp4Quality,
        fps: 30,
        signal: controller.signal,
        onProgress: (info) => setMp4Progress(info),
      });

      setLastMp4Result(result);
      downloadBinaryBlob(result.mp4Blob, result.filename);
    } catch (err) {
      if (
        controller.signal.aborted ||
        (err instanceof DOMException && err.name === "AbortError")
      ) {
        setMp4Error("MP4 export cancelled.");
      } else {
        setMp4Error(
          err instanceof Error
            ? err.message
            : "Could not export MP4 video in this browser."
        );
      }
    } finally {
      if (exportAbortRef.current === controller) {
        exportAbortRef.current = null;
      }
      setExportingMp4(false);
    }
  };

  const handleCancelMp4Export = () => {
    exportAbortRef.current?.abort();
  };

  const applyGroupingChange = (patch: Partial<GroupingConfig>) => {
    const applied = updateGroupingConfig(patch, false);
    if (!applied) setPendingGroupingPatch(patch);
  };

  const confirmGroupingReset = () => {
    if (!pendingGroupingPatch) return;
    updateGroupingConfig(pendingGroupingPatch, true);
    setPendingGroupingPatch(null);
  };

  const shellSurface = isDark
    ? "bg-[#090b0f] text-zinc-100"
    : "landing-shell bg-[#f4f6f9] text-slate-900";
  const panelSurface = isDark
    ? "border-white/[0.08] bg-[#11141a]"
    : "border-black/[0.07] bg-white shadow-[0_1px_2px_rgba(15,23,42,0.04)]";
  const mutedText = isDark ? "text-zinc-400" : "text-slate-500";

  return (
    <div
      className={`studio-shell min-h-screen transition-colors ${
        viewMode === "editor"
          ? "lg:flex lg:h-dvh lg:flex-col lg:overflow-hidden"
          : ""
      } ${shellSurface}`}
    >
      {/* Hidden global file input so Playwright / direct browse works everywhere */}
      <input
        ref={fileInputRef}
        id="unified-video-file-input"
        name="videoFile"
        type="file"
        accept=".mp4,.mov,.webm,video/mp4,video/quicktime,video/webm"
        className="hidden"
        data-testid="file-input"
        onChange={(e) => {
          handleImmediateUpload(e.target.files?.[0]);
          e.target.value = "";
        }}
      />

      {/* Unified Top Studio Bar */}
      <header
        className={`sticky top-0 z-30 shrink-0 border-b backdrop-blur-md ${
          isDark
            ? "border-white/[0.08] bg-[#0d1015]/92"
            : "border-black/[0.06] bg-white/92"
        }`}
      >
        <div className="mx-auto flex h-12 max-w-[1640px] items-center justify-between gap-2 px-3 sm:px-4">
          {/* Left Identity / Breadcrumb */}
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-2.5">
            {viewMode === "editor" ? (
              <button
                type="button"
                onClick={() => setViewMode("hub")}
                title="Back to Upload Hub"
                className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border transition-colors ${
                  isDark
                    ? "border-white/[0.08] bg-white/[0.04] text-zinc-300 hover:bg-white/[0.1]"
                    : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                }`}
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            ) : (
              <div className="flex items-center gap-2">
                <Link
                  href="/"
                  data-testid="hub-back-home-button"
                  title="Back to Kaptions home page"
                  className={`inline-flex h-8 shrink-0 items-center gap-1.5 rounded-xl border px-2.5 text-[12px] font-medium transition-colors ${
                    isDark
                      ? "border-white/[0.08] bg-white/[0.04] text-zinc-200 hover:bg-white/[0.1]"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.85} />
                  <span>Back</span>
                </Link>
                <Link
                  href="/"
                  data-testid="back-home-link"
                  className="flex items-center gap-2"
                  title="Return to Kaptions home"
                >
                  <BrandLogoMark className="h-6 w-6 shrink-0" />
                  <span className="heading text-[16px] font-bold tracking-tight">
                    Kaptions
                  </span>
                </Link>
              </div>
            )}

            {viewMode === "hub" ? (
              <span
                className={`hidden border-l pl-2.5 font-mono text-[11px] uppercase tracking-[0.14em] sm:inline ${
                  isDark
                    ? "border-white/15 text-zinc-400"
                    : "border-slate-200 text-slate-500"
                }`}
              >
                STUDIO
              </span>
            ) : (
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <BrandLogoMark className="hidden h-5 w-5 shrink-0 sm:block" />
                <p className="truncate text-[13px] font-medium leading-tight sm:max-w-[300px]">
                  {activeTitle}
                </p>
              </div>
            )}

            {mockModeServer && (
              <span
                data-testid="header-mock-badge"
                className={`shrink-0 rounded-md border px-1.5 py-0.5 font-mono text-[10px] font-bold tracking-wider sm:px-2 ${
                  viewMode === "editor" ? "hidden sm:inline-flex " : ""
                }${
                  isDark
                    ? "border-amber-400/40 bg-amber-400/15 text-amber-300"
                    : "border-amber-500/35 bg-amber-500/12 text-amber-800"
                }`}
              >
                MOCK
              </span>
            )}
          </div>

          {/* Right Action Controls */}
          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {viewMode === "editor" && (
              <>
                <select
                  aria-label="Preview aspect ratio"
                  data-testid="aspect-ratio-select"
                  value={frameAspect}
                  onChange={(e) =>
                    setFrameAspect(
                      e.target.value as "original" | "9:16" | "16:9" | "1:1"
                    )
                  }
                  className={`h-8 rounded-xl border px-2.5 text-[12px] font-medium outline-none transition-colors ${
                    isDark
                      ? "border-white/[0.08] bg-white/[0.04] text-zinc-200"
                      : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  <option value="original">Auto Ratio</option>
                  <option value="9:16">9:16</option>
                  <option value="16:9">16:9</option>
                  <option value="1:1">1:1</option>
                </select>

                <button
                  type="button"
                  disabled={activeCaptions.length === 0}
                  onClick={handleSaveDraft}
                  data-testid="header-save-draft-button"
                  title="Save draft in this browser"
                  className={`hidden h-8 items-center gap-1.5 rounded-xl border px-2.5 text-[12px] font-medium transition-colors disabled:opacity-40 sm:inline-flex ${
                    savedDraftId
                      ? isDark
                        ? "border-emerald-400/25 bg-emerald-500/15 text-emerald-300"
                        : "border-emerald-200 bg-emerald-50 text-emerald-700"
                      : isDark
                        ? "border-white/[0.08] bg-white/[0.04] text-zinc-200 hover:bg-white/[0.09]"
                        : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                  }`}
                >
                  {savedDraftId ? (
                    <Check className="h-3.5 w-3.5" strokeWidth={2} />
                  ) : (
                    <BookmarkPlus className="h-3.5 w-3.5" strokeWidth={1.75} />
                  )}
                  <span>{savedDraftId ? "Saved" : "Save"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => setExportModalOpen(true)}
                  data-testid="open-export-modal-button"
                  className="inline-flex h-8 items-center gap-1.5 rounded-xl bg-[#0568fd] px-3.5 text-[12.5px] font-semibold text-white shadow-[0_2px_10px_rgba(5,104,253,0.28)] transition-opacity hover:opacity-90"
                >
                  <Download className="h-3.5 w-3.5" strokeWidth={1.85} />
                  <span>Export</span>
                </button>
              </>
            )}

            {/* Theme Switcher Button */}
            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              aria-label="Toggle studio dark/light theme"
              title={isDark ? "Switch to light studio" : "Switch to dark studio"}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-xl border transition-colors ${
                isDark
                  ? "border-white/[0.08] bg-white/[0.04] text-zinc-300 hover:bg-white/[0.1]"
                  : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
              }`}
            >
              {isDark ? <Sun className="h-3.5 w-3.5" strokeWidth={1.75} /> : <Moon className="h-3.5 w-3.5" strokeWidth={1.75} />}
            </button>
          </div>
        </div>
      </header>

      {/* ===================================================================== */}
      {/* VIEW 1: CLEAN GRADIENT UPLOAD CANVAS (+ SAVED PROJECTS IF ANY)        */}
      {/* ===================================================================== */}
      {viewMode === "hub" ? (
        <main className="relative isolate mx-auto flex min-h-[calc(100dvh-3.25rem)] w-full flex-col items-center justify-center overflow-hidden px-4 py-10 sm:px-6">
          {/* Subtle atmospheric studio backdrop glow + fading dot texture */}
          <div aria-hidden="true" className="pointer-events-none fixed inset-0 -z-10 overflow-hidden">
            <div
              className="absolute -top-36 left-1/2 h-[34rem] w-[62rem] -translate-x-1/2 rounded-full blur-3xl"
              style={{
                background: isDark
                  ? "radial-gradient(closest-side, rgba(5,104,253,0.22), rgba(5,104,253,0.06) 55%, transparent)"
                  : "radial-gradient(closest-side, rgba(5,104,253,0.12), rgba(56,189,248,0.05) 55%, transparent)",
              }}
            />
            <div
              className="absolute -bottom-32 right-[8%] h-[24rem] w-[36rem] rounded-full blur-3xl"
              style={{
                background: isDark
                  ? "radial-gradient(closest-side, rgba(250,204,21,0.08), transparent)"
                  : "radial-gradient(closest-side, rgba(251,146,60,0.09), transparent)",
              }}
            />
            <div
              className="absolute inset-0 opacity-60"
              style={{
                backgroundImage: isDark
                  ? "radial-gradient(rgba(255,255,255,0.06) 1px, transparent 1px)"
                  : "radial-gradient(rgba(11,11,11,0.055) 1px, transparent 1px)",
                backgroundSize: "24px 24px",
                WebkitMaskImage:
                  "radial-gradient(ellipse 70% 65% at 50% 50%, black 35%, transparent 80%)",
                maskImage:
                  "radial-gradient(ellipse 70% 65% at 50% 50%, black 35%, transparent 80%)",
              }}
            />
          </div>

          <div className="mx-auto flex w-full max-w-[960px] flex-col items-center">
            {error && (
              <div
                role="alert"
                className={`mb-6 flex w-full items-start justify-between gap-3 rounded-2xl border p-4 text-sm ${
                  isDark
                    ? "border-red-500/40 bg-red-950/50 text-red-100"
                    : "border-red-300 bg-red-50 text-red-900"
                }`}
              >
                <div>
                  <p className="font-semibold">Upload could not be loaded</p>
                  <p
                    className={`mt-0.5 ${isDark ? "text-red-200/90" : "text-red-800"}`}
                    data-testid="validation-error"
                  >
                    {error.message}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={clearError}
                  className={`rounded-lg px-2.5 py-1 text-xs font-medium ${
                    isDark ? "hover:bg-red-900/50" : "hover:bg-red-100"
                  }`}
                >
                  Dismiss
                </button>
              </div>
            )}

            {video && (
              <div
                className={`mb-5 flex w-full flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-3 shadow-sm backdrop-blur-md ${panelSurface}`}
              >
                <div className="flex min-w-0 items-center gap-2.5 text-[13px]">
                  <span className="h-2.5 w-2.5 shrink-0 rounded-full bg-[#0568fd]" />
                  <span className="truncate font-medium">{video.fileName}</span>
                </div>
                <button
                  type="button"
                  onClick={() => setViewMode("editor")}
                  className="inline-flex shrink-0 items-center gap-1.5 rounded-xl bg-[#0568fd] px-4 py-1.5 text-[12.5px] font-semibold text-white hover:opacity-90"
                >
                  Open Studio
                  <ArrowRight className="h-3.5 w-3.5" />
                </button>
              </div>
            )}

            <button
              type="button"
              onClick={() => fileInputRef.current?.click()}
              onDrop={(e) => {
                e.preventDefault();
                setIsDragging(false);
                handleImmediateUpload(e.dataTransfer.files[0]);
              }}
              onDragOver={(e) => {
                e.preventDefault();
                if (!isDragging) setIsDragging(true);
              }}
              onDragLeave={(e) => {
                e.preventDefault();
                setIsDragging(false);
              }}
              data-testid="drop-zone"
              className={`group grain relative isolate flex min-h-[380px] w-full cursor-pointer overflow-hidden rounded-[30px] bg-[#0568fd] p-3.5 text-center text-white ring-1 ring-white/25 transition-all duration-200 sm:min-h-[470px] sm:rounded-[38px] sm:p-5 ${
                isDragging
                  ? "scale-[1.005] shadow-[0_36px_100px_-20px_rgba(5,104,253,0.55)] ring-4 ring-[#facc15]"
                  : "shadow-[0_32px_90px_-24px_rgba(5,68,210,0.38)] hover:-translate-y-0.5 hover:shadow-[0_38px_100px_-22px_rgba(5,80,225,0.45)]"
              }`}
            >
              <div aria-hidden="true" className="absolute inset-0 -z-10">
                <img
                  src="/asserts/hero-wave.jpg"
                  alt=""
                  className="h-full w-full object-cover opacity-92 transition-transform duration-700 ease-out-expo group-hover:scale-[1.03]"
                />
                <div className="absolute inset-0 bg-gradient-to-br from-[#04236b]/45 via-[#0568fd]/30 to-[#110d1b]/50" />
              </div>

              {/* Frosted Glass Inner Drop Stage */}
              <div
                className={`flex w-full flex-1 flex-col items-center justify-center rounded-[22px] border border-dashed px-6 py-10 backdrop-blur-[4px] transition-all duration-200 sm:rounded-[28px] sm:py-14 ${
                  isDragging
                    ? "border-white/80 bg-white/[0.14]"
                    : "border-white/35 bg-black/[0.14] group-hover:border-white/60 group-hover:bg-black/[0.08]"
                }`}
              >
                <div className="relative flex items-center justify-center">
                  <span
                    aria-hidden="true"
                    className="absolute h-24 w-24 rounded-full bg-white/15 blur-xl transition-transform duration-300 group-hover:scale-125"
                  />
                  <span className="relative flex h-16 w-16 items-center justify-center rounded-2xl border border-white/40 bg-white/18 text-white shadow-[0_8px_32px_rgba(0,0,0,0.22)] backdrop-blur-md transition-transform duration-200 group-hover:-translate-y-0.5 group-hover:scale-105">
                    <CloudUpload className="h-8 w-8" strokeWidth={1.75} />
                  </span>
                </div>

                <h1 className="heading mt-5 text-[clamp(1.65rem,2.8vw,2.25rem)] font-semibold leading-tight tracking-[-0.03em] text-white drop-shadow-sm">
                  Upload Video
                </h1>
                <p className="mt-1.5 text-[14.5px] font-normal text-white/85">
                  Drop a video file here or click anywhere to browse
                </p>

                <span className="mt-6 inline-flex h-11 items-center gap-2 rounded-full bg-white px-6 text-[14px] font-semibold tracking-[-0.01em] text-[#0b0b0b] shadow-[0_10px_28px_rgba(0,0,0,0.2)] transition-transform duration-200 group-hover:scale-[1.03]">
                  <Film className="h-4 w-4 text-[#0568fd]" strokeWidth={2} />
                  Choose Video
                </span>

                <div className="mt-6 flex flex-wrap items-center justify-center gap-x-2.5 gap-y-1 text-[12px] font-medium text-white/75">
                  <span>MP4 · MOV · WebM</span>
                  <span aria-hidden="true" className="h-1 w-1 rounded-full bg-white/45" />
                  <span>Browser-only &amp; Free</span>
                  <span aria-hidden="true" className="h-1 w-1 rounded-full bg-white/45" />
                  <span>No Watermarks</span>
                </div>
              </div>
            </button>
          </div>

          {hydrated && drafts.length > 0 && (
            <section className="mx-auto mt-12 w-full max-w-[1200px]">
              <div
                className={`mb-4 flex items-center justify-between border-b pb-2.5 font-mono text-[11px] uppercase tracking-[0.14em] ${
                  isDark
                    ? "border-white/10 text-zinc-400"
                    : "border-black/10 text-zinc-500"
                }`}
              >
                <span>SAVED PROJECTS · AUTO-SAVED IN BROWSER</span>
                <span>{drafts.length}</span>
              </div>

              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {drafts.map((draft) => (
                  <article
                    key={draft.id}
                    data-testid="saved-project-card"
                    className={`group relative flex flex-col overflow-hidden rounded-[20px] border transition-transform hover:-translate-y-0.5 ${panelSurface}`}
                  >
                    <button
                      type="button"
                      onClick={() => handleOpenSavedDraft(draft)}
                      className="relative aspect-[4/4.4] w-full overflow-hidden bg-zinc-900 text-left"
                    >
                      {draft.thumbnailDataUrl ? (
                        <img
                          src={draft.thumbnailDataUrl}
                          alt={draft.name}
                          className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105"
                        />
                      ) : (
                        <div className="relative flex h-full w-full items-center justify-center bg-gradient-to-br from-[#0e2a47] via-[#13161b] to-[#0a0b0d] p-3">
                          <img
                            src="/asserts/card-indigo.jpg"
                            alt=""
                            className="absolute inset-0 h-full w-full object-cover opacity-55"
                          />
                          <div className="relative z-10 rounded-lg border border-white/15 bg-black/60 px-2.5 py-1 text-center text-[11px] font-semibold text-white backdrop-blur">
                            {draft.captions.length > 0
                              ? `${draft.captions.length} captions · ${draft.words.length} words`
                              : "Ready in studio"}
                          </div>
                        </div>
                      )}

                      <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/95 via-black/65 to-transparent p-3 pt-8 text-white">
                        <p className="truncate text-[13px] font-semibold leading-tight">
                          {draft.name}
                        </p>
                        <div className="mt-1.5 flex flex-wrap items-center gap-1.5 font-mono text-[10px] text-white/80">
                          <span className="inline-flex items-center gap-1">
                            <Clock className="h-2.5 w-2.5" />
                            {formatDuration(draft.duration)}
                          </span>
                          <span className="rounded bg-white/20 px-1.5 py-0.5 text-[9px]">
                            {draft.aspectLabel ?? formatModeLabel(draft.mode)}
                          </span>
                          <span className="opacity-70">
                            {formatRelativeTime(draft.updatedAt)}
                          </span>
                        </div>
                        <span className="sr-only">
                          {formatLanguageLabel(draft.languageCode)} · {formatModeLabel(draft.mode)} ·
                          {draft.captions.length} captions · {draft.words.length} words · Duration {formatDuration(draft.duration)} · Saved in browser
                        </span>
                      </div>
                    </button>

                    <div
                      className={`flex items-center justify-between gap-1 border-t px-2.5 py-2 text-[11px] ${
                        isDark ? "border-white/10" : "border-black/10"
                      }`}
                    >
                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => {
                            const base = draft.name.replace(/\.[^.]+$/, "");
                            downloadTextBlob(
                              captionsToSrt(draft.captions),
                              `${base}.srt`,
                              "text/plain;charset=utf-8"
                            );
                          }}
                          className="rounded px-2 py-1 font-medium hover:bg-[#dfeaff] hover:text-[#0568fd]"
                        >
                          SRT
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            const base = draft.name.replace(/\.[^.]+$/, "");
                            downloadTextBlob(
                              captionsToVtt(draft.captions),
                              `${base}.vtt`,
                              "text/vtt;charset=utf-8"
                            );
                          }}
                          className="rounded px-2 py-1 font-medium hover:bg-[#dfeaff] hover:text-[#0568fd]"
                        >
                          VTT
                        </button>
                      </div>

                      <div className="flex items-center gap-1">
                        <button
                          type="button"
                          onClick={() => handleOpenSavedDraft(draft)}
                          className={`rounded px-2 py-1 font-medium ${
                            isDark
                              ? "bg-white/[0.06] hover:bg-white/[0.12]"
                              : "border border-black/8 bg-white text-[#0b0b0b] hover:bg-[#dfeaff] hover:text-[#0568fd]"
                          }`}
                        >
                          Open
                        </button>
                        <button
                          type="button"
                          onClick={() => {
                            if (
                              draft.id === activeDraftIdRef.current ||
                              draft.id === savedDraftId
                            ) {
                              suppressedAutoSaveVideoRef.current =
                                video?.objectUrl ?? draft.id;
                              activeDraftIdRef.current = null;
                              setSavedDraftId(null);
                              if (loadedDraft?.id === draft.id) {
                                setLoadedDraft(null);
                              }
                            }
                            deleteDraft(draft.id);
                          }}
                          aria-label={`Delete ${draft.name}`}
                          className="rounded p-1 opacity-60 hover:bg-red-500/15 hover:text-red-400 hover:opacity-100"
                        >
                          <Trash2 className="h-3.5 w-3.5" />
                        </button>
                      </div>
                    </div>
                  </article>
                ))}
              </div>
            </section>
          )}
        </main>
      ) : (
        /* =================================================================== */
        /* VIEW 2: UNIFIED NLE STUDIO WORKSPACE (Single-screen desktop fit)    */
        /* =================================================================== */
        <main className="mx-auto flex w-full max-w-[1640px] min-h-0 flex-1 flex-col gap-3 p-3 sm:p-3.5 lg:overflow-hidden">
          {!video && loadedDraft && (
            <div
              className={`flex shrink-0 flex-wrap items-center justify-between gap-3 rounded-xl border px-4 py-2 text-xs ${
                isDark
                  ? "border-amber-400/35 bg-amber-400/10 text-amber-100"
                  : "border-amber-400/45 bg-amber-50 text-amber-950"
              }`}
            >
              <span>
                <strong>Draft loaded:</strong> {loadedDraft.name} ({loadedDraft.captions.length} captions).
                Local drafts keep your caption text in the browser without storing large video files — attach the video to preview frames, or edit &amp; export subtitles now.
              </span>
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="rounded-lg bg-[#0568fd] px-3 py-1 font-semibold text-white hover:opacity-90"
              >
                Attach Matching Video
              </button>
            </div>
          )}

          {/* 3-Column Studio Grid (Symmetrical Sidebars) */}
          <div className="grid min-h-0 flex-1 gap-3 lg:grid-cols-[312px_minmax(0,1fr)_312px] xl:grid-cols-[340px_minmax(0,1fr)_340px] 2xl:grid-cols-[364px_minmax(0,1fr)_364px]">
            {/* LEFT: Tool Segmented Bar + Inspector */}
            <div className={`order-2 flex min-h-0 flex-col overflow-hidden rounded-2xl border lg:order-1 ${panelSurface}`}>
              {/* Top Horizontal Tool Segmented Control (h-11 matches Right Panel header) */}
              <div
                className={`flex h-11 shrink-0 items-center border-b px-2 ${
                  isDark ? "border-white/[0.07]" : "border-slate-100"
                }`}
              >
                <nav
                  aria-label="Studio tools"
                  className={`grid w-full grid-cols-4 gap-1 rounded-xl p-0.5 ${
                    isDark ? "bg-black/35" : "bg-slate-100/90"
                  }`}
                >
                  {(
                    [
                      { id: "media", label: "Media", Icon: Film },
                      { id: "text", label: "Captions", Icon: Captions },
                      { id: "transform", label: "Transform", Icon: Sliders },
                      { id: "silence", label: "Silence", Icon: AudioLines },
                    ] as const
                  ).map(({ id, label, Icon }) => {
                    const active = activeTool === id;
                    return (
                      <button
                        key={id}
                        type="button"
                        onClick={() => setActiveTool(id)}
                        className={`flex items-center justify-center gap-1 rounded-lg px-1.5 py-1 text-[11px] whitespace-nowrap transition-all ${
                          active
                            ? isDark
                              ? "bg-[#1a1f28] font-semibold text-sky-300 shadow-xs ring-1 ring-white/10"
                              : "bg-white font-semibold text-[#0568fd] shadow-xs"
                            : `${mutedText} font-medium hover:text-[var(--color-fg)]`
                        }`}
                      >
                        <Icon className="h-3.5 w-3.5 shrink-0" strokeWidth={1.75} />
                        <span>{label}</span>
                      </button>
                    );
                  })}
                </nav>
              </div>

              {/* Left Inspector Content */}
              <div
                className={`studio-scroll flex min-h-0 flex-1 flex-col gap-3 overflow-x-hidden p-3 ${
                  activeTool === "text" ? "overflow-hidden" : "overflow-y-auto"
                } ${isDark ? "studio-scroll-dark" : ""}`}
              >
                {activeTool === "media" && (
                  <div className="flex flex-col gap-3">
                    <div className="flex items-center justify-between">
                      <h2 className="text-[13px] font-semibold">Clip &amp; Audio Chunks</h2>
                      {stage === "ready" && (
                        <button
                          type="button"
                          onClick={() => void retranscribe()}
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#0568fd] hover:underline"
                        >
                          <RefreshCw className="h-3 w-3" />
                          Re-transcribe
                        </button>
                      )}
                    </div>

                    {/* 2-Column Bento Grid: Mounted Video + Upload Another Video */}
                    <div className="grid grid-cols-2 gap-2.5">
                      {video ? (
                        <div className="relative flex h-36 flex-col justify-end overflow-hidden rounded-xl border border-black/10 bg-[#0b0b0b] text-white">
                          {posterDataUrl ? (
                            <img
                              src={posterDataUrl}
                              alt={video.fileName}
                              className="absolute inset-0 h-full w-full object-cover object-top"
                            />
                          ) : (
                            <div className="absolute inset-0 flex items-center justify-center bg-zinc-900">
                              <Film className="h-6 w-6 text-[#0568fd]" strokeWidth={1.75} />
                            </div>
                          )}
                          <div className="pointer-events-none absolute inset-x-0 bottom-0 h-20 bg-gradient-to-t from-black/90 via-black/45 to-transparent" />
                          <span className="absolute top-2 right-2 rounded-md bg-black/65 px-1.5 py-0.5 font-mono text-[9.5px] text-white/95 backdrop-blur">
                            {formatDuration(video.duration)}
                          </span>
                          <div className="relative z-10 px-2.5 pb-2">
                            <p className="truncate text-[11px] font-semibold drop-shadow">
                              {video.fileName}
                            </p>
                            <p className="mt-0.5 text-[9.5px] text-white/75">
                              Ready to edit
                            </p>
                          </div>
                        </div>
                      ) : (
                        <div
                          className={`flex h-36 flex-col items-center justify-center rounded-xl border p-3 text-center ${
                            isDark
                              ? "border-white/10 bg-white/[0.02]"
                              : "border-black/10 bg-white"
                          }`}
                        >
                          <Film className={`h-5 w-5 ${mutedText}`} strokeWidth={1.75} />
                          <p className={`mt-1.5 text-[11px] font-medium ${mutedText}`}>
                            No clip attached
                          </p>
                        </div>
                      )}

                      <button
                        type="button"
                        onClick={() => fileInputRef.current?.click()}
                        onDrop={(e) => {
                          e.preventDefault();
                          const dropped = e.dataTransfer.files?.[0];
                          if (dropped) void handleImmediateUpload(dropped);
                        }}
                        onDragOver={(e) => e.preventDefault()}
                        data-testid="upload-another-media-button"
                        className={`flex h-36 flex-col items-center justify-center rounded-xl border border-dashed p-3 text-center transition-colors ${
                          isDark
                            ? "border-white/20 bg-white/[0.03] hover:border-[#0568fd] hover:bg-white/[0.06]"
                            : "border-black/15 bg-white hover:border-[#0568fd] hover:bg-[#dfeaff]/40"
                        }`}
                      >
                        <span className="flex h-8 w-8 items-center justify-center rounded-full bg-[#dfeaff] text-[#0568fd]">
                          <Plus className="h-4 w-4" strokeWidth={2} />
                        </span>
                        <span className="mt-2 text-[11.5px] font-semibold">
                          Upload video
                        </span>
                        <span className={`mt-0.5 text-[10px] ${mutedText}`}>
                          MP4 · MOV · WebM
                        </span>
                      </button>
                    </div>

                    {stage !== "idle" && stage !== "ready" && (
                      <ProcessingStatus isDark={isDark} />
                    )}
                    <ChunkList isDark={isDark} />
                  </div>
                )}

                {activeTool === "text" && (
                  <div className="flex min-h-0 min-w-0 flex-1 flex-col gap-2.5">
                    {/* Compact Unified Captions Header + Edit/Settings Switch */}
                    <div className="flex shrink-0 items-center justify-between gap-2">
                      <div className="flex min-w-0 items-center gap-2">
                        <div
                          className={`inline-flex rounded-xl p-0.5 text-[11.5px] font-medium ${
                            isDark ? "bg-white/[0.06]" : "bg-slate-100"
                          }`}
                        >
                          <button
                            type="button"
                            onClick={() => setTextSubTab("edit")}
                            className={`rounded-lg px-2.5 py-1 transition-all ${
                              textSubTab === "edit"
                                ? isDark
                                  ? "bg-[#1e2532] font-semibold text-white shadow-xs"
                                  : "bg-white font-semibold text-[#0568fd] shadow-xs"
                                : mutedText
                            }`}
                          >
                            Lines ({activeCaptions.length})
                          </button>
                          <button
                            type="button"
                            onClick={() => setTextSubTab("settings")}
                            className={`rounded-lg px-2.5 py-1 transition-all ${
                              textSubTab === "settings"
                                ? isDark
                                  ? "bg-[#1e2532] font-semibold text-white shadow-xs"
                                  : "bg-white font-semibold text-[#0568fd] shadow-xs"
                                : mutedText
                            }`}
                          >
                            Settings
                          </button>
                        </div>
                      </div>

                      <div className="flex shrink-0 items-center gap-1.5">
                        <span className={`hidden text-[10.5px] sm:inline ${mutedText}`}>
                          {formatLanguageLabel(languageCode)} · {formatModeLabel(mode)}
                        </span>

                        <button
                          type="button"
                          disabled={activeCaptions.length === 0}
                          onClick={() => {
                            const text = buildPlainTranscript(activeCaptions);
                            if (!text || typeof navigator === "undefined" || !navigator.clipboard) return;
                            void navigator.clipboard.writeText(text).then(() => {
                              setCopiedScript(true);
                              setTimeout(() => setCopiedScript(false), 1800);
                            });
                          }}
                          title={copiedScript ? "Transcript copied" : "Copy full transcript"}
                          aria-label="Copy transcript"
                          data-testid="copy-transcript-button"
                          className={`flex h-7 w-7 items-center justify-center rounded-lg border transition-colors disabled:opacity-40 ${
                            copiedScript
                              ? isDark
                                ? "border-emerald-400/30 bg-emerald-500/15 text-emerald-300"
                                : "border-emerald-200 bg-emerald-50 text-emerald-600"
                              : isDark
                                ? "border-white/[0.08] bg-white/[0.04] text-zinc-300 hover:bg-white/[0.1]"
                                : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                          }`}
                        >
                          {copiedScript ? (
                            <Check className="h-3.5 w-3.5" strokeWidth={2} />
                          ) : (
                            <Copy className="h-3.5 w-3.5" strokeWidth={1.75} />
                          )}
                        </button>

                        {stage === "ready" && (
                          <button
                            type="button"
                            onClick={() => void retranscribe()}
                            title="Re-transcribe with current settings"
                            aria-label="Re-transcribe"
                            className={`flex h-7 w-7 items-center justify-center rounded-lg border transition-colors ${
                              isDark
                                ? "border-white/[0.08] bg-white/[0.04] text-zinc-300 hover:bg-white/[0.1]"
                                : "border-slate-200 bg-slate-50 text-slate-600 hover:bg-slate-100"
                            }`}
                          >
                            <RefreshCw className="h-3.5 w-3.5" strokeWidth={1.75} />
                          </button>
                        )}

                        <button
                          type="button"
                          role="switch"
                          aria-checked={style.captionsVisible !== false}
                          onClick={() =>
                            setStyle({
                              captionsVisible: style.captionsVisible === false,
                            })
                          }
                          className={`relative inline-flex h-5.5 w-9.5 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors ${
                            style.captionsVisible !== false
                              ? "bg-[#0568fd]"
                              : isDark
                                ? "bg-zinc-600"
                                : "bg-slate-300"
                          }`}
                          title="Toggle captions visibility"
                        >
                          <span
                            className={`inline-block h-4.5 w-4.5 rounded-full bg-white shadow transition-transform ${
                              style.captionsVisible !== false
                                ? "translate-x-4"
                                : "translate-x-0"
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    {textSubTab === "edit" ? (
                      <div className="flex min-h-0 flex-1 flex-col gap-2">
                        {stage !== "idle" && stage !== "ready" && (
                          <ProcessingStatus isDark={isDark} />
                        )}
                        <CaptionEditor currentTime={currentTime} isDark={isDark} />
                      </div>
                    ) : (
                      <div className="studio-scroll flex min-h-0 flex-1 flex-col gap-3.5 overflow-y-auto pr-0.5 text-[12px]">
                        <div className="grid grid-cols-2 gap-2">
                          <label className="flex flex-col gap-1">
                            <span className={`text-[10.5px] font-medium uppercase ${mutedText}`}>
                              Language
                            </span>
                            <select
                              disabled={isBusy}
                              value={languageCode}
                              onChange={(e) =>
                                setLanguageCode(e.target.value as LanguageCode)
                              }
                              className={`rounded-lg border px-2 py-1.5 text-xs outline-none ${
                                isDark
                                  ? "border-white/[0.09] bg-black/40 text-white"
                                  : "border-slate-200 bg-slate-50 text-slate-900"
                              }`}
                            >
                              {LANGUAGE_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label}
                                </option>
                              ))}
                            </select>
                          </label>

                          <label className="flex flex-col gap-1">
                            <span className={`text-[10.5px] font-medium uppercase ${mutedText}`}>
                              Script Mode
                            </span>
                            <select
                              disabled={isBusy}
                              value={mode}
                              onChange={(e) =>
                                setMode(e.target.value as TranscriptionMode)
                              }
                              className={`rounded-lg border px-2 py-1.5 text-xs outline-none ${
                                isDark
                                  ? "border-white/[0.09] bg-black/40 text-white"
                                  : "border-slate-200 bg-slate-50 text-slate-900"
                              }`}
                            >
                              {MODE_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label} ({opt.description})
                                </option>
                              ))}
                            </select>
                          </label>
                        </div>

                        <label className="flex flex-col gap-1">
                          <span className={`text-[10.5px] font-medium uppercase ${mutedText}`}>
                            Custom words (optional)
                          </span>
                          <textarea
                            rows={2}
                            disabled={isBusy}
                            value={keytermsRaw}
                            onChange={(e) => setKeytermsRaw(e.target.value)}
                            placeholder="Names, brands, places..."
                            className={`rounded-lg border p-2 text-xs outline-none ${
                              isDark
                                ? "border-white/[0.09] bg-black/40 text-white"
                                : "border-slate-200 bg-slate-50 text-slate-900"
                            }`}
                          />
                        </label>

                        {video && (
                          <button
                            type="button"
                            disabled={isBusy}
                            onClick={() => void retranscribe()}
                            className="inline-flex w-full items-center justify-center gap-1.5 rounded-xl bg-[#0568fd] py-2 text-xs font-semibold text-white hover:opacity-90 disabled:opacity-45"
                          >
                            <Sparkles className="h-3.5 w-3.5" />
                            Re-transcribe With New Language/Mode
                          </button>
                        )}

                        <div
                          className={`space-y-2 border-t pt-3 ${
                            isDark ? "border-white/[0.08]" : "border-slate-100"
                          }`}
                        >
                          <p className="font-semibold">Caption Line Layout</p>
                          <div>
                            <div className="flex justify-between">
                              <span>Words per line</span>
                              <span className="font-semibold text-[#0568fd]">
                                {grouping.maxWords}
                              </span>
                            </div>
                            <input
                              type="range"
                              min={GROUPING_MIN_WORDS}
                              max={GROUPING_MAX_WORDS}
                              value={grouping.maxWords}
                              onChange={(e) =>
                                applyGroupingChange({
                                  maxWords: Number(e.target.value),
                                })
                              }
                              data-testid="max-words-slider"
                              className="mt-1 w-full accent-[#0568fd]"
                            />
                          </div>

                          <div>
                            <div className="flex justify-between">
                              <span>Line width</span>
                              <span className="font-semibold text-[#0568fd]">
                                {grouping.maxChars <= 18 ? "Compact" : grouping.maxChars <= 30 ? "Balanced" : "Wide"}
                              </span>
                            </div>
                            <input
                              type="range"
                              min={12}
                              max={48}
                              value={grouping.maxChars}
                              onChange={(e) =>
                                applyGroupingChange({
                                  maxChars: Number(e.target.value),
                                })
                              }
                              data-testid="max-chars-slider"
                              className="mt-1 w-full accent-[#0568fd]"
                            />
                          </div>

                          {pendingGroupingPatch && (
                            <div
                              className={`rounded-xl border p-2.5 text-[11px] ${
                                isDark
                                  ? "border-amber-400/40 bg-amber-950/50 text-amber-100"
                                  : "border-amber-300 bg-amber-50 text-amber-950"
                              }`}
                            >
                              <p className="flex items-start gap-1.5">
                                <AlertTriangle
                                  className={`mt-0.5 h-3.5 w-3.5 shrink-0 ${
                                    isDark ? "text-amber-300" : "text-amber-600"
                                  }`}
                                />
                                Changing grouping rules resets manual caption splits and merges.
                              </p>
                              <div className="mt-2 flex gap-2">
                                <button
                                  type="button"
                                  onClick={confirmGroupingReset}
                                  className="rounded bg-[#0568fd] px-2.5 py-1 font-semibold text-white"
                                >
                                  Apply &amp; reset
                                </button>
                                <button
                                  type="button"
                                  onClick={() => setPendingGroupingPatch(null)}
                                  className={`rounded border px-2 py-1 ${
                                    isDark ? "border-white/20" : "border-black/15 bg-white"
                                  }`}
                                >
                                  Cancel
                                </button>
                              </div>
                            </div>
                          )}
                        </div>

                        <div
                          className={`space-y-2 border-t pt-3 ${
                            isDark ? "border-white/[0.08]" : "border-slate-100"
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <p className="font-semibold">Timing Sync</p>
                            <span className={`text-[10.5px] ${mutedText}`}>
                              Nudge all captions
                            </span>
                          </div>
                          <p className={`text-[11px] leading-snug ${mutedText}`}>
                            Shift every caption slightly earlier or later if the text leads or trails speech.
                          </p>
                          <div className="grid grid-cols-2 gap-2">
                            <button
                              type="button"
                              disabled={activeWords.length === 0}
                              onClick={() => shiftAllTimings(-0.2)}
                              data-testid="nudge-earlier-btn"
                              className={`flex items-center justify-center gap-1 rounded-xl border py-1.5 text-[11.5px] font-medium transition-colors disabled:opacity-40 ${
                                isDark
                                  ? "border-white/[0.09] bg-white/[0.04] text-zinc-200 hover:bg-white/[0.09]"
                                  : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                              }`}
                            >
                              <ArrowLeft className="h-3 w-3" />
                              <span>Earlier -0.2s</span>
                            </button>
                            <button
                              type="button"
                              disabled={activeWords.length === 0}
                              onClick={() => shiftAllTimings(0.2)}
                              data-testid="nudge-later-btn"
                              className={`flex items-center justify-center gap-1 rounded-xl border py-1.5 text-[11.5px] font-medium transition-colors disabled:opacity-40 ${
                                isDark
                                  ? "border-white/[0.09] bg-white/[0.04] text-zinc-200 hover:bg-white/[0.09]"
                                  : "border-slate-200 bg-slate-50 text-slate-700 hover:bg-slate-100"
                              }`}
                            >
                              <span>Later +0.2s</span>
                              <ArrowRight className="h-3 w-3" />
                            </button>
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                )}

                {activeTool === "transform" && (
                  <div className="space-y-4 text-[12px]">
                    <div className="flex items-center justify-between">
                      <h2 className="text-[14px] font-semibold">Transform Frame</h2>
                      <button
                        type="button"
                        onClick={() => setTransform(DEFAULT_VIDEO_TRANSFORM)}
                        className="text-[11px] font-medium text-[#0568fd] hover:underline"
                      >
                        Reset
                      </button>
                    </div>
                    <p className={`text-[11px] leading-snug ${mutedText}`}>
                      Preview pan, scale, rotation, and opacity cleanly while synced canvas captions stay aligned inside frame bounds.
                    </p>

                    {(
                      [
                        { key: "scale", label: "Zoom", min: 50, max: 180 },
                        { key: "x", label: "Move Left / Right", min: -120, max: 120 },
                        { key: "y", label: "Move Up / Down", min: -120, max: 120 },
                        { key: "rotate", label: "Tilt", min: -45, max: 45 },
                        { key: "opacity", label: "Opacity", min: 20, max: 100 },
                      ] as const
                    ).map((ctrl) => (
                      <div key={ctrl.key}>
                        <div className="flex justify-between text-[11px]">
                          <span className="font-medium opacity-80">{ctrl.label}</span>
                        </div>
                        <input
                          type="range"
                          min={ctrl.min}
                          max={ctrl.max}
                          value={transform[ctrl.key]}
                          onChange={(e) =>
                            setTransform((prev) => ({
                              ...prev,
                              [ctrl.key]: Number(e.target.value),
                            }))
                          }
                          className="mt-1 w-full accent-[#0568fd]"
                        />
                      </div>
                    ))}
                  </div>
                )}

                {activeTool === "silence" && (
                  <div className="space-y-4 text-[12px]">
                    <div className="flex items-center justify-between">
                      <h2 className="text-[14px] font-semibold">Silence Finder</h2>
                      <span className="rounded-full bg-[#dfeaff] px-2 py-0.5 text-[10px] font-semibold text-[#0568fd]">
                        {silences.length} {silences.length === 1 ? "pause" : "pauses"}
                      </span>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-[11px]">
                          <span>Minimum pause</span>
                          <span className="font-medium text-[#0568fd]">
                            {silenceMinSec <= 0.6 ? "Short" : silenceMinSec <= 1.2 ? "Medium" : "Long"}
                          </span>
                        </div>
                        <input
                          type="range"
                          min={0.3}
                          max={2.0}
                          step={0.1}
                          value={silenceMinSec}
                          onChange={(e) => setSilenceMinSec(Number(e.target.value))}
                          className="mt-1 w-full accent-[#0568fd]"
                        />
                      </div>

                      <div>
                        <span className="mb-1.5 block text-[11px]">Sensitivity</span>
                        <div className={`grid grid-cols-3 gap-1 rounded-xl border p-1 text-[11px] ${isDark ? "border-white/[0.08] bg-black/25" : "border-slate-200 bg-slate-50"}`}>
                          {(
                            [
                              { label: "Gentle", db: -44 },
                              { label: "Balanced", db: -38 },
                              { label: "Strict", db: -30 },
                            ] as const
                          ).map((opt) => (
                            <button
                              key={opt.label}
                              type="button"
                              onClick={() => setSilenceDb(opt.db)}
                              className={`rounded-lg py-1 font-medium transition-colors ${
                                silenceDb === opt.db
                                  ? "bg-[#0568fd] text-white"
                                  : "opacity-65 hover:opacity-100"
                              }`}
                            >
                              {opt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>

                    {wavBuffer ? (
                      silences.length === 0 ? (
                        <p className={`text-[11.5px] ${mutedText}`}>
                          No long pauses found in this video.
                        </p>
                      ) : (
                        <ul className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
                          {silences.map((seg) => (
                            <li key={seg.id}>
                              <button
                                type="button"
                                onClick={() => requestSeek(seg.start)}
                                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-[11.5px] transition-colors ${
                                  isDark
                                    ? "border-white/[0.08] bg-white/[0.03] hover:border-[#0568fd]"
                                    : "border-slate-200 bg-slate-50 hover:border-[#0568fd]"
                                }`}
                              >
                                <span className="font-mono font-semibold text-[#0568fd]">
                                  {formatDuration(seg.start)} – {formatDuration(seg.end)}
                                </span>
                                <span className={mutedText}>Jump</span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      )
                    ) : (
                      <p className={`text-[11.5px] ${mutedText}`}>
                        Load a video to scan for silent pauses.
                      </p>
                    )}
                  </div>
                )}
              </div>
            </div>

            {/* CENTER: Cinema Preview Stage */}
            <div className="order-1 min-h-0 min-w-0 lg:order-2 lg:h-full">
              {video ? (
                <NleStagePreview
                  video={video}
                  transform={transform}
                  frameAspect={frameAspect}
                  onTimeUpdate={setCurrentTime}
                  isDark={isDark}
                />
              ) : (
                <div
                  className={`flex h-full min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed p-8 text-center ${panelSurface}`}
                >
                  <Film className={`h-10 w-10 ${mutedText}`} />
                  <h2 className="heading mt-4 text-[20px] font-semibold">
                    Ready to Sync Preview
                  </h2>
                  <p className={`mt-1.5 max-w-md text-[13px] ${mutedText}`}>
                    Upload or attach the video file for{" "}
                    <strong>{loadedDraft?.name ?? "this session"}</strong> to render captions live over frames.
                  </p>
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    className="mt-4 rounded-xl bg-[#0568fd] px-4 py-2 text-[13px] font-semibold text-white hover:opacity-90"
                  >
                    Choose Video File
                  </button>
                </div>
              )}
            </div>

            {/* RIGHT: Templates & Style Controls */}
            <div className="order-3 min-h-0 min-w-0 lg:order-3 lg:h-full">
              <TemplateGalleryInspector isDark={isDark} />
            </div>
          </div>

          {/* BOTTOM: NLE Multitrack Timeline */}
          <div className="shrink-0">
            <NleTimelineBar
              currentTime={currentTime}
              onPosterCaptured={setPosterDataUrl}
              isDark={isDark}
            />
          </div>
        </main>
      )}

      {/* ===================================================================== */}
      {/* MODAL: EXPORT DRAWER                                                  */}
      {/* ===================================================================== */}
      {exportModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Export subtitles"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
        >
          <div
            className={`w-full max-w-md rounded-[28px] border p-6 shadow-2xl ${
              isDark
                ? "border-white/15 bg-[#121418] text-white"
                : "border-black/10 bg-[#fcfcfc] text-[#0b0b0b]"
            }`}
          >
            <div className="flex items-center justify-between">
              <h2 className="heading text-[20px] font-bold">Export Project</h2>
              <button
                type="button"
                disabled={exportingMp4}
                onClick={() => setExportModalOpen(false)}
                className="rounded-lg p-1.5 opacity-60 hover:bg-black/5 disabled:opacity-25"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            <div className="mt-4 space-y-2.5 text-[13px]">
              {/* Primary MP4 Burned-In Export Card */}
              <div
                className={`space-y-3 rounded-2xl border p-4 ${
                  isDark
                    ? "border-[#0568fd]/40 bg-[#0568fd]/10"
                    : "border-[#0568fd]/30 bg-[#dfeaff]/45"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="font-semibold">
                      MP4 Video With Captions
                    </p>
                    <p className="text-[11px] opacity-75">
                      Clean HD video · No watermark
                    </p>
                  </div>
                  <div
                    role="group"
                    aria-label="Export video resolution"
                    className={`inline-flex rounded-lg p-0.5 text-[11px] font-semibold ${
                      isDark ? "bg-black/40" : "bg-white/80"
                    }`}
                  >
                    {(["1080p", "720p"] as const).map((q) => (
                      <button
                        key={q}
                        type="button"
                        disabled={exportingMp4}
                        data-testid={`export-quality-${q}`}
                        onClick={() => setMp4Quality(q)}
                        className={`rounded-md px-2 py-1 transition-colors ${
                          mp4Quality === q
                            ? "bg-[#0568fd] text-white"
                            : "opacity-70 hover:opacity-100"
                        }`}
                      >
                        {q}
                      </button>
                    ))}
                  </div>
                </div>

                {exportingMp4 && mp4Progress ? (
                  <div className="space-y-2">
                    <div className="h-2 w-full overflow-hidden rounded-full bg-black/15">
                      <div
                        className="h-full rounded-full bg-[#0568fd] transition-all duration-150"
                        style={{
                          width: `${Math.max(4, Math.min(100, Math.round(mp4Progress.progress * 100)))}%`,
                        }}
                      />
                    </div>
                    <div className="flex items-center justify-between gap-2 text-[11.5px]">
                      <span className="truncate font-medium">{mp4Progress.message}</span>
                      <button
                        type="button"
                        onClick={handleCancelMp4Export}
                        data-testid="cancel-mp4-export-button"
                        className="shrink-0 rounded-md border border-red-500/40 px-2 py-0.5 font-semibold text-red-500 hover:bg-red-500/10"
                      >
                        Cancel
                      </button>
                    </div>
                  </div>
                ) : (
                  <button
                    type="button"
                    disabled={!video || !file}
                    data-testid="download-mp4-button"
                    onClick={() => void handleExportMp4()}
                    className="flex w-full items-center justify-between rounded-xl bg-[#0568fd] px-4 py-3 font-semibold text-white hover:opacity-90 disabled:opacity-40"
                  >
                    <span className="inline-flex items-center gap-2">
                      <Film className="h-4 w-4" strokeWidth={1.75} />
                      Download {mp4Quality} MP4
                    </span>
                    <span className="font-mono text-xs text-white/85">
                      {activeCaptions.length > 0 ? "Burned-in" : "Clean video"}
                    </span>
                  </button>
                )}

                {(!video || !file) && (
                  <p className="text-[11.5px] text-amber-600">
                    Attach the source video file first to render MP4. Subtitle files below still work anytime.
                  </p>
                )}

                {mp4Error && (
                  <p role="alert" className="text-[11.5px] font-medium text-red-500">
                    {mp4Error}
                  </p>
                )}

                {lastMp4Result && !exportingMp4 && (
                  <div
                    data-testid="mp4-export-ready"
                    className="flex items-center justify-between gap-2 rounded-xl border border-emerald-500/35 bg-emerald-500/10 px-3 py-2 text-[11.5px] text-emerald-700"
                  >
                    <span className="truncate font-medium">
                      Ready: {lastMp4Result.filename}
                    </span>
                    <button
                      type="button"
                      onClick={() =>
                        downloadBinaryBlob(lastMp4Result.mp4Blob, lastMp4Result.filename)
                      }
                      className="shrink-0 font-semibold underline"
                    >
                      Save again
                    </button>
                  </div>
                )}
              </div>

              <button
                type="button"
                disabled={activeCaptions.length === 0 || exportingMp4}
                data-testid="download-srt-button"
                onClick={() => {
                  handleDownloadSrt();
                  setExportModalOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 font-medium disabled:opacity-40 ${
                  isDark
                    ? "border-white/15 bg-white/[0.04] hover:bg-white/[0.09]"
                    : "border-black/10 bg-[#f3f2ed] hover:bg-[#ebeae4]"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Download className="h-4 w-4" strokeWidth={1.75} />
                  Download SubRip (.srt)
                </span>
                <span className="font-mono text-xs opacity-65">Zero watermark</span>
              </button>

              <button
                type="button"
                disabled={activeCaptions.length === 0}
                data-testid="download-vtt-button"
                onClick={() => {
                  handleDownloadVtt();
                  setExportModalOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 font-medium disabled:opacity-40 ${
                  isDark
                    ? "border-white/15 bg-white/[0.04] hover:bg-white/[0.09]"
                    : "border-black/10 bg-[#f3f2ed] hover:bg-[#ebeae4]"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <Captions className="h-4 w-4 opacity-75" strokeWidth={1.75} />
                  Download WebVTT (.vtt)
                </span>
                <span className="font-mono text-xs opacity-65">HTML5 track</span>
              </button>

              <button
                type="button"
                disabled={activeCaptions.length === 0}
                onClick={() => {
                  handleDownloadTxt();
                  setExportModalOpen(false);
                }}
                className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 font-medium disabled:opacity-40 ${
                  isDark
                    ? "border-white/15 bg-white/[0.04] hover:bg-white/[0.09]"
                    : "border-black/10 bg-[#f3f2ed] hover:bg-[#ebeae4]"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  <FileText className="h-4 w-4 opacity-75" strokeWidth={1.75} />
                  Download Plain Script (.txt)
                </span>
                <span className="font-mono text-xs opacity-65">Transcript</span>
              </button>

              <button
                type="button"
                disabled={activeCaptions.length === 0}
                data-testid="save-draft-button"
                onClick={() => {
                  handleSaveDraft();
                }}
                className={`flex w-full items-center justify-between rounded-xl border px-4 py-3 font-medium disabled:opacity-40 ${
                  isDark
                    ? "border-white/15 bg-white/[0.04] hover:bg-white/[0.09]"
                    : "border-black/10 bg-[#f3f2ed] hover:bg-[#ebeae4]"
                }`}
              >
                <span className="inline-flex items-center gap-2">
                  {savedDraftId ? (
                    <Check className="h-4 w-4 text-[#0568fd]" strokeWidth={2} />
                  ) : (
                    <BookmarkPlus className="h-4 w-4 opacity-75" strokeWidth={1.75} />
                  )}
                  {savedDraftId ? "Saved to Projects" : "Save Project Draft"}
                </span>
                <span className="text-xs opacity-65">Saved in browser</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
