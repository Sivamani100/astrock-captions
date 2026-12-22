import { create } from "zustand";
import {
  DEFAULT_GROUPING_CONFIG,
  DEFAULT_STYLE_CONFIG,
  MAX_KEYTERM_LENGTH,
  MAX_KEYTERMS,
} from "@/config/limits";
import {
  groupWordsIntoCaptions,
  sanitizeGroupingConfig,
} from "@/engine/groupCaptions";
import {
  PipelineStageError,
  runCaptionPipeline,
} from "@/engine/pipeline";
import type { ChunkTranscriptionResult } from "@/engine/transcribe";
import { VideoValidationError, validateVideoFile } from "@/engine/validate";
import type {
  AppError,
  Caption,
  CaptionStyleConfig,
  Chunk,
  GroupingConfig,
  LanguageCode,
  Stage,
  TranscriptionMode,
  VideoMetadata,
  Word,
} from "@/types/caption";

export function parseKeytermsInput(raw: string): {
  terms: string[];
  tooMany: boolean;
  tooLongTerms: string[];
} {
  const seen = new Set<string>();
  const terms: string[] = [];
  const tooLongTerms: string[] = [];

  for (const part of raw.split(/[\n,]+/)) {
    const trimmed = part.trim();
    if (!trimmed || seen.has(trimmed)) continue;
    seen.add(trimmed);
    if (trimmed.length > MAX_KEYTERM_LENGTH) {
      tooLongTerms.push(trimmed);
    }
    terms.push(trimmed);
  }

  return {
    terms: terms.slice(0, MAX_KEYTERMS),
    tooMany: terms.length > MAX_KEYTERMS,
    tooLongTerms,
  };
}

function buildValidKeyterms(raw: string): string[] {
  return parseKeytermsInput(raw).terms.filter(
    (term) => term.length <= MAX_KEYTERM_LENGTH
  );
}

function deriveCaptions(
  words: Word[],
  grouping: GroupingConfig,
  forcedSplits: ReadonlySet<string>,
  forcedJoins: ReadonlySet<string>
): Caption[] {
  return groupWordsIntoCaptions(words, grouping, {
    forcedSplits,
    forcedJoins,
  });
}

type CaptionState = {
  file: File | null;
  video: VideoMetadata | null;
  languageCode: LanguageCode;
  mode: TranscriptionMode;
  keytermsRaw: string;
  stage: Stage;
  failedStage: "extracting" | "chunking" | "transcribing" | "grouping" | null;
  progress: number;
  statusMessage: string;
  error: AppError | null;
  mockModeServer: boolean | null;
  apiKeyConfigured: boolean | null;
  isMockResult: boolean;
  wavBuffer: ArrayBuffer | null;
  audioOffsetSeconds: number;
  chunks: Chunk[];
  transcriptionCache: Map<number, ChunkTranscriptionResult>;
  words: Word[];
  captions: Caption[];
  forcedSplits: Set<string>;
  forcedJoins: Set<string>;
  style: CaptionStyleConfig;
  grouping: GroupingConfig;
  uploadSequence: number;
  abortController: AbortController | null;
  seekRequest: { time: number; seq: number } | null;

  checkServerConfig: () => Promise<void>;
  setLanguageCode: (languageCode: LanguageCode) => void;
  setMode: (mode: TranscriptionMode) => void;
  setKeytermsRaw: (raw: string) => void;
  loadVideo: (file: File) => Promise<void>;
  startPipeline: (
    startStage?: "extracting" | "chunking" | "transcribing" | "grouping"
  ) => Promise<void>;
  retranscribe: () => Promise<void>;
  retryPipeline: () => Promise<void>;
  cancelPipeline: () => void;
  clearError: () => void;
  resetAll: () => void;

  setStyle: (patch: Partial<CaptionStyleConfig>) => void;
  requestSeek: (time: number) => void;

  editWordText: (wordId: string, text: string) => void;
  deleteWord: (wordId: string) => void;
  addWordAfter: (
    afterWordId: string,
    text: string
  ) => { ok: boolean; reason?: string };
  splitCaptionAtWord: (wordId: string) => void;
  mergeCaptionWithNext: (captionIndex: number) => void;
  hasManualGroupingEdits: () => boolean;
  updateGroupingConfig: (
    patch: Partial<GroupingConfig>,
    confirmReset?: boolean
  ) => boolean;
};

