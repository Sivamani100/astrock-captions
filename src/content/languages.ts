export type LanguageGuide = {
  slug: string;
  name: string;
  code: string;
  headline: string;
  overview: string;
  examples: {
    roman: string;
    mixed: string;
    native: string;
  };
  tips: string[];
};

export const LANGUAGE_GUIDES: readonly LanguageGuide[] = [
  {
    slug: "telugu",
    name: "Telugu",
    code: "te-IN",
    headline: "Word-timed Telugu & Tenglish captions in Roman, Mixed, or Native script.",
    overview:
      "Built on Sarvam saaras:v4 with dedicated Noto Sans Telugu font shaping on our canvas overlay so vowel signs and conjuncts never clip or misalign.",
    examples: {
      roman: "Ee video lo Telugu mariyu English captions sync lo unnai.",
      mixed: "ఈ video లో Telugu మరియు English captions sync లో ఉన్నాయి.",
      native: "ఈ వీడియోలో తెలుగు మరియు ఇంగ్లీష్ క్యాప్షన్స్ సింక్‌లో ఉన్నాయి.",
    },
    tips: [
      "Use Roman (translit) for casual Reels and Shorts.",
      "Use Mixed (codemix) for tech tutorials where English terms should stay in English.",
      "Add product names or channel handles into Keyterms before uploading.",
    ],
  },
  {
    slug: "hindi",
    name: "Hindi",
    code: "hi-IN",
    headline: "Hinglish and Devanagari captions with frame-synced word timing.",
    overview:
      "Generate crisp Hinglish (Roman), code-mixed Devanagari + English, or full Devanagari captions backed by Noto Sans Devanagari.",
    examples: {
      roman: "Is video mein har shabd bilkul sahi samay par aata hai.",
      mixed: "इस video में हर word बिल्कुल perfect timing पर आता है।",
      native: "इस वीडियो में हर शब्द बिल्कुल सही समय पर आता है।",
    },
    tips: [
      "Notice sentence-ending danda (।) automatically starts a clean new caption.",
      "Use Keyterms for proper nouns and brand names.",
    ],
  },
  {
    slug: "tamil",
    name: "Tamil",
    code: "ta-IN",
    headline: "Tanglish and Native Tamil captions tuned for fast spoken speech.",
    overview:
      "Handles conversational Tamil and Tanglish code-switching cleanly with self-hosted Noto Sans Tamil rendering on canvas.",
    examples: {
      roman: "Indha video la Tamil captions sariyaana nerathula varum.",
      mixed: "இந்த video வில் Tamil மற்றும் English captions sync ஆகும்.",
      native: "இந்த வீடியோவில் தமிழ் வசனங்கள் சரியான நேரத்தில் வரும்.",
    },
    tips: [
      "Use Roman mode for casual Tanglish Reels.",
      "Set Max Words to 3–4 when displaying long agglutinative Tamil words.",
    ],
  },
  {
    slug: "english",
    name: "English (Indian & Global)",
    code: "en-IN",
    headline: "Accurate Indian and global English word timestamps and SRT/VTT export.",
    overview:
      "Optimized for Indian English accents, technical walkthroughs, podcasts, and founder updates with up to 50 domain keyterms.",
    examples: {
      roman: "Every spoken word highlights cleanly within milliseconds.",
      mixed: "Every spoken word highlights cleanly within milliseconds.",
      native: "Every spoken word highlights cleanly within milliseconds.",
    },
    tips: [
      "Add acronyms, libraries, and product names into Keyterms (up to 50 terms).",
      "Export .vtt for web players or .srt for Premiere and Resolve.",
    ],
  },
];

export function findLanguageGuideBySlug(slug: string): LanguageGuide | undefined {
  return LANGUAGE_GUIDES.find((l) => l.slug === slug);
}
