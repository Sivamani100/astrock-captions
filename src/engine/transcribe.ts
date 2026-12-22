import { z } from "zod";
import {
  MAX_TRANSCRIBE_CONCURRENCY,
  MAX_TRANSCRIBE_RETRIES,
} from "@/config/limits";
import type { Chunk, LanguageCode, TranscriptionMode } from "@/types/caption";

export type RawSarvamWord = {
  text: string;
  start: number | null;
  end: number | null;
};

export type ChunkTranscriptionResult = {
  chunkIndex: number;
  offset: number;
  duration: number;
  mock: boolean;
  requestId: string | null;
  transcript: string;
  languageCode: string | null;
  words: RawSarvamWord[];
};

export class TranscribeError extends Error {
  public readonly status: number;
  public readonly code: string;
  public readonly retryable: boolean;
  public readonly chunkIndex: number;

  constructor(options: {
    status: number;
    code: string;
    message: string;
    retryable: boolean;
    chunkIndex: number;
  }) {
    super(options.message);
    this.name = "TranscribeError";
    this.status = options.status;
    this.code = options.code;
    this.retryable = options.retryable;
    this.chunkIndex = options.chunkIndex;
  }
}

const ApiWordSchema = z.object({
  text: z.string(),
  start: z.number().nullable(),
  end: z.number().nullable(),
});

const ApiSuccessSchema = z.object({
  mock: z.boolean().optional(),
  request_id: z.string().nullable().optional(),
  transcript: z.string(),
  language_code: z.string().nullable().optional(),
  words: z.array(ApiWordSchema).optional(),
});

const ApiErrorSchema = z.object({
  error: z.object({
    code: z.string().optional(),
    message: z.string(),
    retryable: z.boolean().optional(),
  }),
});

export type TranscribeOptions = {
  mode: TranscriptionMode;
  languageCode: LanguageCode;
  keyterms: string[];
  cache: Map<number, ChunkTranscriptionResult>;
  endpoint?: string;
  fetchImpl?: typeof fetch;
  baseBackoffMs?: number;
  signal?: AbortSignal;
  onProgress?: (completed: number, total: number, isMock: boolean) => void;
};

function isRetryableHttpStatus(status: number, code?: string): boolean {
  if (code === "seat_budget_exhausted_error") return false;
  return status === 429 || status === 500 || status === 502 || status === 503;
}

function sleepWithAbort(ms: number, signal?: AbortSignal): Promise<void> {
  if (ms <= 0) return Promise.resolve();
  if (signal?.aborted) {
    return Promise.reject(new DOMException("Transcription cancelled.", "AbortError"));
  }
  return new Promise((resolve, reject) => {
    const timer = setTimeout(() => {
      signal?.removeEventListener("abort", onAbort);
      resolve();
    }, ms);
    const onAbort = () => {
      clearTimeout(timer);
      reject(new DOMException("Transcription cancelled.", "AbortError"));
    };
    signal?.addEventListener("abort", onAbort, { once: true });
  });
}

function parseRetryAfterMs(headerVal: string | null): number | null {
  if (!headerVal) return null;
  const seconds = Number.parseFloat(headerVal);
  if (Number.isFinite(seconds) && seconds > 0) {
    return Math.ceil(seconds * 1000);
  }
  return null;
}

