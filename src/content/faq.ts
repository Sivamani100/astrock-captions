export type FaqItem = {
  id: string;
  category: "General" | "Upload & Audio" | "Languages" | "Editing & Export" | "Billing & Privacy";
  question: string;
  answer: string;
};

export const FAQ_ITEMS: readonly FaqItem[] = [
  {
    id: "video-upload-privacy",
    category: "Billing & Privacy",
    question: "Is my full video uploaded to a server?",
    answer:
      "No. Your MP4, MOV, or WebM video stays inside your browser tab. FFmpeg runs locally inside a Web Worker to extract a 16 kHz mono WAV audio track, splits it at pauses under 30 seconds, and sends only those audio chunks to the transcription API without saving files on disk.",
  },
  {
    id: "supported-formats-limits",
    category: "Upload & Audio",
    question: "Which video formats and sizes work today?",
    answer:
      "MP4, MOV, and WebM files up to 500 MB and 10 minutes (600 seconds) with an audio track. Vertical 9:16, horizontal 16:9, square 1:1, and container-rotated smartphone clips are all supported.",
  },
  {
    id: "supported-languages-scripts",
    category: "Languages",
    question: "Which languages and caption scripts are supported?",
    answer:
      "Today you can choose Auto (unknown), Telugu (te-IN), Hindi (hi-IN), Tamil (ta-IN), or English (en-IN), and choose between Roman (translit), Mixed (codemix), or Native (transcribe) script output using Sarvam saaras:v4.",
  },
  {
    id: "telugu-english-codemix",
    category: "Languages",
    question: "How does Roman vs Mixed vs Native differ for Indian creators?",
    answer:
      "Roman (translit) writes spoken Telugu, Hindi, or Tamil in Latin letters (e.g., 'Ee video lo'). Mixed (codemix) keeps regional words in native script while leaving English words in English. Native (transcribe) outputs full regional script.",
  },
  {
    id: "sync-accuracy",
    category: "Upload & Audio",
    question: "How do captions stay in sync on long 5–10 minute videos?",
    answer:
      "Audio extraction aligns delayed audio streams from t=0, chunks are sliced at the quietest 40 ms RMS pause window inside 20–28 seconds with exact sample-count offsets, and canvas drawing uses requestVideoFrameCallback instead of coarse timeupdate events.",
  },
  {
    id: "export-formats",
    category: "Editing & Export",
    question: "What subtitle formats can I download today?",
    answer:
      "You can download frame-accurate UTF-8 .srt and WebVTT (.vtt) subtitle files directly from /studio after editing. Burned-in MP4 video export is on the roadmap and not shipped yet.",
  },
  {
    id: "edit-keep-timing",
    category: "Editing & Export",
    question: "If I fix a spelling mistake or split a caption, does timing break?",
    answer:
      "No. Word[] timestamps are preserved as the single source of truth. Editing word text, deleting a word, splitting a caption at a word, or merging adjacent captions never shifts other word timestamps.",
  },
  {
    id: "free-vs-paid",
    category: "Billing & Privacy",
    question: "Do I need an account or payment card right now?",
    answer:
      "No. Browser Studio at /studio works immediately without signing up and exports clean .srt and .vtt files with zero watermarks. Cloud workspaces and Razorpay paid plans are planned.",
  },
];
