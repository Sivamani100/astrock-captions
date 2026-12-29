export type QuestionGroup =
  | "How-To"
  | "Comparison"
  | "Free & Browser-Only"
  | "Languages & Scripts"
  | "Platforms"
  | "Subtitle Formats"
  | "Privacy"
  | "Troubleshooting";

export type AeoQuestion = {
  id: string;
  group: QuestionGroup;
  question: string;
  answer: string;
  href: string;
};

type SeedItem = [QuestionGroup, string, string, string];

const RAW_QUESTIONS: readonly SeedItem[] = [
  // How-To
  ["How-To", "How do I generate word-timed captions in Kaptions?", "Open Studio (/app) right in your browser, pick your language and Roman, Mixed, or Native script style, drop any MP4, MOV, or WebM video, edit words inline, and export a captioned MP4 video or SRT/VTT subtitles.", "/app"],
  ["How-To", "Do I need to install software or create an account?", "No installation and no sign-up are needed. Kaptions.in runs directly in your browser and opens Studio right away.", "/how-it-works"],
  ["How-To", "How do I add custom brand names or regional spellings?", "Enter any custom names, handles, or special words into the Custom words field before starting or inside Captions Settings.", "/features/auto-captions"],
  ["How-To", "How do I split or merge captions cleanly?", "Click the scissors icon on any caption line to split or remove individual words, or click the merge button to combine two adjacent lines.", "/features/editor"],
  ["How-To", "How do I jump straight to a spoken word to check timing?", "Click any caption timestamp in the editor panel or click directly on the timeline to jump the video player to that exact spot.", "/app"],
  ["How-To", "How do I change caption colors, fonts, and animations?", "Open the Templates or Text Style panel on the right side of Studio to pick from 120 styles, 36 fonts, custom hex colors, and 15 animations.", "/templates"],
  ["How-To", "How are projects saved in my browser?", "Every project loaded in Studio auto-saves in your browser's local storage so it appears under Saved Projects right away, even without clicking Save.", "/app"],
  ["How-To", "How do I convert SRT files into WebVTT or plain text?", "Open our free browser tools at /tools to convert between SRT and WebVTT, shift timings, edit cues, merge files, or extract plain text.", "/tools"],

  // Free & Browser-Only
  ["Free & Browser-Only", "How much does Kaptions cost?", "Kaptions is 100% free. There are no pricing plans, no subscriptions, no trials, and no hidden fees.", "/features"],
  ["Free & Browser-Only", "Are there any file size, video length, or project limits?", "No. There are no artificial file size caps, duration limits, or export quotas in Kaptions Studio.", "/app"],
  ["Free & Browser-Only", "Does Kaptions save my projects to a cloud account?", "No. There is no cloud saving or account system — your videos and saved drafts stay directly in your browser on your device.", "/security"],
  ["Free & Browser-Only", "Does Kaptions add watermarks to free exports?", "Never. Captioned MP4 videos, SRT files, WebVTT files, and transcripts exported from Kaptions are always completely watermark-free.", "/features/export"],

  // Comparison
  ["Comparison", "What makes Kaptions different from cloud caption websites?", "Kaptions is completely free with no sign-up, keeps your raw video and auto-saved drafts inside your browser instead of a cloud account, and supports 22 Indian languages plus English.", "/facts"],
  ["Comparison", "How does Kaptions compare to CapCut, Submagic, VEED, Kapwing, and Descript?", "Most cloud editors add watermarks on free exports, lock clean downloads behind $12–$69/month plans, or enforce 1–5 minute duration limits. Kaptions keeps exports clean, local, and unlimited for free.", "/compare"],
  ["Comparison", "How does Kaptions compare to FluxoCut and Kavioo?", "FluxoCut and Kavioo require accounts and paid passes or subscriptions for ongoing use. Kaptions gives Telugu, Hindi, Tamil, and English creators Roman, Mixed, and Native captions 100% free in the browser.", "/compare/kavioo"],
  ["Comparison", "How does Kaptions compare to Submagic and VEED?", "Submagic and VEED upload your videos to cloud servers and restrict clean exports to paid plans. Kaptions keeps everything in your browser and exports cleanly for free.", "/compare/submagic"],
  ["Comparison", "What subtitle tools work without uploading a video?", "Six free tools under /tools work immediately in your browser: SRT to VTT, VTT to SRT, SRT Time Shifter, SRT to TXT, Browser SRT Editor, and SRT Merger.", "/tools"],

  // Languages & Scripts
  ["Languages & Scripts", "Which languages work in Kaptions?", "Kaptions supports Auto-detect plus 23 languages: English and 22 Indian languages including Telugu, Hindi, Tamil, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia, Assamese, Urdu, Nepali, Konkani, Kashmiri, Sindhi, Sanskrit, Santali, Manipuri, Bodo, Maithili, and Dogri.", "/languages"],
  ["Languages & Scripts", "What is Roman script mode?", "Roman writes spoken Telugu, Hindi, or Tamil using readable English letters (for example, 'Ee video lo') — popular for Reels and Shorts.", "/languages/telugu"],
  ["Languages & Scripts", "What is Mixed script mode?", "Mixed keeps regional words in native script while keeping English words in English characters within the same sentence.", "/languages/hindi"],
  ["Languages & Scripts", "What is Native script mode?", "Native writes the entire caption in native Telugu, Devanagari, Tamil, or English script.", "/languages/tamil"],
  ["Languages & Scripts", "Can I edit mixed-language words after captions are generated?", "Yes. Every word and sentence in the Studio editor can be edited inline without affecting word timing.", "/features/editor"],

  // Platforms
  ["Platforms", "Does Kaptions work for vertical Reels and YouTube Shorts?", "Yes. Studio supports vertical, wide, and square videos cleanly and includes a ratio selector right in the top bar.", "/use-cases/youtube-shorts"],
  ["Platforms", "Where should I place captions on Shorts and Reels?", "Use the Vertical position slider in Text Style so captions sit comfortably above bottom descriptions and side buttons.", "/use-cases/instagram-reels"],
  ["Platforms", "Can I export captioned MP4 videos ready to post?", "Yes. Click Export in Studio to download a clean MP4 video with your styled captions burned in, completely free and without watermarks.", "/features/export"],
  ["Platforms", "Can I use exported SRT and VTT files in Premiere, Resolve, or YouTube?", "Yes. Download clean .srt files for Premiere Pro, DaVinci Resolve, CapCut, and YouTube, or .vtt files for web video players.", "/use-cases/courses"],

  // Subtitle Formats
  ["Subtitle Formats", "What is the difference between SRT and WebVTT?", "SRT (.srt) is widely used by desktop video editors and YouTube, while WebVTT (.vtt) is built for modern HTML5 web players and course platforms.", "/tools/srt-to-vtt"],
  ["Subtitle Formats", "Can I shift subtitle timings earlier or later?", "Yes. Use the free SRT Time Shifter tool under /tools/srt-time-shifter to move every cue forward or backward cleanly.", "/tools/srt-time-shifter"],
  ["Subtitle Formats", "Can I merge two separate subtitle files?", "Yes. Use /tools/srt-merger to combine two SRT files cleanly in order.", "/tools/srt-merger"],
  ["Subtitle Formats", "Do all six subtitle tools run in the browser?", "Yes. Every subtitle utility under /tools runs directly in your browser without saving files on a server.", "/tools"],

  // Privacy
  ["Privacy", "Does my video file get stored on a server?", "No. Your video stays in your browser tab, and your saved drafts stay only in your browser's local storage.", "/privacy"],
  ["Privacy", "Does Kaptions train AI models on my videos or captions?", "No. Kaptions does not train AI models on your videos, audio, or captions.", "/privacy"],
  ["Privacy", "Who owns the generated captions and exported videos?", "You keep full ownership of your videos, edited transcripts, and exported files.", "/terms"],
  ["Privacy", "How do I delete my saved browser drafts?", "Delete any project directly from the Studio hub or clear all local browser data anytime on the Data Deletion page.", "/data-deletion"],

  // Troubleshooting
  ["Troubleshooting", "Why did Studio reject a video file?", "Studio accepts MP4, MOV, and WebM videos that include an audio track. Video-only clips without audio cannot be transcribed.", "/troubleshooting"],
  ["Troubleshooting", "Why do captions show Telugu or Hindi script when I wanted English letters?", "Open Captions Settings in Studio, switch Script Style to Roman, and click Re-transcribe.", "/troubleshooting"],
  ["Troubleshooting", "How can I check whether Kaptions is running normally?", "Visit /status to view the live status of browser studio and speech recognition readiness.", "/status"],
  ["Troubleshooting", "How do I report a bug or request a feature?", "Send a note anytime through /contact or /feedback.", "/contact"],
];

export const AEO_QUESTIONS: readonly AeoQuestion[] = RAW_QUESTIONS.map(
  ([group, question, answer, href], idx) => ({
    id: `q-${idx + 1}`,
    group,
    question,
    answer,
    href,
  })
);
