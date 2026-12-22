import type {
  CaptionStyleConfig,
  GroupingConfig,
  LanguageCode,
  TranscriptionMode,
} from "@/types/caption";

export const MAX_FILE_SIZE_BYTES = 500 * 1024 * 1024; // 500 MB
export const MAX_VIDEO_DURATION_SECONDS = 10 * 60; // 10 minutes (600 s)

export const SUPPORTED_VIDEO_EXTENSIONS = [".mp4", ".mov", ".webm"] as const;
export const SUPPORTED_VIDEO_MIME_TYPES = [
  "video/mp4",
  "video/quicktime",
  "video/webm",
] as const;

export const AUDIO_SAMPLE_RATE = 16_000;
export const AUDIO_CHANNELS = 1;
export const AUDIO_BITS_PER_SAMPLE = 16;

export const CHUNK_MIN_SECONDS = 20;
export const CHUNK_MAX_SECONDS = 28;
export const CHUNK_HARD_LIMIT_SECONDS = 30;
export const CHUNK_RMS_WINDOW_MS = 40;

export const MAX_TRANSCRIBE_CONCURRENCY = 3;
export const MAX_TRANSCRIBE_RETRIES = 3;
export const MAX_CHUNK_UPLOAD_BYTES = 4 * 1024 * 1024; // <30 s 16 kHz mono PCM WAV is ~960 KB

export const MAX_KEYTERMS = 50;
export const MAX_KEYTERM_LENGTH = 64;

export const GROUPING_MIN_WORDS = 1;
export const GROUPING_MAX_WORDS = 8;

export const DEFAULT_GROUPING_CONFIG: GroupingConfig = {
  maxWords: 4,
  maxChars: 24,
  maxPauseSeconds: 0.5,
  maxDurationSeconds: 3,
};

export const DEFAULT_STYLE_CONFIG: CaptionStyleConfig = {
  preset: "highlight",
  verticalPositionPercent: 82,
  fontSizePercent: 5.5,
};

export const LANGUAGE_OPTIONS: ReadonlyArray<{
  value: LanguageCode;
  label: string;
}> = [
  { value: "unknown", label: "Auto" },
  { value: "te-IN", label: "Telugu" },
  { value: "hi-IN", label: "Hindi" },
  { value: "ta-IN", label: "Tamil" },
  { value: "en-IN", label: "English" },
];

export const MODE_OPTIONS: ReadonlyArray<{
  value: TranscriptionMode;
  label: string;
  description: string;
}> = [
  { value: "translit", label: "Roman", description: "Latin script (translit)" },
  { value: "codemix", label: "Mixed", description: "Indic + English (codemix)" },
  { value: "transcribe", label: "Native", description: "Original script (transcribe)" },
];
