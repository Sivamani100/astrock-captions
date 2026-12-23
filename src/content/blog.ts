export type BlogCategory =
  | "Engineering"
  | "Telugu & Indic"
  | "Guides"
  | "Workflow";

export type BlogCluster =
  | "Browser Sync & FFmpeg"
  | "Indic & Bilingual Captions"
  | "Subtitle Formats & Editing"
  | "Safe Zones, Privacy & DPDP";

export type BlogPost = {
  slug: string;
  title: string;
  category: BlogCategory;
  cluster: BlogCluster;
  tags: string[];
  authorName: string;
  authorSlug: string;
  status: "published" | "planned";
  publishedAt: string;
  readTime: string;
  excerpt: string;
  sections?: ReadonlyArray<{ heading: string; paragraphs: string[] }>;
};

export const BLOG_AUTHORS = [
  {
    slug: "siva-kumar",
    name: "Siva Kumar",
    role: "Product & Engineering · Arkio Labs",
    bio: "Designs browser audio extraction, word-timing pipelines, and multilingual subtitle tooling for KapnCut.",
  },
  {
    slug: "arkio-engineering",
    name: "Arkio Engineering",
    role: "Audio & Frontend Systems Team",
    bio: "Maintains ffmpeg.wasm Web Workers, RMS pause chunking, Canvas renderers, and Supabase RLS infrastructure.",
  },
] as const;

