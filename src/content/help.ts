export type HelpTopic = {
  id: string;
  category:
    | "Getting Started"
    | "Uploading"
    | "Editing"
    | "Exporting"
    | "Billing"
    | "Account & Privacy";
  title: string;
  summary: string;
  steps: string[];
};

export const HELP_TOPICS: readonly HelpTopic[] = [
  {
    id: "first-caption",
    category: "Getting Started",
    title: "How to generate your first word-timed captions",
    summary:
      "Go from video selection to synced word captions and .srt/.vtt export in under two minutes.",
    steps: [
      "Open the unified App (/app) after signing in and select your Language (Auto, Telugu, Hindi, Tamil, or English) and Script Mode (Roman, Mixed, or Native).",
      "Optionally enter custom Keyterms (brand names, handles, places) separated by commas.",
      "Drop or choose an MP4, MOV, or WebM file (up to 500 MB and 10 minutes).",
      "Wait for local 16 kHz WAV extraction, pause chunking, and transcription to complete.",
      "Review the synced preview, edit any words inline, and click Download SRT or Download VTT.",
    ],
  },
  {
    id: "upload-limits",
    category: "Uploading",
    title: "Supported file types, sizes, and rotation",
    summary:
      "Everything checked during validation before ffmpeg.wasm starts.",
    steps: [
      "Containers: MP4 (.mp4), QuickTime (.mov), and WebM (.webm).",
      "Maximum size: 500 MB; maximum length: 10 minutes (600 s).",
      "An audio track is required—video-only clips are rejected with a clear message.",
      "Vertical 9:16 and smartphone container-rotated videos are read at their true display aspect ratio.",
    ],
  },
  {
    id: "inline-editing",
    category: "Editing",
    title: "Editing words, splitting, and merging captions",
    summary:
      "How to fix spellings and adjust caption line breaks without breaking sync.",
    steps: [
      "Click any timestamp pill (e.g. 0:12.40 – 0:14.85) to seek the video directly to that cue.",
      "Click a word chip to edit its spelling—its start/end timing stays locked.",
      "Use the scissors icon on any word (after the first) to split a caption at that word, or click Merge to join with the next caption.",
      "Style preset changes keep your manual splits and merges intact; changing Grouping Rules warns you before resetting manual splits.",
    ],
  },
  {
    id: "srt-vs-vtt",
    category: "Exporting",
    title: "Exporting SRT vs WebVTT (.vtt) subtitles",
    summary:
      "Pick the right subtitle format for your editor or web player.",
    steps: [
      "Use UTF-8 .srt for Adobe Premiere Pro, DaVinci Resolve, CapCut, Final Cut, and YouTube Studio.",
      "Use .vtt (WebVTT) for HTML5 <track> elements, Vimeo, and LMS course platforms.",
      "Need to convert or adjust timing on an existing SRT? Use our free /tools/srt-to-vtt or /tools/srt-time-shifter utilities.",
    ],
  },
  {
    id: "billing-status",
    category: "Billing",
    title: "How pricing and YouPI-PG UPI billing work",
    summary:
      "Free 2-minute tier, ₹15 Feel It, ₹69 Week Pass, recurring plans, and direct UPI verification.",
    steps: [
      "The KapnCut App (/app) includes 2 free caption minutes forever with zero watermarks on SRT and VTT exports.",
      "Upgrading uses direct-to-bank UPI QR via YouPI-PG without e-mandates or saved card numbers.",
      "See /pricing and /refund-policy for all 6 tiers, +120 min stackable top-ups, and UTR verification.",
    ],
  },
  {
    id: "privacy-data",
    category: "Account & Privacy",
    title: "Where your video and audio go",
    summary:
      "Local browser processing vs ephemeral speech-to-text chunks.",
    steps: [
      "Your video file stays in browser memory and is read by ffmpeg.wasm via WORKERFS—never uploaded to our server.",
      "Only 16 kHz WAV audio chunks (<30 s) pass through /api/transcribe to Sarvam AI's speech-to-text API and are not saved on disk.",
      "Local project drafts saved via Save Draft stay in your browser's localStorage and can be deleted anytime in /app or /data-deletion.",
    ],
  },
];

export const TROUBLESHOOTING_ITEMS = [
  {
    issue: "Upload rejected: No audio track or unreadable file",
    cause:
      "The file has no audio stream, uses an unsupported container (e.g. AVI/MKV), or has corrupted moov/Tracks headers.",
    fix: "Re-export as H.264/AAC MP4 or VP8/Opus WebM with audio enabled, then upload again.",
  },
  {
    issue: "Audio starts late or captions feel shifted on screen recordings",
    cause:
      "Some screen recorders start video frames before audio packets begin (non-zero audio start_time).",
    fix: "Our extractor probes stream start_time via ffprobe and pads leading silence automatically. Verify Chunk #1 offset in the Audio Chunks drawer, or use /tools/srt-time-shifter for quick offsets.",
  },
  {
    issue: "Wrong script (Latin vs Telugu/Hindi/Tamil) or missed brand names",
    cause:
      "Script Mode controls output characters: Roman outputs Latin letters, Mixed keeps English in Latin + Indic in native script, Native writes everything in native script.",
    fix: "Switch Language and Script Mode in /app Studio Settings, add up to 50 names/terms in Keyterms, and click Re-transcribe.",
  },
  {
    issue: "Transcription failed partway through a 5-minute video",
    cause:
      "Temporary rate limit (429), upstream overload (503), or network hiccup.",
    fix: "Click Retry on the error banner. Already-transcribed chunks stay cached in memory so only failed/remaining chunks are retried.",
  },
  {
    issue: "Browser cannot load FFmpeg worker (crossOriginIsolated is false)",
    cause:
      "SharedArrayBuffer requires Cross-Origin-Opener-Policy and Cross-Origin-Embedder-Policy headers on localhost or HTTPS.",
    fix: "Access the app directly over http://localhost:3000 or HTTPS without embedding it inside a third-party iframe.",
  },
] as const;
