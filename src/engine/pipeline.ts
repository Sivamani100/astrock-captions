import { chunkWavBuffer } from "@/engine/chunkAudio";
import {
  AudioExtractionError,
  extractAudioFromVideo,
} from "@/engine/extractAudio";
import {
  type GroupingOverrides,
  groupWordsIntoCaptions,
} from "@/engine/groupCaptions";
import { MergeWordsError, mergeChunkWords } from "@/engine/mergeWords";
import {
  type ChunkTranscriptionResult,
  TranscribeError,
  transcribeChunks,
} from "@/engine/transcribe";
import type {
  AppError,
  Caption,
  Chunk,
  GroupingConfig,
  LanguageCode,
  Stage,
  TranscriptionMode,
  Word,
} from "@/types/caption";

export type PipelineProgressEvent = {
  stage: Stage;
  progress: number; // 0 to 100
  message: string;
  isMock?: boolean;
};

export type PipelineRunInput = {
  file: File;
  videoDuration: number;
  mode: TranscriptionMode;
  languageCode: LanguageCode;
  keyterms: string[];
  grouping: GroupingConfig;
  overrides?: GroupingOverrides;
  startStage?: "extracting" | "chunking" | "transcribing" | "grouping";
  existingWavBuffer?: ArrayBuffer | null;
  existingChunks?: Chunk[];
  transcriptionCache?: Map<number, ChunkTranscriptionResult>;
  signal?: AbortSignal;
  onProgress?: (event: PipelineProgressEvent) => void;
  onExtracted?: (wavBuffer: ArrayBuffer, audioOffsetSeconds: number) => void;
  onChunked?: (chunks: Chunk[]) => void;
};

export type PipelineRunOutput = {
  wavBuffer: ArrayBuffer;
  chunks: Chunk[];
  words: Word[];
  captions: Caption[];
  isMock: boolean;
  transcriptionCache: Map<number, ChunkTranscriptionResult>;
};

export class PipelineStageError extends Error {
  public readonly appError: AppError;

  constructor(appError: AppError) {
    super(appError.message);
    this.name = "PipelineStageError";
    this.appError = appError;
  }
}

export async function runCaptionPipeline(
  input: PipelineRunInput
): Promise<PipelineRunOutput> {
  const {
    file,
    videoDuration,
    mode,
    languageCode,
    keyterms,
    grouping,
    overrides,
    signal,
    onProgress,
    onExtracted,
    onChunked,
  } = input;

  const cache =
    input.transcriptionCache ?? new Map<number, ChunkTranscriptionResult>();
  let wavBuffer = input.existingWavBuffer ?? null;
  let chunks = input.existingChunks ?? [];
  let currentStage: Stage = input.startStage ?? "extracting";

  if (currentStage === "chunking" && !wavBuffer) {
    currentStage = "extracting";
  }
  if (currentStage === "transcribing" && chunks.length === 0) {
    currentStage = wavBuffer ? "chunking" : "extracting";
  }
  if (currentStage === "grouping" && chunks.length === 0) {
    currentStage = wavBuffer ? "chunking" : "extracting";
  }

  try {
    // 1. Extract 16 kHz mono PCM WAV
    if (currentStage === "extracting") {
      onProgress?.({
        stage: "extracting",
        progress: 2,
        message: "Loading ffmpeg.wasm audio extractor…",
      });
      const extracted = await extractAudioFromVideo(file, {
        expectedDurationSeconds: videoDuration,
        signal,
        onProgress: ({ progress, message }) => {
          onProgress?.({
            stage: "extracting",
            progress: Math.round(progress * 100),
            message,
          });
        },
      });
      wavBuffer = extracted.wavBuffer;
      onExtracted?.(wavBuffer, extracted.audioOffsetSeconds);
      currentStage = "chunking";
    }

    if (signal?.aborted) {
      throw new DOMException("Pipeline cancelled.", "AbortError");
    }

    // 2. Split at quiet pauses into <30s WAV chunks
    if (currentStage === "chunking") {
      if (!wavBuffer) {
        throw new Error("Audio buffer missing before chunking.");
      }
      onProgress?.({
        stage: "chunking",
        progress: 30,
        message: "Scanning pauses and splitting audio into chunks…",
      });
      const chunked = chunkWavBuffer(wavBuffer);
      chunks = chunked.chunks;
      onChunked?.(chunks);
      onProgress?.({
        stage: "chunking",
        progress: 100,
        message: `Prepared ${chunks.length} audio chunk${chunks.length === 1 ? "" : "s"}.`,
      });
      currentStage = "transcribing";
    }

    if (signal?.aborted) {
      throw new DOMException("Pipeline cancelled.", "AbortError");
    }

    // 3. Transcribe chunks (<=3 concurrent, cached per chunk)
    let transcriptionResults: ChunkTranscriptionResult[] = [];
    let isMock = false;
    if (currentStage === "transcribing" || currentStage === "grouping") {
      currentStage = "transcribing";
      onProgress?.({
        stage: "transcribing",
        progress: 0,
        message: `Transcribing 0/${chunks.length} chunks…`,
      });
      const res = await transcribeChunks(chunks, {
        mode,
        languageCode,
        keyterms,
        cache,
        signal,
        onProgress: (completed, total, mockFlag) => {
          onProgress?.({
            stage: "transcribing",
            progress: total > 0 ? Math.round((completed / total) * 100) : 100,
            message: `Transcribed ${completed}/${total} chunks…`,
            isMock: mockFlag,
          });
        },
      });
      transcriptionResults = res.results;
      isMock = res.isMock;
      currentStage = "grouping";
    }

    if (signal?.aborted) {
      throw new DOMException("Pipeline cancelled.", "AbortError");
    }

    // 4. Merge words & group into captions
    onProgress?.({
      stage: "grouping",
      progress: 50,
      message: "Merging word timestamps and grouping captions…",
      isMock,
    });

    const words = mergeChunkWords(transcriptionResults, videoDuration);
    const captions = groupWordsIntoCaptions(words, grouping, overrides);

    onProgress?.({
      stage: "ready",
      progress: 100,
      message: `Generated ${captions.length} captions from ${words.length} words.`,
      isMock,
    });

    return {
      wavBuffer: wavBuffer!,
      chunks,
      words,
      captions,
      isMock,
      transcriptionCache: cache,
    };
  } catch (err) {
    if (
      signal?.aborted ||
      (err instanceof DOMException && err.name === "AbortError")
    ) {
      throw new DOMException("Pipeline cancelled.", "AbortError");
    }

    if (err instanceof AudioExtractionError) {
      throw new PipelineStageError({
        stage: "extracting",
        code: err.code,
        message: err.message,
        retryable: err.code !== "no_audio",
      });
    }

    if (err instanceof TranscribeError) {
      throw new PipelineStageError({
        stage: "transcribing",
        code: err.code,
        message: err.message,
        retryable: true, // Always allow Retry button (retried chunks use in-memory cache for already-succeeded ones)
      });
    }

    if (err instanceof MergeWordsError) {
      throw new PipelineStageError({
        stage: "grouping",
        code: "merge_words_error",
        message: err.message,
        retryable: true,
      });
    }

    throw new PipelineStageError({
      stage: currentStage,
      code: "pipeline_error",
      message: err instanceof Error ? err.message : "Caption processing failed.",
      retryable: true,
    });
  }
}
