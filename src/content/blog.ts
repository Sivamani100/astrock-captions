export type BlogCategory =
  | "Guides"
  | "Telugu & Indic"
  | "Workflow";

export type BlogCluster =
  | "Browser Privacy"
  | "Indic & Bilingual Captions"
  | "Subtitle Formats & Editing";

export type BlogPost = {
  slug: string;
  title: string;
  category: BlogCategory;
  cluster: BlogCluster;
  tags: string[];
  authorName: string;
  authorSlug: string;
  status: "published";
  publishedAt: string;
  readTime: string;
  excerpt: string;
  sections: ReadonlyArray<{ heading: string; paragraphs: string[] }>;
};

export const BLOG_AUTHORS = [
  {
    slug: "kaptions-team",
    name: "Kaptions Team",
    role: "Product & Creator Guides · Kaptions.in",
    bio: "Writes clear, practical guides on browser-based captioning, Indic scripts, and subtitle workflows for Kaptions.in.",
  },
] as const;

export const BLOG_POSTS: readonly BlogPost[] = [
  {
    slug: "why-we-keep-your-video-in-the-browser",
    title: "Why Your Video Stays in Your Browser on Kaptions.in",
    category: "Guides",
    cluster: "Browser Privacy",
    tags: ["privacy", "browser-only", "free"],
    authorName: "Kaptions Team",
    authorSlug: "kaptions-team",
    status: "published",
    publishedAt: "29 December 2026",
    readTime: "2 min read",
    excerpt:
      "No cloud saving, no sign-up walls, and no waiting for huge video files to upload — see why Kaptions keeps your media and drafts in your browser.",
    sections: [
      {
        heading: "1. Your videos stay on your device",
        paragraphs: [
          "Traditional caption editors make you sign up and upload your entire video to a cloud account before you can even preview a single word. Kaptions works directly in your browser tab so your raw video stays on your computer or phone.",
        ],
      },
      {
        heading: "2. Saved locally, completely free",
        paragraphs: [
          "When you save a project draft in Kaptions Studio, it stays in your browser's local storage — never in a cloud database. Everything is free with no pricing tiers, no watermarks, and no account needed.",
        ],
      },
    ],
  },
  {
    slug: "roman-vs-mixed-vs-native-telugu-hindi-captions",
    title: "Roman vs Mixed vs Native Captions for Telugu, Hindi & Tamil Creators",
    category: "Telugu & Indic",
    cluster: "Indic & Bilingual Captions",
    tags: ["telugu", "hindi", "tamil"],
    authorName: "Kaptions Team",
    authorSlug: "kaptions-team",
    status: "published",
    publishedAt: "29 December 2026",
    readTime: "3 min read",
    excerpt:
      "When to choose Roman, Mixed, or Native script inside Kaptions Studio — plus how custom words keep names spelled right.",
    sections: [
      {
        heading: "1. Roman mode for Reels & Shorts",
        paragraphs: [
          "Roman mode writes spoken Telugu, Hindi, or Tamil naturally using English letters ('Ee video lo', 'Aaj hum dekhenge'). Viewers scrolling fast on mobile can read every word effortlessly.",
        ],
      },
      {
        heading: "2. Mixed mode for tutorials & podcasts",
        paragraphs: [
          "Mixed mode keeps Indian regional speech in native script while leaving English words in English characters so bilingual explanations look natural.",
        ],
      },
      {
        heading: "3. Custom words for names and brands",
        paragraphs: [
          "Before generating captions, add creator names, cities, or brand terms in Custom words so they appear with accurate spelling right away.",
        ],
      },
    ],
  },
  {
    slug: "srt-vs-webvtt-complete-format-comparison",
    title: "SRT vs WebVTT (.vtt): Which Subtitle Format Should You Export?",
    category: "Workflow",
    cluster: "Subtitle Formats & Editing",
    tags: ["srt", "vtt", "tools"],
    authorName: "Kaptions Team",
    authorSlug: "kaptions-team",
    status: "published",
    publishedAt: "29 December 2026",
    readTime: "2 min read",
    excerpt:
      "How to pick between MP4 video, SRT subtitles, WebVTT tracks, and plain text transcripts in Kaptions Studio.",
    sections: [
      {
        heading: "1. When to download MP4, SRT, or VTT",
        paragraphs: [
          "Choose MP4 Video when you want your styled captions already baked into the video ready for Instagram, YouTube Shorts, or WhatsApp. Choose .srt for Premiere Pro, DaVinci Resolve, CapCut, and YouTube Studio, or .vtt for web players and online courses.",
        ],
      },
      {
        heading: "2. Convert anytime in your browser",
        paragraphs: [
          "Already have a subtitle file? Use our free tools at /tools to convert SRT to VTT, VTT to SRT, shift timings, or export a clean text script.",
        ],
      },
    ],
  },
  {
    slug: "9-16-safe-zones-for-reels-and-youtube-shorts",
    title: "Keeping Captions Clear of App Buttons on Vertical Shorts & Reels",
    category: "Guides",
    cluster: "Browser Privacy",
    tags: ["reels", "shorts", "safe-zone"],
    authorName: "Kaptions Team",
    authorSlug: "kaptions-team",
    status: "published",
    publishedAt: "29 December 2026",
    readTime: "2 min read",
    excerpt:
      "Simple placement tips inside Kaptions Studio so your captions never sit behind descriptions, handles, or like buttons.",
    sections: [
      {
        heading: "1. Leave room at the bottom",
        paragraphs: [
          "Short-form apps place video titles, captions, and audio labels along the bottom edge and action icons on the right. Drag the Vertical position slider up slightly in Text Style so your words stay clearly visible.",
        ],
      },
      {
        heading: "2. Keep lines punchy",
        paragraphs: [
          "Set Words per line to 3 or 4 in Captions Settings so captions stay centered in one or two crisp lines.",
        ],
      },
    ],
  },
  {
    slug: "editing-words-without-breaking-word-timestamps",
    title: "Fix Spelling Mistakes in Captions Without Losing Audio Sync",
    category: "Workflow",
    cluster: "Subtitle Formats & Editing",
    tags: ["editing", "captions", "workflow"],
    authorName: "Kaptions Team",
    authorSlug: "kaptions-team",
    status: "published",
    publishedAt: "29 December 2026",
    readTime: "2 min read",
    excerpt:
      "Click any caption line in Kaptions Studio to fix typos, split lines, or merge phrases while keeping every word synced to your voice.",
    sections: [
      {
        heading: "1. Edit directly inline",
        paragraphs: [
          "Click any sentence in the Captions panel to edit words right away. Every word keeps its original spoken timing so surrounding captions never drift out of sync.",
        ],
      },
      {
        heading: "2. Split and merge lines anytime",
        paragraphs: [
          "Use the scissors button to split a line between words or merge adjacent lines together — your custom breaks stay intact even when you switch caption templates.",
        ],
      },
    ],
  },
  {
    slug: "extracting-clean-transcripts-from-srt-subtitles",
    title: "How to Turn Subtitle Files Into a Clean Text Script (.txt)",
    category: "Workflow",
    cluster: "Subtitle Formats & Editing",
    tags: ["srt", "vtt", "tools"],
    authorName: "Kaptions Team",
    authorSlug: "kaptions-team",
    status: "published",
    publishedAt: "29 December 2026",
    readTime: "2 min read",
    excerpt:
      "Remove subtitle numbers and timecodes in one click for video descriptions, blog notes, or scripts.",
    sections: [
      {
        heading: "1. Instant text extraction in your browser",
        paragraphs: [
          "Open /tools/srt-to-txt, paste or load your .srt file, and download a clean .txt script right away — completely free in your browser.",
        ],
      },
    ],
  },
];

export function findBlogPostBySlug(slug: string): BlogPost | undefined {
  return BLOG_POSTS.find((p) => p.slug === slug);
}

export function slugifyCategory(category: string): string {
  return category
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");
}

export function getAllBlogCategories(): string[] {
  return [...new Set(BLOG_POSTS.map((p) => p.category))];
}

export function findBlogCategoryBySlug(slug: string): string | undefined {
  return getAllBlogCategories().find((cat) => slugifyCategory(cat) === slug);
}

export function getAllBlogTags(): string[] {
  return [...new Set(BLOG_POSTS.flatMap((p) => p.tags))].sort();
}

export function findAuthorBySlug(slug: string) {
  return BLOG_AUTHORS.find((a) => a.slug === slug);
}
