import type { LanguageGuide } from "@/content/languageData/types";

export const EAST_NORTH_AND_CLASSICAL_LANGUAGES: readonly LanguageGuide[] = [
  {
    slug: "bengali",
    name: "Bengali",
    nativeName: "বাংলা",
    code: "Bengali",
    bcp47: "bn-IN",
    scriptName: "Bengali-Assamese Script",
    family: "Indo-Aryan",
    region: "West Bengal, Tripura & Global Bengali Creators",
    secondsWord: "সেকেন্ড",
    heroColor: "#C4B5FD",
    headline: "Clean Bengali & Banglish captions synced to every word in your browser.",
    overview:
      "Created for Kolkata cinema essays, Bengali storytelling reels, tutorials, and podcasts — switch smoothly between Roman (Banglish), Mixed, and rich বাংলা Unicode rendered with Noto Sans Bengali.",
    highlights: [
      { label: "Speech Model Tag", value: "bn-IN", detail: "Sarvam saaras:v4 Bengali recognition" },
      { label: "Script Modes", value: "3 Modes", detail: "Roman Banglish, Mixed & Native বাংলা" },
      { label: "Juktakkhor Support", value: "Built-in", detail: "Loaded Noto Sans Bengali ligatures" },
      { label: "Cost & Limits", value: "$0 Forever", detail: "Unlimited 1080p MP4 & SRT exports" },
    ],
    examples: {
      roman: "Ei video te Bangla captions ekdom sothik somoye ashbe.",
      mixed: "এই video তে Bangla এবং English captions sync হবে।",
      native: "এই ভিডিওতে বাংলা ক্যাপশন ঠিক সময়ে দেখা যাবে।",
    },
    specs: [
      { aspect: "Language Code", detail: "bn-IN (Bengali India)" },
      { aspect: "Script Fidelity", detail: "Handles conjunct characters (যুক্তাক্ষর) & matras (`া`, `ি`, `ো`, `ৌ`) cleanly" },
      { aspect: "Banglish Support", detail: "Clean Roman transliteration for quick mobile reading" },
      { aspect: "Recommended Presets", detail: "Atelier Serif, Frosted Bar, Pure Jakarta, Cinema Sub" },
      { aspect: "All Export Formats", detail: "1080p/720p MP4, SubRip (.srt), WebVTT (.vtt), Plain Script (.txt)" },
    ],
    deepDive: [
      {
        title: "Crisp Conjunct Ligatures (যুক্তাক্ষর) Without Rendering Glitches",
        body: "Bengali stacked consonants require careful line-height and font shaping. Kaptions preloads Google Noto Sans Bengali so matras and subjoined consonants render cleanly inside both preview and exported MP4 files.",
      },
      {
        title: "Natural Code-Switching for Film, Culture & Tech",
        body: "Bengali creators frequently weave English terms directly into commentary. Mixed mode keeps technical nouns sharp in Latin letters while surrounding speech stays in expressive বাংলা.",
      },
      {
        title: "Find & Replace + Inline Editing",
        body: "Polish dialectal nuances (`কি`/`কী`, regional idioms) in seconds with inline caption editing and bulk Find & Replace.",
      },
    ],
    tips: [
      "Choose Mixed mode for technical tutorials and product reviews.",
      "Choose Roman mode when targeting broad pan-Indian short-form viewers.",
      "Try Cinema Sub or Obsidian Strip for understated, readable native বাংলা subtitles.",
    ],
    faq: [
      {
        question: "Do Bengali conjunct letters look clean in downloaded MP4s?",
        answer: "Yes. Google Noto Sans Bengali is preloaded for canvas rendering before MP4 export begins.",
      },
      {
        question: "Can I add Bengali film or literature names as hints?",
        answer: "Yes, pass up to 50 custom terms in Captions > Settings before or during re-transcription.",
      },
      {
        question: "Is there any watermark on exported Bengali videos?",
        answer: "Never. Every MP4, SRT, and WebVTT export from Kaptions is completely unwatermarked and free.",
      },
    ],
  },
  {
    slug: "punjabi",
    name: "Punjabi",
    nativeName: "ਪੰਜਾਬੀ",
    code: "Punjabi",
    bcp47: "pa-IN",
    scriptName: "Gurmukhi Script",
    family: "Indo-Aryan",
    region: "Punjab, Chandigarh, Haryana & Diaspora",
    secondsWord: "ਸਕਿੰਟ",
    heroColor: "#FDE68A",
    headline: "Crisp Punjabi captions across Roman and Native Gurmukhi script.",
    overview:
      "Power Punjabi podcasts, music clips, lifestyle vlogs, and educational explainers with clean Romanized Punjabi, Mixed, or crisp ਪੰਜਾਬੀ Gurmukhi captions right in your browser.",
    highlights: [
      { label: "Speech Model Tag", value: "pa-IN", detail: "Sarvam saaras:v4 Punjabi engine" },
      { label: "Script Modes", value: "3 Modes", detail: "Roman, Mixed & Native ਪੰਜਾਬੀ" },
      { label: "Gurmukhi Webfont", value: "Built-in", detail: "Preloaded Noto Sans Gurmukhi ligatures" },
      { label: "100% Free", value: "No Quotas", detail: "Unlimited duration & 120 modern templates" },
    ],
    examples: {
      roman: "Es video vich Punjabi captions bilkul sahi samay te aunge.",
      mixed: "ਇਸ video ਵਿੱਚ Punjabi ਅਤੇ English captions sync ਹੋਣਗੇ।",
      native: "ਇਸ ਵੀਡੀਓ ਵਿੱਚ ਪੰਜਾਬੀ ਕੈਪਸ਼ਨ ਬਿਲਕੁਲ ਸਹੀ ਸਮੇਂ ਤੇ ਦਿਖਣਗੇ।",
    },
    specs: [
      { aspect: "Language Code", detail: "pa-IN (Punjabi India)" },
      { aspect: "Gurmukhi Precision", detail: "Supports tippi, bindi, addak, and Punjabi vowel marks cleanly" },
      { aspect: "Pop & Creator Presets", detail: "Supports Kinetic Pop, Neon Glow, Glass Capsules, and Clean Sans" },
      { aspect: "Silence Finder", detail: "Jump directly between spoken beats or pauses in podcasts" },
      { aspect: "Export Readiness", detail: "MP4 (9:16, 16:9, 1:1, Auto) + SRT, VTT & TXT" },
    ],
    deepDive: [
      {
        title: "Made for High-Energy Music, Podcasts & Reels",
        body: "Whether syncing punchy lyrical quotes or conversational Chandigarh podcasts, Kaptions aligns each Punjabi word to exact audio peaks and keeps active words snappy.",
      },
      {
        title: "Clean Gurmukhi Top-Bar Alignment",
        body: "Loaded Noto Sans Gurmukhi preserves crisp Punjabi top-bars and nasal marks (`ਬਿੰਦੀ` and `ਟਿੱਪੀ`) cleanly inside modern glass pills and neon highlights.",
      },
      {
        title: "Instant Format Flexibility",
        body: "Turn a widescreen landscape interview into portrait 9:16 clips using the top bar ratio switcher, keeping safe caption zones visible cleanly.",
      },
    ],
    tips: [
      "Toggle Safe Caption Zones inside Studio when formatting 9:16 Reels.",
      "Use Roman mode for casual Hinglish/Punjabi-English hooks.",
      "Keep Custom words ready for Punjabi studio names and artists.",
    ],
    faq: [
      {
        question: "Does Studio preload Gurmukhi fonts for MP4 exports?",
        answer: "Yes, Noto Sans Gurmukhi loads natively for both live playback and burned-in MP4 export.",
      },
      {
        question: "Can I add Punjabi + English songs or podcast dialogues?",
        answer: "Yes, Mixed and Roman modes handle Punjabi-English code-switching naturally.",
      },
      {
        question: "Can I fix spellings inline after generating?",
        answer: "Click any word to adjust spelling without disturbing timing sync.",
      },
    ],
  },
  {
    slug: "odia",
    name: "Odia",
    nativeName: "ଓଡ଼ିଆ",
    code: "Odia",
    bcp47: "od-IN",
    scriptName: "Odia Script (Kalinga-Brahmic)",
    family: "Indo-Aryan",
    region: "Odisha & Eastern India",
    secondsWord: "ସେକେଣ୍ଡ",
    heroColor: "#F9A8D4",
    headline: "Readable Odia & Romanized Odia captions synced effortlessly.",
    overview:
      "Caption Odia stories, educational explainer reels, news clips, and travel vlogs cleanly in Roman letters, Mixed script, or authentic ଓଡ଼ିଆ Unicode with loaded Noto Sans Oriya font support.",
    highlights: [
      { label: "Speech Model Tag", value: "od-IN", detail: "Sarvam saaras:v4 Odia code" },
      { label: "Script Modes", value: "3 Modes", detail: "Roman, Mixed & Native ଓଡ଼ିଆ" },
      { label: "Odia Font Stack", value: "Built-in", detail: "Loaded Noto Sans Oriya curves" },
      { label: "Zero Watermarks", value: "$0 Forever", detail: "Clean browser video & SRT downloads" },
    ],
    examples: {
      roman: "Ei video re Odia captions sathik samayare asiba.",
      mixed: "ଏହି video ରେ Odia ଏବଂ English captions sync ହେବ।",
      native: "ଏହି ଭିଡିଓରେ ଓଡ଼ିଆ କ୍ୟାପସନ୍ ସଠିକ୍ ସମୟରେ ଦେଖାଯିବ।",
    },
    specs: [
      { aspect: "Language Code", detail: "od-IN (Odia India)" },
      { aspect: "Rounded Odia Loops", detail: "Generous capsule padding avoids clipping circular vowel arches" },
      { aspect: "Roman & Mixed Output", detail: "Instant transliteration alongside pure Odia Unicode" },
      { aspect: "Inline Subtitle Controls", detail: "Split/merge lines, Find & Replace, global +/-0.2s timing nudge" },
      { aspect: "Deliverables", detail: "1080p MP4, SubRip (.srt), WebVTT (.vtt), Plain TXT" },
    ],
    deepDive: [
      {
        title: "First-Class Native Odia Support Without Extra Subscriptions",
        body: "Most Western caption tools omit Odia completely. Kaptions integrates Sarvam's native `od-IN` recognition and loads Google Noto Sans Oriya directly into your browser canvas.",
      },
      {
        title: "Clean Arched Glyph Clearance",
        body: "Odia characters feature signature top arches (`ଓ`, `ଇ`, `ଆ`) that clip in cramped subtitle boxes. Kaptions' optical line measurement expands box heights proportionally so headlines always stay crisp.",
      },
      {
        title: "Built for Educators & Regional Storytellers",
        body: "Explain STEM lessons, Odisha heritage, and local current affairs with clean `.srt` files for YouTube plus stylized social clips.",
      },
    ],
    tips: [
      "Use clean sans presets like Indic Noto Clean or Frosted Bar for high Odia legibility.",
      "Keep lines to 3–4 words for comfortable portrait mobile reading.",
      "Pass regional district or temple names into Custom words beforehand.",
    ],
    faq: [
      {
        question: "Why does the API tag say od-IN?",
        answer: "Sarvam AI's speech-to-text API specifies `od-IN` for Odia recognition cleanly across transcribe, translit, and codemix modes.",
      },
      {
        question: "Are Odia `.srt` files downloadable free?",
        answer: "Yes, every export format (`.srt`, `.vtt`, `.txt`, and MP4) is completely free.",
      },
      {
        question: "Can I resize captions vertically over my footage?",
        answer: "Yes, open Text Style > Vertical position to adjust placement seamlessly.",
      },
    ],
  },
  {
    slug: "assamese",
    name: "Assamese",
    nativeName: "অসমীয়া",
    code: "Assamese",
    bcp47: "as-IN",
    scriptName: "Assamese-Bengali Script",
    family: "Indo-Aryan",
    region: "Assam & Northeast India",
    secondsWord: "ছেকেণ্ড",
    heroColor: "#86EFAC",
    headline: "Authentic Assamese captions with distinct ৰ and ৱ glyph support.",
    overview:
      "Caption Assamese vlogs, music commentary, news reels, and cultural stories cleanly in Roman, Mixed, or native অসমীয়া Unicode — preserving distinct Assamese glyphs cleanly in browser Studio.",
    highlights: [
      { label: "Speech Model Tag", value: "as-IN", detail: "Sarvam saaras:v4 Assamese model" },
      { label: "Script Modes", value: "3 Modes", detail: "Roman, Mixed & Native অসমীয়া" },
      { label: "Assamese Script", value: "Built-in", detail: "Loaded Noto Sans Bengali/Assamese stack" },
      { label: "Cost & Storage", value: "$0 Local", detail: "Browser-only editing and clean exports" },
    ],
    examples: {
      roman: "Ei video tut Axomiya captions thik xomoyot ahibo.",
      mixed: "এই video টোত Assamese আৰু English captions sync হ’ব।",
      native: "এই ভিডিঅ’টোত অসমীয়া কেপচন সঠিক সময়ত দেখা যাব।",
    },
    specs: [
      { aspect: "Language Code", detail: "as-IN (Assamese India)" },
      { aspect: "Assamese Character Distinction", detail: "Supports Assamese-specific `ৰ` (ro) and `ৱ` (wo) glyphs accurately" },
      { aspect: "Axomiya Romanization", detail: "Phonetic Latin output suited for Guwahati & social media creators" },
      { aspect: "Browser NLE Editing", detail: "Instant word editing, splitting, merging, and timing nudges" },
      { aspect: "Exports", detail: "1080p MP4, `.srt`, `.vtt`, and `.txt` at zero cost" },
    ],
    deepDive: [
      {
        title: "Assamese-Specific Characters (`ৰ`, `ৱ`) Preserved Accurately",
        body: "Unlike generic models that misclassify Assamese speech as Bengali, `as-IN` outputs distinct Assamese orthography and vocabulary natively, paired with full glyph coverage in Studio.",
      },
      {
        title: "Accessible Across Desktop & Mobile Browsers",
        body: "Edit Assamese travel films, Northeast documentary clips, and daily social stories on any laptop or phone without installing heavy desktop plugins.",
      },
      {
        title: "Seamless Mixed Vocabulary",
        body: "Blend English terms cleanly using Mixed mode or unify everything in Romanized Axomiya.",
      },
    ],
    tips: [
      "Pick Mixed mode for Assam educational or tech commentary videos.",
      "Double-check phonetic spellings like x/h/s choices in Roman mode with inline word editing.",
      "Export both `.srt` and burned-in MP4 in one session.",
    ],
    faq: [
      {
        question: "Does Studio render Assamese `ৰ` and `ৱ` properly?",
        answer: "Yes, loaded Noto fonts include full Assamese Unicode blocks cleanly.",
      },
      {
        question: "Can I add local Bihu or town names before captioning?",
        answer: "Yes, enter up to 50 custom terms inside Settings before starting transcription.",
      },
      {
        question: "Is Assamese available without any upgrade?",
        answer: "Yes, every language in Kaptions is completely free with no paywalls.",
      },
    ],
  },
  {
    slug: "urdu",
    name: "Urdu",
    nativeName: "اردو",
    code: "Urdu",
    bcp47: "ur-IN",
    scriptName: "Perso-Arabic Script (RTL)",
    family: "Indo-Aryan",
    region: "Pan-India, Telangana, UP, J&K & Global",
    secondsWord: "سیکنڈ",
    heroColor: "#67E8F9",
    headline: "Crisp Urdu captions in Roman, Mixed, or right-to-left اردو script.",
    overview:
      "Caption Urdu poetry, Deccani & Lucknowi reels, podcasts, news explainers, and history channels — choose clean Roman Urdu for effortless mobile reach or native right-to-left اردو script.",
    highlights: [
      { label: "Speech Model Tag", value: "ur-IN", detail: "Sarvam saaras:v4 Urdu recognition" },
      { label: "Script Modes", value: "3 Modes", detail: "Roman Urdu, Mixed & Native اردو" },
      { label: "Arabic/Urdu Font", value: "Built-in", detail: "Loaded Noto Sans Arabic chain" },
      { label: "100% Free", value: "Unlimited", detail: "No minutes limit or export watermark" },
    ],
    examples: {
      roman: "Is video mein Urdu captions bilkul durust waqt par aate hain.",
      mixed: "اس video میں Urdu اور English captions بالکل sync آئیں گے۔",
      native: "اس ویڈیو میں اردو کیپشنز بالکل صحیح وقت پر نظر آئیں گے۔",
    },
    specs: [
      { aspect: "Language Code", detail: "ur-IN (Urdu India)" },
      { aspect: "Roman Urdu Mastery", detail: "Ideal for creators wanting accessible Urdu poetry & commentary in Latin script" },
      { aspect: "Perso-Arabic Connecting Forms", detail: "Preloaded Noto Sans Arabic shapes connected Urdu letters accurately" },
      { aspect: "Recommended Presets", detail: "Soft Editorial, Cinema Sub, Indic Noto Clean, Frosted Bar" },
      { aspect: "Exports", detail: "1080p MP4, SubRip (.srt), WebVTT (.vtt), and TXT" },
    ],
    deepDive: [
      {
        title: "Roman Urdu for Unmatched Social Reach + Native اردو for Classic Elegance",
        body: "Many young viewers love listening to Urdu shayari and commentary while reading fast Roman Urdu on Instagram and YouTube Shorts. Meanwhile, documentaries and literary creators prefer native اردو script — Kaptions gives you both seamlessly.",
      },
      {
        title: "Connected Letter Shaping in Browser Canvas",
        body: "Right-to-left Urdu letters join together contextually (`Initial`, `Medial`, `Final`). Browser canvas text shaping pairs cleanly with preloaded Noto Sans Arabic when rendering captions.",
      },
      {
        title: "Precision Word Edits for Literary Vocabulary",
        body: "Use Custom words for classical literary terms, poet names, or regional vocabulary before generating.",
      },
    ],
    tips: [
      "Use Roman mode when reaching both Urdu and Hindi-reading audiences simultaneously.",
      "Choose single-font clean sans styles (like Indic Noto Clean or Cinema Sub) for native RTL اردو.",
      "Export `.srt` directly to archive bilingual subtitles alongside your MP4.",
    ],
    faq: [
      {
        question: "Can I make Roman Urdu captions easily?",
        answer: "Yes! Default Roman mode converts spoken Urdu cleanly into readable Romanized Urdu.",
      },
      {
        question: "Are right-to-left Urdu scripts readable in the Video Preview?",
        answer: "Yes, Noto Sans Arabic is loaded into Canvas and DOM rendering stacks cleanly.",
      },
      {
        question: "Does `.srt` preserve UTF-8 Urdu script properly?",
        answer: "Yes, exported `.srt` and `.vtt` files preserve full UTF-8 Perso-Arabic characters.",
      },
    ],
  },
  {
    slug: "nepali",
    name: "Nepali",
    nativeName: "नेपाली",
    code: "Nepali",
    bcp47: "ne-IN",
    scriptName: "Devanagari",
    family: "Indo-Aryan",
    region: "Sikkim, Darjeeling, Himachal & Himalayan Diaspora",
    secondsWord: "सेकेन्ड",
    heroColor: "#FED7AA",
    headline: "Natural Nepali captions synced across Roman and Devanagari script.",
    overview:
      "Caption mountain travel films, Nepali podcasts, music commentary, and everyday vlogs with clean Romanized Nepali, Mixed script, or Devanagari नेपाली right inside your browser.",
    highlights: [
      { label: "Speech Model Tag", value: "ne-IN", detail: "Sarvam saaras:v4 Nepali recognition" },
      { label: "Script Modes", value: "3 Modes", detail: "Roman, Mixed & Native नेपाली" },
      { label: "Devanagari Stack", value: "Built-in", detail: "Loaded Noto Sans Devanagari" },
      { label: "Zero Cost", value: "$0 Local", detail: "Clean browser MP4 & SRT exports" },
    ],
    examples: {
      roman: "Yo video ma Nepali captions thik samayama aauchhan.",
      mixed: "यो video मा Nepali र English captions अचूक sync हुन्छन्।",
      native: "यो भिडियोमा नेपाली क्याप्शन ठीक समयमा देखिन्छन्।",
    },
    specs: [
      { aspect: "Language Code", detail: "ne-IN (Nepali India)" },
      { aspect: "Spoken Cadence", detail: "Tuned for Himalayan Nepali verb inflections and conversational particles (`छ`, `होस्`, `पो`)" },
      { aspect: "Typography Styles", detail: "All 120 modern templates unlocked including clean editorial & frosted bars" },
      { aspect: "Offline-Ready Privacy", detail: "Source video remains on your device cleanly" },
      { aspect: "Subtitles", detail: "Instant `.srt`, `.vtt`, `.txt`, and 1080p burned-in MP4" },
    ],
    deepDive: [
      {
        title: "Built for Travel Creators, Vloggers & Podcasts",
        body: "From Sikkim and Darjeeling filmmakers to community podcasters worldwide, `ne-IN` preserves Nepali verb markers cleanly rather than mis-transcribing them as Hindi.",
      },
      {
        title: "Clean Mixed Mode for Educational & Tech Clips",
        body: "Retain crisp English tech or outdoor gear names alongside Devanagari नेपाली phrasing.",
      },
      {
        title: "No Watermarks on Scenic Landscapes",
        body: "Keep mountain scenery spotless by pairing subtle Cinema Sub or Apple Focus captions with watermark-free 1080p downloads.",
      },
    ],
    tips: [
      "Add trail names, peaks, and regional terms in Custom words.",
      "Choose Cinema Sub or Manrope Air for breathtaking travel reels.",
      "Export `.srt` to attach optional closed captions on YouTube.",
    ],
    faq: [
      {
        question: "Does Nepali use a separate speech tag from Hindi?",
        answer: "Yes, selecting Nepali sends `ne-IN` to accurately recognize Nepali grammar and vocabulary.",
      },
      {
        question: "Can I add custom location names before captioning?",
        answer: "Yes, up to 50 custom keywords can be entered right in Captions Settings.",
      },
      {
        question: "Are there any caps on 4K or long travel vlogs?",
        answer: "Videos stay local in your browser and export smoothly at crisp 1080p or 720p HD.",
      },
    ],
  },
  {
    slug: "kashmiri",
    name: "Kashmiri",
    nativeName: "कॉशुर / کٲشُر",
    code: "Kashmiri",
    bcp47: "ks-IN",
    scriptName: "Perso-Arabic & Devanagari",
    family: "Indo-Aryan (Dardic)",
    region: "Jammu & Kashmir & Global Kashmiri Community",
    secondsWord: "سؠکنڈ",
    heroColor: "#E9D5FF",
    headline: "Word-timed Kashmiri captions preserving cultural nuance across scripts.",
    overview:
      "Generate clear word-timed Kashmiri captions for cultural storytelling, oral histories, poetry, and vlogs across accessible Roman transliteration, Mixed, and Native script.",
    highlights: [
      { label: "Speech Model Tag", value: "ks-IN", detail: "Sarvam saaras:v4 Kashmiri model" },
      { label: "Script Modes", value: "3 Modes", detail: "Roman, Mixed & Native script" },
      { label: "Font Support", value: "Built-in", detail: "Loaded Arabic & Devanagari Noto chains" },
      { label: "Privacy", value: "Browser-Only", detail: "Zero cloud media storage or paywalls" },
    ],
    examples: {
      roman: "Yath videoyas manz chhi Kashmiri captions waktas peth yivaan.",
      mixed: "یتھ video منز چھی Kashmiri تہٕ English captions sync گژھان۔",
      native: "یتھ ویڈیوس منز چھی کٲشُر کیپشن وقتس پیٹھ یوان۔",
    },
    specs: [
      { aspect: "Language Code", detail: "ks-IN (Kashmiri India)" },
      { aspect: "Vowel Richness", detail: "Preserves central vowels and Kashmiri Dardic phonetics cleanly in Roman mode" },
      { aspect: "Script Coverage", detail: "Loaded Perso-Arabic & Devanagari fonts render captions cleanly" },
      { aspect: "Manual Polish", detail: "Inline word editing + bulk Find & Replace included" },
      { aspect: "Outputs", detail: "Burned-in MP4, `.srt`, `.vtt`, and plain `.txt`" },
    ],
    deepDive: [
      {
        title: "Accessible Captions for Oral Histories & Cultural Storytelling",
        body: "Supporting regional Dardic languages in consumer software empowers filmmakers and storytellers preserving Kashmiri folk songs, interviews, and podcasts without specialized software.",
      },
      {
        title: "Roman Mode Simplifies Shared Readability",
        body: "Because Kashmiri readers use both Perso-Arabic and Devanagari traditions, Roman mode gives everyone a shared phonetic layer across short-form social clips.",
      },
      {
        title: "Effortless Inline Spelling Adjustments",
        body: "Refine regional pronunciations word-by-word without shifting audio synchronization.",
      },
    ],
    tips: [
      "Add family names, valley towns, or cultural terms in Custom words first.",
      "Use Roman mode when sharing across varied script audiences.",
      "Clean up regional words swiftly using Search & Replace.",
    ],
    faq: [
      {
        question: "Why use Roman mode for social Kashmiri Reels?",
        answer: "Roman transliteration bridges readers accustomed to either Perso-Arabic or Devanagari Kashmiri orthography.",
      },
      {
        question: "Can I refine Kashmiri words manually in the editor?",
        answer: "Yes, every word slot is editable inline while retaining exact timestamps.",
      },
      {
        question: "Is Kashmiri unlocked free?",
        answer: "Yes, all 23 supported languages on Kaptions are 100% free.",
      },
    ],
  },
  {
    slug: "sindhi",
    name: "Sindhi",
    nativeName: "سنڌي / सिन्धी",
    code: "Sindhi",
    bcp47: "sd-IN",
    scriptName: "Perso-Arabic & Devanagari",
    family: "Indo-Aryan",
    region: "Gujarat, Maharashtra, Rajasthan & Global Diaspora",
    secondsWord: "سيڪنڊ",
    heroColor: "#A5F3FC",
    headline: "Sindhi video captions in Roman, Mixed, or Native script right in browser.",
    overview:
      "Transcribe and style Sindhi community interviews, family recipes, podcasts, and cultural stories across Roman phonetic spelling, Mixed, and Native script with zero fees.",
    highlights: [
      { label: "Speech Model Tag", value: "sd-IN", detail: "Sarvam saaras:v4 Sindhi code" },
      { label: "Script Modes", value: "3 Modes", detail: "Roman, Mixed & Native script" },
      { label: "Dual Script Fonts", value: "Built-in", detail: "Loaded Arabic & Devanagari Noto fonts" },
      { label: "No Limits", value: "Browser Studio", detail: "Free MP4, SRT, WebVTT & TXT export" },
    ],
    examples: {
      roman: "Hin video mein Sindhi captions sahi waqt te achanda aahin.",
      mixed: "هن video ۾ Sindhi ۽ English captions sync ٿيندا آهن.",
      native: "هن وڊيو ۾ سنڌي ڪيپشن صحيح وقت تي نظر ايندا.",
    },
    specs: [
      { aspect: "Language Code", detail: "sd-IN (Sindhi India)" },
      { aspect: "Implosive Phonetics", detail: "Built to follow natural Sindhi cadence and conversational flow" },
      { aspect: "Unicode Support", detail: "Renders extended Sindhi Arabic characters and Devanagari smoothly" },
      { aspect: "Clean UI Editor", detail: "Word split/merge and inline editing included" },
      { aspect: "Exports", detail: "1080p MP4, `.srt`, `.vtt`, `.txt`" },
    ],
    deepDive: [
      {
        title: "Keep Sindhi Heritage Stories Accessible Across Generations",
        body: "Younger generations across India and globally often read Latin/Roman or Devanagari while elders read Arabic script. Kaptions lets creators switch modes anytime without re-uploading.",
      },
      {
        title: "Clean Styling That Puts Storytelling First",
        body: "Minimal presets like Pure Jakarta and Apple Focus keep the speaker visible and clear without loud distraction.",
      },
      {
        title: "Complete Local Control",
        body: "Family archives and community interviews stay safely in browser storage with automatic draft saving.",
      },
    ],
    tips: [
      "Add family names or traditional dishes into Custom words.",
      "Use Mixed mode if English technical nouns appear in interviews.",
      "Download `.srt` transcripts alongside MP4 files to preserve written archives.",
    ],
    faq: [
      {
        question: "Are projects auto-saved if I pause editing halfway through?",
        answer: "Yes, Studio automatically saves projects in your browser's local storage.",
      },
      {
        question: "Can I use Roman Sindhi captions on Reels?",
        answer: "Yes, pick Roman mode before transcribing to generate accessible Latin-script Sindhi.",
      },
      {
        question: "Are watermarks ever added to free Sindhi videos?",
        answer: "No. All exports are completely clean and unwatermarked.",
      },
    ],
  },
  {
    slug: "sanskrit",
    name: "Sanskrit",
    nativeName: "संस्कृतम्",
    code: "Sanskrit",
    bcp47: "sa-IN",
    scriptName: "Devanagari",
    family: "Indo-Aryan (Classical)",
    region: "Pan-India Classical & Academic Communities",
    secondsWord: "क्षणे",
    heroColor: "#FCA5A5",
    headline: "Precise Sanskrit captions for shlokas, lectures, and classical recitations.",
    overview:
      "Caption Sanskrit recitations, Subhashitas, educational lessons, and Vedic chants with accurate Devanagari word alignment, clear visarga/anusvara rendering, or diacritic-friendly Roman output.",
    highlights: [
      { label: "Speech Model Tag", value: "sa-IN", detail: "Sarvam saaras:v4 Sanskrit code" },
      { label: "Script Modes", value: "3 Modes", detail: "Roman, Mixed & Pure Devanagari संस्कृतम्" },
      { label: "Classical Typography", value: "Built-in", detail: "Loaded Devanagari ligatures & conjuncts" },
      { label: "Clean Export", value: "$0 Local", detail: "1080p MP4, SRT, WebVTT & TXT" },
    ],
    examples: {
      roman: "Asmin drishyapathe Samskrita shabdah samyak drishyante.",
      mixed: "अस्मिन् video मध्ये संस्कृतस्य शब्द-timing सम्यक् अस्ति।",
      native: "अस्मिन् चलच्चित्रे संस्कृत-वाक्यानि सम्यक् समये दृश्यन्ते।",
    },
    specs: [
      { aspect: "Language Code", detail: "sa-IN (Sanskrit India)" },
      { aspect: "Compound Word Sync", detail: "Supports splitting long sandhi compounds cleanly across readable cues" },
      { aspect: "Chant & Lecture Rhythm", detail: "Highlight word-by-word meters clearly for students" },
      { aspect: "Recommended Presets", detail: "Atelier Serif, Soft Editorial, Cinema Sub, Indic Noto Clean" },
      { aspect: "Academic Deliverables", detail: "Download clean `.txt` transcripts or `.srt` lesson tracks" },
    ],
    deepDive: [
      {
        title: "Word-by-Word Learning Clarity for Students",
        body: "Sanskrit learners benefit enormously when each spoken pada highlights in lockstep with audio recitation. Use Highlight or Active Box templates so listeners follow meter and pronunciation accurately.",
      },
      {
        title: "Split Long Samasa Compounds Cleanly",
        body: "If a spoken line contains a long compound word, click Split Line right inside Studio to break visual phrasing at natural chandas pauses.",
      },
      {
        title: "Crisp Devanagari Halanta & Anusvara Support",
        body: "Google Noto Sans Devanagari keeps halant marks (`्`), visarga (`ः`), and complex conjuncts clear across both desktop presentations and vertical Reels.",
      },
    ],
    tips: [
      "Choose Native mode for Devanagari classrooms and recitation channels.",
      "Reduce Words per line to 2–3 in Settings for classical verse pacing.",
      "Use Atelier Serif or Soft Editorial for calm documentary warmth.",
    ],
    faq: [
      {
        question: "Can I break long Sanskrit verses cleanly into separate caption lines?",
        answer: "Yes, use the Split button in the Caption Editor or lower Words per line in Settings.",
      },
      {
        question: "Does it support Roman transliteration for beginners?",
        answer: "Yes, Roman mode converts audio into Latin script cleanly.",
      },
      {
        question: "Can I download the plain text transcript of a Sanskrit lecture?",
        answer: "Yes, use Copy Transcript or Export Plain Script (.txt).",
      },
    ],
  },
  {
    slug: "santali",
    name: "Santali",
    nativeName: "ᱥᱟᱱᱛᱟᱲᱤ",
    code: "Santali",
    bcp47: "sat-IN",
    scriptName: "Ol Chiki (ᱚᱞ ᱪᱤᱠᱤ)",
    family: "Austroasiatic (Munda)",
    region: "Jharkhand, Odisha, West Bengal, Bihar & Assam",
    secondsWord: "ᱴᱤᱯᱤᱡ",
    heroColor: "#D9F99D",
    headline: "Santali video captions with authentic Ol Chiki (ᱚᱞ ᱪᱤᱠᱤ) font rendering.",
    overview:
      "Empower Santali creators, news channels, and cultural storytellers with browser-only captions supporting both accessible Roman spelling and genuine Ol Chiki (`ᱥᱟᱱᱛᱟᱲᱤ`) script loaded natively.",
    highlights: [
      { label: "Speech Model Tag", value: "sat-IN", detail: "Sarvam saaras:v4 Santali support" },
      { label: "Script Modes", value: "3 Modes", detail: "Roman, Mixed & Native ᱥᱟᱱᱛᱟᱲᱤ" },
      { label: "Ol Chiki Webfont", value: "Built-in", detail: "Loaded Google Noto Sans Ol Chiki" },
      { label: "100% Free", value: "Zero Gatekeeping", detail: "All styles & MP4 exports unlocked" },
    ],
    examples: {
      roman: "Noa video re Santali captions thik okte re nelok a.",
      mixed: "ᱱᱚᱣᱟ video ᱨᱮ Santali ᱟᱨ English captions sync ᱛᱟᱦᱮᱸᱱᱟ᱾",
      native: "ᱱᱚᱣᱟ ᱵᱷᱤᱰᱤᱭᱳ ᱨᱮ ᱥᱟᱱᱛᱟᱲᱤ ᱠᱮᱯᱥᱚᱱ ᱴᱷᱤᱠ ᱚᱠᱛᱚ ᱨᱮ ᱧᱮᱞᱚᱜᱼᱟ᱾",
    },
    specs: [
      { aspect: "Language Code", detail: "sat-IN (Santali India)" },
      { aspect: "Dedicated Ol Chiki Font", detail: "Loads Noto Sans Ol Chiki directly — zero missing-box glyphs" },
      { aspect: "Accessible Romanization", detail: "Latin script option for broad regional readability" },
      { aspect: "Full Inline Editor", detail: "Easy word-level spelling refinements" },
      { aspect: "Export Pipeline", detail: "1080p MP4 burn-in plus UTF-8 `.srt`, `.vtt`, and `.txt`" },
    ],
    deepDive: [
      {
        title: "True Ol Chiki Glyph Rendering Without System Font Hiccups",
        body: "Many phones and laptops lack Ol Chiki (`U+1C50..U+1C7F`) pre-installed. Kaptions bundles Google Noto Sans Ol Chiki right into the canvas and UI pipeline so every exported video displays crisp Ol Chiki characters anywhere.",
      },
      {
        title: "Supporting Indigenous Voice Creators Equally",
        body: "Kaptions unlocks the exact same 120 modern templates, silence tools, and watermark-free MP4 rendering for Santali creators at zero cost.",
      },
      {
        title: "Smooth Script Switching",
        body: "Run Roman captions for wide outreach or Native Ol Chiki for community heritage media.",
      },
    ],
    tips: [
      "Use Indic Noto Clean or Milk Capsule for maximum Ol Chiki character spacing.",
      "Provide village, festival, or clan nouns in Custom words before transcribing.",
      "Keep `.srt` archives for community media preservation.",
    ],
    faq: [
      {
        question: "Will Ol Chiki script show properly even on older devices during MP4 export?",
        answer: "Yes! Kaptions loads Google Noto Sans Ol Chiki into the browser canvas before encoding every video frame.",
      },
      {
        question: "Can I edit words inline if local Santali dialects vary?",
        answer: "Yes, every word can be edited directly in Studio while keeping speech timing intact.",
      },
      {
        question: "Is there any extra fee for Santali?",
        answer: "Zero. Everything in Kaptions is 100% free.",
      },
    ],
  },
  {
    slug: "manipuri",
    name: "Manipuri",
    nativeName: "ꯃꯩꯇꯩꯂꯣꯟ",
    code: "Manipuri",
    bcp47: "mni-IN",
    scriptName: "Meitei Mayek / Bengali",
    family: "Sino-Tibetan (Tibeto-Burman)",
    region: "Manipur, Assam, Tripura & Northeast India",
    secondsWord: "ꯃꯤꯀꯨꯞ",
    heroColor: "#FBCFE8",
    headline: "Word-synced Manipuri (Meiteilon) captions with native Meitei Mayek support.",
    overview:
      "Caption Manipuri vlogs, music sessions, news clips, and cultural stories across Roman Meiteilon, Mixed, or native Meitei Mayek (`ꯃꯩꯇꯩꯂꯣꯟ`) script — preloaded with Noto Sans Meetei Mayek.",
    highlights: [
      { label: "Speech Model Tag", value: "mni-IN", detail: "Sarvam saaras:v4 Manipuri engine" },
      { label: "Script Modes", value: "3 Modes", detail: "Roman, Mixed & Native ꯃꯩꯇꯩꯂꯣꯟ" },
      { label: "Meetei Mayek Font", value: "Built-in", detail: "Loaded Noto Sans Meetei Mayek font" },
      { label: "Browser-Only", value: "100% Free", detail: "Unlimited MP4 & SRT exports" },
    ],
    examples: {
      roman: "Masi video da Manipuri captions matam chana ugani.",
      mixed: "ꯃꯁꯤ video ꯗ Manipuri ꯑꯃꯁꯨꯡ English captions sync ꯑꯣꯏꯒꯅꯤ꯫",
      native: "ꯃꯁꯤ ꯚꯤꯗꯤꯑꯣ ꯑꯁꯤꯗ ꯃꯩꯇꯩꯂꯣꯟ ꯀꯦꯞꯁꯟ ꯃꯇꯝ ꯆꯥꯅꯥ ꯎꯒꯅꯤ꯫",
    },
    specs: [
      { aspect: "Language Code", detail: "mni-IN (Manipuri India)" },
      { aspect: "Meetei Mayek Unicode", detail: "Built-in font coverage for `U+ABC0..U+ABFF` blocks cleanly" },
      { aspect: "Roman Meiteilon", detail: "Clean phonetic Latin captions for mobile creator audiences" },
      { aspect: "Silence & Rhythm Tools", detail: "Waveform timeline plus instant playback speed checks" },
      { aspect: "Deliverables", detail: "1080p/720p MP4, SubRip (.srt), WebVTT (.vtt), and TXT" },
    ],
    deepDive: [
      {
        title: "Authentic Meetei Mayek Display Across Platforms",
        body: "Desktop and mobile operating systems sometimes show blank squares for Meitei Mayek Unicode. By embedding Google Noto Sans Meetei Mayek in Kaptions Studio, burned-in MP4 videos render every glyph accurately on every viewer's phone.",
      },
      {
        title: "Effortless Bilingual Meiteilon + English Captions",
        body: "Use Mixed mode when discussing modern cinema, sports, or campus life while keeping native Meitei syntax intact.",
      },
      {
        title: "Zero Cloud Exposure",
        body: "Your raw videos remain privately in your browser tab without slow uploads.",
      },
    ],
    tips: [
      "Add local Manipuri sports or cultural terms in Custom words first.",
      "Pick Roman mode when reaching wider Northeast audiences across Instagram Reels.",
      "Use Milk Capsule or Frosted Bar for high readability against vibrant backgrounds.",
    ],
    faq: [
      {
        question: "Are Meitei Mayek characters supported during video export?",
        answer: "Yes, Noto Sans Meetei Mayek is preloaded for both live canvas preview and MP4 encoding.",
      },
      {
        question: "Can I use Roman script instead of Meitei Mayek?",
        answer: "Yes, select Roman mode cleanly inside Studio Settings.",
      },
      {
        question: "Does Kaptions keep my videos private?",
        answer: "Yes, videos are decoded and exported entirely inside your browser.",
      },
    ],
  },
  {
    slug: "bodo",
    name: "Bodo",
    nativeName: "बड़ो",
    code: "Bodo",
    bcp47: "brx-IN",
    scriptName: "Devanagari",
    family: "Sino-Tibetan (Boro-Garo)",
    region: "Assam (Bodoland) & North Bengal",
    secondsWord: "सेकेन्द",
    heroColor: "#99F6E4",
    headline: "Clear Bodo captions across Roman and Devanagari बड़ो script.",
    overview:
      "Generate word-timed Bodo captions for cultural films, folk stories, music, and educational channels in accessible Roman script, Mixed mode, or clean Devanagari right in your browser.",
    highlights: [
      { label: "Speech Model Tag", value: "brx-IN", detail: "Sarvam saaras:v4 Bodo language code" },
      { label: "Script Modes", value: "3 Modes", detail: "Roman, Mixed & Native बड़ो" },
      { label: "Devanagari Font", value: "Built-in", detail: "Crisp Noto Sans Devanagari stack" },
      { label: "Unlimited", value: "$0 Forever", detail: "Full 120 styles & clean video export" },
    ],
    examples: {
      roman: "Be video ao Bodo captions thik som ao nuhorgan.",
      mixed: "बे video आव Bodo आरो English captions sync जागोन।",
      native: "बे भिडिअआव बड़ो केप्सन थिक समाव नुहोरगोन।",
    },
    specs: [
      { aspect: "Language Code", detail: "brx-IN (Bodo India)" },
      { aspect: "Boro Phonetic Timing", detail: "Word-synced captions tuned for Boro syllable phrasing" },
      { aspect: "Script Modes", detail: "Roman (translit), Mixed (codemix), Native Devanagari" },
      { aspect: "Custom Vocabulary", detail: "Add up to 50 local district, cultural, or creator terms" },
      { aspect: "Formats", detail: "MP4 Video, `.srt`, `.vtt`, and Plain Script `.txt`" },
    ],
    deepDive: [
      {
        title: "Accessible Studio Quality for Boro Filmmakers & Youth Creators",
        body: "Bring clean modern captions to Bodoland travel vlogs, documentaries, and short clips without needing costly enterprise software or technical subtitle tooling.",
      },
      {
        title: "Fast Inline Adjustments",
        body: "Refine any tone or regional spelling directly inside Studio's Caption Editor with keyboard-friendly playback shortcuts.",
      },
      {
        title: "Portable UTF-8 Subtitles",
        body: "Download `.srt` and `.vtt` tracks cleanly for YouTube education channels and local film archives.",
      },
    ],
    tips: [
      "Use Roman mode for social clips read primarily by younger smartphone audiences.",
      "Preload local Kokrajhar or cultural terms into Custom words.",
      "Pair captions with Frosted Bar or Clean Poster for sharp legibility.",
    ],
    faq: [
      {
        question: "What script does Native mode use for Bodo?",
        answer: "Native mode outputs standard Devanagari Bodo script cleanly rendered with Noto Sans Devanagari.",
      },
      {
        question: "Can I use Mixed mode with English technical words?",
        answer: "Yes, Mixed mode keeps English terminology intact inside Bodo sentences.",
      },
      {
        question: "Are there any limits on length or project saves?",
        answer: "No. Everything runs freely in your browser and projects auto-save locally.",
      },
    ],
  },
  {
    slug: "maithili",
    name: "Maithili",
    nativeName: "मैथिली",
    code: "Maithili",
    bcp47: "mai-IN",
    scriptName: "Devanagari",
    family: "Indo-Aryan",
    region: "Northern Bihar (Mithila) & Jharkhand",
    secondsWord: "सेकेंड",
    heroColor: "#FEF08A",
    headline: "Authentic Maithili captions synced smoothly across Roman and Devanagari.",
    overview:
      "Celebrate Mithila folk music, educational explainers, storytelling, and news reels with accurate `mai-IN` captions rendered cleanly in Roman, Mixed, or Devanagari मैथिली script.",
    highlights: [
      { label: "Speech Model Tag", value: "mai-IN", detail: "Dedicated Sarvam saaras:v4 Maithili tag" },
      { label: "Script Modes", value: "3 Modes", detail: "Roman, Mixed & Native मैथिली" },
      { label: "Devanagari Clarity", value: "Built-in", detail: "Loaded Noto Sans Devanagari fonts" },
      { label: "Clean Export", value: "$0 Free", detail: "Watermark-free 1080p MP4 & SRT" },
    ],
    examples: {
      roman: "Ehi video me Maithili captions thik samay par dekhaet.",
      mixed: "एहि video मे Maithili आ English captions sync होएत।",
      native: "एहि वीडियो मे मैथिली कैप्शन ठीक समय पर देखायत।",
    },
    specs: [
      { aspect: "Language Code", detail: "mai-IN (Maithili India)" },
      { aspect: "Dialect Accuracy", detail: "Trained for distinctive Maithili pronouns and verb endings (`अछि`, `छी`, `गेल`)" },
      { aspect: "Typography Styles", detail: "120 modern templates across Minimal, Editorial, Pill & Kinetic" },
      { aspect: "Inline Editing", detail: "Click to adjust words, split lines, or shift timings globally" },
      { aspect: "Export Suite", detail: "1080p/720p MP4, SubRip (.srt), WebVTT (.vtt), and TXT" },
    ],
    deepDive: [
      {
        title: "Distinguishes Authentic Maithili From Generic Hindi Recognition",
        body: "Dedicated `mai-IN` selection preserves classic Mithila phrasing (`हमरा सभकेँ`, `अहाँक`, `बड़ नीक`) rather than flattening Maithili into Hindi text.",
      },
      {
        title: "Designed for Poetry, Heritage Art & Youth Reels",
        body: "From Madhubani artist spotlights to conversational youth vlogs across Darbhanga and Madhubani, choose soft serif styles or clean Roman social captions freely.",
      },
      {
        title: "Private Local Editing",
        body: "Every project stays auto-saved in your browser without accounts or logins.",
      },
    ],
    tips: [
      "Explicitly pick Maithili (`mai-IN`) instead of Auto for dialect-rich Mithila speech.",
      "Add regional names and terms under Custom words in Captions Settings.",
      "Try Fraunces Soft Editorial or Indic Noto Clean for calm storytelling clips.",
    ],
    faq: [
      {
        question: "Will choosing Maithili improve accuracy over Hindi?",
        answer: "Yes. `mai-IN` aligns specifically with Maithili speech patterns and distinct verb auxiliaries.",
      },
      {
        question: "Can I copy the plain Maithili script after transcribing?",
        answer: "Yes, use the one-click Copy Script icon inside the Captions panel.",
      },
      {
        question: "Are projects saved automatically?",
        answer: "Yes, all projects automatically save into your browser's Saved Projects hub.",
      },
    ],
  },
  {
    slug: "dogri",
    name: "Dogri",
    nativeName: "डोगरी",
    code: "Dogri",
    bcp47: "doi-IN",
    scriptName: "Devanagari",
    family: "Indo-Aryan",
    region: "Jammu Division, Himachal Pradesh & Punjab Foothills",
    secondsWord: "सकिंट",
    heroColor: "#BAE6FD",
    headline: "Crisp Dogri captions in Roman, Mixed, or Devanagari डोगरी script.",
    overview:
      "Caption Dogri folk songs, Duggar storytelling, local vlogs, and educational videos with clean word-level timing across Roman, Mixed, and Devanagari डोगरी script for free.",
    highlights: [
      { label: "Speech Model Tag", value: "doi-IN", detail: "Sarvam saaras:v4 Dogri recognition" },
      { label: "Script Modes", value: "3 Modes", detail: "Roman, Mixed & Native डोगरी" },
      { label: "Tonal Clarity", value: "Devanagari", detail: "Crisp Devanagari vowel & tonal marks" },
      { label: "Zero Restrictions", value: "$0 Local", detail: "No paywalls, accounts, or watermarks" },
    ],
    examples: {
      roman: "Is video ch Dogri captions sahi samey par nazar aaunde ne.",
      mixed: "इस video च Dogri ते English captions sync होंदे ने।",
      native: "इस वीडियो च डोगरी कैप्शन सही समें पर नज़र औंदे ने।",
    },
    specs: [
      { aspect: "Language Code", detail: "doi-IN (Dogri India)" },
      { aspect: "Duggar Vocabulary", detail: "Handles regional Jammu phrasing (`च`, `ने`, `औंदा`) naturally" },
      { aspect: "3 Script Outputs", detail: "Instant toggle between Roman, Mixed, and Native डोगरी" },
      { aspect: "Sync & Timing Suite", detail: "Global timing nudges (`-0.2s` / `+0.2s`) plus inline word editing" },
      { aspect: "Downloads", detail: "Clean 1080p MP4, `.srt`, `.vtt`, and plain `.txt`" },
    ],
    deepDive: [
      {
        title: "Preserve Duggar Stories With Clean Synced Captions",
        body: "Unlike Hindi-only speech engines that alter Dogri tonal expressions and conjunctions (`च`, `ते`, `आला`), `doi-IN` transcribes regional Jammu cadence cleanly into editable lines.",
      },
      {
        title: "Accessible Across Social & Desktop Workflows",
        body: "Share Roman Dogri Reels to younger mobile viewers or archive `.srt` subtitle files alongside cultural recordings.",
      },
      {
        title: "Simple Clean Typography",
        body: "Pick from 120 clean minimal, glass, editorial, and pop presets in seconds with zero watermarks.",
      },
    ],
    tips: [
      "Add Jammu localities or folk terms in Custom words before transcribing.",
      "Pick Roman mode for crisp phonetic sharing on Instagram & WhatsApp status clips.",
      "Use Export > SRT to archive written transcripts alongside your video.",
    ],
    faq: [
      {
        question: "Does Dogri support both Roman and Devanagari captions?",
        answer: "Yes. Choose Roman for Latin letters or Native for Devanagari डोगरी script.",
      },
      {
        question: "Can I refine Dogri dialect spellings quickly?",
        answer: "Yes, use Find & Replace or click any caption word inline inside Studio.",
      },
      {
        question: "Is Dogri completely free to use?",
        answer: "Yes — every language, style, and export format on Kaptions is 100% free.",
      },
    ],
  },
];
