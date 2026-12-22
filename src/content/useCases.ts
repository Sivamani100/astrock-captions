export type UseCaseItem = {
  slug: string;
  title: string;
  badge: string;
  headline: string;
  summary: string;
  recommendedMode: string;
  recommendedStyle: string;
  workflowSteps: string[];
  tips: string[];
};

export const USE_CASES: readonly UseCaseItem[] = [
  {
    slug: "youtube-shorts",
    title: "YouTube Shorts",
    badge: "9:16 Vertical",
    headline: "Word-timed captions tuned for 9:16 YouTube Shorts.",
    summary:
      "Handle vertical 1080×1920 and rotated smartphone MP4/MOV clips directly in the browser, highlight active words in yellow, and export clean SRT or WebVTT.",
    recommendedMode: "Roman (translit) or Mixed (codemix)",
    recommendedStyle: "Pop (1.15× over 120 ms) at 72–80% vertical position",
    workflowSteps: [
      "Upload your 9:16 vertical MP4 or MOV clip (up to 500 MB / 10 min).",
      "Select Telugu, Hindi, Tamil, or Auto and add brand/channel keyterms.",
      "Review active word highlights in real time, then export UTF-8 .srt or .vtt.",
    ],
    tips: [
      "Set Vertical Position around 74–80% so captions sit above YouTube Shorts' bottom channel overlay.",
      "Use Max Words = 3 or 4 and Max Chars = 22 for fast mobile reading.",
    ],
  },
  {
    slug: "instagram-reels",
    title: "Instagram Reels",
    badge: "Bilingual Creators",
    headline: "Roman and Mixed captions built for Telugu, Hindi & Tamil Reels.",
    summary:
      "Creators mixing English tech, fitness, or business terms with Indian languages get readable Romanized or code-mixed captions without manual retyping.",
    recommendedMode: "Roman (translit) with custom Keyterms",
    recommendedStyle: "Highlight or Pop with 5.5–6.5% font size",
    workflowSteps: [
      "Add product names, handles, or slang into Keyterms before uploading.",
      "Fix any spelling inline in the Caption Editor while preserving word timing.",
      "Split or merge lines visually, then export .srt or .vtt for your NLE.",
    ],
    tips: [
      "Use Keyterms (up to 50 phrases, 64 chars each) for creator handles and brand names.",
      "Keep Max Duration at 3 s so fast cuts switch captions cleanly.",
    ],
  },
  {
    slug: "podcasts",
    title: "Podcasts & Clips",
    badge: "Up to 10 Min",
    headline: "Zero-drift captions for 5–10 minute podcast clips.",
    summary:
      "Sample-count chunk offsets and RMS pause splitting keep captions locked to speech from minute one to minute ten without cumulative drift.",
    recommendedMode: "Mixed (codemix) or English (en-IN)",
    recommendedStyle: "Highlight at 82% vertical position",
    workflowSteps: [
      "Drop a 5–10 minute podcast video clip into /studio.",
      "Inspect pause-split audio chunks in the expandable chunk list if needed.",
      "Click any caption timestamp to jump directly to a quote and edit inline.",
    ],
    tips: [
      "Pause-aware chunking cuts between sentences inside the 20–28 s window so words at chunk boundaries aren't sliced.",
      "Export both .srt (for Premiere/Resolve) and .vtt (for web video players).",
    ],
  },
  {
    slug: "courses",
    title: "Courses & Tutorials",
    badge: "Educators",
    headline: "Accessible SRT and WebVTT subtitles for lessons and walkthroughs.",
    summary:
      "Turn coding tutorials, lectures, and screen recordings into clean UTF-8 WebVTT and SRT tracks for LMS players and YouTube chapters.",
    recommendedMode: "Mixed (codemix) or Native (transcribe)",
    recommendedStyle: "Clean (white text, dark outline) at 84% bottom margin",
    workflowSteps: [
      "Add library names, formulas, or course terms to Keyterms.",
      "Generate captions and adjust Max Words to 6–8 for calm reading speed.",
      "Export .vtt for HTML5/LMS players or .srt for desktop editors.",
    ],
    tips: [
      "Use Clean preset with Max Words 6 and Max Chars 36 for multi-word instructional phrases.",
      "Use the Subtitle Time Shifter tool if you trim an intro bumper later.",
    ],
  },
  {
    slug: "marketing-teams",
    title: "Marketing Teams",
    badge: "Privacy-First",
    headline: "Keep unreleased campaign videos inside your browser.",
    summary:
      "Product launch videos and client footage never upload to a third-party media bucket—only transient audio chunks go to speech-to-text.",
    recommendedMode: "English (en-IN) or Mixed (codemix)",
    recommendedStyle: "Highlight or Clean matching brand placement",
    workflowSteps: [
      "Process unreleased MP4/MOV drafts directly on the editor's workstation.",
      "Lock product terminology using up to 50 keyterms.",
      "Save caption drafts locally in /app and export clean .srt/.vtt subtitles.",
    ],
    tips: [
      "Verify full data flow anytime on our /security and /processors pages.",
      "Review caption edits without waiting on cloud video re-encoding queues.",
    ],
  },
];

export function findUseCaseBySlug(slug: string): UseCaseItem | undefined {
  return USE_CASES.find((u) => u.slug === slug);
}