export const useCaptionStore = create<CaptionState>((set, get) => ({
  file: null,
  video: null,
  languageCode: "unknown",
  mode: "translit",
  keytermsRaw: "",
  stage: "idle",
  failedStage: null,
  progress: 0,
  statusMessage: "",
  error: null,
  mockModeServer: null,
  apiKeyConfigured: null,
  isMockResult: false,
  wavBuffer: null,
  audioOffsetSeconds: 0,
  chunks: [],
  transcriptionCache: new Map(),
  words: [],
  captions: [],
  forcedSplits: new Set(),
  forcedJoins: new Set(),
  style: DEFAULT_STYLE_CONFIG,
  grouping: DEFAULT_GROUPING_CONFIG,
  uploadSequence: 0,
  abortController: null,
  seekRequest: null,

  checkServerConfig: async () => {
    try {
      const res = await fetch("/api/transcribe");
      if (!res.ok) return;
      const data = (await res.json()) as {
        mockMode?: boolean;
        apiKeyConfigured?: boolean;
      };
      set({
        mockModeServer: Boolean(data.mockMode),
        apiKeyConfigured: Boolean(data.apiKeyConfigured),
      });
    } catch {
      // Ignore transient config probe error on startup
    }
  },

  setLanguageCode: (languageCode) => {
    set({
      languageCode,
      transcriptionCache: new Map(),
    });
  },

  setMode: (mode) => {
    set({
      mode,
      transcriptionCache: new Map(),
    });
  },

  setKeytermsRaw: (keytermsRaw) => {
    set({
      keytermsRaw,
      transcriptionCache: new Map(),
    });
  },

  clearError: () =>
    set((state) => ({
      error: null,
      stage: state.stage === "error" ? "idle" : state.stage,
    })),

  cancelPipeline: () => {
    const controller = get().abortController;
    if (controller) {
      controller.abort();
    }
    set({
      abortController: null,
      stage: get().captions.length > 0 ? "ready" : "idle",
      progress: 0,
      statusMessage: "Cancelled.",
      error: null,
    });
  },

  resetAll: () => {
    const state = get();
    state.abortController?.abort();
    if (state.video?.objectUrl) {
      URL.revokeObjectURL(state.video.objectUrl);
    }
    set({
      file: null,
      video: null,
      stage: "idle",
      failedStage: null,
      progress: 0,
      statusMessage: "",
      error: null,
      isMockResult: false,
      wavBuffer: null,
      audioOffsetSeconds: 0,
      chunks: [],
      transcriptionCache: new Map(),
      words: [],
      captions: [],
      forcedSplits: new Set(),
      forcedJoins: new Set(),
      abortController: null,
      seekRequest: null,
      uploadSequence: state.uploadSequence + 1,
    });
  },

  loadVideo: async (file: File) => {
    const prev = get();
    prev.abortController?.abort();
    if (prev.video?.objectUrl) {
      URL.revokeObjectURL(prev.video.objectUrl);
    }

    const seq = prev.uploadSequence + 1;

    set({
      file: null,
      video: null,
      wavBuffer: null,
      audioOffsetSeconds: 0,
      chunks: [],
      transcriptionCache: new Map(),
      words: [],
      captions: [],
      forcedSplits: new Set(),
      forcedJoins: new Set(),
      isMockResult: false,
      error: null,
      failedStage: null,
      stage: "validating",
      progress: 0,
      statusMessage: "Validating video file…",
      abortController: null,
      seekRequest: null,
      uploadSequence: seq,
    });

    try {
      const metadata = await validateVideoFile(file);

      if (get().uploadSequence !== seq) {
        URL.revokeObjectURL(metadata.objectUrl);
        return;
      }

      set({
        file,
        video: metadata,
        stage: "idle",
        progress: 0,
        statusMessage: "Validated. Starting audio extraction…",
        error: null,
      });

      await get().startPipeline("extracting");
    } catch (err) {
      if (get().uploadSequence !== seq) {
        return;
      }

      const message =
        err instanceof Error
          ? err.message
          : "Unexpected error while validating the video file.";
      const code =
        err instanceof VideoValidationError ? err.code : "validation_failed";

      set({
        file: null,
        video: null,
        stage: "error",
        failedStage: null,
        progress: 0,
        statusMessage: "",
        error: {
          stage: "validating",
          code,
          message,
          retryable: false,
        },
      });
    }
  },

  startPipeline: async (startStage = "extracting") => {
    const state = get();
    if (!state.file || !state.video) return;

    state.abortController?.abort();
    const controller = new AbortController();
    const runSeq = state.uploadSequence;

    // Never reuse stale mock entries when running against live Sarvam STT
    if (state.mockModeServer === false) {
      for (const [k, v] of state.transcriptionCache.entries()) {
        if (v.mock) state.transcriptionCache.delete(k);
      }
    }

    set({
      abortController: controller,
      error: null,
      failedStage: null,
      stage: startStage,
      progress: 0,
      statusMessage: "Starting caption pipeline…",
    });

    try {
      const output = await runCaptionPipeline({
        file: state.file,
        videoDuration: state.video.duration,
        mode: state.mode,
        languageCode: state.languageCode,
        keyterms: buildValidKeyterms(state.keytermsRaw),
        grouping: state.grouping,
        overrides: {
          forcedSplits: state.forcedSplits,
          forcedJoins: state.forcedJoins,
        },
        startStage,
        existingWavBuffer: state.wavBuffer,
        existingChunks: state.chunks,
        transcriptionCache: state.transcriptionCache,
        signal: controller.signal,
        onProgress: (ev) => {
          if (
            get().uploadSequence !== runSeq ||
            controller.signal.aborted ||
            get().stage === "error"
          ) {
            return;
          }
          set({
            stage: ev.stage,
            progress: ev.progress,
            statusMessage: ev.message,
            isMockResult: ev.isMock ?? get().isMockResult,
          });
        },
        onExtracted: (wavBuffer, audioOffsetSeconds) => {
          if (get().uploadSequence !== runSeq) return;
          set({ wavBuffer, audioOffsetSeconds });
        },
        onChunked: (chunks) => {
          if (get().uploadSequence !== runSeq) return;
          set({ chunks });
        },
      });

      if (get().uploadSequence !== runSeq || controller.signal.aborted) {
        return;
      }

      set({
        abortController: null,
        wavBuffer: output.wavBuffer,
        chunks: output.chunks,
        transcriptionCache: output.transcriptionCache,
        words: output.words,
        captions: output.captions,
        isMockResult: output.isMock,
        mockModeServer: output.isMock,
        stage: "ready",
        failedStage: null,
        progress: 100,
        statusMessage: `Ready — ${output.captions.length} captions (${output.words.length} words).`,
        error: null,
      });
    } catch (err) {
      if (
        get().uploadSequence !== runSeq ||
        controller.signal.aborted ||
        (err instanceof DOMException && err.name === "AbortError")
      ) {
        return;
      }

      const appError: AppError =
        err instanceof PipelineStageError
          ? err.appError
          : {
              stage: get().stage,
              code: "pipeline_error",
              message:
                err instanceof Error ? err.message : "Pipeline failed.",
              retryable: true,
            };

      const resumeStage =
        appError.stage === "extracting" ||
        appError.stage === "chunking" ||
        appError.stage === "transcribing" ||
        appError.stage === "grouping"
          ? appError.stage
          : "extracting";

      set({
        abortController: null,
        stage: "error",
        failedStage: resumeStage,
        progress: 0,
        statusMessage: "",
        error: appError,
      });
      controller.abort();
    }
  },

  retranscribe: async () => {
    set({
      transcriptionCache: new Map(),
      forcedSplits: new Set(),
      forcedJoins: new Set(),
      isMockResult: false,
    });
    await get().startPipeline("transcribing");
  },

  retryPipeline: async () => {
    const failedStage = get().failedStage ?? "extracting";
    await get().startPipeline(failedStage);
  },

  setStyle: (patch) =>
    set((state) => ({
      style: { ...state.style, ...patch },
    })),

  requestSeek: (time) =>
    set((state) => ({
      seekRequest: {
        time: Math.max(0, time),
        seq: (state.seekRequest?.seq ?? 0) + 1,
      },
    })),

  editWordText: (wordId, newText) =>
    set((state) => {
      const trimmed = newText.trim();
      if (!trimmed) return state;
      const nextWords = state.words.map((w) =>
        w.id === wordId ? { ...w, text: trimmed } : w
      );
      return {
        words: nextWords,
        captions: deriveCaptions(
          nextWords,
          state.grouping,
          state.forcedSplits,
          state.forcedJoins
        ),
      };
    }),

  deleteWord: (wordId) =>
    set((state) => {
      const idx = state.words.findIndex((w) => w.id === wordId);
      if (idx < 0) return state;

      const nextSplits = new Set(state.forcedSplits);
      const nextJoins = new Set(state.forcedJoins);
      const replacementWord = state.words[idx + 1];

      if (nextSplits.has(wordId)) {
        nextSplits.delete(wordId);
        if (replacementWord && !nextJoins.has(replacementWord.id)) {
          nextSplits.add(replacementWord.id);
        }
      }
      if (nextJoins.has(wordId)) {
        nextJoins.delete(wordId);
        if (replacementWord && !nextSplits.has(replacementWord.id)) {
          nextJoins.add(replacementWord.id);
        }
      }

      const nextWords = state.words.filter((w) => w.id !== wordId);
      return {
        words: nextWords,
        forcedSplits: nextSplits,
        forcedJoins: nextJoins,
        captions: deriveCaptions(
          nextWords,
          state.grouping,
          nextSplits,
          nextJoins
        ),
      };
    }),

  addWordAfter: (afterWordId, text) => {
    const trimmed = text.trim();
    if (!trimmed) {
      return { ok: false, reason: "Word text cannot be empty." };
    }

    const state = get();
    const idx = state.words.findIndex((w) => w.id === afterWordId);
    if (idx < 0) {
      return { ok: false, reason: "Target word not found." };
    }

    const anchor = state.words[idx]!;
    const next = state.words[idx + 1];
    const limit = next
      ? next.start
      : state.video?.duration ?? anchor.end + 1;
    const gap = limit - anchor.end;

    if (gap < 0.002) {
      return {
        ok: false,
        reason:
          "No timing gap available right after this word (the next word starts immediately).",
      };
    }

    const newWord: Word = {
      id: `w_add_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
      text: trimmed,
      start: anchor.end,
      end: Math.min(limit, anchor.end + 0.35),
    };

    const nextWords = [
      ...state.words.slice(0, idx + 1),
      newWord,
      ...state.words.slice(idx + 1),
    ];

    const nextJoins = new Set(state.forcedJoins);
    nextJoins.add(newWord.id);

    set({
      words: nextWords,
      forcedJoins: nextJoins,
      captions: deriveCaptions(
        nextWords,
        state.grouping,
        state.forcedSplits,
        nextJoins
      ),
    });

    return { ok: true };
  },

  splitCaptionAtWord: (wordId) =>
    set((state) => {
      const nextSplits = new Set(state.forcedSplits);
      const nextJoins = new Set(state.forcedJoins);
      nextSplits.add(wordId);
      nextJoins.delete(wordId);
      return {
        forcedSplits: nextSplits,
        forcedJoins: nextJoins,
        captions: deriveCaptions(
          state.words,
          state.grouping,
          nextSplits,
          nextJoins
        ),
      };
    }),

  mergeCaptionWithNext: (captionIndex) =>
    set((state) => {
      const nextCaption = state.captions[captionIndex + 1];
      if (!nextCaption || nextCaption.words.length === 0) return state;
      const boundaryWordId = nextCaption.words[0]!.id;

      const nextSplits = new Set(state.forcedSplits);
      const nextJoins = new Set(state.forcedJoins);
      nextSplits.delete(boundaryWordId);
      nextJoins.add(boundaryWordId);

      return {
        forcedSplits: nextSplits,
        forcedJoins: nextJoins,
        captions: deriveCaptions(
          state.words,
          state.grouping,
          nextSplits,
          nextJoins
        ),
      };
    }),

  hasManualGroupingEdits: () => {
    const state = get();
    return state.forcedSplits.size > 0 || state.forcedJoins.size > 0;
  },

  updateGroupingConfig: (patch, confirmReset = false) => {
    const state = get();
    const hasEdits = state.forcedSplits.size > 0 || state.forcedJoins.size > 0;
    if (hasEdits && !confirmReset) {
      return false;
    }

    const nextGrouping = sanitizeGroupingConfig({
      ...state.grouping,
      ...patch,
    });
    const emptySet = new Set<string>();

    set({
      grouping: nextGrouping,
      forcedSplits: emptySet,
      forcedJoins: new Set<string>(),
      captions: deriveCaptions(state.words, nextGrouping, emptySet, emptySet),
    });
    return true;
  },
}));
