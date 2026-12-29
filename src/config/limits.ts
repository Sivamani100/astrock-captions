import type {
  CaptionStyleConfig,
  GroupingConfig,
  LanguageCode,
  TranscriptionMode,
} from "@/types/caption";

export const SUPPORTED_VIDEO_EXTENSIONS = [".mp4", ".mov", ".webm"] as const;
export const SUPPORTED_VIDEO_MIME_TYPES = [
  "video/mp4",
  "video/quicktime",
  "video/webm",
] as const;

export const AUDIO_SAMPLE_RATE = 16_000;
export const AUDIO_CHANNELS = 1;
export const AUDIO_BITS_PER_SAMPLE = 16;

// Upstream transcription endpoint expects segments under 30 seconds
export const CHUNK_MIN_SECONDS = 20;
export const CHUNK_MAX_SECONDS = 28;
export const CHUNK_HARD_LIMIT_SECONDS = 30;
export const CHUNK_RMS_WINDOW_MS = 40;

export const MAX_TRANSCRIBE_CONCURRENCY = 3;
export const MAX_TRANSCRIBE_RETRIES = 3;
export const MAX_CHUNK_UPLOAD_BYTES = 4 * 1024 * 1024;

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
  { value: "kn-IN", label: "Kannada" },
  { value: "ml-IN", label: "Malayalam" },
  { value: "mr-IN", label: "Marathi" },
  { value: "bn-IN", label: "Bengali" },
  { value: "gu-IN", label: "Gujarati" },
  { value: "pa-IN", label: "Punjabi" },
  { value: "od-IN", label: "Odia" },
  { value: "as-IN", label: "Assamese" },
  { value: "ur-IN", label: "Urdu" },
  { value: "ne-IN", label: "Nepali" },
  { value: "kok-IN", label: "Konkani" },
  { value: "ks-IN", label: "Kashmiri" },
  { value: "sd-IN", label: "Sindhi" },
  { value: "sa-IN", label: "Sanskrit" },
  { value: "sat-IN", label: "Santali" },
  { value: "mni-IN", label: "Manipuri" },
  { value: "brx-IN", label: "Bodo" },
  { value: "mai-IN", label: "Maithili" },
  { value: "doi-IN", label: "Dogri" },
];

export const MODE_OPTIONS: ReadonlyArray<{
  value: TranscriptionMode;
  label: string;
  description: string;
}> = [
  { value: "translit", label: "Roman", description: "English letters" },
  { value: "codemix", label: "Mixed", description: "Native + English" },
  { value: "transcribe", label: "Native", description: "Original script" },
];
