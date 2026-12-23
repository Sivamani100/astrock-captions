import { NextResponse } from "next/server";
import { z } from "zod";
import {
  CHUNK_HARD_LIMIT_SECONDS,
  MAX_CHUNK_UPLOAD_BYTES,
  MAX_KEYTERM_LENGTH,
  MAX_KEYTERMS,
} from "@/config/limits";
import {
  checkAndConsumeDailyBudget,
  checkRateLimit,
  getClientIp,
  isValidRiffWave,
} from "@/lib/security";
import { createClient, getVerifiedUserClaims } from "@/lib/supabase/server";
import type { LanguageCode, TranscriptionMode } from "@/types/caption";

async function checkUserQuota(userId: string): Promise<{ allowed: boolean; remainingSeconds: number }> {
  try {
    const supabase = await createClient();
    const [{ data: sub }, { data: ledger }] = await Promise.all([
      supabase
        .from("subscriptions")
        .select("plan_id, status")
        .eq("user_id", userId)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle(),
      supabase
        .from("usage_ledger")
        .select("delta_seconds")
        .eq("user_id", userId),
    ]);

    const planId = sub?.plan_id ?? "browser-free";
    const { data: plan } = await supabase
      .from("plans")
      .select("monthly_seconds_limit")
      .eq("id", planId)
      .maybeSingle();

    const limitSeconds = plan?.monthly_seconds_limit ?? 1800;
    const usedSeconds = (ledger ?? []).reduce((sum, row) => sum + (row.delta_seconds ?? 0), 0);
    const remainingSeconds = Math.max(0, limitSeconds - usedSeconds);
    return { allowed: remainingSeconds > 0, remainingSeconds };
  } catch {
    return { allowed: true, remainingSeconds: 1800 };
  }
}

async function recordTranscriptionUsage(params: {
  userId: string;
  chunkIndex: number;
  audioSeconds: number;
  languageCode: string;
  mode: string;
  isMock: boolean;
  status: "succeeded" | "failed";
  latencyMs?: number;
  errorMessage?: string;
}) {
  try {
    const supabase = await createClient();
    const { data: job } = await supabase
      .from("transcription_jobs")
      .insert({
        user_id: params.userId,
        chunk_index: params.chunkIndex,
        audio_seconds: Number(params.audioSeconds.toFixed(3)),
        language_code: params.languageCode,
        mode: params.mode,
        is_mock: params.isMock,
        status: params.status,
        latency_ms: params.latencyMs ?? null,
        error_message: params.errorMessage ?? null,
      })
      .select("id")
      .maybeSingle();

    if (params.status === "succeeded" && !params.isMock) {
      await supabase.from("usage_ledger").insert({
        user_id: params.userId,
        job_id: job?.id ?? null,
        delta_seconds: Math.max(1, Math.round(params.audioSeconds)),
        reason: "transcribe_chunk",
      });
    }
  } catch {
    // Non-blocking telemetry
  }
}

export const runtime = "nodejs";

const SARVAM_STT_URL = "https://api.sarvam.ai/speech-to-text";

const ModeSchema = z.enum(["translit", "codemix", "transcribe"]);
const LanguageSchema = z.enum(["unknown", "te-IN", "hi-IN", "ta-IN", "en-IN"]);
const KeytermsArraySchema = z
  .array(
    z
      .string()
      .trim()
      .min(1, "Keyterms cannot be empty.")
      .max(
        MAX_KEYTERM_LENGTH,
        `Each keyterm must be at most ${MAX_KEYTERM_LENGTH} characters.`
      )
  )
  .max(MAX_KEYTERMS, `At most ${MAX_KEYTERMS} keyterms are allowed.`);

const SarvamWordSchema = z.object({
  text: z.string(),
  start: z.number().finite().nullable(),
  end: z.number().finite().nullable(),
});

const SarvamSuccessSchema = z.object({
  request_id: z.string().nullable().optional(),
  transcript: z.string(),
  language_code: z.string().nullable().optional(),
  language_probability: z.number().nullable().optional(),
  words: z.array(SarvamWordSchema).optional(),
});

