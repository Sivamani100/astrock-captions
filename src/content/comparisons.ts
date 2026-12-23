export type ComparisonRow = {
  aspect: string;
  ours: string;
  theirs: string;
};

export type ComparisonPageData = {
  slug: string;
  competitor: string;
  competitorUrl: string;
  reviewedOn: string;
  summary: string;
  chooseOursIf: string[];
  chooseTheirsIf: string[];
  rows: readonly ComparisonRow[];
};

export const COMPARISONS: readonly ComparisonPageData[] = [
  {
    slug: "fluxocut",
    competitor: "FluxoCut",
    competitorUrl: "https://fluxocut.com/",
    reviewedOn: "22 December 2026",
    summary:
      "FluxoCut focuses on Premiere/After Effects plugins, Auto Trim, and cloud caption rendering across 82 languages. KapnCut focuses on zero-video-upload browser processing with Sarvam Saaras v4 for Indian & English creators.",
    chooseOursIf: [
      "You want raw MP4/MOV/WebM videos to stay strictly in your browser.",
      "You need transparent pause-cut audio chunk playback and inline word editing.",
      "You only need UTF-8 SRT/VTT exports and fast preview today with zero account.",
    ],
    chooseTheirsIf: [
      "You need native Premiere Pro, After Effects, or DaVinci Resolve plugins.",
      "You need Auto Trim, 4K burned-in MP4 renders, or 82 languages today.",
    ],
    rows: [
      {
        aspect: "Video handling",
        ours: "Video stays in browser; local FFmpeg extracts 16 kHz WAV",
        theirs: "Cloud upload / desktop plugins",
      },
      {
        aspect: "Indian scripts (Roman/Mixed/Native)",
        ours: "Telugu, Hindi, Tamil, English via Sarvam saaras:v4",
        theirs: "82 languages including Hinglish, Telugish & Roman scripts",
      },
      {
        aspect: "Subtitle export",
        ours: "UTF-8 .srt and .vtt",
        theirs: ".srt and rendered 720p/1080p/4K MP4",
      },
      {
        aspect: "Burned-in MP4 export",
        ours: "Planned (Coming soon)",
        theirs: "Available today",
      },
      {
        aspect: "Account required today",
        ours: "Free Supabase sign-up required for /app",
        theirs: "Account sign-in required for workspace",
      },
    ],
  },
  {
    slug: "submagic",
    competitor: "Submagic",
    competitorUrl: "https://www.submagic.co/",
    reviewedOn: "22 December 2026",
    summary:
      "Submagic specializes in cloud short-form editing with AI B-roll, zooms, and viral templates. KapnCut keeps your source video local and focuses on accurate Indian/English word timing.",
    chooseOursIf: [
      "You create Telugu, Hindi, or Tamil + English videos needing Roman or Mixed script.",
      "You prefer editing word-timed captions without uploading huge MP4 files.",
    ],
    chooseTheirsIf: [
      "You want automated stock B-roll, zoom cuts, and cloud MP4 rendering.",
    ],
    rows: [
      {
        aspect: "Primary workflow",
        ours: "Local browser extraction + word-timed canvas + SRT/VTT",
        theirs: "Cloud editor with B-roll, zooms, and burned-in MP4",
      },
      {
        aspect: "Indic Roman / Code-mix",
        ours: "Built-in translit & codemix modes",
        theirs: "Multi-language auto-subtitles",
      },
      {
        aspect: "Pricing model",
        ours: "Free browser studio today (paid cloud tiers planned)",
        theirs: "Monthly/annual credit subscriptions",
      },
    ],
  },
  {
    slug: "veed",
    competitor: "VEED.io",
    competitorUrl: "https://www.veed.io/",
    reviewedOn: "22 December 2026",
    summary:
      "VEED is a broad online video editing suite with cloud timelines and translation. KapnCut is a focused, fast captioning engine that keeps source videos on your device.",
    chooseOursIf: [
      "You only need fast word-timed captioning, inline edits, and SRT/VTT.",
      "You don't want a cloud watermark on free subtitle exports.",
    ],
    chooseTheirsIf: [
      "You need full multi-track timeline editing, screen recording, and cloud translation.",
    ],
    rows: [
      {
        aspect: "Scope",
        ours: "Focused caption engine",
        theirs: "Full cloud video editor & screen recorder",
      },
      {
        aspect: "Video upload",
        ours: "Processed locally in browser (0 MB video stored)",
        theirs: "Uploaded to VEED cloud servers",
      },
      {
        aspect: "Translation",
        ours: "Not shipped yet (Coming soon)",
        theirs: "Available on paid tiers",
      },
    ],
  },
  {
    slug: "kapwing",
    competitor: "Kapwing",
    competitorUrl: "https://www.kapwing.com/",
    reviewedOn: "22 December 2026",
    summary:
      "Kapwing is a collaborative cloud media studio for teams. KapnCut targets fast single-creator browser captioning with Indian language transliteration and zero account friction.",
    chooseOursIf: [
      "You want instant browser access without creating a team workspace.",
      "You want Telugu, Hindi, and Tamil Roman/Mixed script accuracy.",
    ],
    chooseTheirsIf: [
      "You need real-time multiplayer team editing and cloud media storage.",
    ],
    rows: [
      {
        aspect: "Team collaboration",
        ours: "Single-user browser workspace today",
        theirs: "Real-time shared cloud workspace",
      },
      {
        aspect: "Video privacy",
        ours: "Source video stays in browser memory",
        theirs: "Cloud-hosted workspace assets",
      },
      {
        aspect: "Audio extraction",
        ours: "16 kHz mono WAV via FFmpeg.wasm WORKERFS",
        theirs: "Cloud-side transcoding",
      },
    ],
  },
];

export function findComparisonBySlug(slug: string): ComparisonPageData | undefined {
  return COMPARISONS.find((c) => c.slug === slug);
}
