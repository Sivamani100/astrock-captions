import type { LanguageGuide } from "@/content/languageData/types";

export const SOUTH_AND_WEST_LANGUAGES: readonly LanguageGuide[] = [
  {
    slug: "english",
    name: "English",
    nativeName: "English",
    code: "English",
    bcp47: "en-IN",
    scriptName: "Latin Script",
    family: "Indo-European (Germanic)",
    region: "Pan-India & Global English Creators",
    secondsWord: "Seconds",
    heroColor: "#FFFFFF",
    headline: "Accurate English word timestamps across Indian and global accents.",
    overview:
      "Built for podcasts, product demos, educational explainers, YouTube talking heads, and Reels in both Indian English and international accents — edit every word inline and export clean MP4, SRT, or WebVTT completely free.",
    highlights: [
      { label: "Speech Model Tag", value: "en-IN", detail: "Indian & Global English recognition" },
      { label: "Script System", value: "Latin", detail: "Supports all 36 display, serif & sans fonts" },
      { label: "Sync Granularity", value: "Per-Word", detail: "Millisecond speech alignment & timing shifts" },
      { label: "Export & Cost", value: "$0 Forever", detail: "Unlimited 1080p MP4, SRT, WebVTT & TXT" },
    ],
    examples: {
      roman: "Every spoken word highlights cleanly as you speak.",
      mixed: "Every spoken word highlights cleanly right on frame.",
      native: "Every spoken word highlights cleanly as you speak.",
    },
    specs: [
      { aspect: "Language Code", detail: "en-IN (with Automatic Detection supported)" },
      { aspect: "Dialect & Accent Coverage", detail: "Indian English, South Asian accents, neutral international English" },
      { aspect: "Custom Vocabulary", detail: "Up to 50 custom brand names, acronyms, SaaS terms, and guest names" },
      { aspect: "Typography Support", detail: "All 36 loaded Google Fonts across Sans, Serif, Script, Display & Mono" },
      { aspect: "Output Files", detail: "Burned-in 1080p/720p MP4, SubRip (.srt), WebVTT (.vtt), Plain Script (.txt)" },
    ],
    deepDive: [
      {
        title: "Clean Pronunciation Across Accents & Fast Tech Speech",
        body: "Many international subtitle tools stumble over Indian place names, regional brand names, and fast technical acronyms. Kaptions pairs word-level speech detection with a 50-term Custom Words list so SaaS founders, educators, and podcasters keep names spelled consistently from frame one.",
      },
      {
        title: "Instant Inline Editing Without Breaking Sync",
        body: "Fixing a hyphenated term, capitalizing a brand name, or splitting a long two-line subtitle takes a single click inside Studio. Timestamps adjust automatically so your highlighted active word never drifts out of phase with the speaker's voice.",
      },
      {
        title: "Clean Modern Typography Without Watermarks",
        body: "Pair English captions with minimal DM Sans, Apple Focus, Frosted Bar pills, or soft editorial serif presets like Fraunces and Cormorant Garamond — and download clean unwatermarked MP4s directly inside your browser.",
      },
    ],
    tips: [
      "Add guest names, product acronyms, and proper nouns in Custom words before generating.",
      "Try Apple Focus or Frosted Bar for sleek talking-head explainers and product walkthroughs.",
      "Export WebVTT for web documentation players or SRT for Premiere Pro and DaVinci Resolve.",
    ],
    faq: [
      {
        question: "Does English (en-IN) understand non-Indian accents too?",
        answer: "Yes. Sarvam saaras:v4 with en-IN recognizes Indian English as well as global English accents across podcasts, tutorials, and interviews.",
      },
      {
        question: "Are there length caps on English podcast episodes?",
        answer: "No. Kaptions automatically slices audio into under-30s chunks in your browser with silence-aware boundaries and stitches exact global timestamps back together.",
      },
      {
        question: "Can I batch fix repeated brand spellings?",
        answer: "Yes. Use Find & Replace right above the caption list inside Studio to replace any misheard word across the entire transcript in one click.",
      },
    ],
  },
  {
    slug: "telugu",
    name: "Telugu",
    nativeName: "తెలుగు",
    code: "Telugu",
    bcp47: "te-IN",
    scriptName: "Telugu Script (Brahmic Abugida)",
    family: "Dravidian",
    region: "Andhra Pradesh, Telangana & Diaspora",
    secondsWord: "సెకన్లు",
    heroColor: "#FACC15",
    headline: "Word-timed Telugu & Tenglish captions in Roman, Mixed, or Native script.",
    overview:
      "Designed from the ground up for Telugu creators mixing conversational Telugu and English (Tenglish). Switch effortlessly between Roman (English letters), Mixed bilingual text, and native తెలుగు Unicode with crisp Noto Sans Telugu glyph support.",
    highlights: [
      { label: "Speech Model Tag", value: "te-IN", detail: "Tuned for Coastal, Telangana & Rayalaseema speech" },
      { label: "Script Modes", value: "3 Modes", detail: "Roman (Tenglish), Mixed, Native తెలుగు" },
      { label: "Indic Font Fallback", value: "Built-in", detail: "Loaded Noto Sans Telugu for sharp conjuncts" },
      { label: "Privacy & Cost", value: "$0 Local", detail: "Video stays in browser; 120 styles unlocked" },
    ],
    examples: {
      roman: "Ee video lo Telugu mariyu English captions sync lo unnai.",
      mixed: "ఈ video లో Telugu మరియు English captions sync లో ఉన్నాయి.",
      native: "ఈ వీడియోలో తెలుగు మరియు ఇంగ్లీష్ క్యాప్షన్స్ సింక్‌లో ఉన్నాయి.",
    },
    specs: [
      { aspect: "Language Code", detail: "te-IN (supported in Auto-detect mode as well)" },
      { aspect: "Roman (Tenglish) Output", detail: "Converts spoken Telugu into natural everyday Tenglish spelling" },
      { aspect: "Mixed Code-Switching", detail: "Keeps English loanwords in Latin script alongside native తెలుగు words" },
      { aspect: "Native Script Fidelity", detail: "Full Unicode Telugu vowel signs (గుణింతాలు) and conjuncts (ఒత్తులు)" },
      { aspect: "Recommended Preset", detail: "Roman Creator, Indic Noto Clean, or Vibrant Pop presets" },
    ],
    deepDive: [
      {
        title: "Real Everyday Tenglish Without Awkward Auto-Corrections",
        body: "Most global caption apps try to force spoken Telugu into nonsensical English look-alike words. Kaptions lets creators pick Roman mode for authentic Tenglish Reels & Shorts (`Ee video lo chala bagundi`), Mixed mode for tech tutorials, or pure Telugu Unicode.",
      },
      {
        title: "Crisp Telugu Ligatures in Burned-In MP4 Exports",
        body: "Rendered video captions depend heavily on proper Unicode shaping. Kaptions preloads Google Noto Sans Telugu directly into the HTML5 Canvas renderer so otthulu and gunintalu never clip or show fallback tofu squares during 1080p MP4 export.",
      },
      {
        title: "Tuned for Fast Code-Switching Creators",
        body: "Whether you say 'Subscribe cheyandi', 'Frame rate check cheddam', or speak rapid Hyderabad/Vijayawada slang, word timings stay pinned tightly to spoken syllables with zero cloud upload delays.",
      },
    ],
    tips: [
      "Pick Roman mode for viral Instagram Reels, vlogs, and casual Shorts.",
      "Pick Mixed mode for coding, finance, and review channels using English technical words.",
      "Use Custom words for creator channel names, movie titles, and regional slang.",
    ],
    faq: [
      {
        question: "Can I switch between Tenglish (Roman) and Native తెలుగు without re-uploading?",
        answer: "Yes. Open Captions > Settings in Studio, pick Roman, Mixed, or Native, and click Re-transcribe on the already-loaded audio.",
      },
      {
        question: "Do Telugu Unicode captions render cleanly on burned-in MP4 exports?",
        answer: "Yes. Noto Sans Telugu is preloaded into the canvas engine so vowel signs and stacked consonants stay sharp at 720p and 1080p.",
      },
      {
        question: "Are Telangana and Coastal Andhra dialects both supported?",
        answer: "Yes, conversational dialects and natural regional phrasing are handled cleanly across short and long-form clips.",
      },
    ],
  },
  {
    slug: "hindi",
    name: "Hindi",
    nativeName: "हिन्दी",
    code: "Hindi",
    bcp47: "hi-IN",
    scriptName: "Devanagari",
    family: "Indo-Aryan",
    region: "North & Central India, Pan-India Creators",
    secondsWord: "सेकंड",
    heroColor: "#34F59A",
    headline: "Hinglish, Mixed & Devanagari Hindi captions with crisp word sync.",
    overview:
      "Built for Hindi and Hinglish creators — write natural Roman Hinglish (`Is video mein`), modern bilingual Mixed captions (`इस video में`), or clean Devanagari (`हिन्दी`) right inside your browser with zero paywalls.",
    highlights: [
      { label: "Speech Model Tag", value: "hi-IN", detail: "Hinglish, conversational & formal Hindi" },
      { label: "Script Modes", value: "3 Modes", detail: "Roman Hinglish, Mixed, Native Devanagari" },
      { label: "Devanagari Font", value: "Built-in", detail: "Crisp Noto Sans Devanagari matras" },
      { label: "Creator Exports", value: "Watermark-Free", detail: "Free 1080p MP4, SRT, VTT & TXT" },
    ],
    examples: {
      roman: "Is video mein har shabd bilkul sahi samay par aata hai.",
      mixed: "इस video में हर word बिल्कुल perfect timing पर आता है।",
      native: "इस वीडियो में हर शब्द बिल्कुल सही समय पर आता है।",
    },
    specs: [
      { aspect: "Language Code", detail: "hi-IN (Hindi India)" },
      { aspect: "Hinglish Romanization", detail: "Clean conversational Latin spelling read naturally on mobile screens" },
      { aspect: "Bilingual Code-Mix", detail: "Automatically preserves English nouns & buzzwords cleanly inside Devanagari sentences" },
      { aspect: "Shirorekha Top-Bar Support", detail: "Proper headline connecting strokes rendered across Noto Devanagari" },
      { aspect: "Word Timing Controls", detail: "Inline word split/merge, Find & Replace, and +/-0.2s timing nudge" },
    ],
    deepDive: [
      {
        title: "Hinglish Without Translation Guesswork",
        body: "Hindi Reels, podcasts, and educational creators rely on bilingual Hinglish phrasing. Kaptions outputs Roman Hinglish (`Aaj hum dekhenge`) directly from spoken audio, making short-form videos immediately skimmable for younger mobile audiences.",
      },
      {
        title: "Clean Devanagari for Cinema, Poetry & Documentaries",
        body: "When publishing thoughtful essays, news explainers, or shayari reels in Native Devanagari mode, loaded Devanagari matras preserve clean vertical clearance so half-letters and anusvara dots never clip inside caption boxes.",
      },
      {
        title: "Sidecar Subtitles for YouTube & NLE Pipelines",
        body: "Need clean Hindi captions for YouTube Studio or Premiere Pro? Download standards-compliant UTF-8 `.srt` or `.vtt` tracks without watermarks or per-minute transcription bills.",
      },
    ],
    tips: [
      "Choose Roman for high-energy finance, tech, and commentary Shorts.",
      "Keep words per line at 3–4 words for comfortable single-glance Hinglish readability.",
      "Use Mixed mode when tutorials blend heavy English terminology with Hindi explanations.",
    ],
    faq: [
      {
        question: "Why does Mixed mode look cleaner than pure Native mode for tech videos?",
        answer: "In Mixed mode, English product and technical words (`server`, `camera`, `export`) remain in clean English script while surrounding Hindi stays in Devanagari.",
      },
      {
        question: "Can I add custom brand names or Hinglish slang?",
        answer: "Yes, up to 50 custom words can be supplied in Settings before generating or re-transcribing.",
      },
      {
        question: "Are Devanagari SRT files encoded in UTF-8?",
        answer: "Yes, every downloaded `.srt` and `.vtt` uses clean UTF-8 encoding compatible with YouTube, Premiere Pro, Resolve, and VLC.",
      },
    ],
  },
  {
    slug: "tamil",
    name: "Tamil",
    nativeName: "தமிழ்",
    code: "Tamil",
    bcp47: "ta-IN",
    scriptName: "Tamil Script (Brahmic Abugida)",
    family: "Dravidian",
    region: "Tamil Nadu, Puducherry & Global Tamil Diaspora",
    secondsWord: "வினாடிகள்",
    heroColor: "#FDA4AF",
    headline: "Tanglish & Native Tamil captions built for conversational pace.",
    overview:
      "Fast conversational Tamil blends expressive inflections with English words seamlessly. Generate natural Tanglish (Roman), clean Mixed scripts, or classic தமிழ் Unicode captions aligned to every word.",
    highlights: [
      { label: "Speech Model Tag", value: "ta-IN", detail: "Conversational & broadcast Tamil" },
      { label: "Script Modes", value: "3 Modes", detail: "Roman Tanglish, Mixed, Native தமிழ்" },
      { label: "Tamil Typography", value: "Built-in", detail: "Crisp Noto Sans Tamil vowel ligatures" },
      { label: "Free Forever", value: "$0 Limitless", detail: "No credit packs or minute caps" },
    ],
    examples: {
      roman: "Indha video la Tamil captions sariyaana nerathula varum.",
      mixed: "இந்த video வில் Tamil மற்றும் English captions sync ஆகும்.",
      native: "இந்த வீடியோவில் தமிழ் வசனங்கள் சரியான நேரத்தில் வரும்.",
    },
    specs: [
      { aspect: "Language Code", detail: "ta-IN (Tamil India)" },
      { aspect: "Tanglish Style", detail: "Readable phonetic Romanized Tamil used in modern Chennai & social Reels" },
      { aspect: "Colloquial & Literary Balance", detail: "Handles everyday spoken endings (-la, -nu, -pa) and clean formal Tamil" },
      { aspect: "Typography Clarity", detail: "Generous line spacing presets preserve tall Tamil vowel curves (`கொ`, `கோ`, `கு`)" },
      { aspect: "Timeline & Tools", detail: "Silence Finder, waveform scrubber, and inline word splitter" },
    ],
    deepDive: [
      {
        title: "Made for Spoken Tanglish Rhythm",
        body: "Colloquial Tamil merges suffixes quickly into single spoken breath groups. Instead of dumping unformatted long sentences, Kaptions wraps captions at 3–4 words per block and lets you split or join any boundary in one click.",
      },
      {
        title: "Zero Tanglish Credit Packs Required",
        body: "Creators don't need prepaid per-minute caption credits just to output Tanglish `.srt` or stylized videos. Every script mode — Roman, Mixed, and Native தமிழ் — is unlocked completely free in your browser.",
      },
      {
        title: "Clean Mixed Mode for Tamil Tech & Educational Creators",
        body: "Keep English nouns sharp while preserving native Tamil verbs and connectors cleanly in Mixed mode, paired with modern minimal templates like Pure Jakarta, Frosted Bar, or Indic Noto Clean.",
      },
    ],
    tips: [
      "Use Roman mode for casual Chennai-style storytelling, comedy, and vlogs.",
      "Avoid cramping line height below 1.2 for native Tamil Unicode glyphs.",
      "Try Safe Caption Zone preview when styling vertical 9:16 Reels and Shorts.",
    ],
    faq: [
      {
        question: "Does it export both burned-in Tamil videos and `.srt` files?",
        answer: "Yes, you can export 1080p/720p MP4 videos with burned-in styles as well as clean `.srt`, `.vtt`, and `.txt` files.",
      },
      {
        question: "Can I edit a Tanglish word spelling manually?",
        answer: "Click any caption row or word in the Studio Captions panel to edit spelling immediately while keeping exact timestamps.",
      },
      {
        question: "Does Mixed mode keep English terms intact?",
        answer: "Yes, Mixed mode keeps English product and technical words in Latin script inside Tamil sentences.",
      },
    ],
  },
  {
    slug: "kannada",
    name: "Kannada",
    nativeName: "ಕನ್ನಡ",
    code: "Kannada",
    bcp47: "kn-IN",
    scriptName: "Kannada Script (Kadamba-Brahmic)",
    family: "Dravidian",
    region: "Karnataka & Bengaluru Creator Ecosystem",
    secondsWord: "ಸೆಕೆಂಡ್",
    heroColor: "#7DD3FC",
    headline: "Crisp Kannada & Kanglish captions synced cleanly to every word.",
    overview:
      "Caption Bengaluru tech talks, Kannada Reels, comedy sketches, and podcasts effortlessly in Roman (Kanglish), Mixed, or full ಕನ್ನಡ Unicode with preloaded Noto Sans Kannada typography.",
    highlights: [
      { label: "Speech Model Tag", value: "kn-IN", detail: "Sarvam saaras:v4 Kannada speech engine" },
      { label: "Script Modes", value: "3 Modes", detail: "Roman Kanglish, Mixed, Native ಕನ್ನಡ" },
      { label: "Kannada Ligatures", value: "Built-in", detail: "Preloaded Noto Sans Kannada (400–700)" },
      { label: "Browser Privacy", value: "100% Local", detail: "Private video stays on your laptop/phone" },
    ],
    examples: {
      roman: "Ee video dalli Kannada captions sariyada samayakke baruttave.",
      mixed: "ಈ video ದಲ್ಲಿ Kannada ಮತ್ತು English captions sync ಆಗುತ್ತವೆ.",
      native: "ಈ ವೀಡಿಯೊದಲ್ಲಿ ಕನ್ನಡ ಶೀರ್ಷಿಕೆಗಳು ಸರಿಯಾದ ಸಮಯಕ್ಕೆ ಬರುತ್ತವೆ.",
    },
    specs: [
      { aspect: "Language Code", detail: "kn-IN (Kannada India)" },
      { aspect: "Kanglish Support", detail: "Clean Roman transliteration for urban Bengaluru & creator Reels" },
      { aspect: "Stacked Ottakshara Support", detail: "Proper rendering for subscript Kannada conjuncts (`ತ್ತ`, `ನ್ನ`, `ಕ್ಕ`)" },
      { aspect: "Styling Templates", detail: "120 clean minimal, glass pill, neon, and bold kinetic presets" },
      { aspect: "Subtitle Sidecars", detail: "Clean UTF-8 `.srt` and `.vtt` downloads included" },
    ],
    deepDive: [
      {
        title: "Subscript Kannada Ottaksharas Rendered Without Clipping",
        body: "Kannada characters place secondary consonants directly beneath the base glyph. Kaptions loads Google Noto Sans Kannada with optical vertical box padding so glass capsules and word highlights never slice lower conjuncts.",
      },
      {
        title: "Kanglish + Mixed Modes for Bengaluru Tech & Founder Videos",
        body: "English phrases naturally weave into Kannada product demos and founder interviews. Use Mixed mode to retain sharp English nouns alongside native ಕನ್ನಡ, or switch to Roman for fast-paced social clips.",
      },
      {
        title: "Zero Upload Bottlenecks",
        body: "Your raw multi-gigabyte video remains on your device while compact WAV audio chunks generate exact Kannada word timing in seconds.",
      },
    ],
    tips: [
      "Use Indic Noto Clean or Milk Capsule for razor-sharp native ಕನ್ನಡ readability.",
      "Switch to Roman mode for conversational Kanglish Shorts.",
      "Keep Custom words handy for local Bengaluru neighborhood and startup names.",
    ],
    faq: [
      {
        question: "Do Kannada subscript consonants render inside pill boxes cleanly?",
        answer: "Yes. Optical bounding-box measurement dynamically accounts for ascenders and descenders when drawing rounded pills.",
      },
      {
        question: "Is Kannada available across free exports too?",
        answer: "Yes — everything in Kaptions is 100% free with zero watermarks or session duration caps.",
      },
      {
        question: "Can I refine punctuation and spellings after auto-captioning?",
        answer: "Yes, edit any line or single word inside Studio and download updated `.srt` or MP4 files anytime.",
      },
    ],
  },
  {
    slug: "malayalam",
    name: "Malayalam",
    nativeName: "മലയാളം",
    code: "Malayalam",
    bcp47: "ml-IN",
    scriptName: "Malayalam Script (Grantha-Brahmic)",
    family: "Dravidian",
    region: "Kerala, Lakshadweep & Gulf Diaspora",
    secondsWord: "സെക്കൻഡ്",
    heroColor: "#BEF264",
    headline: "Fluid Manglish & Native Malayalam captions timed per spoken word.",
    overview:
      "Built for Kerala's vibrant travel vlogs, film reviews, comedy creators, and podcasts — generate natural Roman Manglish, bilingual Mixed, or authentic മലയാളം captions right in your browser.",
    highlights: [
      { label: "Speech Model Tag", value: "ml-IN", detail: "Sarvam saaras:v4 Malayalam recognition" },
      { label: "Script Modes", value: "3 Modes", detail: "Roman Manglish, Mixed, Native മലയാളം" },
      { label: "Malayalam Webfont", value: "Built-in", detail: "Loaded Noto Sans Malayalam Chillu glyphs" },
      { label: "Zero Watermark", value: "1080p MP4", detail: "Clean browser video & SRT/VTT exports" },
    ],
    examples: {
      roman: "Ee videoyil Malayalam captions krithya samayathu varum.",
      mixed: "ഈ video യിൽ Malayalam ആൻഡ് English captions sync ആകും.",
      native: "ഈ വീഡിയോയിൽ മലയാളം അടിക്കുറിപ്പുകൾ കൃത്യസമയത്ത് വരും.",
    },
    specs: [
      { aspect: "Language Code", detail: "ml-IN (Malayalam India)" },
      { aspect: "Chillu & Conjunct Accuracy", detail: "Complete Noto Sans Malayalam shaping for complex clusters and chillu letters" },
      { aspect: "Manglish Output", detail: "Readable everyday phonetic spelling used across Kerala social media" },
      { aspect: "Line Wrapping Protection", detail: "Long agglutinative Malayalam words automatically shrink safely within frame margins" },
      { aspect: "Silence Detection", detail: "Built-in pause finder highlights silence gaps across long vlogs" },
    ],
    deepDive: [
      {
        title: "Smart Line Fitting for Long Agglutinative Words",
        body: "Malayalam combines suffixes fluidly, resulting in wider printed words than English. Studio's canvas layout engine measures exact glyph pixel widths and safely fits every word within portrait 9:16 and 16:9 margins.",
      },
      {
        title: "Seamless Manglish for Travel, Reviews & Commentary",
        body: "Audience comments across Kerala predominantly read Manglish alongside native മലയാളം. Switch effortlessly between Roman, Mixed, and Native script with a single click in Settings.",
      },
      {
        title: "Clean Studio Styling Without Visual Clutter",
        body: "Choose clean translucent Frosted Bar or Sora Crisp styles so intricate rounded Malayalam curves breathe naturally on screen.",
      },
    ],
    tips: [
      "Keep words per line at 2–3 when exporting native മലയാളം in vertical 9:16 format.",
      "Use Roman mode for punchy comedy Shorts and reaction clips.",
      "Preview playback at 0.75x in Studio to double-check fast dialogue timing.",
    ],
    faq: [
      {
        question: "How does Studio handle very wide Malayalam words on vertical Reels?",
        answer: "The canvas renderer automatically measures true glyph widths and scales typography inside safe margins so text never touches screen edges.",
      },
      {
        question: "Are Chillu letters supported in burned-in MP4 exports?",
        answer: "Yes. Noto Sans Malayalam is loaded into the rendering context before canvas export runs.",
      },
      {
        question: "Can I extract just the Malayalam text transcript?",
        answer: "Yes — click Copy Script in Studio or export `.txt` from the Export dialog.",
      },
    ],
  },
  {
    slug: "marathi",
    name: "Marathi",
    nativeName: "मराठी",
    code: "Marathi",
    bcp47: "mr-IN",
    scriptName: "Devanagari (Balbodh)",
    family: "Indo-Aryan",
    region: "Maharashtra, Goa & Western India",
    secondsWord: "सेकंद",
    heroColor: "#FDBA74",
    headline: "Authentic Marathi & Minglish captions synced cleanly to every frame.",
    overview:
      "Tailored for Pune & Mumbai creators, educators, and Marathi storytellers — generate clean Roman, bilingual Mixed, or authentic देवनागरी (Balbodh) captions including `ळ` and Marathi anusvara clarity.",
    highlights: [
      { label: "Speech Model Tag", value: "mr-IN", detail: "Dedicated Marathi recognition (saaras:v4)" },
      { label: "Script Modes", value: "3 Modes", detail: "Roman, Mixed & Native मराठी" },
      { label: "Balbodh Clarity", value: "Devanagari", detail: "Supports ळ and authentic Marathi orthography" },
      { label: "100% Free", value: "Zero Caps", detail: "Unlimited local edits and clean exports" },
    ],
    examples: {
      roman: "Ya video madhe Marathi captions barobar velavar yetat.",
      mixed: "या video मध्ये Marathi आणि English captions अचूक sync होतात.",
      native: "या व्हिडिओमध्ये मराठी कॅप्शन अगदी अचूक वेळेवर दिसतात.",
    },
    specs: [
      { aspect: "Language Code", detail: "mr-IN (Marathi India)" },
      { aspect: "Orthography", detail: "Distinguishes Marathi vocabulary, retroflex ळ, and Pune/Mumbai conversational flow" },
      { aspect: "Script Modes", detail: "translit (Roman), codemix (Mixed), transcribe (Native मराठी)" },
      { aspect: "Custom Dictionary", detail: "Pass up to 50 regional surnames, place names, or brand terms" },
      { aspect: "Subtitles & Video", detail: "Instant `.srt`, `.vtt`, `.txt`, and burned-in 1080p MP4" },
    ],
    deepDive: [
      {
        title: "Distinct from Hindi Speech Recognition",
        body: "Using `mr-IN` explicitly ensures words like 'काय', 'पाहिजे', 'आहेत', and distinct Marathi retroflex sounds are transcribed faithfully rather than forced into Hindi equivalents.",
      },
      {
        title: "Versatile Script Options for Creators & Newsrooms",
        body: "Deliver formal Marathi journalism and cultural storytelling in crisp Native Devanagari, or switch to Roman/Mixed modes for fast-paced urban lifestyle Reels and finance Shorts.",
      },
      {
        title: "Browser-Only Media Privacy",
        body: "Edit corporate training videos, interviews, and creator reels safely right inside Chrome or Edge — your source video file stays exclusively on your machine.",
      },
    ],
    tips: [
      "Always select Marathi (mr-IN) explicitly instead of relying on Auto when clips blend Hindi/Marathi accents.",
      "Pair native मराठी with Obsidian Strip or Soft Editorial presets for clean contrast.",
      "Use Find & Replace to standardize spelling across multi-minute interviews.",
    ],
    faq: [
      {
        question: "Why pick `mr-IN` instead of `hi-IN` for Marathi clips?",
        answer: "`mr-IN` models Marathi grammar, verb endings, and vocabulary natively, yielding much cleaner Devanagari and Roman text.",
      },
      {
        question: "Does it support mixed Marathi + English corporate videos?",
        answer: "Yes, Mixed mode preserves English business terms alongside native Marathi seamlessly.",
      },
      {
        question: "Is there any sign-up or payment wall?",
        answer: "None. Kaptions is 100% free and runs directly in your browser.",
      },
    ],
  },
  {
    slug: "gujarati",
    name: "Gujarati",
    nativeName: "ગુજરાતી",
    code: "Gujarati",
    bcp47: "gu-IN",
    scriptName: "Gujarati Script",
    family: "Indo-Aryan",
    region: "Gujarat, Dadra & Nagar Haveli & Diaspora",
    secondsWord: "સેકન્ડ",
    heroColor: "#5EEAD4",
    headline: "Crisp Gujarati captions in Roman, Mixed, or Native ગુજરાતી script.",
    overview:
      "Caption Gujarati business explainers, comedy reels, recipes, and community podcasts in real time with preloaded Noto Sans Gujarati rendering and word-accurate timing.",
    highlights: [
      { label: "Speech Model Tag", value: "gu-IN", detail: "Sarvam saaras:v4 Gujarati recognition" },
      { label: "Script Modes", value: "3 Modes", detail: "Roman, Mixed & Native ગુજરાતી" },
      { label: "Gujarati Glyphs", value: "Built-in", detail: "Preloaded Noto Sans Gujarati webfont" },
      { label: "Zero Watermarks", value: "Free Export", detail: "Download clean 1080p MP4, SRT & VTT" },
    ],
    examples: {
      roman: "Aa video ma Gujarati captions sacha samaye aave che.",
      mixed: "આ video માં Gujarati અને English captions sync થાય છે.",
      native: "આ વીડિયોમાં ગુજરાતી કૅપ્શન સાચા સમયે દેખાય છે.",
    },
    specs: [
      { aspect: "Language Code", detail: "gu-IN (Gujarati India)" },
      { aspect: "Roman Transliteration", detail: "Clear everyday Gujlish/Roman spelling for high-retention Reels" },
      { aspect: "Script Rendering", detail: "Sharp Noto Sans Gujarati without top horizontal shirorekha artifacts" },
      { aspect: "Finance & Business Keyterms", detail: "Supports custom GST, market, and brand terms cleanly" },
      { aspect: "Timing Adjustments", detail: "Word splitting, manual typing fixes, and +0.2s/-0.2s sync shifts" },
    ],
    deepDive: [
      {
        title: "Built for Gujarati Entrepreneurs, Educators & Storytellers",
        body: "From Ahmedabad startup updates to Surat comedy creators and global diaspora podcasts, Gujarati creators frequently blend local idioms with English finance and business vocabulary.",
      },
      {
        title: "Crisp Unclipped Gujarati Typography",
        body: "Preloaded Noto Sans Gujarati renders curve loops (`ક`, `ખ`, `ગ`, `હ`) cleanly across subtle minimalist styles and frosted glass bars at 1080p export resolution.",
      },
      {
        title: "Effortless Workflow From Upload to Share",
        body: "Upload your MP4/MOV/WebM, customize text style among 120 presets, fine-tune any word timing, and download immediately.",
      },
    ],
    tips: [
      "Add Gujarati-specific product terms and place names to Custom words before transcribing.",
      "Choose Mixed mode for stock market, tax, or business tutorials with English figures.",
      "Try Sage Pill or Clean Poster to match warm creator color palettes.",
    ],
    faq: [
      {
        question: "Does Studio render Gujarati script inside burned-in MP4 exports?",
        answer: "Yes. Google Noto Sans Gujarati is embedded directly in the rendering pipeline.",
      },
      {
        question: "Can I use Roman Gujlish captions instead of native Gujarati?",
        answer: "Yes, select Roman mode (default) to generate phonetic English-letter Gujarati captions.",
      },
      {
        question: "Can I adjust text size and vertical position?",
        answer: "Yes, Text Style lets you move captions above UI overlays or resize cleanly across 9:16 and 16:9.",
      },
    ],
  },
  {
    slug: "konkani",
    name: "Konkani",
    nativeName: "कोंकणी",
    code: "Konkani",
    bcp47: "kok-IN",
    scriptName: "Devanagari / Roman (Romi)",
    family: "Indo-Aryan",
    region: "Goa, Coastal Karnataka & Konkan Coast",
    secondsWord: "सेकंद",
    heroColor: "#DDD6FE",
    headline: "Word-synced Konkani captions across Devanagari and Romi Konkani styles.",
    overview:
      "Celebrate Goan culture, music, travel vlogs, and Konkani storytelling with natural support for both Romi Konkani (`Roman` mode) and official Devanagari Konkani (`Native` mode).",
    highlights: [
      { label: "Speech Model Tag", value: "kok-IN", detail: "Official Sarvam saaras:v4 Konkani model" },
      { label: "Romi & Devanagari", value: "Both Scripts", detail: "Use Roman for Romi or Native for कोंकणी" },
      { label: "Fonts Included", value: "Devanagari+Sans", detail: "Loaded Devanagari & clean geometric Sans" },
      { label: "Browser Privacy", value: "Free & Local", detail: "No account or cloud media uploads" },
    ],
    examples: {
      roman: "Hea videont Konkani captions barobar vellar distat.",
      mixed: "ह्या video त Konkani आणि English captions sync जातात.",
      native: "ह्या व्हिडिओत कोंकणी कॅप्शन वेळार दिसतात.",
    },
    specs: [
      { aspect: "Language Code", detail: "kok-IN (Konkani India)" },
      { aspect: "Dual Script Advantage", detail: "Roman mode mirrors everyday Goan Romi Konkani; Native outputs Devanagari" },
      { aspect: "Custom Dialect Words", detail: "Up to 50 custom regional words or coastal expressions supported" },
      { aspect: "Inline Polish", detail: "Click any word to tune dialect spellings cleanly" },
      { aspect: "Export Formats", detail: "1080p MP4, SubRip (.srt), WebVTT (.vtt), and TXT" },
    ],
    deepDive: [
      {
        title: "Unique Dual-Community Script Fit (Romi & Devanagari)",
        body: "Across Goa and the Konkan coast, many viewers read Romi Konkani while educational and official media uses Devanagari. Kaptions supports both workflows cleanly through simple Roman vs. Native script selection.",
      },
      {
        title: "Preserve Authentic Regional Vocabulary",
        body: "Add Goan localities, cultural festivals, or coastal culinary words into Custom words so every noun transcribes accurately.",
      },
      {
        title: "Accessible Creator Tools for Free",
        body: "Small regional languages rarely get first-class studio tools. Kaptions unlocks all 120 templates and free watermark-free MP4 export equally for Konkani.",
      },
    ],
    tips: [
      "Choose Roman mode for Romi-script social posts and coastal travel reels.",
      "Choose Native mode for official Devanagari cultural & educational videos.",
      "Refine nasal vowel endings easily in the inline word editor.",
    ],
    faq: [
      {
        question: "Does Kaptions support both Romi Konkani and Devanagari?",
        answer: "Yes! Pick Roman mode for Romi-style Latin text or Native mode for Devanagari कोंकणी.",
      },
      {
        question: "Can I add Konkani dialect terms to help transcription?",
        answer: "Yes, use Custom words in Captions > Settings to guide up to 50 domain words.",
      },
      {
        question: "Are Konkani videos kept private on my device?",
        answer: "Yes, only compact audio snippets hit the transcription route while video files stay locally in browser memory.",
      },
    ],
  },
];