const SarvamErrorSchema = z.object({
  error: z
    .object({
      message: z.string().optional(),
      code: z.string().optional(),
      request_id: z.string().nullable().optional(),
    })
    .optional(),
  detail: z.string().optional(),
});

function readWavDurationSeconds(bytes: Uint8Array): number | null {
  if (bytes.byteLength < 44) return null;
  const view = new DataView(bytes.buffer, bytes.byteOffset, bytes.byteLength);
  const tag = (offset: number) =>
    String.fromCharCode(
      bytes[offset] ?? 0,
      bytes[offset + 1] ?? 0,
      bytes[offset + 2] ?? 0,
      bytes[offset + 3] ?? 0
    );
  if (tag(0) !== "RIFF" || tag(8) !== "WAVE") return null;

  let byteRate = 0;
  let dataSize = 0;
  let offset = 12;

  while (offset + 8 <= bytes.byteLength) {
    const id = tag(offset);
    const size = view.getUint32(offset + 4, true);
    const payload = offset + 8;
    if (id === "fmt " && payload + 12 <= bytes.byteLength) {
      byteRate = view.getUint32(payload + 8, true);
    } else if (id === "data") {
      dataSize = Math.min(size, bytes.byteLength - payload);
      break;
    }
    offset = payload + size + (size % 2);
  }

  if (byteRate <= 0 || dataSize <= 0) return null;
  return dataSize / byteRate;
}

const MOCK_SENTENCES: Record<
  TranscriptionMode,
  Record<LanguageCode, string[][]>
> = {
  translit: {
    unknown: [
      ["Ee", "video", "lo", "manam", "telugu", "mariyu", "English", "caption", "sync", "chuddam."],
      ["Word", "timing", "correct", "ga", "undali", "mariyu", "canvas", "lo", "smooth", "ga", "kanipinchali."],
    ],
    "te-IN": [
      ["Namaskaram,", "ee", "video", "lo", "telugu", "captions", "ela", "work", "avutayo", "chuddam."],
      ["Prati", "padam", "time", "ki", "sarigga", "highlight", "avuthundi", "ippudu."],
    ],
    "hi-IN": [
      ["Namaste,", "aaj", "hum", "video", "captions", "ka", "timing", "check", "kar", "rahe", "hain."],
      ["Har", "ek", "shabd", "bilkul", "sahi", "samay", "par", "highlight", "hoga."],
    ],
    "ta-IN": [
      ["Vanakkam,", "indha", "video", "la", "Tamil", "captions", "eppadi", "sync", "aagudhu", "paarkalam."],
      ["Ovvoru", "vaarthaiyum", "correct", "time", "la", "highlight", "aagum."],
    ],
    "en-IN": [
      ["Welcome", "to", "the", "video", "caption", "engine", "demo", "in", "Indian", "English."],
      ["Every", "word", "appears", "in", "sync", "with", "the", "spoken", "audio", "track."],
    ],
  },
  codemix: {
    unknown: [
      ["ఈ", "video", "లో", "మనం", "Telugu", "and", "English", "captions", "check", "చేద్దాం."],
      ["ప్రతి", "word", "timing", "correct", "గా", "canvas", "మీద", "highlight", "అవుతుంది."],
    ],
    "te-IN": [
      ["ఈ", "video", "లో", "మనం", "Telugu", "and", "English", "captions", "check", "చేద్దాం."],
      ["ప్రతి", "word", "timing", "correct", "గా", "highlight", "అవుతుంది."],
    ],
    "hi-IN": [
      ["इस", "video", "में", "हम", "Hindi", "और", "English", "captions", "check", "करेंगे।"],
      ["हर", "word", "का", "timing", "बिल्कुल", "perfect", "होगा।"],
    ],
    "ta-IN": [
      ["இந்த", "video", "வில்", "நாம்", "Tamil", "மற்றும்", "English", "captions", "பார்க்கலாம்."],
      ["ஒவ்வொரு", "word", "timing", "சரியாக", "sync", "ஆகும்."],
    ],
    "en-IN": [
      ["Welcome", "to", "the", "video", "caption", "engine", "demo", "in", "Indian", "English."],
      ["Every", "word", "appears", "in", "sync", "with", "the", "spoken", "audio", "track."],
    ],
  },
  transcribe: {
    unknown: [
      ["ఈ", "వీడియోలో", "మనం", "తెలుగు", "మరియు", "ఇంగ్లీష్", "క్యాప్షన్స్", "చూద్దాం."],
      ["ప్రతి", "పదం", "సరైన", "సమయంలో", "హైలైట్", "అవుతుంది."],
    ],
    "te-IN": [
      ["నమస్కారం,", "ఈ", "వీడియోలో", "తెలుగు", "క్యాప్షన్స్", "ఎలా", "పని", "చేస్తాయో", "చూద్దాం."],
      ["ప్రతి", "పదం", "సరైన", "సమయంలో", "స్క్రీన్", "మీద", "కనిపిస్తుంది."],
    ],
    "hi-IN": [
      ["नमस्ते,", "आज", "हम", "वीडियो", "कैप्शन", "का", "समय", "जांच", "रहे", "हैं।"],
      ["हर", "एक", "शब्द", "सही", "समय", "पर", "दिखाई", "देगा।"],
    ],
    "ta-IN": [
      ["வணக்கம்,", "இந்த", "வீடியோவில்", "தமிழ்", "வசனங்கள்", "எப்படி", "இயங்குகின்றன", "என்று", "பார்ப்போம்."],
      ["ஒவ்வொரு", "வார்த்தையும்", "சரியான", "நேரத்தில்", "தோன்றும்."],
    ],
    "en-IN": [
      ["Welcome", "to", "the", "video", "caption", "engine", "demo", "in", "Indian", "English."],
      ["Every", "word", "appears", "in", "sync", "with", "the", "spoken", "audio", "track."],
    ],
  },
};

