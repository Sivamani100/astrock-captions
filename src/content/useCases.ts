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
    badge: "Vertical Video",
    headline: "Word-timed captions tuned for YouTube Shorts.",
    summary:
      "Handle vertical smartphone clips directly in your browser, highlight each spoken word clearly, and export clean MP4 videos or subtitles for free.",
    recommendedMode: "Roman or Mixed script",
    recommendedStyle: "Pop or Highlight placed safely above bottom buttons",
    workflowSteps: [
      "Drop your vertical MP4 or MOV clip into Kaptions Studio.",
      "Pick Telugu, Hindi, Tamil, English, or Auto and add any channel names.",
      "Review the live preview, pick a template, and export MP4 or SRT with no watermark.",
    ],
    tips: [
      "Adjust Vertical Position in Text Style so captions sit comfortably above YouTube Shorts titles and buttons.",
      "Keep 3 or 4 words per line for comfortable, punchy mobile reading.",
    ],
  },
  {
    slug: "instagram-reels",
    title: "Instagram Reels",
    badge: "Bilingual Creators",
    headline: "Roman and Mixed captions built for Telugu, Hindi & Tamil Reels.",
    summary:
      "Creators mixing English terms with Indian languages get readable captions without manual retyping — completely free with no watermarks.",
    recommendedMode: "Roman with custom words",
    recommendedStyle: "Highlight or Pop with bold readable typography",
    workflowSteps: [
      "Add product names, handles, or slang into Custom words before uploading.",
      "Fix any spelling inline in the Caption Editor while preserving word timing.",
      "Pick from 120 styles and download your captioned MP4 or subtitle file.",
    ],
    tips: [
      "Use Custom words for creator handles and brand names.",
      "Preview in vertical layout right inside Studio before exporting.",
    ],
  },
  {
    slug: "podcasts",
    title: "Podcasts & Long Clips",
    badge: "Any Length",
    headline: "Smooth, synced captions for longer podcast episodes and clips.",
    summary:
      "Drop full interviews or long highlights with zero duration limits, edit lines inline, and export clean videos or subtitles right in your browser.",
    recommendedMode: "Mixed or English",
    recommendedStyle: "Clean or Highlight centered near the lower third",
    workflowSteps: [
      "Drop your podcast video directly into Studio — no file size or time limits.",
      "Click any timestamp in the editor to jump straight to that quote.",
      "Export captioned MP4 video, SRT, WebVTT, or a plain text transcript.",
    ],
    tips: [
      "Export Plain Script (.txt) anytime for show notes and video descriptions.",
      "Use Silence Finder to spot long pauses cleanly.",
    ],
  },
  {
    slug: "courses",
    title: "Courses & Tutorials",
    badge: "Educators",
    headline: "Clear SRT and WebVTT subtitles for lessons and walkthroughs.",
    summary:
      "Turn coding tutorials, lectures, and screen recordings into clean subtitle tracks or captioned videos for students.",
    recommendedMode: "Mixed or Native",
    recommendedStyle: "Clean white text with dark outline near the bottom",
    workflowSteps: [
      "Add topic terms or course names into Custom words.",
      "Generate captions and choose a wider line layout for calm reading speed.",
      "Download WebVTT for web players or SRT for desktop editors.",
    ],
    tips: [
      "Choose Clean style with 6 words per line for clear instructional reading.",
      "Use the Subtitle Time Shifter tool if you trim an intro later.",
    ],
  },
  {
    slug: "marketing-teams",
    title: "Privacy-First Teams",
    badge: "Browser Only",
    headline: "Keep unreleased campaign videos strictly on your device.",
    summary:
      "Pre-launch clips and client videos stay in your browser with zero cloud saving and zero account login required.",
    recommendedMode: "English or Mixed",
    recommendedStyle: "Clean or Highlight matching brand colors",
    workflowSteps: [
      "Open Kaptions Studio directly on your computer — no sign-up needed.",
      "Add brand terminology under Custom words.",
      "Save drafts locally in your browser and export watermark-free videos or subtitles.",
    ],
    tips: [
      "Check our Privacy & Browser Safety page anytime to see how local browser processing works.",
      "Clear saved browser drafts with one click whenever a campaign wraps.",
    ],
  },
];

export function findUseCaseBySlug(slug: string): UseCaseItem | undefined {
  return USE_CASES.find((u) => u.slug === slug);
}
