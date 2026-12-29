export type Word = {
  id: string;
  text: string;
  start: number;
  end: number;
}; // seconds, video timeline

export type Caption = {
  id: string;
  words: Word[];
  start: number;
  end: number;
};

export type Chunk = {
  index: number;
  offset: number;
  duration: number;
  wav: Blob;
  rmsDb?: number;
  silentFallback?: boolean;
};

export type Stage =
  | "idle"
  | "validating"
  | "extracting"
  | "chunking"
  | "transcribing"
  | "grouping"
  | "ready"
  | "error";

export type TranscriptionMode = "translit" | "codemix" | "transcribe";

export type LanguageCode =
  | "unknown"
  | "te-IN"
  | "hi-IN"
  | "ta-IN"
  | "en-IN"
  | "kn-IN"
  | "ml-IN"
  | "mr-IN"
  | "bn-IN"
  | "gu-IN"
  | "pa-IN"
  | "od-IN"
  | "as-IN"
  | "ur-IN"
  | "ne-IN"
  | "kok-IN"
  | "ks-IN"
  | "sd-IN"
  | "sa-IN"
  | "sat-IN"
  | "mni-IN"
  | "brx-IN"
  | "mai-IN"
  | "doi-IN";

export type CaptionStylePreset =
  | "clean"
  | "highlight"
  | "pop"
  | "bold-upper"
  | "karaoke-pill"
  | "pill-box"
  | "sky-accent"
  | "soft-shadow";

export type CaptionStyleConfig = {
  preset: CaptionStylePreset;
  templateId?: string;
  fontKey?: string;
  animationOverride?: string;
  verticalPositionPercent: number;
  horizontalOffsetPercent?: number;
  fontSizePercent: number;
  fontWeight?: number;
  lineSpacing?: number;
  wordSpacingPx?: number;
  letterSpacingEm?: number;
  italic?: boolean;
  textColor?: string;
  highlightColor?: string;
  uppercase?: boolean;
  capitalize?: boolean;
  dropShadow?: boolean;
  glow?: boolean;
  stroke?: boolean;
  strokeColor?: string;
  strokeWidthRatio?: number;
  shine?: boolean;
  captionsVisible?: boolean;
};

export type GroupingConfig = {
  maxWords: number;
  maxChars: number;
  maxPauseSeconds: number;
  maxDurationSeconds: number;
};

export type VideoOrientation = "landscape" | "portrait" | "square";

export type VideoMetadata = {
  fileName: string;
  fileSize: number;
  mimeType: string;
  duration: number;
  width: number;
  height: number;
  aspectRatio: number;
  orientation: VideoOrientation;
  hasAudio: boolean;
  objectUrl: string;
};

export type ValidationErrorCode =
  | "unsupported_type"
  | "unreadable_file"
  | "too_large"
  | "too_long"
  | "no_audio";

export type AppError = {
  stage: Stage;
  code: string;
  message: string;
  retryable: boolean;
};
