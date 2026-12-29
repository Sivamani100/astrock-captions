export type FaqItem = {
  id: string;
  category: "General" | "Upload & Audio" | "Languages" | "Editing & Export" | "Privacy";
  question: string;
  answer: string;
};

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: "video-upload-privacy",
    category: "Privacy",
    question: "Is my video uploaded or saved to the cloud?",
    answer:
      "No. Kaptions runs directly in your browser. Your video file and your saved project drafts stay on your device, with no cloud saving or account storage.",
  },
  {
    id: "free-and-unlimited",
    category: "General",
    question: "Is Kaptions completely free? Are there any limits?",
    answer:
      "Yes, Kaptions.in is 100% free with no pricing plans, no sign-up walls, no watermarks, and no file size or video length restrictions.",
  },
  {
    id: "supported-formats",
    category: "Upload & Audio",
    question: "Which video formats work in Kaptions?",
    answer:
      "MP4, MOV, and WebM videos with spoken audio work across vertical Reels and Shorts, wide widescreen videos, and square posts.",
  },
  {
    id: "supported-languages-scripts",
    category: "Languages",
    question: "Which languages and scripts are supported?",
    answer:
      "You can pick Auto-detect or any of 23 supported languages (English plus 22 Indian languages including Telugu, Hindi, Tamil, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia, Assamese, Urdu, and more), and display captions in Roman, Mixed, or Native script.",
  },
  {
    id: "telugu-english-codemix",
    category: "Languages",
    question: "How do Roman, Mixed, and Native script modes differ?",
    answer:
      "Roman writes spoken Indian speech using English letters (such as 'Ee video lo' or 'Is video mein'). Mixed keeps regional words in native script while keeping English words in English. Native uses full regional Unicode script.",
  },
  {
    id: "export-formats",
    category: "Editing & Export",
    question: "What can I download when my captions are ready?",
    answer:
      "You can export a ready-to-share HD MP4 video with captions baked right in, or download clean SubRip (.srt), WebVTT (.vtt), and plain transcript (.txt) files — always without watermarks.",
  },
  {
    id: "edit-keep-timing",
    category: "Editing & Export",
    question: "If I fix a spelling mistake or split a line, does timing break?",
    answer:
      "No. Every word keeps its original timing, so fixing typos, splitting lines, or merging adjacent captions leaves neighboring captions perfectly in sync.",
  },
  {
    id: "no-account-needed",
    category: "General",
    question: "Do I need to sign up or log in?",
    answer:
      "No account is needed. Just open Kaptions Studio in your browser, drop a video, customize your captions, and download right away.",
  },
];