function buildMockTranscription(options: {
  chunkIndex: number;
  durationSeconds: number;
  mode: TranscriptionMode;
  languageCode: LanguageCode;
  keyterms: string[];
}) {
  const { chunkIndex, durationSeconds, mode, languageCode, keyterms } = options;
  const banks = MOCK_SENTENCES[mode][languageCode];
  const baseWords = [...(banks[chunkIndex % banks.length] ?? banks[0] ?? [])];
  if (keyterms.length > 0 && chunkIndex === 0) {
    const firstTerm = keyterms[0];
    if (firstTerm) {
      baseWords.splice(Math.min(2, baseWords.length), 0, firstTerm);
    }
  }

  const safeDur = Math.max(0.5, Math.min(CHUNK_HARD_LIMIT_SECONDS, durationSeconds));
  const lead = Math.min(0.25, safeDur * 0.08);
  const trail = Math.min(0.25, safeDur * 0.08);
  const usable = Math.max(0.3, safeDur - lead - trail);

  // Distribute words across [lead, safeDur - trail] leaving a realistic mid-chunk pause
  const wordsCount = Math.max(1, baseWords.length);
  const midIdx = Math.floor(wordsCount / 2);
  const pauseBudget = wordsCount > 4 && usable > 2.0 ? 0.65 : 0;
  const wordSpan = (usable - pauseBudget) / wordsCount;

  const words: Array<{ text: string; start: number; end: number }> = [];
  let cursor = lead;

  for (let i = 0; i < wordsCount; i++) {
    if (i === midIdx && pauseBudget > 0) {
      cursor += pauseBudget;
    }
    const start = Number(cursor.toFixed(3));
    const talkPortion = Math.max(0.08, wordSpan * 0.85);
    const end = Number(Math.min(safeDur - 0.02, start + talkPortion).toFixed(3));
    if (end > start) {
      words.push({
        text: baseWords[i] ?? "word",
        start,
        end,
      });
    }
    cursor += wordSpan;
  }

  const resolvedLanguage = languageCode === "unknown" ? "te-IN" : languageCode;

  return {
    mock: true,
    request_id: `mock_chunk_${chunkIndex}_${Date.now()}`,
    transcript: words.map((w) => w.text).join(" "),
    language_code: resolvedLanguage,
    words,
  };
}

function isRetryableStatus(status: number, code?: string): boolean {
  if (code === "seat_budget_exhausted_error") return false;
  return status === 429 || status === 500 || status === 502 || status === 503;
}