async function transcribeSingleChunk(
  chunk: Chunk,
  options: TranscribeOptions
): Promise<ChunkTranscriptionResult> {
  const endpoint = options.endpoint ?? "/api/transcribe";
  const fetchFn = options.fetchImpl ?? fetch;
  const baseBackoffMs = options.baseBackoffMs ?? 1000;

  for (let attempt = 0; attempt <= MAX_TRANSCRIBE_RETRIES; attempt++) {
    if (options.signal?.aborted) {
      throw new DOMException("Transcription cancelled.", "AbortError");
    }

    const formData = new FormData();
    formData.append("file", chunk.wav, `chunk_${chunk.index}.wav`);
    formData.append("mode", options.mode);
    formData.append("language_code", options.languageCode);
    formData.append("chunk_index", String(chunk.index));
    formData.append("chunk_duration", chunk.duration.toFixed(3));
    if (options.keyterms.length > 0) {
      formData.append("keyterms", JSON.stringify(options.keyterms));
    }

    let response: Response;
    try {
      response = await fetchFn(endpoint, {
        method: "POST",
        body: formData,
        signal: options.signal,
      });
    } catch (err) {
      if (options.signal?.aborted || (err instanceof DOMException && err.name === "AbortError")) {
        throw new DOMException("Transcription cancelled.", "AbortError");
      }
      if (attempt < MAX_TRANSCRIBE_RETRIES) {
        const delayMs = baseBackoffMs * Math.pow(2, attempt);
        await sleepWithAbort(delayMs, options.signal);
        continue;
      }
      throw new TranscribeError({
        status: 0,
        code: "network_error",
        message:
          err instanceof Error
            ? `Chunk #${chunk.index + 1} failed due to a network error: ${err.message}`
            : `Chunk #${chunk.index + 1} failed due to a network error.`,
        retryable: true,
        chunkIndex: chunk.index,
      });
    }

    let json: unknown;
    try {
      json = await response.json();
    } catch {
      if (
        isRetryableHttpStatus(response.status) &&
        attempt < MAX_TRANSCRIBE_RETRIES
      ) {
        const delayMs = baseBackoffMs * Math.pow(2, attempt);
        await sleepWithAbort(delayMs, options.signal);
        continue;
      }
      throw new TranscribeError({
        status: response.status,
        code: "invalid_json",
        message: `Chunk #${chunk.index + 1} failed with unreadable server response (HTTP ${response.status}).`,
        retryable: isRetryableHttpStatus(response.status),
        chunkIndex: chunk.index,
      });
    }

    if (!response.ok) {
      const parsedErr = ApiErrorSchema.safeParse(json);
      const code = parsedErr.success
        ? parsedErr.data.error.code ?? `http_${response.status}`
        : `http_${response.status}`;
      const message = parsedErr.success
        ? parsedErr.data.error.message
        : `Transcription failed with HTTP ${response.status}.`;
      const retryable =
        (parsedErr.success ? parsedErr.data.error.retryable : undefined) ??
        isRetryableHttpStatus(response.status, code);

      if (retryable && attempt < MAX_TRANSCRIBE_RETRIES) {
        const retryAfterMs = parseRetryAfterMs(response.headers.get("retry-after"));
        const expMs = baseBackoffMs * Math.pow(2, attempt);
        await sleepWithAbort(Math.max(expMs, retryAfterMs ?? 0), options.signal);
        continue;
      }

      throw new TranscribeError({
        status: response.status,
        code,
        message: `Chunk #${chunk.index + 1}: ${message}`,
        retryable,
        chunkIndex: chunk.index,
      });
    }

    const parsedOk = ApiSuccessSchema.safeParse(json);
    if (!parsedOk.success) {
      throw new TranscribeError({
        status: 502,
        code: "invalid_response_schema",
        message: `Chunk #${chunk.index + 1}: server returned an unexpected payload shape.`,
        retryable: false,
        chunkIndex: chunk.index,
      });
    }

    return {
      chunkIndex: chunk.index,
      offset: chunk.offset,
      duration: chunk.duration,
      mock: parsedOk.data.mock ?? false,
      requestId: parsedOk.data.request_id ?? null,
      transcript: parsedOk.data.transcript,
      languageCode: parsedOk.data.language_code ?? null,
      words: parsedOk.data.words ?? [],
    };
  }

  throw new TranscribeError({
    status: 500,
    code: "max_retries_exceeded",
    message: `Chunk #${chunk.index + 1} failed after ${MAX_TRANSCRIBE_RETRIES} retries.`,
    retryable: true,
    chunkIndex: chunk.index,
  });
}

export async function transcribeChunks(
  chunks: Chunk[],
  options: TranscribeOptions
): Promise<{ results: ChunkTranscriptionResult[]; isMock: boolean }> {
  if (chunks.length === 0) {
    return { results: [], isMock: false };
  }

  const results = new Array<ChunkTranscriptionResult>(chunks.length);
  const pending: Chunk[] = [];
  let completed = 0;
  let isMock = false;

  for (let i = 0; i < chunks.length; i++) {
    const chunk = chunks[i]!;
    const cached = options.cache.get(chunk.index);
    if (cached) {
      results[i] = cached;
      completed += 1;
      if (cached.mock) isMock = true;
    } else {
      pending.push(chunk);
    }
  }

  if (completed > 0) {
    options.onProgress?.(completed, chunks.length, isMock);
  }

  if (pending.length === 0) {
    return { results, isMock };
  }

  let nextIdx = 0;
  const workerCount = Math.min(MAX_TRANSCRIBE_CONCURRENCY, pending.length);
  const poolController = new AbortController();
  const onParentAbort = () => poolController.abort();
  options.signal?.addEventListener("abort", onParentAbort, { once: true });

  const workerOptions: TranscribeOptions = {
    ...options,
    signal: poolController.signal,
  };

  let firstError: unknown = null;

  const runWorker = async () => {
    while (true) {
      if (poolController.signal.aborted || firstError !== null) {
        return;
      }
      const myIdx = nextIdx;
      nextIdx += 1;
      if (myIdx >= pending.length) return;

      const chunk = pending[myIdx]!;
      try {
        const res = await transcribeSingleChunk(chunk, workerOptions);
        if (poolController.signal.aborted || firstError !== null) {
          return;
        }
        options.cache.set(chunk.index, res);
        results[chunk.index] = res;
        if (res.mock) isMock = true;
        completed += 1;
        options.onProgress?.(completed, chunks.length, isMock);
      } catch (err) {
        if (firstError === null) {
          firstError = err;
          poolController.abort();
        }
        return;
      }
    }
  };

  try {
    await Promise.all(Array.from({ length: workerCount }, () => runWorker()));
  } finally {
    options.signal?.removeEventListener("abort", onParentAbort);
  }

  if (options.signal?.aborted) {
    throw new DOMException("Transcription cancelled.", "AbortError");
  }
  if (firstError !== null) {
    throw firstError;
  }

  return { results, isMock };
}