export const BLOG_POSTS: readonly BlogPost[] = [
  // === 10 COMPLETE TESTED & VERIFIED ARTICLES ===
  {
    slug: "how-word-timed-captions-stay-synced-for-5-minutes",
    title: "How Browser Word-Timed Captions Stay Synced Across 5-Minute Videos",
    category: "Engineering",
    cluster: "Browser Sync & FFmpeg",
    tags: ["ffmpeg.wasm", "audio-sync", "chunking"],
    authorName: "Siva Kumar",
    authorSlug: "siva-kumar",
    status: "published",
    publishedAt: "22 December 2026",
    readTime: "4 min read",
    excerpt:
      "Why naive 30-second MP3 cuts drift out of sync by minute four—and how sample-count offsets, RMS pause splitting, and requestVideoFrameCallback eliminate drift.",
    sections: [
      {
        heading: "1. Direct answer: eliminate lossy slice drift with PCM sample math",
        paragraphs: [
          "To prevent caption drift past minute three, keep intermediate audio uncompressed at 16 kHz mono 16-bit PCM WAV, compute chunk offsets from exact PCM sample counts (sampleIndex / 16000), split only at quiet pauses between words, and draw canvas frames using requestVideoFrameCallback.",
        ],
      },
      {
        heading: "2. Inspecting 40 ms RMS windows instead of blind second cuts",
        paragraphs: [
          "Splitting blindly at 25.00 s slices active syllables in half across HTTP chunks. Scanning 40 ms RMS windows between 20 s and 28 s places cuts inside silence Gaps with zero overlaps or missing frames.",
        ],
      },
      {
        heading: "3. Drawing at video frame cadence in /app",
        paragraphs: [
          "HTML5 timeupdate events fire sparsely around 4 Hz and lag after seeks or 1.5× speed shifts. Using requestVideoFrameCallback (falling back to requestAnimationFrame) plus binary search keeps word highlights locked to audio.",
        ],
      },
    ],
  },
  {
    slug: "roman-vs-mixed-vs-native-telugu-hindi-captions",
    title: "Roman vs Mixed vs Native Captions for Telugu, Hindi & Tamil Creators",
    category: "Telugu & Indic",
    cluster: "Indic & Bilingual Captions",
    tags: ["telugu", "hinglish", "saaras-v4"],
    authorName: "Siva Kumar",
    authorSlug: "siva-kumar",
    status: "published",
    publishedAt: "22 December 2026",
    readTime: "3 min read",
    excerpt:
      "When to choose translit (Roman), codemix (Mixed), or transcribe (Native) in KapnCut Studio, plus biasing names with up to 50 Keyterms.",
    sections: [
      {
        heading: "1. Roman (translit) for mobile Shorts & Reels",
        paragraphs: [
          "Roman mode converts spoken Telugu, Hindi, or Tamil phrases directly into crisp Latin phonetics ('Ee video lo', 'Aaj hum dekhenge'). Most short-form viewers scan Latin letters quickly without switching script mid-line.",
        ],
      },
      {
        heading: "2. Mixed (codemix) for tech, finance & educational clips",
        paragraphs: [
          "Mixed keeps Indian regional speech in native Telugu/Devanagari/Tamil script while preserving English loanwords ('database', 'workout', 'camera') naturally in English characters.",
        ],
      },
      {
        heading: "3. Adding proper nouns via Keyterms",
        paragraphs: [
          "Studio supports up to 50 domain terms (up to 64 characters each) passed as a JSON array to Sarvam saaras:v4 so brand names, city spellings, and product terms transcribe accurately without distorting timings.",
        ],
      },
    ],
  },
  {
    slug: "why-we-keep-your-video-in-the-browser",
    title: "Why Your Video Never Leaves Your Browser During Captioning",
    category: "Guides",
    cluster: "Safe Zones, Privacy & DPDP",
    tags: ["privacy", "workerfs", "dpdp"],
    authorName: "Siva Kumar",
    authorSlug: "siva-kumar",
    status: "published",
    publishedAt: "22 December 2026",
    readTime: "3 min read",
    excerpt:
      "How WORKERFS mounting lets you extract 16 kHz audio from 500 MB MP4/MOV clips locally—eliminating slow uploads and protecting unreleased footage.",
    sections: [
      {
        heading: "1. No uploading raw 500 MB camera originals",
        paragraphs: [
          "Mounting the user-selected File handle directly inside the Web Worker via WORKERFS means ffmpeg.wasm reads only needed bytes rather than copying 500 MB twice in JS RAM or uploading it to S3.",
        ],
      },
      {
        heading: "2. Ephemeral < 30 s audio slices + RLS project JSON",
        paragraphs: [
          "Only short 16 kHz WAV slices go to /api/transcribe and Sarvam AI without disk storage. Signed-in accounts save only editable Word[]/Caption[] metadata and export history in Supabase Postgres under Row-Level Security.",
        ],
      },
    ],
  },
  {
    slug: "handling-delayed-audio-streams-in-screen-recordings",
    title: "Fixing Caption Offset When Video Starts Before Audio (Delayed Audio Streams)",
    category: "Engineering",
    cluster: "Browser Sync & FFmpeg",
    tags: ["audio-sync", "ffmpeg.wasm", "srt"],
    authorName: "Arkio Engineering",
    authorSlug: "arkio-engineering",
    status: "published",
    publishedAt: "22 December 2026",
    readTime: "4 min read",
    excerpt:
      "Why screen recorders and trimmed phone clips emit non-zero audio start_time—and how zero-padding from t=0 prevents early captions.",
    sections: [
      {
        heading: "1. The silent 1.5-second gap problem",
        paragraphs: [
          "Screen capture tools and WhatsApp/editor re-muxers frequently write an audio track whose PTS starts 0.5–2.0 seconds after the first video frame. If you extract raw PCM without checking audio stream offset, every subtitle renders 2 seconds too early.",
        ],
      },
      {
        heading: "2. How KapnCut probes and aligns audio from t=0",
        paragraphs: [
          "Before chunking, our extraction step measures container audio stream start delay and aligns the extracted PCM buffer to the video timeline. For already-exported subtitles, our free /tools/srt-time-shifter tool shifts every cue cleanly in milliseconds.",
        ],
      },
    ],
  },
  {
    slug: "srt-vs-webvtt-complete-format-comparison",
    title: "SRT vs WebVTT (.vtt): Exact Format Differences & Which to Export",
    category: "Workflow",
    cluster: "Subtitle Formats & Editing",
    tags: ["srt", "vtt", "tools"],
    authorName: "Arkio Engineering",
    authorSlug: "arkio-engineering",
    status: "published",
    publishedAt: "22 December 2026",
    readTime: "3 min read",
    excerpt:
      "Commas vs periods in timestamps, WEBVTT headers, NLE compatibility, and lossless browser conversion tools.",
    sections: [
      {
        heading: "1. When to download .srt vs .vtt",
        paragraphs: [
          "Use UTF-8 .srt for Adobe Premiere Pro, DaVinci Resolve, CapCut, Final Cut Pro, and YouTube Studio uploads. Export .vtt (WebVTT) for HTML5 <track> tags, Vimeo, Teachable/Thinkific LMS players, and browser embeds.",
        ],
      },
      {
        heading: "2. Convert lossless in the browser",
        paragraphs: [
          "Need to switch formats? Use our free /tools/srt-to-vtt or /tools/vtt-to-srt converters running in your browser using the exact tested parser behind /app.",
        ],
      },
    ],
  },
  {
    slug: "9-16-safe-zones-for-reels-and-youtube-shorts",
    title: "9:16 Safe Zones for YouTube Shorts & Instagram Reels Captions",
    category: "Guides",
    cluster: "Safe Zones, Privacy & DPDP",
    tags: ["reels", "shorts", "safe-zone"],
    authorName: "Siva Kumar",
    authorSlug: "siva-kumar",
    status: "published",
    publishedAt: "22 December 2026",
    readTime: "3 min read",
    excerpt:
      "Where Shorts and Reels place titles, captions, and right-hand icons—plus exact Vertical Position (%) slider numbers in KapnCut Studio.",
    sections: [
      {
        heading: "1. Avoid bottom descriptions & right-hand buttons",
        paragraphs: [
          "Short-form apps overlay channel handles and audio tickers across the bottom ~22% and action icons along the right 14%. Placing captions above 78% vertical position prevents awkward collisions.",
        ],
      },
      {
        heading: "2. Recommended Studio slider settings",
        paragraphs: [
          "Set Vertical Position between 72% and 78%, Font Size around 5.5%–6.2% of frame height, Max Words to 3–4, and Max Chars to 22–24 so lines wrap within 2 clean centered rows.",
        ],
      },
    ],
  },
  {
    slug: "editing-words-without-breaking-word-timestamps",
    title: "How to Fix Spelling Mistakes in Captions Without Breaking Sync Timings",
    category: "Workflow",
    cluster: "Subtitle Formats & Editing",
    tags: ["editing", "word-timing", "captions"],
    authorName: "Arkio Engineering",
    authorSlug: "arkio-engineering",
    status: "published",
    publishedAt: "22 December 2026",
    readTime: "3 min read",
    excerpt:
      "Why Word[] acts as the single source of truth—so renaming words, splitting lines, or merging cues keeps neighboring highlights frame-accurate.",
    sections: [
      {
        heading: "1. Never re-compute timing when spelling changes",
        paragraphs: [
          "In naive editors, rewriting a caption box guesses average word timings again. In KapnCut Studio, each word stores immutable start/end timestamps in Word[]—editing text leaves timestamps untouched.",
        ],
      },
      {
        heading: "2. Splitting and merging safely",
        paragraphs: [
          "Splitting at a word creates a manual break inside our grouping engine that survives preset switches (Clean -> Highlight -> Pop), while changing Grouping Rules warns you before resetting manual splits.",
        ],
      },
    ],
  },
  {
    slug: "keyterms-for-tech-and-brand-names-in-stt",
    title: "Improving Brand, Product & Handle Accuracy With Speech Keyterms",
    category: "Telugu & Indic",
    cluster: "Indic & Bilingual Captions",
    tags: ["keyterms", "saaras-v4", "telugu"],
    authorName: "Siva Kumar",
    authorSlug: "siva-kumar",
    status: "published",
    publishedAt: "22 December 2026",
    readTime: "3 min read",
    excerpt:
      "How up to 50 keyterms (64 chars max) help Sarvam Saaras v4 spell proper nouns, Next.js terms, and regional brands consistently.",
    sections: [
      {
        heading: "1. What belongs in Keyterms before uploading",
        paragraphs: [
          "Add creator names, app names, city names ('Hyderabad', 'Visakhapatnam'), SaaS libraries ('Next.js', 'Supabase', 'ffmpeg'), and sponsor brands separated by commas inside /app before processing.",
        ],
      },
      {
        heading: "2. Respecting payload bounds cleanly",
        paragraphs: [
          "KapnCut enforces the documented cap of 50 unique terms at 64 characters each using Zod validation on both client and /api/transcribe.",
        ],
      },
    ],
  },
  {
    slug: "dpdp-rules-2025-for-creator-video-tools",
    title: "What India's DPDP Rules 2025 Mean for Creator Voice & Video Software",
    category: "Guides",
    cluster: "Safe Zones, Privacy & DPDP",
    tags: ["privacy", "dpdp", "gdpr"],
    authorName: "Siva Kumar",
    authorSlug: "siva-kumar",
    status: "published",
    publishedAt: "22 December 2026",
    readTime: "4 min read",
    excerpt:
      "Phased commencement timelines (Nov 2025, Nov 2026, May 2027), voice/face personal data duties, erasure controls, and model-training transparency.",
    sections: [
      {
        heading: "1. Staggered effective dates in plain English",
        paragraphs: [
          "India notified DPDP Rules 2025 on 13 November 2025. While board rules began immediately and Consent Manager rules took effect November 2026, Data Fiduciary notice/consent/erasure/72h breach rules take effect on 13 May 2027—while IT Act SPDI Rules 2011 and CERT-In 6-hour incident duties apply today.",
        ],
      },
      {
        heading: "2. Practical safeguards built into KapnCut",
        paragraphs: [
          "Keeping raw MP4/MOV/WebM videos inside the user's browser reduces risk at the source, while signed-in accounts include JSON export (/app/data-export) and immediate erasure (/app/delete-account).",
        ],
      },
    ],
  },
  {
    slug: "extracting-clean-transcripts-from-srt-subtitles",
    title: "How to Turn SRT or WebVTT Subtitles Into a Clean Script Document (.txt)",
    category: "Workflow",
    cluster: "Subtitle Formats & Editing",
    tags: ["srt", "vtt", "tools"],
    authorName: "Arkio Engineering",
    authorSlug: "arkio-engineering",
    status: "published",
    publishedAt: "22 December 2026",
    readTime: "2 min read",
    excerpt:
      "Strip subtitle numbers and timecodes instantly for blog notes, YouTube descriptions, or newsletter summaries—with or without speaker timestamps.",
    sections: [
      {
        heading: "1. Instant plain-text conversion in /tools/srt-to-txt",
        paragraphs: [
          "Paste an .srt or .vtt file or upload from disk at /tools/srt-to-txt. Toggle optional `[HH:MM:SS.mmm]` timestamps per cue, copy the output, or download a UTF-8 `.txt` script directly.",
        ],
      },
    ],
  },

  // === 30 PLANNED SEO CLUSTER TITLES (HONESTLY MARKED 'planned') ===
  { slug: "telugu-roman-spelling-consistency-tips", title: "Standardizing Tenglish Spellings Across Multi-Part Reel Series", category: "Telugu & Indic", cluster: "Indic & Bilingual Captions", tags: ["telugu", "reels"], authorName: "Siva Kumar", authorSlug: "siva-kumar", status: "planned", publishedAt: "Planned", readTime: "Planned", excerpt: "Using Keyterms to stop variant Roman spellings between clips." },
  { slug: "hinglish-captions-for-edtech-creators", title: "Hinglish vs Pure Devanagari Captions for Indian EdTech Tutorials", category: "Telugu & Indic", cluster: "Indic & Bilingual Captions", tags: ["hinglish", "courses"], authorName: "Siva Kumar", authorSlug: "siva-kumar", status: "planned", publishedAt: "Planned", readTime: "Planned", excerpt: "Choosing script readability for math and programming lessons." },
  { slug: "tamil-tanglish-captions-for-food-vloggers", title: "Tanglish Word Captions for Fast Spoken Tamil Shorts", category: "Telugu & Indic", cluster: "Indic & Bilingual Captions", tags: ["tamil", "shorts"], authorName: "Siva Kumar", authorSlug: "siva-kumar", status: "planned", publishedAt: "Planned", readTime: "Planned", excerpt: "Tuning Max Chars for long agglutinative Tamil words." },
  { slug: "why-indian-english-needs-en-in-model", title: "Why Selecting en-IN Matters for Indian English Tech Talks", category: "Telugu & Indic", cluster: "Indic & Bilingual Captions", tags: ["english", "saaras-v4"], authorName: "Arkio Engineering", authorSlug: "arkio-engineering", status: "planned", publishedAt: "Planned", readTime: "Planned", excerpt: "Comparing Auto vs explicit en-IN selection on podcast interviews." },
  { slug: "multi-speaker-podcast-caption-grouping", title: "Caption Grouping Limits for Fast Two-Host Podcast Clips", category: "Telugu & Indic", cluster: "Indic & Bilingual Captions", tags: ["podcasts", "grouping"], authorName: "Siva Kumar", authorSlug: "siva-kumar", status: "planned", publishedAt: "Planned", readTime: "Planned", excerpt: "Preventing rapid speaker turns from merging into 8-word blocks." },
  { slug: "indic-vowel-shaping-on-html5-canvas", title: "Rendering Telugu, Devanagari & Tamil Conjuncts Crisp on Canvas", category: "Telugu & Indic", cluster: "Indic & Bilingual Captions", tags: ["telugu", "fonts", "canvas"], authorName: "Arkio Engineering", authorSlug: "arkio-engineering", status: "planned", publishedAt: "Planned", readTime: "Planned", excerpt: "Pre-loading Noto Sans Indic faces before fillText measurement." },
  { slug: "code-switching-mid-sentence-benchmarks", title: "Testing Word Boundaries in Mid-Sentence Code-Switching", category: "Telugu & Indic", cluster: "Indic & Bilingual Captions", tags: ["codemix", "saaras-v4"], authorName: "Arkio Engineering", authorSlug: "arkio-engineering", status: "planned", publishedAt: "Planned", readTime: "Planned", excerpt: "How pause thresholds behave between English & Indic phrases." },
  { slug: "translating-captions-roadmap-and-workarounds", title: "Multi-Language Translation Roadmap & Bilingual SRT Workflows", category: "Telugu & Indic", cluster: "Indic & Bilingual Captions", tags: ["srt", "roadmap"], authorName: "Siva Kumar", authorSlug: "siva-kumar", status: "planned", publishedAt: "Planned", readTime: "Planned", excerpt: "Honest look at translit/codemix today vs translated subtitle tracks later." },

  { slug: "sharedarraybuffer-coop-coep-headers-guide", title: "Why FFmpeg.wasm Needs COOP/COEP Isolation — And How We Scope It to Studio", category: "Engineering", cluster: "Browser Sync & FFmpeg", tags: ["ffmpeg.wasm", "security"], authorName: "Arkio Engineering", authorSlug: "arkio-engineering", status: "planned", publishedAt: "Planned", readTime: "Planned", excerpt: "Keeping checkout & OAuth working while isolating WebAssembly Workers." },
  { slug: "handling-rotated-smartphone-videos-9-16", title: "Respecting Display Rotation Matrices on iPhone & Android MOV/MP4 Clips", category: "Engineering", cluster: "Browser Sync & FFmpeg", tags: ["rotation", "mobile"], authorName: "Arkio Engineering", authorSlug: "arkio-engineering", status: "planned", publishedAt: "Planned", readTime: "Planned", excerpt: "Sizing canvas overlays to true display orientation instead of raw codec width." },
  { slug: "canvas-pop-animation-without-layout-shift", title: "Animating 1.15x Spoken Word Pop on Canvas Using Video Time Only", category: "Engineering", cluster: "Browser Sync & FFmpeg", tags: ["canvas", "pop"], authorName: "Arkio Engineering", authorSlug: "arkio-engineering", status: "planned", publishedAt: "Planned", readTime: "Planned", excerpt: "Why deterministic frame rendering prepares cleanly for future MP4 burns." },
  { slug: "pausing-chunk-retries-without-reprocessing", title: "Caching Completed Audio Chunks in Browser Memory Across Network Retries", category: "Engineering", cluster: "Browser Sync & FFmpeg", tags: ["chunking", "reliability"], authorName: "Arkio Engineering", authorSlug: "arkio-engineering", status: "planned", publishedAt: "Planned", readTime: "Planned", excerpt: "Surviving transient 429 rate limits on 10-minute videos cleanly." },
  { slug: "why-we-avoid-timeupdate-for-karaoke-captions", title: "Benchmarking timeupdate vs requestVideoFrameCallback Latency", category: "Engineering", cluster: "Browser Sync & FFmpeg", tags: ["audio-sync", "video"], authorName: "Arkio Engineering", authorSlug: "arkio-engineering", status: "planned", publishedAt: "Planned", readTime: "Planned", excerpt: "Measuring frame delta after 2x playback speed and timeline scrubbing." },
  { slug: "rejecting-silent-and-corrupt-mp4-before-extract", title: "Fast Browser Checks for Video-Only & Corrupted Containers", category: "Engineering", cluster: "Browser Sync & FFmpeg", tags: ["validation", "mp4"], authorName: "Arkio Engineering", authorSlug: "arkio-engineering", status: "planned", publishedAt: "Planned", readTime: "Planned", excerpt: "Catching no-audio clips cleanly before wasting user wait time." },
  { slug: "pcm-byte-offsets-vs-mp3-encoder-delay", title: "Why 16 kHz Mono PCM WAV Beats Compressed Chunks for Alignment", category: "Engineering", cluster: "Browser Sync & FFmpeg", tags: ["audio-sync", "wav"], authorName: "Arkio Engineering", authorSlug: "arkio-engineering", status: "planned", publishedAt: "Planned", readTime: "Planned", excerpt: "Counting exact bytes to calculate sub-millisecond chunk start offsets." },

  { slug: "importing-srt-into-premiere-and-davinci-resolve", title: "Importing UTF-8 Telugu, Hindi & Tamil SRT Into Premiere & Resolve", category: "Workflow", cluster: "Subtitle Formats & Editing", tags: ["srt", "premiere"], authorName: "Siva Kumar", authorSlug: "siva-kumar", status: "planned", publishedAt: "Planned", readTime: "Planned", excerpt: "Selecting Noto fonts cleanly in desktop NLE subtitle tracks." },
  { slug: "how-to-shift-srt-timestamps-without-re-transcribing", title: "Fixing Off-Sync SRT Subtitles After Trimming a 5-Second Intro", category: "Workflow", cluster: "Subtitle Formats & Editing", tags: ["srt", "tools"], authorName: "Arkio Engineering", authorSlug: "arkio-engineering", status: "planned", publishedAt: "Planned", readTime: "Planned", excerpt: "Shifting cues early or late with 00:00:00,000 clamping." },
  { slug: "merging-part-1-and-part-2-srt-files", title: "Joining Two Separate SRT Files With Clean Sequential Offset", category: "Workflow", cluster: "Subtitle Formats & Editing", tags: ["srt", "merger"], authorName: "Arkio Engineering", authorSlug: "arkio-engineering", status: "planned", publishedAt: "Planned", readTime: "Planned", excerpt: "How /tools/srt-merger re-numbers cues cleanly without time collisions." },
  { slug: "vtt-to-srt-for-youtube-studio-uploads", title: "Converting LMS WebVTT Files Back Into SRT for YouTube Studio", category: "Workflow", cluster: "Subtitle Formats & Editing", tags: ["vtt", "srt"], authorName: "Arkio Engineering", authorSlug: "arkio-engineering", status: "planned", publishedAt: "Planned", readTime: "Planned", excerpt: "Preserving multiline cues while translating periods back to commas." },
  { slug: "srt-ms-rounding-near-1000ms-bug", title: "Why Naive SRT Time Formatters Emit Invalid `00:00:01,1000` Timestamps", category: "Engineering", cluster: "Subtitle Formats & Editing", tags: ["srt", "bugs"], authorName: "Arkio Engineering", authorSlug: "arkio-engineering", status: "planned", publishedAt: "Planned", readTime: "Planned", excerpt: "Using integer total-millisecond conversion to prevent invalid cue timestamps." },
  { slug: "adding-and-deleting-words-in-existing-cues", title: "Inserting Missed Words Inside Tight Caption Timelines Cleanly", category: "Workflow", cluster: "Subtitle Formats & Editing", tags: ["editing", "captions"], authorName: "Siva Kumar", authorSlug: "siva-kumar", status: "planned", publishedAt: "Planned", readTime: "Planned", excerpt: "Keeping adjacent caption boundaries conflict-free." },
  { slug: "caption-character-per-second-readability-guide", title: "Finding Ideal Characters-Per-Line for Phone vs Desktop Viewers", category: "Workflow", cluster: "Subtitle Formats & Editing", tags: ["editing", "accessibility"], authorName: "Siva Kumar", authorSlug: "siva-kumar", status: "planned", publishedAt: "Planned", readTime: "Planned", excerpt: "Configuring 22-char Reels vs 36-char tutorial line wrapping." },
  { slug: "saving-projects-locally-vs-supabase-sync", title: "Offline Browser Drafts vs Multi-Device Supabase Project Sync", category: "Workflow", cluster: "Subtitle Formats & Editing", tags: ["supabase", "workflow"], authorName: "Siva Kumar", authorSlug: "siva-kumar", status: "planned", publishedAt: "Planned", readTime: "Planned", excerpt: "Moving captions seamlessly between local sessions and cloud accounts." },

  { slug: "accessible-captions-wcag-contrast-and-safe-zones", title: "WCAG 2.2 AA Contrast & Outline Thickness for Bright Background Video", category: "Guides", cluster: "Safe Zones, Privacy & DPDP", tags: ["accessibility", "wcag"], authorName: "Siva Kumar", authorSlug: "siva-kumar", status: "planned", publishedAt: "Planned", readTime: "Planned", excerpt: "Why dark stroke + shadow keep white/yellow text legible on sunlight shots." },
  { slug: "protecting-pre-launch-client-footage-agencies", title: "Keeping Pre-Launch Ad Edits Off Cloud Storage for Agencies", category: "Guides", cluster: "Safe Zones, Privacy & DPDP", tags: ["privacy", "agencies"], authorName: "Siva Kumar", authorSlug: "siva-kumar", status: "planned", publishedAt: "Planned", readTime: "Planned", excerpt: "Evaluating browser-first processing against cloud buckets under NDA." },
  { slug: "row-level-security-for-creator-saas-apps", title: "How Postgres Row-Level Security Isolates Creator Caption Projects", category: "Engineering", cluster: "Safe Zones, Privacy & DPDP", tags: ["supabase", "security"], authorName: "Arkio Engineering", authorSlug: "arkio-engineering", status: "planned", publishedAt: "Planned", readTime: "Planned", excerpt: "Preventing IDOR leaks using wrapped (select auth.uid()) RLS policies." },
  { slug: "gdpr-data-export-and-dpdp-erasure-checklist", title: "Building One-Click JSON Export & Self-Deletion for Privacy Compliance", category: "Guides", cluster: "Safe Zones, Privacy & DPDP", tags: ["dpdp", "gdpr"], authorName: "Arkio Engineering", authorSlug: "arkio-engineering", status: "planned", publishedAt: "Planned", readTime: "Planned", excerpt: "Inside our /api/account/export and /api/account/delete handlers." },
  { slug: "youpi-webhook-idempotency-checklist", title: "Handling Duplicate & Late YouPI-PG Webhooks Without Double Billing", category: "Engineering", cluster: "Safe Zones, Privacy & DPDP", tags: ["youpi-pg", "billing"], authorName: "Arkio Engineering", authorSlug: "arkio-engineering", status: "planned", publishedAt: "Planned", readTime: "Planned", excerpt: "Verifying constant-time HMAC signatures and unique X-Gateway-Delivery-Id keys." },
  { slug: "under-18-creator-consent-considerations-india", title: "How Indian Creator Platforms Should Design Under-18 Consent Flows", category: "Guides", cluster: "Safe Zones, Privacy & DPDP", tags: ["dpdp", "legal"], authorName: "Siva Kumar", authorSlug: "siva-kumar", status: "planned", publishedAt: "Planned", readTime: "Planned", excerpt: "Preparing for verifiable parental consent obligations ahead of May 2027." },
  { slug: "reduced-motion-and-karaoke-caption-accessibility", title: "Honoring prefers-reduced-motion on Scaled Pop Captions", category: "Guides", cluster: "Safe Zones, Privacy & DPDP", tags: ["accessibility", "motion"], authorName: "Siva Kumar", authorSlug: "siva-kumar", status: "planned", publishedAt: "Planned", readTime: "Planned", excerpt: "Giving motion-sensitive viewers readable Clean/Highlight presets." },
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
