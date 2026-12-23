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
  Download,
  FileText,
  Film,
  FolderOpen,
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
import {
  type AccountSnapshot,
  StudioAccountMenu,
} from "@/components/studio/StudioAccountMenu";
import { TemplateGalleryInspector } from "@/components/studio/TemplateGalleryInspector";
import {
  GROUPING_MAX_WORDS,
  GROUPING_MIN_WORDS,
  LANGUAGE_OPTIONS,
  MAX_FILE_SIZE_BYTES,
  MAX_KEYTERMS,
  MAX_VIDEO_DURATION_SECONDS,
  MODE_OPTIONS,
} from "@/config/limits";
import {
  computeExportDimensions,
  exportCaptionedMp4,
  type ExportMp4Progress,
  type ExportMp4Result,
  type Mp4ExportQuality,
} from "@/engine/exportMp4";
import { captionsToSrt } from "@/engine/srt";
import { detectSilencesFromWav } from "@/engine/silenceDetect";
import { formatBytes, formatDuration } from "@/engine/validate";
import { captionsToVtt } from "@/engine/vtt";
import { resolveStudioFontFamilies } from "@/lib/studio/fonts";
import { parseKeytermsInput, useCaptionStore } from "@/store/captionStore";
import { type SavedProjectDraft, useProjectsStore } from "@/store/projectsStore";
import type { GroupingConfig, LanguageCode, TranscriptionMode } from "@/types/caption";

type LeftToolTab = "media" | "text" | "transform" | "silence";

