export type HelpTopic = {
  id: string;
  category:
    | "Getting Started"
    | "Uploading"
    | "Editing"
    | "Exporting"
    | "Browser Privacy";
  title: string;
  summary: string;
  steps: string[];
};

export const HELP_TOPICS: readonly HelpTopic[] = [
  {
    id: "first-caption",
    category: "Getting Started",
    title: "How to add captions to your first video",
    summary:
      "Go from video selection to styled captions and downloads right in your browser.",
    steps: [
      "Open Kaptions Studio (/app) — no login or sign-up needed.",
      "Click the Upload Video box or drop an MP4, MOV, or WebM video to start right away.",
      "Wait a moment while Kaptions extracts audio and matches every spoken word (you can also switch language or script anytime in Settings).",
      "Pick a caption style, click any line to edit text, and click Export to download MP4, SRT, VTT, or TXT.",
    ],
  },
  {
    id: "upload-formats",
    category: "Uploading",
    title: "Supported video formats and orientations",
    summary:
      "Everything Kaptions supports out of the box with no limits.",
    steps: [
      "Works with MP4, MOV, and WebM videos that contain spoken audio.",
      "No file size caps, duration limits, or project count limits.",
      "Automatically fits vertical phone clips, widescreen videos, and square posts.",
    ],
  },
  {
    id: "inline-editing",
    category: "Editing",
    title: "Editing words, splitting, and merging captions",
    summary:
      "Fix spellings and adjust line breaks while keeping audio sync intact.",
    steps: [
      "Click any caption timestamp in the editor to jump straight to that moment in the video.",
      "Click any caption line to edit its words inline without losing word timing.",
      "Use the scissors button to split or delete individual words, or click Merge to join two lines.",
      "Switch freely between 120 modern caption templates without losing your edits.",
    ],
  },
  {
    id: "export-options",
    category: "Exporting",
    title: "Exporting MP4 videos, SRT, WebVTT, and text",
    summary:
      "Pick the right download format for social media, editors, or web players.",
    steps: [
      "Download an HD MP4 video with styled captions rendered directly into the video — zero watermark.",
      "Download SubRip (.srt) for Premiere Pro, DaVinci Resolve, CapCut, Final Cut, and YouTube Studio.",
      "Download WebVTT (.vtt) for web video players and course platforms, or Plain Script (.txt) for notes.",
      "Use the free browser tools under /tools to convert, edit, shift, or merge existing subtitle files.",
    ],
  },
  {
    id: "privacy-data",
    category: "Browser Privacy",
    title: "Browser-only storage and privacy",
    summary:
      "No cloud saving, no accounts, and full local control.",
    steps: [
      "Your video file stays inside your browser tab on your device.",
      "Saved project drafts live only in your browser's local storage — nothing is stored in a cloud account.",
      "You can delete any saved draft anytime from the Studio hub or clear all local data under /data-deletion.",
    ],
  },
];

export const TROUBLESHOOTING_ITEMS = [
  {
    issue: "Video could not be loaded or has no audio",
    cause:
      "The file may be missing an audio track, use an unsupported format, or be damaged.",
    fix: "Make sure the file is a standard MP4, MOV, or WebM video with audio enabled, then try again.",
  },
  {
    issue: "Wrong script (English letters vs Telugu/Hindi/Tamil)",
    cause:
      "Script Style controls how captions appear: Roman uses English letters, Mixed keeps English words in English, and Native uses regional script.",
    fix: "Open Captions → Settings in Studio, switch Language or Script Style, and click Re-transcribe.",
  },
  {
    issue: "Brand names or regional words were misspelled",
    cause:
      "Automatic speech recognition may not recognize uncommon names or channel handles on the first try.",
    fix: "Click any caption line in Studio to fix the spelling inline, or add custom names under Custom words in Settings and re-transcribe.",
  },
  {
    issue: "Transcription stopped partway on a slow connection",
    cause:
      "A temporary network interruption interrupted the transcription request.",
    fix: "Click Retry — already completed parts stay cached in your browser session so it picks up smoothly.",
  },
  {
    issue: "Video tools cannot load in an embedded frame",
    cause:
      "Browser media security headers require opening Kaptions directly in its own browser tab.",
    fix: "Open https://kaptions.in/app directly in a modern browser tab (Chrome, Edge, Safari, or Firefox).",
  },
] as const;
