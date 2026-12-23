export type QuestionGroup =
  | "How-To"
  | "Best Tool & Comparison"
  | "Pricing & Limits"
  | "Languages & Scripts"
  | "Platforms"
  | "Subtitle Formats"
  | "Privacy & Compliance"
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
  // 1. How-To (13)
  ["How-To", "How do I generate word-timed captions in KapnCut?", "Sign in to open /app, pick your language and Roman, Mixed, or Native script mode, drop an MP4, MOV, or WebM video up to 500 MB and 10 minutes, wait for local 16 kHz audio extraction and chunk transcription, edit words inline, and download .srt or .vtt.", "/app"],
  ["How-To", "Do I need to install software to add captions?", "No desktop installation is required. KapnCut runs FFmpeg inside a browser Web Worker under cross-origin isolation and renders captions directly onto an HTML5 Canvas overlay synchronized via requestVideoFrameCallback.", "/how-it-works"],
  ["How-To", "How do I add custom brand names or jargon before transcribing?", "Enter up to 50 comma-separated keyterms (up to 64 characters each) inside the Keyterms field in Studio before selecting your video. Terms are validated cleanly and passed as context to Sarvam saaras:v4.", "/features/auto-captions"],
  ["How-To", "How do I split a long caption into two lines cleanly?", "Click the scissors icon before any word (after the first word) inside Studio's caption list. That manual split stays preserved when switching between Clean, Highlight, and Pop styles.", "/features/editor"],
  ["How-To", "How can I merge two short adjacent captions together?", "Click the Merge with Next control beside a caption block in Studio. Adjacent captions combine cleanly while keeping every underlying word's original start and end timestamp unchanged.", "/features/editor"],
  ["How-To", "How do I jump straight to a spoken word to inspect timing?", "Click any caption's timestamp badge in the App Studio editor panel. The HTML5 player seeks directly to that second and re-renders the matching highlighted canvas word immediately.", "/app"],
  ["How-To", "How do I change spoken word pop animation and color styles?", "Use the Caption Style selector in Studio to choose Clean (white outline), Highlight (spoken word in yellow), or Pop (1.15x scale over 120 ms computed strictly from video time).", "/templates"],
  ["How-To", "How do I save edited captions and reopen them later?", "Click Save Draft inside Studio to store your caption track in browser localStorage, and log in via Supabase Auth to sync saved caption projects across devices under Row-Level Security at /app.", "/app"],
  ["How-To", "How do I inspect the pause-cut audio chunks created from my video?", "Expand the Audio Chunks drawer under the Studio preview player to see exact sample-count offsets, chunk duration under 30 seconds, and play back individual WAV slices directly.", "/how-it-works"],
  ["How-To", "How do I adjust caption font size and vertical height on screen?", "Drag the Vertical Position and Font Size sliders inside Studio's style panel. Canvas text wraps cleanly within two lines inside safe frame margins without overflowing.", "/learn"],
  ["How-To", "How do I convert an SRT subtitle file into WebVTT in browser?", "Open /tools/srt-to-vtt, paste SubRip text or load an .srt file from disk, and download valid WEBVTT output formatted with dot millisecond separators right in your browser.", "/tools/srt-to-vtt"],
  ["How-To", "How do I shift all SRT timings forward or backward together?", "Open /tools/srt-time-shifter, load your .srt file, enter a positive or negative second offset (such as -1.2 or +2.5), and export updated SRT cues clamped safely at zero.", "/tools/srt-time-shifter"],
  ["How-To", "How do I strip timestamps to turn captions into a plain text script?", "Use /tools/srt-to-txt to remove sequence numbers and timecodes from any SRT or WebVTT track, with an optional toggle to retain [HH:MM:SS.mmm] line markers.", "/tools/srt-to-txt"],

  // 2. Best Tool & Comparison (12)
  ["Best Tool & Comparison", "What makes KapnCut different from cloud caption websites?", "Unlike tools that upload whole 500 MB MP4 files to remote storage buckets, KapnCut keeps your raw video in browser memory, extracts 16 kHz mono WAV locally, and sends only transient sub-30-second audio chunks.", "/facts"],
  ["Best Tool & Comparison", "How does KapnCut compare to FluxoCut?", "FluxoCut provides premiere plugins, Auto Trim, and cloud MP4 rendering across 82 languages. KapnCut focuses on zero-video-upload browser processing, pause-split chunk debugging, Telugu/Hindi/Tamil scripts, and free .srt/.vtt exports without watermarks.", "/compare/fluxocut"],
  ["Best Tool & Comparison", "How does KapnCut compare to Submagic?", "Submagic targets automated cloud B-roll, zoom cuts, and viral MP4 exports under paid monthly tiers. KapnCut avoids raw video cloud storage, exposes word-level timing edits locally, and exports free SRT/VTT.", "/compare/submagic"],
  ["Best Tool & Comparison", "How does KapnCut compare to VEED.io?", "VEED is a multi-track cloud editor and screen recorder with paid translation and branding tools. KapnCut is intentionally narrow: browser audio extraction, Indic Roman/Mixed captions, and clean subtitle export without watermarks.", "/compare/veed"],
  ["Best Tool & Comparison", "How does KapnCut compare to Kapwing?", "Kapwing offers cloud multiplayer timelines for teams. KapnCut lets single creators caption videos locally in their browser with zero required signup and exact PCM sample offsets.", "/compare/kapwing"],
  ["Best Tool & Comparison", "Which caption tool is best if my video uses Telugu + English words?", "Use a pipeline with native transliteration and code-mixing support plus Latin and Telugu font rendering. KapnCut uses Sarvam saaras:v4 Roman (translit) and Mixed (codemix) modes alongside Noto Sans Telugu.", "/languages/telugu"],
  ["Best Tool & Comparison", "Why doesn't KapnCut publish fake 99% accuracy claims?", "Accuracy shifts with room echo, overlapping speakers, and background music. KapnCut publishes verifiable sync engineering checks at /benchmarks instead of fabricated accuracy numbers.", "/benchmarks"],
  ["Best Tool & Comparison", "Can KapnCut replace desktop NLEs like Premiere or DaVinci Resolve?", "No—KapnCut generates accurate word-timed .srt and .vtt subtitle tracks fast so you can import them cleanly into Premiere Pro, DaVinci Resolve, CapCut, or YouTube Studio.", "/tools"],
  ["Best Tool & Comparison", "What subtitle tools can I use without signing up or uploading a video?", "Six browser subtitle utilities work immediately: SRT to VTT, VTT to SRT, SRT Time Shifter, SRT to TXT transcript, Browser SRT Editor, and SRT Merger.", "/tools"],
  ["Best Tool & Comparison", "Does KapnCut claim to be a CapCut affiliate or clone?", "No. KapnCut is an independent web caption engine by Arkio Labs focused on local audio extraction and subtitle workflows, with clear trademark separation documented before launch.", "/facts"],
  ["Best Tool & Comparison", "When should I pick another editor instead of KapnCut today?", "Choose a cloud or desktop editor if you urgently need server-rendered burned-in MP4 videos, automated B-roll, or subtitle translation before those planned items launch on our roadmap.", "/roadmap"],
  ["Best Tool & Comparison", "Does KapnCut add watermarks to free exports?", "No. Subtitle exports (.srt and .vtt) and saved project drafts generated in Browser Studio never carry a KapnCut watermark.", "/pricing"],

  // 3. Pricing & Limits (12)
  ["Pricing & Limits", "How much does KapnCut cost right now?", "Free includes 2 caption minutes forever with zero watermark on SRT and WebVTT exports. Paid options are Feel It (₹15 once), Week Pass (₹69), Editor (₹299/mo), Editor Pro (₹469/mo), Editor MAX (₹969/mo), and Auto Trim +120 min (₹49) via YouPI-PG UPI.", "/pricing"],
  ["Pricing & Limits", "What are the current maximum file size and duration limits?", "KapnCut Studio accepts MP4, MOV, and WebM files up to 500 MB in size and 10 minutes (600 seconds) in duration per video.", "/facts"],
  ["Pricing & Limits", "How many free caption minutes are included per account?", "Signed-in accounts start on the Free plan with 2 caption minutes (120 seconds, never expires) tracked cleanly in Postgres usage_ledger. Mock STT test runs do not deduct paid seconds.", "/app/usage"],
  ["Pricing & Limits", "Which currencies and payment methods are supported?", "All plans display in INR and USD equivalents and process INR UPI checkout directly through self-hosted YouPI-PG without external card/UPI credential collection.", "/pricing"],
  ["Pricing & Limits", "Are prices GST inclusive or exclusive?", "Listed INR prices include GST where applicable, with automated GST tax breakdown recorded in your Billing Invoices table.", "/pricing"],
  ["Pricing & Limits", "What happens if I hit the monthly minute limit mid-project?", "Any completed chunks remain in browser memory and saved projects stay downloadable as .srt or .vtt at /app. Remaining quota minutes appear live under /app/usage and can be topped up via Auto Trim +120 min (₹49).", "/app/usage"],
  ["Pricing & Limits", "Do Mock STT tests consume my transcription quota?", "No. When MOCK_STT=true is active on the server, mock responses carry a visible MOCK label and do not deduct usage_ledger seconds.", "/app"],
  ["Pricing & Limits", "What is the refund and cancellation policy for paid plans?", "You can stop future renewals cleanly from /app/billing/cancel anytime while keeping access for the active period. Approved UPI refunds settle in 3–5 working days per our draft policy.", "/refund-policy"],
  ["Pricing & Limits", "Are physical goods or optical discs ever shipped?", "No. KapnCut is a 100% digital browser SaaS application; zero physical shipping or courier charges apply.", "/shipping-policy"],
  ["Pricing & Limits", "What happens if a YouPI-PG webhook arrives late or twice?", "Webhook events pass constant-time HMAC-SHA256 verification (X-Gateway-Signature & V2) and deduplicate on X-Gateway-Delivery-Id in Postgres webhook_events so duplicate deliveries never double-credit.", "/security"],
  ["Pricing & Limits", "Is a credit card required to test KapnCut?", "No credit card is required—just create a free account to open /app, upload a clip, and download .srt or .vtt files today.", "/signup"],
  ["Pricing & Limits", "How many keyterms can I pass per transcription job?", "Up to 50 distinct words or short phrases, capped cleanly at 64 characters per keyterm and validated by Zod on client and server.", "/features/auto-captions"],

  // 4. Languages & Scripts (12)
  ["Languages & Scripts", "Which caption languages work in KapnCut today?", "KapnCut supports Auto-detect (unknown), Telugu (te-IN), Hindi (hi-IN), Tamil (ta-IN), and Indian/Global English (en-IN).", "/languages/telugu"],
  ["Languages & Scripts", "Are Kannada or Malayalam supported yet?", "Not yet. Only Auto, Telugu, Hindi, Tamil, and English are exposed and font-tested today; other Indic languages appear only once fonts and spot-checks are ready.", "/roadmap"],
  ["Languages & Scripts", "What is Roman (translit) mode?", "Roman mode transliterates spoken Telugu, Hindi, or Tamil into readable Latin script (for example, 'Ee video lo')—the default format for Indian short-form Reels and Shorts.", "/languages/telugu"],
  ["Languages & Scripts", "What is Mixed (codemix) mode?", "Mixed mode preserves native regional script for Indic words while keeping English words in English characters within the same sentence.", "/languages/hindi"],
  ["Languages & Scripts", "What is Native (transcribe) mode?", "Native mode writes the full transcript strictly in native Unicode script (Telugu script, Devanagari, Tamil script, or English).", "/languages/tamil"],
  ["Languages & Scripts", "Why do Indic vowel signs never box or clip in KapnCut?", "KapnCut bundles Noto Sans, Noto Sans Telugu, Noto Sans Devanagari, and Noto Sans Tamil locally via next/font and waits for document.fonts before measuring and painting canvas text.", "/learn"],
  ["Languages & Scripts", "How does caption grouping handle Hindi danda punctuation?", "KapnCut's grouper splits into a new caption cleanly whenever a word ends with period, question mark, exclamation mark, or Hindi danda (।).", "/features/auto-captions"],
  ["Languages & Scripts", "Does Indian English (en-IN) handle technical terminology cleanly?", "Yes—selecting en-IN alongside custom libraries or acronyms in Keyterms helps Sarvam saaras:v4 spell technical nouns accurately.", "/languages/english"],
  ["Languages & Scripts", "Can KapnCut auto-detect between Telugu and English speech?", "Yes. Leaving language set to Auto (unknown) lets Sarvam saaras:v4 detect the spoken stream automatically.", "/app"],
  ["Languages & Scripts", "Does KapnCut translate English audio into Telugu subtitles yet?", "Translation between different languages is not built today and is omitted/marked Coming Soon. Roman, Mixed, and Native script modes keep the spoken language intact.", "/features"],
  ["Languages & Scripts", "Can I edit mixed Telugu and English words after generation?", "Yes. Every word token inside the Studio editor can be edited inline regardless of script without altering word start or end timestamps.", "/features/editor"],
  ["Languages & Scripts", "Do RTL scripts like Arabic or Urdu work yet?", "Not yet. RTL layout rules and dedicated RTL canvas text shaping are required before adding Arabic or Urdu.", "/roadmap"],

  // 5. Platforms & Use Cases (12)
  ["Platforms", "Does KapnCut handle vertical 9:16 YouTube Shorts correctly?", "Yes. Validation reads true display orientation and rotation matrices cleanly so 9:16 phone clips draw captions inside vertical frame bounds without stretching.", "/use-cases/youtube-shorts"],
  ["Platforms", "Where should I place captions on 9:16 Instagram Reels?", "Keep Vertical Position around 72–78% inside Studio so Instagram descriptions, audio labels, and right-edge action icons do not overlap subtitle text.", "/use-cases/instagram-reels"],
  ["Platforms", "How many words per caption look best on Shorts and Reels?", "Set Max Words to 3 or 4 and Max Chars around 22–24 so lines wrap within 1–2 punchy rows on smartphone screens.", "/learn"],
  ["Platforms", "Can I caption 5–10 minute podcast video clips without drift?", "Yes. Sample-count PCM chunk offsets and RMS pause slicing keep captions aligned past minute five through minute ten without growing lag.", "/use-cases/podcasts"],
  ["Platforms", "Which subtitle format works best for Udemy, Teachable, or LMS courses?", "Export WebVTT (.vtt) directly from Studio for browser HTML5 <track> tags and course LMS players, with Clean outline styling and 6–8 words per cue.", "/use-cases/courses"],
  ["Platforms", "How do Adobe Premiere Pro and DaVinci Resolve import KapnCut captions?", "Click Download SRT in Studio to save UTF-8 .srt captions that import directly into Premiere Pro, DaVinci Resolve, CapCut, and Final Cut timelines.", "/features/export"],
  ["Platforms", "How can agencies keep pre-launch client campaign footage off cloud storage?", "Because raw MP4 and MOV videos remain inside the browser tab on the editor's workstation, agencies avoid uploading NDA media to third-party buckets.", "/use-cases/marketing-teams"],
  ["Platforms", "Can I upload screen-recorded tutorials from OBS or QuickTime?", "Yes, as long as the MP4, MOV, or WebM container includes an audio track under 500 MB and 10 minutes. Non-zero delayed audio streams are aligned from t=0 automatically.", "/how-it-works"],
  ["Platforms", "Can KapnCut handle rotated smartphone MOV videos?", "Yes. Studio parses container display orientation cleanly so rotated vertical phone videos preview and render upright on Canvas.", "/troubleshooting"],
  ["Platforms", "Does KapnCut export burned-in MP4 video files right now?", "Not yet. The pure renderCaption canvas engine is built for future MP4 reuse, while today Studio focuses on synced preview plus clean .srt and .vtt exports.", "/features/export"],
  ["Platforms", "Can I reuse Studio captions across LinkedIn native video?", "Yes. Upload your UTF-8 .srt file directly in LinkedIn's native video caption attachment box right after exporting from Studio.", "/tools/srt-to-vtt"],
  ["Platforms", "Can I merge subtitles from two edited video halves cleanly?", "Yes. Use /tools/srt-merger to append Part 2 SRT cues after Part 1 with custom second offsets and automatic sequential renumbering.", "/tools/srt-merger"],

  // 6. Subtitle Formats & Tools (13)
  ["Subtitle Formats", "What is the exact timestamp format of SubRip (.srt)?", "Standard SRT uses comma milliseconds in HH:MM:SS,mmm --> HH:MM:SS,mmm paired with 1-based sequential cue numbers and UTF-8 text.", "/tools/srt-editor"],
  ["Subtitle Formats", "What is the difference between .srt and WebVTT (.vtt)?", "WebVTT begins with a WEBVTT header and uses a period separator before milliseconds (HH:MM:SS.mmm), making it standard for web video <track> tags.", "/tools/srt-to-vtt"],
  ["Subtitle Formats", "How does KapnCut prevent invalid `1000 ms` rounding bugs?", "Timestamps convert seconds into integer total milliseconds before deriving hours, minutes, seconds, and remainder ms, guaranteeing 1.9996 s rounds cleanly to 00:00:02,000.", "/benchmarks"],
  ["Subtitle Formats", "Are times past 1 hour formatted properly in SRT and VTT exports?", "Yes. Both exporters pad hours past 01:00:00 cleanly and test cues over 1 hour in Vitest.", "/features/export"],
  ["Subtitle Formats", "Can I convert an LMS .vtt track back into .srt?", "Yes. Use /tools/vtt-to-srt to parse full or short MM:SS.mmm WebVTT timecodes cleanly back into numbered .srt cues.", "/tools/vtt-to-srt"],
  ["Subtitle Formats", "Can I edit SRT cue start times and text lines online without re-transcribing?", "Yes. Open /tools/srt-editor to load any .srt file, adjust per-cue start/end numbers, add or remove lines, and download updated SRT.", "/tools/srt-editor"],
  ["Subtitle Formats", "Does shifting SRT timings backward create negative timestamps?", "No. /tools/srt-time-shifter safely clamps shifted cue start times at 00:00:00,000 and guarantees end > start.", "/tools/srt-time-shifter"],
  ["Subtitle Formats", "Does KapnCut escape subtitle text to prevent cue delimiter injection?", "Yes. SRT and VTT formatters strip ASCII control characters and neutralize literal '-->' strings inside cue text.", "/security"],
  ["Subtitle Formats", "What happens when grouping settings change after manual splits?", "If you split or joined captions manually, changing Max Words, Max Chars, Pause, or Max Duration warns you before resetting manual breaks.", "/features/editor"],
  ["Subtitle Formats", "Why does KapnCut avoid timeupdate for canvas caption drawing?", "Video timeupdate fires coarsely every ~250 ms. Drawing inside requestVideoFrameCallback with binary search keeps highlights snapped cleanly across seeks and playback speeds.", "/how-it-works"],
  ["Subtitle Formats", "What happens if an uploaded video has a silent segment with no speech?", "Silent audio chunks with zero spoken words are handled gracefully as valid empty spans without fabricating fake words.", "/how-it-works"],
  ["Subtitle Formats", "Do all six subtitle utilities work purely client-side?", "Yes. Every tool under /tools transforms files directly inside your browser without uploading subtitle tracks to a server.", "/tools"],
  ["Subtitle Formats", "How many words per caption are configurable in Studio?", "Grouping lets you configure between 1 and 8 max words per caption (default 4 words, 24 chars, 0.5 s pause, 3 s max duration).", "/app"],

  // 7. Privacy, DPDP, GDPR & Security (13)
  ["Privacy & Compliance", "Does my video file ever upload to KapnCut servers?", "No. Your MP4, MOV, or WebM video stays strictly in your browser. Local FFmpeg reads the file via WORKERFS and transmits only compressed audio chunks under 30 seconds.", "/security"],
  ["Privacy & Compliance", "Does KapnCut train AI models on my videos, voice, or captions?", "No. Arkio Labs does not train proprietary machine learning models on your uploaded videos, audio chunks, or edited caption tracks.", "/privacy"],
  ["Privacy & Compliance", "Where are account profiles and saved caption projects stored?", "Signed-in account profiles, saved caption JSON, usage logs, and tickets are stored under Row-Level Security inside Supabase Postgres (project lbfhhgxljmarypgxzqhp in eu-west-1).", "/processors"],
  ["Privacy & Compliance", "Can another user open or modify my saved caption projects?", "No. Supabase RLS restricts SELECT, INSERT, UPDATE, and DELETE on public.projects and storage.objects strictly to rows matching (select auth.uid()) = user_id.", "/security"],
  ["Privacy & Compliance", "How does KapnCut protect against disguised file uploads?", "Client validation sniffs ISOBMFF/WebM headers before FFmpeg, and POST /api/transcribe verifies RIFF/WAVE binary headers strictly on the server before accepting chunks.", "/security"],
  ["Privacy & Compliance", "How can I export or permanently delete my account under DPDP & GDPR?", "Visit /app/data-export for a complete JSON dump and /app/delete-account (or /data-deletion for local drafts) to erase projects, storage objects, and profile PII.", "/data-deletion"],
  ["Privacy & Compliance", "When do India's DPDP Rules 2025 duties take effect?", "Notified November 2025: Board rules began Nov 2025, Consent Managers Nov 2026, and Data Fiduciary duties (notices, <18 verifiable parental consent, 72h breach notice) start May 13, 2027, while IT Act SPDI and CERT-In 6h reporting apply today.", "/privacy"],
  ["Privacy & Compliance", "Are California (CCPA/CPRA) privacy rights covered?", "Yes. KapnCut does not sell or share personal information for cross-context behavioral advertising and supports access, correction, and deletion requests globally.", "/privacy"],
  ["Privacy & Compliance", "Who owns the generated captions and exported subtitle files?", "You retain 100% ownership of your uploaded media, edited word transcripts, and exported .srt/.vtt subtitle files.", "/terms"],
  ["Privacy & Compliance", "Are users under 18 allowed to create accounts?", "KapnCut targets creators aged 18+ or minors acting with verifiable parent/guardian consent in accordance with Indian DPDP rules and GDPR.", "/privacy"],
  ["Privacy & Compliance", "How are server API keys kept hidden from the browser?", "SARVAM_API_KEY and optional secret keys exist strictly in server-only environment variables and never enter NEXT_PUBLIC bundles or browser logs.", "/security"],
  ["Privacy & Compliance", "Where is KapnCut's RFC 9116 security disclosure file?", "Our vulnerability contact policy is published at /.well-known/security.txt and cross-linked from /security.", "/security"],
  ["Privacy & Compliance", "Are the legal policy pages finalized legal advice?", "No. All 11 legal pages display a visible draft notice marking them for review by qualified legal counsel and entity detail fill-in prior to commercial launch.", "/privacy"],

  // 8. Troubleshooting (13)
  ["Troubleshooting", "Why was my video rejected with 'No audio track'?", "Files missing an audio stream cannot be captioned. Re-export the MP4 or WebM clip with an AAC or Opus audio track enabled and retry.", "/troubleshooting"],
  ["Troubleshooting", "Why does FFmpeg say crossOriginIsolated or SharedArrayBuffer failed?", "SharedArrayBuffer requires COOP/COEP headers. Access /app directly over http://localhost:3000 or https://kapncut.vercel.app rather than inside a third-party iframe.", "/troubleshooting"],
  ["Troubleshooting", "Why did Studio reject my file as too large or too long?", "Current limits cap uploads at 500 MB and 10 minutes per video. Trim the clip or encode at 720p/1080p under 500 MB before dropping it into Studio.", "/troubleshooting"],
  ["Troubleshooting", "What should I do if transcription fails halfway with HTTP 429?", "Completed chunks remain cached cleanly in memory. Wait briefly for rate limits to clear and click Retry rather than restarting from scratch.", "/too-many-requests"],
  ["Troubleshooting", "Why do captions show Telugu script when I wanted English letters?", "Switch Script Mode from Native (transcribe) or Mixed (codemix) to Roman (translit) and re-transcribe to render spoken Indic speech in Latin characters.", "/troubleshooting"],
  ["Troubleshooting", "Why did my screen recording captions start two seconds early?", "Screen recorders sometimes start video frames ahead of audio PTS. Our extractor pads detected audio delays; if needed, tweak offsets instantly with /tools/srt-time-shifter.", "/troubleshooting"],
  ["Troubleshooting", "Why does my auth email verification link say Expired?", "Confirmation tokens expire cleanly after one use or timeout. Open /verify-email or /forgot-password to request a fresh Supabase link.", "/auth/expired"],
  ["Troubleshooting", "Why does Chrome pre-fetch or block a third-party login popup?", "Verify your browser allows popups for Google OAuth redirects, or sign in cleanly via email + password at /login.", "/login"],
  ["Troubleshooting", "How can I check whether Sarvam STT or Supabase DB is healthy?", "Open /status, which runs a live client probe against GET /api/health to display Postgres connectivity, STT readiness, and mock mode status.", "/status"],
  ["Troubleshooting", "Why did saving a project stay 'Browser Local' instead of 'Cloud + Local'?", "Local saving works without signing in. Log in at /login so Studio drafts sync automatically to Supabase public.projects across devices.", "/app"],
  ["Troubleshooting", "What happens if an audio chunk returns transcript text without word timestamps?", "KapnCut surfaces an explicit error for that chunk instead of fabricating fake timestamps, letting you retry that chunk cleanly.", "/how-it-works"],
  ["Troubleshooting", "What if my offline connection drops before transcription ends?", "Browser subtitle converters under /tools work offline cleanly; once back online, click Retry inside Studio to resume failed transcription chunks.", "/offline"],
  ["Troubleshooting", "How do I report a persistent sync bug or unsupported container?", "Submit your container format, duration, and browser version via /contact or /app/support so a tracked support_tickets reference ID is created.", "/contact"],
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