function formatMinutesRemaining(seconds: number | null): string {
  if (seconds === null) return "Local Free";
  if (seconds < 60) return `${seconds} sec`;
  return `${Math.round(seconds / 60)} min`;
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

export function UnifiedStudioWorkspace({
  initialAccount,
}: {
  initialAccount?: AccountSnapshot | null;
}) {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const modalInputRef = useRef<HTMLInputElement>(null);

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
  const loadDraftIntoEditor = useCaptionStore((s) => s.loadDraftIntoEditor);

  const drafts = useProjectsStore((s) => s.drafts);
  const hydrated = useProjectsStore((s) => s.hydrated);
  const hydrateProjects = useProjectsStore((s) => s.hydrate);
  const syncFromSupabase = useProjectsStore((s) => s.syncFromSupabase);
  const saveDraft = useProjectsStore((s) => s.saveDraft);
  const deleteDraft = useProjectsStore((s) => s.deleteDraft);

  const [isDark, setIsDark] = useState(false);
  const [viewMode, setViewMode] = useState<"hub" | "editor">("hub");
  const [activeTool, setActiveTool] = useState<LeftToolTab>("text");
  const [textSubTab, setTextSubTab] = useState<"edit" | "settings">("edit");
  const [isDragging, setIsDragging] = useState(false);
  const [newProjectModalOpen, setNewProjectModalOpen] = useState(false);
  const [stagedFile, setStagedFile] = useState<File | null>(null);
  const [exportModalOpen, setExportModalOpen] = useState(false);
  const [mp4Quality, setMp4Quality] = useState<Mp4ExportQuality>("1080p");
  const [exportingMp4, setExportingMp4] = useState(false);
  const [mp4Progress, setMp4Progress] = useState<ExportMp4Progress | null>(null);
  const [mp4Error, setMp4Error] = useState<string | null>(null);
  const [lastMp4Result, setLastMp4Result] = useState<ExportMp4Result | null>(null);
  const exportAbortRef = useRef<AbortController | null>(null);

  const [accountSnapshot, setAccountSnapshot] = useState<AccountSnapshot | null>(
    initialAccount ?? null
  );
  const [loadedDraft, setLoadedDraft] = useState<SavedProjectDraft | null>(null);
  const [savedDraftId, setSavedDraftId] = useState<string | null>(null);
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
    void syncFromSupabase();

    if (typeof window !== "undefined") {
      const params = new URLSearchParams(window.location.search);
      const draftId = params.get("draft");
      if (draftId) {
        const draft = useProjectsStore.getState().getDraftById(draftId);
        if (draft) {
          setLoadedDraft(draft);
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
  }, [checkServerConfig, hydrateProjects, syncFromSupabase, loadDraftIntoEditor]);

  // Switch cleanly into editor once a video loads
  useEffect(() => {
    if (video) {
      setViewMode("editor");
      setNewProjectModalOpen(false);
      setStagedFile(null);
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

  const activeCaptions = video
    ? captions
    : loadedDraft?.captions ?? [];
  const activeWords = video ? words : loadedDraft?.words ?? [];
  const activeTitle =
    video?.fileName ?? loadedDraft?.name ?? "Untitled project";

  const totalFootageSeconds = useMemo(() => {
    return drafts.reduce((sum, d) => sum + (Number(d.duration) || 0), 0);
  }, [drafts]);

  const silences = useMemo(() => {
    if (!wavBuffer) return [];
    return detectSilencesFromWav(wavBuffer, {
      minDurationSeconds: silenceMinSec,
      thresholdDb: silenceDb,
    });
  }, [wavBuffer, silenceMinSec, silenceDb]);

  const parsedKeyterms = parseKeytermsInput(keytermsRaw);

  const handleImmediateUpload = useCallback(
    (selectedFile: File | null | undefined) => {
      if (!selectedFile) return;
      exportAbortRef.current?.abort();
      setExportingMp4(false);
      setMp4Progress(null);
      setMp4Error(null);
      setLastMp4Result(null);
      setNewProjectModalOpen(false);
      setStagedFile(null);
      setSavedDraftId(null);
      setPosterDataUrl(null);
      setTransform(DEFAULT_VIDEO_TRANSFORM);
      setViewMode("editor");
      void loadVideo(selectedFile);
    },
    [loadVideo]
  );

  const handleOpenSavedDraft = (draft: SavedProjectDraft) => {
    setLoadedDraft(draft);
    setSavedDraftId(draft.id);
    loadDraftIntoEditor(draft.words, draft.captions, draft.languageCode, draft.mode);
    setViewMode("editor");
  };

  const handleSaveDraft = () => {
    if (activeCaptions.length === 0) return;
    const aspectLabel = video
      ? video.orientation === "portrait"
        ? "9:16"
        : video.orientation === "square"
          ? "1:1"
          : "16:9"
      : loadedDraft?.aspectLabel;

    const saved = saveDraft({
      id: savedDraftId ?? undefined,
      name: activeTitle,
      duration: video?.duration ?? loadedDraft?.duration ?? 0,
      languageCode,
      mode,
      words: activeWords,
      captions: activeCaptions,
      aspectLabel,
      thumbnailDataUrl: posterDataUrl ?? loadedDraft?.thumbnailDataUrl,
    });
    setSavedDraftId(saved.id);
  };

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

  const predictedExportDims = video
    ? computeExportDimensions(video.width, video.height, frameAspect, mp4Quality)
    : computeExportDimensions(1080, 1920, frameAspect, mp4Quality);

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
    ? "bg-[#0a0b0d] text-zinc-100"
    : "landing-shell bg-[#fcfcfc] text-[#0b0b0b]";
  const panelSurface = isDark
    ? "border-white/10 bg-[#121417]"
    : "border-black/10 bg-[#f3f2ed]";
  const mutedText = isDark ? "text-zinc-400" : "text-black/60";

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

      {/* Unified Top Studio / Projects Bar */}
      <header
        className={`sticky top-0 z-30 shrink-0 border-b backdrop-blur-md ${
          isDark
            ? "border-white/10 bg-[#0a0b0d]/90"
            : "border-black/8 bg-[#fcfcfc]/90"
        }`}
      >
        <div className="mx-auto flex h-13 max-w-[1600px] items-center justify-between gap-2 px-3 sm:px-5">
          {/* Left Identity / Breadcrumb */}
          <div className="flex min-w-0 flex-1 items-center gap-2 sm:gap-3">
            {viewMode === "editor" ? (
              <button
                type="button"
                onClick={() => setViewMode("hub")}
                title="Back to Projects & Upload Hub"
                className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-lg border transition-colors ${
                  isDark
                    ? "border-white/10 bg-white/[0.04] hover:bg-white/[0.1]"
                    : "border-black/10 bg-black/[0.03] hover:bg-black/[0.08]"
                }`}
              >
                <ArrowLeft className="h-4 w-4" />
              </button>
            ) : (
              <Link
                href="/"
                data-testid="back-home-link"
                className="flex items-center gap-2"
                title="Return to KapnCut home"
              >
                <BrandLogoMark className="h-6 w-6 shrink-0" />
                <span className="heading text-[16px] font-bold tracking-tight">
                  KapnCut
                </span>
              </Link>
            )}

            {viewMode === "hub" ? (
              <span
                className={`hidden border-l pl-3 font-mono text-[11px] uppercase tracking-[0.14em] sm:inline ${
                  isDark
                    ? "border-white/15 text-zinc-400"
                    : "border-black/15 text-zinc-500"
                }`}
              >
                PROJECTS &amp; STUDIO
              </span>
            ) : (
              <div className="flex min-w-0 flex-1 items-center gap-2">
                <BrandLogoMark className="hidden h-5 w-5 shrink-0 sm:block" />
                <p className="truncate text-[13px] font-semibold leading-tight sm:max-w-[280px]">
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

          {/* Right Action Controls: ONLY Aspect Ratio, Export, Theme, Profile */}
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
                  className={`h-8 rounded-lg border px-2 text-[11.5px] font-mono outline-none ${
                    isDark
                      ? "border-white/12 bg-white/[0.04] text-zinc-200"
                      : "border-black/10 bg-white text-zinc-800"
                  }`}
                >
                  <option value="original">Auto Ratio</option>
                  <option value="9:16">9:16</option>
                  <option value="16:9">16:9</option>
                  <option value="1:1">1:1</option>
                </select>

                <button
                  type="button"
                  onClick={() => setExportModalOpen(true)}
                  data-testid="open-export-modal-button"
                  className="inline-flex h-8 items-center gap-1.5 rounded-lg bg-[#0568fd] px-3 text-[12px] font-semibold text-white transition-opacity hover:opacity-90"
                >
                  <Download className="h-3.5 w-3.5" strokeWidth={1.75} />
                  <span>Export</span>
                </button>
              </>
            )}

            {/* Theme Switcher Button (Sun/Moon icon) */}
            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              aria-label="Toggle studio dark/light theme"
              title={isDark ? "Switch to light studio" : "Switch to dark studio"}
              className={`inline-flex h-8 w-8 items-center justify-center rounded-full border transition-colors ${
                isDark
                  ? "border-white/12 bg-white/[0.05] text-zinc-300 hover:bg-white/[0.1]"
                  : "border-black/10 bg-white text-zinc-700 hover:bg-zinc-100"
              }`}
            >
              {isDark ? <Sun className="h-3.5 w-3.5" strokeWidth={1.75} /> : <Moon className="h-3.5 w-3.5" strokeWidth={1.75} />}
            </button>

            <StudioAccountMenu
              initialAccount={initialAccount}
              onAccountLoaded={setAccountSnapshot}
              onSwitchToProjects={() => setViewMode("hub")}
              isDark={isDark}
            />
          </div>
        </div>
      </header>

      {/* ===================================================================== */}
      {/* VIEW 1: UNIFIED PROJECTS + UPLOAD DROP HUB                            */}
      {/* ===================================================================== */}
      {viewMode === "hub" ? (
        <main className="mx-auto max-w-[1380px] px-4 py-7 sm:px-6 sm:py-10">
          {error && (
            <div
              role="alert"
              className={`mb-6 flex items-start justify-between gap-3 rounded-2xl border p-4 text-sm ${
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
              className={`mb-6 flex flex-wrap items-center justify-between gap-3 rounded-2xl border px-5 py-3.5 ${panelSurface}`}
            >
              <div className="flex items-center gap-3 text-[13px]">
                <span className="flex h-2.5 w-2.5 rounded-full bg-[#0568fd]" />
                <span>
                  Active studio session:{" "}
                  <strong className="font-semibold">{video.fileName}</strong>{" "}
                  ({captions.length} captions)
                </span>
              </div>
              <button
                type="button"
                onClick={() => setViewMode("editor")}
                className="inline-flex items-center gap-1.5 rounded-xl bg-[#0568fd] px-4 py-1.5 text-[12.5px] font-semibold text-white hover:opacity-90"
              >
                Resume in Studio
                <ArrowRight className="h-3.5 w-3.5" />
              </button>
            </div>
          )}

          {/* Hero Bento Row: Concat Gradient Drop Card + Right 2x2 Stone Metrics */}
          <section className="grid gap-4 lg:grid-cols-[1.65fr_1fr]">
            {/* Concat-Style Gradient Dropzone Card */}
            <div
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
              className={`grain relative isolate flex min-h-[250px] flex-col justify-between overflow-hidden rounded-[28px] bg-[#0568fd] p-6 text-white transition-all sm:p-8 ${
                isDragging ? "ring-4 ring-[#facc15]" : "hover:brightness-[1.03]"
              }`}
            >
              <div aria-hidden="true" className="grain absolute inset-0 -z-10">
                <img
                  src="/asserts/hero-wave.jpg"
                  alt=""
                  className="h-full w-full object-cover opacity-90"
                />
                <div className="absolute inset-0 bg-gradient-to-br from-[#041d56]/45 via-[#0568fd]/35 to-[#0b0b0e]/50" />
              </div>

              <div className="flex items-start justify-between gap-4">
                <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl border border-white/30 bg-white/15 text-white backdrop-blur">
                  <CloudUpload className="h-5 w-5" />
                </span>
                <span className="rounded-full border border-white/25 bg-black/25 px-3 py-1 font-mono text-[11px] text-white/90 backdrop-blur">
                  {accountSnapshot?.planName ?? "Free"} plan · Browser-local MP4/MOV/WebM
                </span>
              </div>

              <div className="my-5">
                <h1 className="heading text-[clamp(1.75rem,3vw,2.5rem)] leading-[1.05] tracking-[-0.035em] text-white">
                  Drop your media,{" "}
                  <span className="font-editorial text-[1.12em] text-white/95">
                    start captioning.
                  </span>
                </h1>
                <p className="mt-2 max-w-xl text-[14.5px] text-white/90">
                  Raw video stays in your browser tab. Word-timed Roman, Mixed &amp;
                  Native captions, live canvas templates, and watermark-free SRT/VTT inside.
                </p>
              </div>

              <div className="flex flex-wrap items-center gap-3">
                <button
                  type="button"
                  onClick={() => setNewProjectModalOpen(true)}
                  className="inline-flex h-10 items-center gap-2 rounded-[14px] bg-white px-5 text-[13.5px] font-semibold text-[#0b0b0b] transition-colors hover:bg-white/90"
                >
                  <Plus className="h-4 w-4 stroke-[2.5]" />
                  New project
                </button>
                <button
                  type="button"
                  onClick={() => fileInputRef.current?.click()}
                  className="inline-flex h-10 items-center gap-2 rounded-[14px] border border-white/40 bg-white/15 px-4 text-[13px] font-medium text-white backdrop-blur hover:bg-white/25"
                >
                  Quick Upload File
                </button>
                <span className="text-[11.5px] text-white/80">
                  Up to {Math.round(MAX_FILE_SIZE_BYTES / (1024 * 1024))} MB ·{" "}
                  {Math.round(MAX_VIDEO_DURATION_SECONDS / 60)} min
                </span>
              </div>
            </div>

            {/* 2x2 Metrics Grid */}
            <div className="grid grid-cols-2 gap-3.5">
              <div className={`flex flex-col justify-between rounded-[22px] border p-5 ${panelSurface}`}>
                <p className={`font-mono text-[10.5px] uppercase tracking-[0.12em] ${mutedText}`}>
                  PROJECTS SAVED
                </p>
                <p className="heading mt-4 text-[28px] font-bold">
                  {hydrated ? drafts.length : "—"}
                </p>
              </div>

              <div className={`flex flex-col justify-between rounded-[22px] border p-5 ${panelSurface}`}>
                <p className={`font-mono text-[10.5px] uppercase tracking-[0.12em] ${mutedText}`}>
                  FOOTAGE IN REEL
                </p>
                <p className="heading mt-4 text-[28px] font-bold">
                  {formatDuration(totalFootageSeconds)}
                </p>
              </div>

              <div className={`flex flex-col justify-between rounded-[22px] border p-5 ${panelSurface}`}>
                <p className={`font-mono text-[10.5px] uppercase tracking-[0.12em] ${mutedText}`}>
                  CAPTION TIME LEFT
                </p>
                <p className="heading mt-4 text-[28px] font-bold text-[#0568fd]">
                  {formatMinutesRemaining(accountSnapshot?.remainingSeconds ?? null)}
                </p>
              </div>

              <div className={`flex flex-col justify-between rounded-[22px] border p-5 ${panelSurface}`}>
                <div className="flex items-center justify-between gap-2">
                  <p className={`font-mono text-[10.5px] uppercase tracking-[0.12em] ${mutedText}`}>
                    YOUR PLAN
                  </p>
                  <Link
                    href="/app/billing"
                    className={`text-[11px] font-medium hover:text-[#0568fd] hover:underline ${mutedText}`}
                  >
                    Manage
                  </Link>
                </div>
                <p className="heading mt-4 truncate text-[22px] font-bold text-[#0568fd] sm:text-[24px]">
                  {accountSnapshot?.planName?.replace("Browser Studio ", "").replace(/[()]/g, "") ?? "Free"}
                </p>
              </div>
            </div>
          </section>

          {/* Bottom Section: YOUR PROJECTS Card Grid */}
          <section className="mt-10">
            <div
              className={`mb-5 flex items-center justify-between border-b pb-3 font-mono text-[11px] uppercase tracking-[0.14em] ${
                isDark
                  ? "border-white/10 text-zinc-400"
                  : "border-black/10 text-zinc-500"
              }`}
            >
              <span>YOUR PROJECTS</span>
              <span>
                {drafts.length} {drafts.length === 1 ? "PROJECT" : "PROJECTS"}
              </span>
            </div>

            {drafts.length === 0 ? (
              <div
                data-testid="projects-empty-state"
                className={`flex flex-col items-center justify-center rounded-[22px] border p-12 text-center ${panelSurface}`}
              >
                <FolderOpen className={`h-9 w-9 ${mutedText}`} />
                <h2 className="heading mt-3 text-[19px] font-semibold">
                  No caption projects yet
                </h2>
                <p className={`mt-1.5 max-w-md text-[13.5px] ${mutedText}`}>
                  Drop an MP4, MOV, or WebM above—or click + New project—to extract audio,
                  generate word-timed captions, and save drafts here.
                </p>
              </div>
            ) : (
              <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5">
                {drafts.map((draft) => (
                  <article
                    key={draft.id}
                    data-testid="saved-project-card"
                    className={`group relative flex flex-col overflow-hidden rounded-[20px] border transition-transform hover:-translate-y-0.5 ${panelSurface}`}
                  >
                    {/* Visual Poster Preview Frame */}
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
                            {draft.captions.length} captions · {draft.words.length} words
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
                            {draft.aspectLabel ?? draft.mode}
                          </span>
                          <span className="opacity-70">
                            {formatRelativeTime(draft.updatedAt)}
                          </span>
                        </div>
                        <span className="sr-only">
                          {draft.languageCode} · {draft.mode}
                          {draft.captions.length} captions · {draft.words.length} words · Duration {formatDuration(draft.duration)} · {draft.source === "cloud" ? "Supabase Cloud" : "Browser Local"}
                        </span>
                      </div>
                    </button>

                    {/* Quick Card Actions */}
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
                              : "bg-white text-[#0b0b0b] border border-black/8 hover:bg-[#dfeaff] hover:text-[#0568fd]"
                          }`}
                        >
                          Open in Studio
                        </button>
                        <button
                          type="button"
                          onClick={() => deleteDraft(draft.id)}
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
            )}
          </section>

          <p className={`mt-10 text-center text-[12px] ${mutedText}`}>
            All raw media stays locally on your device. Signed-in accounts sync caption text
            &amp; usage logs under Supabase Row-Level Security.
          </p>
        </main>
      ) : (
        /* =================================================================== */
        /* VIEW 2: UNIFIED NLE STUDIO WORKSPACE (Single-screen desktop fit)    */
        /* =================================================================== */
        <main className="mx-auto flex w-full max-w-[1600px] min-h-0 flex-1 flex-col gap-2.5 p-2.5 sm:p-3 lg:overflow-hidden">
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
                Local drafts do not store 500 MB MP4 bytes — attach the matching video to preview synced canvas frames, or edit &amp; export SRT/VTT now.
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

          {/* 3-Column NLE Studio Grid (Left Tool Panel | Center Cinema | Right Templates) */}
          <div className="grid min-h-0 flex-1 gap-2.5 lg:grid-cols-[366px_minmax(0,1fr)_268px]">
            {/* LEFT: Clean Top Segmented Tool Bar + Full-Width Inspector */}
            <div className={`order-2 flex min-h-0 flex-col overflow-hidden rounded-2xl border lg:order-1 ${panelSurface}`}>
              {/* Top Horizontal Tool Segmented Control */}
              <div className="shrink-0 p-2 pb-0">
                <nav
                  aria-label="Studio tools"
                  className={`flex items-center justify-between gap-1 rounded-xl p-1 ${
                    isDark ? "bg-black/35" : "border border-black/8 bg-black/[0.04]"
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
                        className={`flex items-center justify-center gap-1 rounded-lg px-2 py-1.5 text-[11px] font-medium whitespace-nowrap transition-all sm:px-2.5 ${
                          active
                            ? isDark
                              ? "bg-[#1a1f28] text-sky-300 shadow-sm ring-1 ring-white/10"
                              : "bg-white text-[#0568fd] shadow-sm ring-1 ring-black/8"
                            : `${mutedText} hover:text-[var(--color-fg)]`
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
                            <p className="mt-0.5 font-mono text-[9.5px] text-white/70">
                              {formatBytes(video.fileSize)} · PCM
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
                        onClick={() => {
                          setStagedFile(null);
                          setNewProjectModalOpen(true);
                        }}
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
                    {/* Compact Captions Header + Re-transcribe + On/Off */}
                    <div className="flex shrink-0 items-center justify-between gap-2">
                      <div className="min-w-0">
                        <div className="flex items-center gap-1.5">
                          <h2 className="text-[14px] font-semibold leading-tight">
                            Captions
                          </h2>
                          <span className="rounded-md bg-[#dfeaff] px-1.5 py-0.5 font-mono text-[10px] font-semibold text-[#0568fd]">
                            {activeCaptions.length}
                          </span>
                        </div>
                        <p className={`mt-0.5 truncate text-[10.5px] font-mono ${mutedText}`}>
                          {languageCode} · {mode} · click line to edit
                        </p>
                      </div>

                      <div className="flex shrink-0 items-center gap-2">
                        {stage === "ready" && (
                          <button
                            type="button"
                            onClick={() => void retranscribe()}
                            title="Re-transcribe with current settings"
                            aria-label="Re-transcribe"
                            className={`flex h-7 w-7 items-center justify-center rounded-lg border transition-colors ${
                              isDark
                                ? "border-white/12 bg-white/[0.04] text-zinc-300 hover:bg-white/[0.1]"
                                : "border-black/10 bg-white text-[#0b0b0b] hover:bg-black/5"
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
                          className={`relative inline-flex h-6 w-10 shrink-0 cursor-pointer items-center rounded-full p-0.5 transition-colors ${
                            style.captionsVisible !== false
                              ? "bg-[#0568fd]"
                              : "bg-zinc-400"
                          }`}
                          title="Toggle canvas captions visibility"
                        >
                          <span
                            className={`inline-block h-5 w-5 rounded-full bg-white shadow transition-transform ${
                              style.captionsVisible !== false
                                ? "translate-x-4"
                                : "translate-x-0"
                            }`}
                          />
                        </button>
                      </div>
                    </div>

                    {/* Sub-tabs: Edit captions | Settings */}
                    <div className={`grid shrink-0 grid-cols-2 gap-1 rounded-xl p-1 text-[12px] font-medium ${isDark ? "bg-white/[0.04]" : "bg-white border border-black/8"}`}>
                      <button
                        type="button"
                        onClick={() => setTextSubTab("edit")}
                        className={`rounded-lg py-1 transition-colors ${
                          textSubTab === "edit"
                            ? isDark
                              ? "bg-white/12 text-white"
                              : "bg-[#0b0b0b] text-white"
                            : mutedText
                        }`}
                      >
                        Edit captions
                      </button>
                      <button
                        type="button"
                        onClick={() => setTextSubTab("settings")}
                        className={`rounded-lg py-1 transition-colors ${
                          textSubTab === "settings"
                            ? isDark
                              ? "bg-white/12 text-white"
                              : "bg-[#0b0b0b] text-white"
                            : mutedText
                        }`}
                      >
                        Settings
                      </button>
                    </div>

                    {textSubTab === "edit" ? (
                      <div className="flex min-h-0 flex-1 flex-col gap-2">
                        {stage !== "idle" && stage !== "ready" && (
                          <ProcessingStatus isDark={isDark} />
                        )}
                        <CaptionEditor currentTime={currentTime} isDark={isDark} />
                      </div>
                    ) : (
                      <div className="space-y-3.5 text-[12px]">
                        <div className="grid grid-cols-2 gap-2">
                          <label className="flex flex-col gap-1">
                            <span className={`text-[10.5px] uppercase ${mutedText}`}>
                              Language
                            </span>
                            <select
                              disabled={isBusy}
                              value={languageCode}
                              onChange={(e) =>
                                setLanguageCode(e.target.value as LanguageCode)
                              }
                              className={`rounded-lg border px-2 py-1.5 text-xs ${
                                isDark
                                  ? "border-white/12 bg-black/40 text-white"
                                  : "border-black/15 bg-white text-zinc-900"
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
                            <span className={`text-[10.5px] uppercase ${mutedText}`}>
                              Script Mode
                            </span>
                            <select
                              disabled={isBusy}
                              value={mode}
                              onChange={(e) =>
                                setMode(e.target.value as TranscriptionMode)
                              }
                              className={`rounded-lg border px-2 py-1.5 text-xs ${
                                isDark
                                  ? "border-white/12 bg-black/40 text-white"
                                  : "border-black/15 bg-white text-zinc-900"
                              }`}
                            >
                              {MODE_OPTIONS.map((opt) => (
                                <option key={opt.value} value={opt.value}>
                                  {opt.label} ({opt.value})
                                </option>
                              ))}
                            </select>
                          </label>
                        </div>

                        <label className="flex flex-col gap-1">
                          <span className={`text-[10.5px] uppercase ${mutedText}`}>
                            Keyterms ({parsedKeyterms.terms.length}/{MAX_KEYTERMS})
                          </span>
                          <textarea
                            rows={2}
                            disabled={isBusy}
                            value={keytermsRaw}
                            onChange={(e) => setKeytermsRaw(e.target.value)}
                            placeholder="Names, brands, technical terms..."
                            className={`rounded-lg border p-2 text-xs ${
                              isDark
                                ? "border-white/12 bg-black/40 text-white"
                                : "border-black/15 bg-white text-zinc-900"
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

                        <div className="space-y-2 border-t border-black/10 pt-3">
                          <p className="font-semibold">Caption Grouping Rules</p>
                          <div>
                            <div className="flex justify-between">
                              <span>Max words per line</span>
                              <span className="font-mono font-semibold text-[#0568fd]">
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
                              <span>Max chars per line</span>
                              <span className="font-mono font-semibold text-[#0568fd]">
                                {grouping.maxChars}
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
                        { key: "scale", label: "Scale", min: 50, max: 180, unit: "%" },
                        { key: "x", label: "X Position", min: -120, max: 120, unit: "px" },
                        { key: "y", label: "Y Position", min: -120, max: 120, unit: "px" },
                        { key: "rotate", label: "Rotate", min: -45, max: 45, unit: "°" },
                        { key: "opacity", label: "Opacity", min: 20, max: 100, unit: "%" },
                      ] as const
                    ).map((ctrl) => (
                      <div key={ctrl.key}>
                        <div className="flex justify-between font-mono text-[11px]">
                          <span className="uppercase opacity-75">{ctrl.label}</span>
                          <span className="font-semibold text-[#0568fd]">
                            {transform[ctrl.key]}
                            {ctrl.unit}
                          </span>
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
                      <h2 className="text-[14px] font-semibold">Silence Detector</h2>
                      <span className="rounded-full bg-[#dfeaff] px-2 py-0.5 font-mono text-[10px] font-semibold text-[#0568fd]">
                        {silences.length} gaps
                      </span>
                    </div>

                    <div className="space-y-3">
                      <div>
                        <div className="flex justify-between text-[11px]">
                          <span>Minimum pause</span>
                          <span className="font-mono font-semibold text-[#0568fd]">
                            {silenceMinSec.toFixed(1)} s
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
                        <div className="flex justify-between text-[11px]">
                          <span>Threshold</span>
                          <span className="font-mono font-semibold text-[#0568fd]">
                            {silenceDb} dBFS
                          </span>
                        </div>
                        <input
                          type="range"
                          min={-50}
                          max={-24}
                          step={1}
                          value={silenceDb}
                          onChange={(e) => setSilenceDb(Number(e.target.value))}
                          className="mt-1 w-full accent-[#0568fd]"
                        />
                      </div>
                    </div>

                    {wavBuffer ? (
                      silences.length === 0 ? (
                        <p className={`text-[11.5px] ${mutedText}`}>
                          No continuous silent pauses matched {silenceMinSec}s at {silenceDb} dBFS.
                        </p>
                      ) : (
                        <ul className="max-h-48 space-y-1.5 overflow-y-auto pr-1">
                          {silences.map((seg) => (
                            <li key={seg.id}>
                              <button
                                type="button"
                                onClick={() => requestSeek(seg.start)}
                                className={`flex w-full items-center justify-between rounded-xl border px-3 py-2 text-left text-[11.5px] ${
                                  isDark
                                    ? "border-white/10 bg-black/35 hover:border-[#0568fd]"
                                    : "border-black/10 bg-white hover:border-[#0568fd]"
                                }`}
                              >
                                <span className="font-mono font-semibold text-[#0568fd]">
                                  {seg.start.toFixed(1)}s → {seg.end.toFixed(1)}s
                                </span>
                                <span className={mutedText}>{seg.duration}s gap</span>
                              </button>
                            </li>
                          ))}
                        </ul>
                      )
                    ) : (
                      <p className={`text-[11.5px] ${mutedText}`}>
                        Extract audio first to scan exact PCM silence gaps.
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
      {/* MODAL 1: NEW PROJECT PICKER (Reference Screenshot 2)                  */}
      {/* ===================================================================== */}
      {newProjectModalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="New caption project"
          className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-4 backdrop-blur-sm"
        >
          <div
            className={`w-full max-w-lg rounded-[28px] border p-6 shadow-2xl ${
              isDark
                ? "border-white/15 bg-[#121418] text-white"
                : "border-black/10 bg-[#fcfcfc] text-[#0b0b0b]"
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div>
                <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-[#0568fd]">
                  NEW PROJECT · {stagedFile ? "STEP 2 OF 2" : "STEP 1 OF 2"}
                </p>
                <h2 className="heading mt-1 text-[22px] font-bold">
                  {stagedFile ? "Select language & script" : "Pick your video"}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  setNewProjectModalOpen(false);
                  setStagedFile(null);
                }}
                aria-label="Close modal"
                className="rounded-lg p-1.5 opacity-60 hover:bg-black/5 hover:opacity-100"
              >
                <X className="h-4 w-4" />
              </button>
            </div>

            {!stagedFile ? (
              <div className="mt-5">
                <input
                  ref={modalInputRef}
                  type="file"
                  accept=".mp4,.mov,.webm,video/mp4,video/quicktime,video/webm"
                  className="hidden"
                  onChange={(e) => {
                    const next = e.target.files?.[0];
                    if (next) setStagedFile(next);
                    e.target.value = "";
                  }}
                />
                <button
                  type="button"
                  onClick={() => modalInputRef.current?.click()}
                  className={`flex w-full cursor-pointer flex-col items-center justify-center rounded-2xl border-2 border-dashed p-10 text-center transition-colors ${
                    isDark
                      ? "border-white/15 bg-black/30 hover:border-[#0568fd]"
                      : "border-black/15 bg-[#f3f2ed] hover:border-[#0568fd]"
                  }`}
                >
                  <CloudUpload className="h-8 w-8 text-[#0568fd]" />
                  <span className="mt-3 text-[14px] font-medium">
                    Drop a video file or click to browse
                  </span>
                  <span className={`mt-1 text-[12px] ${mutedText}`}>
                    MP4 · MOV · WebM · up to {Math.round(MAX_FILE_SIZE_BYTES / (1024 * 1024))} MB &amp;{" "}
                    {Math.round(MAX_VIDEO_DURATION_SECONDS / 60)} min
                  </span>
                </button>
              </div>
            ) : (
              <div className="mt-5 space-y-4 text-[13px]">
                <div className="flex items-center justify-between rounded-xl border border-[#0568fd]/30 bg-[#dfeaff] px-3.5 py-2.5 text-[#0b0b0b]">
                  <span className="truncate font-medium">{stagedFile.name}</span>
                  <button
                    type="button"
                    onClick={() => setStagedFile(null)}
                    className="text-xs font-medium text-[#0568fd] underline"
                  >
                    Change file
                  </button>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  <label className="flex flex-col gap-1">
                    <span className={`text-[11px] uppercase ${mutedText}`}>
                      Spoken Language
                    </span>
                    <select
                      value={languageCode}
                      onChange={(e) =>
                        setLanguageCode(e.target.value as LanguageCode)
                      }
                      className={`rounded-xl border px-3 py-2 text-xs ${
                        isDark
                          ? "border-white/15 bg-black/40 text-white"
                          : "border-black/15 bg-white text-zinc-900"
                      }`}
                    >
                      {LANGUAGE_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label} ({o.value})
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="flex flex-col gap-1">
                    <span className={`text-[11px] uppercase ${mutedText}`}>
                      Caption Script
                    </span>
                    <select
                      value={mode}
                      onChange={(e) =>
                        setMode(e.target.value as TranscriptionMode)
                      }
                      className={`rounded-xl border px-3 py-2 text-xs ${
                        isDark
                          ? "border-white/15 bg-black/40 text-white"
                          : "border-black/15 bg-white text-zinc-900"
                      }`}
                    >
                      {MODE_OPTIONS.map((o) => (
                        <option key={o.value} value={o.value}>
                          {o.label} — {o.description}
                        </option>
                      ))}
                    </select>
                  </label>
                </div>

                <label className="flex flex-col gap-1">
                  <span className={`text-[11px] uppercase ${mutedText}`}>
                    Keyterms (Optional names / brands, max {MAX_KEYTERMS})
                  </span>
                  <input
                    type="text"
                    value={keytermsRaw}
                    onChange={(e) => setKeytermsRaw(e.target.value)}
                    placeholder="e.g. KapnCut, Arkio Labs, Hyderabad"
                    className={`rounded-xl border px-3 py-2 text-xs ${
                      isDark
                        ? "border-white/15 bg-black/40 text-white"
                        : "border-black/15 bg-white text-zinc-900"
                    }`}
                  />
                </label>

                <button
                  type="button"
                  onClick={() => handleImmediateUpload(stagedFile)}
                  className="mt-2 flex h-11 w-full items-center justify-center gap-2 rounded-xl bg-[#0568fd] text-[14px] font-semibold text-white hover:opacity-90"
                >
                  Generate Word-Timed Captions
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ===================================================================== */}
      {/* MODAL 2: EXPORT DRAWER                                                */}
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
                    <p className="font-mono text-[11px] opacity-75">
                      {predictedExportDims.width}×{predictedExportDims.height} · H.264 + AAC · Zero watermark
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
                      Ready: {lastMp4Result.width}×{lastMp4Result.height} MP4 ({Math.round(lastMp4Result.mp4Blob.size / 1024)} KB)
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
                <span className="font-mono text-xs opacity-65">Cloud Sync</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