function formatFriendlyUpstreamError(
  status: number,
  message: string,
  code?: string
): string {
  if (status === 403 || code === "invalid_api_key_error") {
    return "Sarvam API authentication failed (403). Check SARVAM_API_KEY in .env.local.";
  }
  if (status === 402 || code === "insufficient_quota_error") {
    return "Sarvam account credits are exhausted (402). Add credits in Sarvam Billing to continue.";
  }
  if (code === "seat_budget_exhausted_error") {
    return "Sarvam seat spend budget exhausted (429). Top up or raise the seat budget.";
  }
  if (status === 429) {
    return `Sarvam rate limit reached (429): ${message}`;
  }
  return message || `Sarvam API error (HTTP ${status}).`;
}

export async function GET() {
  const mockMode = process.env.MOCK_STT === "true";
  const apiKeyConfigured = Boolean(process.env.SARVAM_API_KEY?.trim());
  return NextResponse.json({
    mockMode,
    apiKeyConfigured,
  });
}

export async function POST(request: Request) {
  let formData: FormData;
  try {
    formData = await request.formData();
  } catch {
    return NextResponse.json(
      {
        error: {
          code: "invalid_request_error",
          message: "Expected multipart/form-data request body.",
          retryable: false,
        },
      },
      { status: 400 }
    );
  }

  const fileEntry = formData.get("file");
  if (!(fileEntry instanceof Blob)) {
    return NextResponse.json(
      {
        error: {
          code: "invalid_request_error",
          message: "Audio file field 'file' is required.",
          retryable: false,
        },
      },
      { status: 400 }
    );
  }

  if (fileEntry.size <= 0) {
    return NextResponse.json(
      {
        error: {
          code: "invalid_request_error",
          message: "Audio chunk file is empty.",
          retryable: false,
        },
      },
      { status: 400 }
    );
  }

  if (fileEntry.size > MAX_CHUNK_UPLOAD_BYTES) {
    return NextResponse.json(
      {
        error: {
          code: "payload_too_large",
          message: `Audio chunk exceeds maximum upload size of ${Math.round(
            MAX_CHUNK_UPLOAD_BYTES / (1024 * 1024)
          )} MB.`,
          retryable: false,
        },
      },
      { status: 413 }
    );
  }

  const modeRaw = formData.get("mode");
  const modeResult = ModeSchema.safeParse(
    typeof modeRaw === "string" && modeRaw.length > 0 ? modeRaw : "translit"
  );
  if (!modeResult.success) {
    return NextResponse.json(
      {
        error: {
          code: "invalid_request_error",
          message: "Invalid mode. Allowed values: translit, codemix, transcribe.",
          retryable: false,
        },
      },
      { status: 400 }
    );
  }

  const langRaw = formData.get("language_code");
  const langResult = LanguageSchema.safeParse(
    typeof langRaw === "string" && langRaw.length > 0 ? langRaw : "unknown"
  );
  if (!langResult.success) {
    return NextResponse.json(
      {
        error: {
          code: "invalid_request_error",
          message:
            "Invalid language_code. Allowed values: unknown, te-IN, hi-IN, ta-IN, en-IN.",
          retryable: false,
        },
      },
      { status: 400 }
    );
  }

  let parsedKeyterms: string[] = [];
  const keytermsRaw = formData.get("keyterms");
  if (typeof keytermsRaw === "string" && keytermsRaw.trim().length > 0) {
    let decoded: unknown;
    try {
      decoded = JSON.parse(keytermsRaw);
    } catch {
      return NextResponse.json(
        {
          error: {
            code: "invalid_request_error",
            message: "Field 'keyterms' must be a valid JSON array of strings.",
            retryable: false,
          },
        },
        { status: 400 }
      );
    }
    const keytermsResult = KeytermsArraySchema.safeParse(decoded);
    if (!keytermsResult.success) {
      return NextResponse.json(
        {
          error: {
            code: "invalid_request_error",
            message:
              keytermsResult.error.issues[0]?.message ?? "Invalid keyterms.",
            retryable: false,
          },
        },
        { status: 400 }
      );
    }
    parsedKeyterms = keytermsResult.data;
  }

  const audioArrayBuffer = await fileEntry.arrayBuffer();
  const audioBytes = new Uint8Array(audioArrayBuffer);
  if (!isValidRiffWave(audioBytes)) {
    return NextResponse.json(
      {
        error: {
          code: "invalid_audio_header",
          message:
            "Uploaded file does not have a valid RIFF/WAVE PCM header.",
          retryable: false,
        },
      },
      { status: 400 }
    );
  }

  const wavDuration = readWavDurationSeconds(audioBytes);
  if (wavDuration === null || wavDuration <= 0) {
    return NextResponse.json(
      {
        error: {
          code: "invalid_audio_header",
          message:
            "Audio chunk WAV header is malformed or has zero playable audio bytes.",
          retryable: false,
        },
      },
      { status: 400 }
    );
  }

  if (wavDuration >= CHUNK_HARD_LIMIT_SECONDS) {
    return NextResponse.json(
      {
        error: {
          code: "invalid_request_error",
          message: `Audio chunk duration (${wavDuration.toFixed(
            2
          )}s) must be under ${CHUNK_HARD_LIMIT_SECONDS}s for Sarvam REST API.`,
          retryable: false,
        },
      },
      { status: 400 }
    );
  }

  const chunkIndexRaw = formData.get("chunk_index");
  const chunkIndex =
    typeof chunkIndexRaw === "string" && /^\d+$/.test(chunkIndexRaw)
      ? Number.parseInt(chunkIndexRaw, 10)
      : 0;

  let authenticatedUserId: string | null = null;
  try {
    const claims = await getVerifiedUserClaims();
    authenticatedUserId = claims?.sub ?? null;
  } catch {
    authenticatedUserId = null;
  }

  const rateKey = authenticatedUserId
    ? `stt:user:${authenticatedUserId}`
    : `stt:ip:${getClientIp(request)}`;
  const rateCheck = checkRateLimit({
    key: rateKey,
    maxRequests: 60,
    windowMs: 60_000,
  });
  if (!rateCheck.allowed) {
    return NextResponse.json(
      {
        error: {
          code: "rate_limited",
          message: "Too many transcription chunk requests. Please wait a moment and retry.",
          retryable: true,
        },
      },
      {
        status: 429,
        headers: { "Retry-After": String(rateCheck.retryAfterSeconds) },
      }
    );
  }

  if (authenticatedUserId && process.env.MOCK_STT !== "true") {
    const quota = await checkUserQuota(authenticatedUserId);
    if (!quota.allowed) {
      return NextResponse.json(
        {
          error: {
            code: "quota_exhausted",
            message:
              "Monthly caption minute limit reached on your current plan. Check /app/usage or /pricing.",
            retryable: false,
          },
        },
        { status: 402 }
      );
    }
  }

  if (process.env.MOCK_STT !== "true") {
    const budget = checkAndConsumeDailyBudget(wavDuration);
    if (!budget.allowed) {
      return NextResponse.json(
        {
          error: {
            code: "daily_budget_exceeded",
            message:
              "Daily speech-to-text safety cap reached. Please retry tomorrow or contact support.",
            retryable: false,
          },
        },
        { status: 429 }
      );
    }
  }

  const startedAt = Date.now();

  if (process.env.MOCK_STT === "true") {
    const durationHintRaw = formData.get("chunk_duration");
    const parsedHint =
      typeof durationHintRaw === "string" ? Number.parseFloat(durationHintRaw) : NaN;
    const durationSeconds =
      wavDuration ?? (Number.isFinite(parsedHint) && parsedHint > 0 ? parsedHint : 6);

    if (authenticatedUserId) {
      void recordTranscriptionUsage({
        userId: authenticatedUserId,
        chunkIndex,
        audioSeconds: durationSeconds,
        languageCode: langResult.data,
        mode: modeResult.data,
        isMock: true,
        status: "succeeded",
        latencyMs: Date.now() - startedAt,
      });
    }

    return NextResponse.json(
      buildMockTranscription({
        chunkIndex,
        durationSeconds,
        mode: modeResult.data,
        languageCode: langResult.data,
        keyterms: parsedKeyterms,
      })
    );
  }

  const apiKey = process.env.SARVAM_API_KEY?.trim();
  if (!apiKey) {
    return NextResponse.json(
      {
        error: {
          code: "missing_api_key",
          message:
            "SARVAM_API_KEY is not set in .env.local (or enable MOCK_STT=true for local mock testing).",
          retryable: false,
        },
      },
      { status: 500 }
    );
  }

  const outboundForm = new FormData();
  outboundForm.append(
    "file",
    new Blob([audioArrayBuffer], { type: "audio/wav" }),
    "chunk.wav"
  );
  outboundForm.append("model", "saaras:v4");
  outboundForm.append("mode", modeResult.data);
  outboundForm.append("language_code", langResult.data);
  outboundForm.append("timestamp_granularity", "word");
  if (parsedKeyterms.length > 0) {
    outboundForm.append("keyterms", JSON.stringify(parsedKeyterms));
  }

  let upstreamRes: Response;
  try {
    upstreamRes = await fetch(SARVAM_STT_URL, {
      method: "POST",
      headers: {
        "api-subscription-key": apiKey,
      },
      body: outboundForm,
      signal: request.signal,
    });
  } catch (err) {
    if (request.signal.aborted) {
      return NextResponse.json(
        {
          error: {
            code: "aborted",
            message: "Transcription request aborted.",
            retryable: false,
          },
        },
        { status: 499 }
      );
    }
    return NextResponse.json(
      {
        error: {
          code: "upstream_network_error",
          message:
            err instanceof Error
              ? `Network error contacting Sarvam API: ${err.message}`
              : "Network error contacting Sarvam API.",
          retryable: true,
        },
      },
      { status: 502 }
    );
  }

  let rawJson: unknown;
  try {
    rawJson = await upstreamRes.json();
  } catch {
    return NextResponse.json(
      {
        error: {
          code: "invalid_upstream_response",
          message: `Sarvam API returned non-JSON response (HTTP ${upstreamRes.status}).`,
          retryable: upstreamRes.status >= 500,
        },
      },
      { status: upstreamRes.status >= 500 ? upstreamRes.status : 502 }
    );
  }

  if (!upstreamRes.ok) {
    const parsedErr = SarvamErrorSchema.safeParse(rawJson);
    const code = parsedErr.success ? parsedErr.data.error?.code : undefined;
    const rawMsg = parsedErr.success
      ? parsedErr.data.error?.message ?? parsedErr.data.detail ?? ""
      : "";
    const requestId = parsedErr.success
      ? parsedErr.data.error?.request_id ?? null
      : null;

    const retryAfter = upstreamRes.headers.get("retry-after");
    const headers = new Headers();
    if (retryAfter) {
      headers.set("Retry-After", retryAfter);
    }

    return NextResponse.json(
      {
        error: {
          code: code ?? `http_${upstreamRes.status}`,
          message: formatFriendlyUpstreamError(upstreamRes.status, rawMsg, code),
          requestId,
          retryable: isRetryableStatus(upstreamRes.status, code),
        },
      },
      { status: upstreamRes.status, headers }
    );
  }

  const parsedSuccess = SarvamSuccessSchema.safeParse(rawJson);
  if (!parsedSuccess.success) {
    return NextResponse.json(
      {
        error: {
          code: "invalid_upstream_schema",
          message: "Sarvam API response did not match the expected schema.",
          retryable: false,
        },
      },
      { status: 502 }
    );
  }

  if (authenticatedUserId) {
    void recordTranscriptionUsage({
      userId: authenticatedUserId,
      chunkIndex,
      audioSeconds: wavDuration ?? 10,
      languageCode: langResult.data,
      mode: modeResult.data,
      isMock: false,
      status: "succeeded",
      latencyMs: Date.now() - startedAt,
    });
  }

  return NextResponse.json({
    mock: false,
    request_id: parsedSuccess.data.request_id ?? null,
    transcript: parsedSuccess.data.transcript,
    language_code: parsedSuccess.data.language_code ?? null,
    words: parsedSuccess.data.words ?? [],
  });
}
