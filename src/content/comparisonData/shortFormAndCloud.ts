import { REVIEW_DATE, type ComparisonPageData } from "./types";

export const SHORT_FORM_AND_CLOUD_COMPARISONS: readonly ComparisonPageData[] = [
  {
    slug: "submagic",
    competitor: "Submagic",
    competitorUrl: "https://www.submagic.co/",
    category: "Short-Form AI Captions",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Unlimited free browser captioning vs. monthly credits, watermarks, and 2–5 minute clip caps.",
    summary:
      "Submagic is a cloud SaaS for short-form clips whose free trial stamps watermarks after 15 one-time credits and paid tiers cap videos at 2 minutes (Starter, $19/mo) or 5 minutes (Pro, $39/mo). Kaptions runs free in your browser with zero watermarks, zero duration limits, and built-in Telugu, Hindi, Tamil, and English scripts.",
    freeTierSnapshot: "15 one-time trial credits · Includes Submagic watermark",
    paidStartingAt: "$19/mo ($12/mo annual) · Pro $39/mo · Business $69/mo",
    highlights: [
      { label: "Cost", ours: "Free forever ($0)", theirs: "$19–$69/month" },
      { label: "Watermarks", ours: "Zero watermarks", theirs: "Watermarked free trial" },
      { label: "Max Video Length", ours: "Unlimited", theirs: "2m (Starter) / 5m (Pro)" },
      { label: "Video Privacy", ours: "Stays in your browser", theirs: "Cloud + external AI processors" },
    ],
    rows: [
      { aspect: "Pricing Model", ours: "100% free — no credits or monthly plans", theirs: "Monthly credit pools ($19 Starter / $39 Pro / $69 Business)" },
      { aspect: "Free Trial Restrictions", ours: "All 120 templates, 36 fonts & 1080p MP4 unlocked", theirs: "One-time 15-credit sign-up pool with watermark" },
      { aspect: "Duration Caps", ours: "Unlimited video length", theirs: "Starter capped at 2 min · Pro capped at 5 min · Business 30 min" },
      { aspect: "Export Resolution", ours: "Clean 1080p & 720p MP4 + SRT, VTT, TXT", theirs: "Starter 1080p 30fps · 2K/4K gated to Pro/Business" },
      { aspect: "Video Storage & Deletion", ours: "Browser-local — raw files never touch a server", theirs: "Cloud uploads routed across third-party processors; 30-day backup retention" },
      { aspect: "Account Requirement", ours: "Zero sign-up", theirs: "Account login required" },
      { aspect: "Indian Languages", ours: "Roman, Mixed & Native scripts for Telugu, Hindi, Tamil, English + 50 keyterms", theirs: "Hindi defaults to Devanagari native script; Roman Hinglish requires manual edits" },
    ],
    deepDive: [
      {
        title: "Credit Pools & Short Clip Limits vs. Unlimited Creation",
        analysis: "Submagic restricts individual uploads to 2 minutes on Starter ($19/mo) and 5 minutes on Pro ($39/mo), draining credits on uploads and AI actions.",
        userBenefit: "Caption 30-second reels or 30-minute tutorials in Kaptions without ever checking credit meters or paying for higher duration limits.",
      },
      {
        title: "Privacy Without Multi-Cloud Sub-Processors",
        analysis: "Submagic uploads video assets to remote servers and third-party AI processing providers, retaining closed-account backups up to 30 days.",
        userBenefit: "Your raw footage never leaves your device in Kaptions, keeping client launches and personal recordings private.",
      },
    ],
    userBenefits: [
      "Save $144–$492+/year with zero subscriptions or credit limits.",
      "Export 1080p MP4 + .srt / .vtt / .txt completely free without watermarks.",
      "Get instant Romanized Tenglish, Hinglish, and Tanglish captions without rewriting Devanagari.",
    ],
    chooseOursIf: [
      "You want watermark-free captions, 1080p exports, and Indian code-switched script control completely free.",
    ],
    chooseTheirsIf: [
      "You specifically want automated cloud B-roll stock injection and Magic Clips billing.",
    ],
  },
  {
    slug: "capcut",
    competitor: "CapCut",
    competitorUrl: "https://www.capcut.com/",
    category: "Short-Form AI Captions",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Every caption style unlocked free vs. Pro badges halting exports and tightened Auto-Caption caps.",
    summary:
      "CapCut pushed Auto Captions behind monthly free limits and gated popular caption styles behind CapCut Pro ($19.99/mo or $179.99/yr), blocking exports if a single Pro template is active. Kaptions keeps unlimited auto-captions, 120 templates, and 36 fonts 100% free.",
    freeTierSnapshot: "Strict monthly free caption limit · Pro badges block export",
    paidStartingAt: "~$9.99/mo Standard · $19.99/mo ($179.99/yr) Pro",
    highlights: [
      { label: "Auto Captions", ours: "Unlimited free runs", theirs: "Monthly free cap enforced" },
      { label: "Export Locks", ours: "Zero Pro style badges", theirs: "Pro caption templates halt export" },
      { label: "Price", ours: "$0 forever", theirs: "$9.99–$19.99/mo ($79/mo Ultra)" },
      { label: "Installation", ours: "Pure browser — zero download", theirs: "Large desktop/mobile install or web login" },
    ],
    rows: [
      { aspect: "Caption Access", ours: "Unlimited automated captions", theirs: "Restricted monthly free uses" },
      { aspect: "Template Paywall", ours: "All 120 styles + 36 fonts completely free", theirs: "Popular caption animations locked behind Pro" },
      { aspect: "Subscription Cost", ours: "$0 forever", theirs: "~$9.99 Standard / $19.99 Pro / $179.99 yearly" },
      { aspect: "SRT / VTT Exports", ours: "Free .srt, .vtt & .txt + 6 subtitle tools", theirs: "Export features increasingly gated" },
      { aspect: "Indian Code-Switching", ours: "Roman, Mixed & Native switcher + 50 keyterms", theirs: "Standard ASR misses Tenglish/Hinglish nuances" },
    ],
    deepDive: [
      {
        title: "Zero Export Blocking After Styling",
        analysis: "Creators routinely complain about styling an entire CapCut edit only for an export blocker to demand CapCut Pro due to a Pro-tagged caption animation.",
        userBenefit: "Every style, font, color, and animation inside Kaptions exports cleanly in 1080p MP4 with zero paywall surprises.",
      },
      {
        title: "Built-In Indian Script Control Without Installing Apps",
        analysis: "No multi-gigabyte app updates or regional store blocks — run cleanly inside any modern browser with dedicated Roman/Mixed/Native script options.",
        userBenefit: "Caption faster on Windows, Mac, Linux, or phone without syncing personal assets into cloud libraries.",
      },
    ],
    userBenefits: [
      "Save $120–$180/year compared to CapCut Pro.",
      "Never encounter a blocked export button because of a Pro template badge.",
      "Download free standalone SRT, WebVTT, and plain text files.",
    ],
    chooseOursIf: [
      "You want free, unrestricted auto-captions and styles without CapCut Pro paywalls.",
    ],
    chooseTheirsIf: [
      "You need multi-track NLE VFX transitions, speed curves, and multi-cam timeline cuts.",
    ],
  },
  {
    slug: "captions-app",
    competitor: "Captions App (Mirage)",
    competitorUrl: "https://www.captions.ai/",
    category: "Short-Form AI Captions",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Cross-platform browser studio vs. $9.99–$29.99+/mo credit plans and one-time trial tokens.",
    summary:
      "Captions (Mirage) uses recurring credit tiers ($9.99 Pro, $29.99 Max, $69.99+ Frontier) after a one-time 60–200 credit trial and historically prioritized iOS over Android and desktop. Kaptions runs smoothly on any desktop or mobile browser at $0 forever.",
    freeTierSnapshot: "60–200 non-renewing trial credits · Advanced AI exports locked",
    paidStartingAt: "$4.99 Lite (Android) · $9.99 Pro · $29.99 Max",
    highlights: [
      { label: "Cost", ours: "$0 forever", theirs: "$9.99–$29.99+/mo credits" },
      { label: "Browser Freedom", ours: "Desktop & mobile identical", theirs: "iOS-first mobile ecosystem" },
      { label: "Sign-Up", ours: "None required", theirs: "Account & app-store billing required" },
      { label: "Subtitle Sidecars", ours: "SRT, VTT & TXT unlocked free", theirs: "Focused on app video exports" },
    ],
    rows: [
      { aspect: "Billing Model", ours: "No credits or weekly/monthly store charges", theirs: "Non-renewing free pool; monthly credit subscriptions" },
      { aspect: "Device Parity", ours: "Full keyboard/timeline NLE studio in any browser", theirs: "Android Lite restricted; best features iOS-first" },
      { aspect: "Indian Scripts", ours: "Telugu, Hindi, Tamil & English in Roman, Mixed or Native + 50 keyterms", theirs: "Supports Indian scripts & Hinglish across paid app workflows" },
      { aspect: "Subtitle Exports", ours: "1080p MP4 + SRT + VTT + TXT + 6 /tools utilities", theirs: "Focused on social MP4 rendering" },
    ],
    deepDive: [
      {
        title: "Full Keyboard Desktop Editing With Zero App-Store Subscriptions",
        analysis: "Captions App relies on mobile store weekly/monthly plans and non-renewing trial pools, limiting precision timeline control on large desktop screens.",
        userBenefit: "Enjoy Spacebar play/pause, timeline scrubbing, scissors word splitting, and big-screen precision free in Kaptions.",
      },
    ],
    userBenefits: [
      "Eliminate recurring Play Store or App Store subscription bills.",
      "Edit accurately on desktop laptops without transferring footage back and forth to your phone.",
      "Keep videos local with no account login.",
    ],
    chooseOursIf: [
      "You want free cross-platform captioning, Indian script toggles, and clean MP4/SRT exports in your browser.",
    ],
    chooseTheirsIf: [
      "You need mobile teleprompter eye-contact adjustment or AI synthetic actor clones.",
    ],
  },
  {
    slug: "zubtitle",
    competitor: "Zubtitle",
    competitorUrl: "https://zubtitle.com/",
    category: "Short-Form AI Captions",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Unlimited clean 1080p videos vs. 2-video/month caps, 720p limits, and $49/mo custom font walls.",
    summary:
      "Zubtitle restricts free users to just 2 watermarked 720p videos/month, charges $19/month for 10 videos, and gates custom font uploads behind $49/month Elite. Kaptions offers unlimited 1080p videos, 36 curated fonts, and 120 templates completely free.",
    freeTierSnapshot: "2 videos/month max · 720p cap · Zubtitle watermark",
    paidStartingAt: "$19/mo (10 videos) · $49/mo Elite (30 videos + custom fonts)",
    highlights: [
      { label: "Monthly Limit", ours: "Unlimited", theirs: "2 free / 10 Standard / 30 Elite" },
      { label: "Watermarks", ours: "Never", theirs: "Zubtitle watermark on Free" },
      { label: "Fonts", ours: "36 studio fonts unlocked free", theirs: "Custom fonts gated at $49/mo" },
      { label: "Resolution", ours: "1080p Full HD MP4", theirs: "720p cap on Free" },
    ],
    rows: [
      { aspect: "Monthly Quota", ours: "No video count caps", theirs: "2/mo Free · 10/mo ($19) · 30/mo ($49)" },
      { aspect: "Resolution & Watermark", ours: "1080p MP4 + SRT/VTT/TXT unbranded", theirs: "720p watermarked on Free" },
      { aspect: "File Upload Limit", ours: "Browser-local — no 1 GB / 20 min server wall", theirs: "20 min / 1 GB upload cap" },
      { aspect: "Typography Choices", ours: "36 Sans, Display, Serif, Script & Mono fonts free", theirs: "Brand custom font files require $49/mo Elite" },
    ],
    deepDive: [
      {
        title: "Built for Creators Who Post More Than 2 Videos a Month",
        analysis: "Posting daily shorts or multiple course tutorials exhausts Zubtitle's 2-video free cap in 48 hours and its 10-video Standard tier in under two weeks.",
        userBenefit: "Caption every clip all year on Kaptions at $0 with full font customization.",
      },
    ],
    userBenefits: [
      "Zero 2-video monthly limit and zero watermarks.",
      "Save $228–$588/year while keeping 1080p Full HD quality.",
      "Keep all video files off external servers.",
    ],
    chooseOursIf: [
      "You want unlimited clean exports and creative typography free in your browser.",
    ],
    chooseTheirsIf: [
      "You want Zubtitle's top-headline wrapper bar templates in a hosted library.",
    ],
  },
  {
    slug: "zeemo",
    competitor: "Zeemo",
    competitorUrl: "https://zeemo.ai/",
    category: "Short-Form AI Captions",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Unlimited duration & no 3-day wipe vs. 1-minute free limits, 720p caps, and 72-hour project deletion.",
    summary:
      "Zeemo restricts free accounts to ~10 credits/month, enforces a 1-minute clip duration limit at 720p, and deletes free projects after 3 days. Kaptions captions videos of any duration at 1080p with persistent browser drafts and zero accounts.",
    freeTierSnapshot: "~10 credits/mo · 1-min clip cap · 720p · 3-day deletion",
    paidStartingAt: "~$9.99/mo Pro",
    highlights: [
      { label: "Free Length Limit", ours: "Unlimited", theirs: "1 minute max per clip" },
      { label: "Resolution", ours: "1080p Full HD", theirs: "720p cap on Free" },
      { label: "Storage Clock", ours: "Local — never auto-deleted", theirs: "Cloud files wiped after 3 days" },
      { label: "Sign-Up", ours: "None", theirs: "Required" },
    ],
    rows: [
      { aspect: "Clip Length Ceiling", ours: "No length cap", theirs: "1 minute max on Free plan" },
      { aspect: "Cloud Storage Timer", ours: "Saved locally in browser until cleared", theirs: "Free files purged in 3 days" },
      { aspect: "Resolution", ours: "1080p MP4 + SRT/VTT/TXT", theirs: "720p free cap" },
      { aspect: "Indian Scripts", ours: "Roman, Mixed & Native switcher + 50 keyterms", theirs: "General ASR" },
    ],
    deepDive: [
      {
        title: "No 60-Second Cutoff & No 3-Day File Purge",
        analysis: "Even short 90-second Instagram Reels or 3-minute explainers hit Zeemo's 1-minute free limit, and drafts vanish in 3 days without a paid plan.",
        userBenefit: "Work calmly on videos of any length in Kaptions with local browser drafts that stay on your device.",
      },
    ],
    userBenefits: [
      "Caption beyond 60 seconds cleanly at 1080p.",
      "Zero 3-day storage purge and zero login prompts.",
      "Includes free browser /tools for SRT/VTT editing and conversion.",
    ],
    chooseOursIf: [
      "Your videos exceed 60 seconds or you want desktop-grade free captioning.",
    ],
    chooseTheirsIf: [
      "You want an app-store mobile subscription for dual-language translation packs.",
    ],
  },
  {
    slug: "zapcap",
    competitor: "ZapCap",
    competitorUrl: "https://zapcap.ai/",
    category: "Short-Form AI Captions",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Zero watermarks & unlimited clips vs. 3 videos/mo, 90s free ceilings, and mandatory logo stamps.",
    summary:
      "ZapCap restricts free accounts to 3 watermarked videos under 90 seconds per month and charges ~$20/mo ($16/mo annual) even for 5-minute clip access. Kaptions delivers unlimited unbranded 1080p exports completely free.",
    freeTierSnapshot: "3 videos/mo · 90s max · 20 credits · Mandatory watermark",
    paidStartingAt: "~$20/mo ($16/mo annual) Pro · Agency+ $32/mo",
    highlights: [
      { label: "Free Quota", ours: "Unlimited videos & length", theirs: "3/month · 90s max" },
      { label: "Watermarks", ours: "Zero watermark", theirs: "Mandatory ZapCap watermark free" },
      { label: "Cost", ours: "$0 forever", theirs: "$16–$48/month" },
      { label: "Privacy", ours: "Browser-only video", theirs: "Uploaded to cloud queue" },
    ],
    rows: [
      { aspect: "Monthly Ceiling", ours: "Unlimited", theirs: "3 free videos · 50 Pro ($16–$20/mo)" },
      { aspect: "Max Duration", ours: "None", theirs: "90s free · 5m Pro · 10–15m Agency/Scale" },
      { aspect: "Watermarking", ours: "Never", theirs: "Mandatory on Free plan" },
      { aspect: "Exports", ours: "1080p MP4, SRT, VTT & TXT", theirs: "Web rendered clips / paid credits" },
    ],
    deepDive: [
      {
        title: "Clean Exports Without Paying $192–$240/Year",
        analysis: "ZapCap gates clean unwatermarked exports and >90s timelines to paid Pro and Agency+ subscriptions.",
        userBenefit: "Save ~$200/year with instant, watermark-free Kaptions Studio exports right in your browser.",
      },
    ],
    userBenefits: [
      "Zero watermarks and zero 90-second cutoffs.",
      "No monthly 3-video cap.",
      "Browser-side privacy with Indian code-mixed script controls.",
    ],
    chooseOursIf: [
      "You want clean manual/creator caption workflows free at any length.",
    ],
    chooseTheirsIf: [
      "You want ZapCap's paid webhook/API automation pipeline for batch SaaS integrations.",
    ],
  },
  {
    slug: "vozo-blink",
    competitor: "Vozo (Blink Captions)",
    competitorUrl: "https://www.vozo.ai/",
    category: "Short-Form AI Captions",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Predictable Indian code-switched browser editing vs. 20 trial AI points and ~$29/mo mobile subscriptions.",
    summary:
      "Blink Captions merged into Vozo AI, limiting free users to ~20 initial trial points before prompting ~$29/mo Creator tiers and app-store subscriptions. Kaptions offers unlimited browser editing with clean Roman, Mixed, and Native Indian script control.",
    freeTierSnapshot: "~20 one-time AI points · Trial restrictions",
    paidStartingAt: "~$29/mo global Creator plans",
    highlights: [
      { label: "Cost", ours: "$0 unlimited", theirs: "~$29/month" },
      { label: "Point Pool", ours: "No points system", theirs: "~20 initial trial AI points" },
      { label: "Indic Control", ours: "Roman / Mixed / Native selector", theirs: "Can mix or drift scripts mid-sentence" },
      { label: "Access", ours: "Any web browser — no app install", theirs: "App Store / Google Play / cloud" },
    ],
    rows: [
      { aspect: "Free Limit", ours: "Unlimited free runs", theirs: "~20 trial points total" },
      { aspect: "Subscription Price", ours: "$0", theirs: "~$29/mo global pricing" },
      { aspect: "Code-Switching Control", ours: "Explicit Roman, Mixed, or Native script + 50 keyterms", theirs: "Generic multilingual ASR can alternate scripts unexpectedly" },
      { aspect: "Standalone Subtitle Tools", ours: "Included (/tools suite)", theirs: "App-centric workflow" },
    ],
    deepDive: [
      {
        title: "Consistent Script Selection Across the Entire Video",
        analysis: "Multilingual phone apps frequently output a mix of English and Devanagari/Telugu characters inconsistently, forcing heavy cleanup.",
        userBenefit: "Lock in Roman, Mixed, or Native script in Kaptions so captions follow one clean visual rule.",
      },
    ],
    userBenefits: [
      "Save ~$348/year vs Creator pricing.",
      "Work effortlessly on laptop/desktop keyboards without phone squinting.",
      "Export MP4, SRT, VTT, and TXT files freely.",
    ],
    chooseOursIf: [
      "You want predictable Roman/Mixed scripts and unlimited browser exports at $0.",
    ],
    chooseTheirsIf: [
      "You need mobile talking-photo animation or multi-voice AI video dubbing.",
    ],
  },
  {
    slug: "sendshort",
    competitor: "SendShort",
    competitorUrl: "https://www.sendshort.ai/",
    category: "Short-Form AI Captions",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Always-free studio access vs. zero permanent free plan and $15–$59/mo subscriptions.",
    summary:
      "SendShort has no permanent free tier — charging $15–$19/month for up to 90-second clips and $29/mo for long-video clipping. Kaptions lets every creator caption, style, and export cleanly forever without a credit card.",
    freeTierSnapshot: "No permanent free plan (promotional trials only)",
    paidStartingAt: "$19/mo ($15/mo annual) · Pro $29/mo · Business $59/mo",
    highlights: [
      { label: "Free Tier", ours: "Permanent $0 access", theirs: "No forever-free plan" },
      { label: "Clip Ceiling", ours: "Unlimited length & volume", theirs: "90s Starter / 3m Pro / 10m Biz" },
      { label: "Privacy", ours: "Videos stay in browser", theirs: "Cloud uploads & scheduling" },
      { label: "Sign-Up", ours: "None", theirs: "Account & billing required" },
    ],
    rows: [
      { aspect: "Forever-Free Tier", ours: "Yes — all tools unlocked", theirs: "No permanent free plan" },
      { aspect: "Entry Monthly Cost", ours: "$0", theirs: "$15–$19/mo Starter" },
      { aspect: "Duration Limit", ours: "Unlimited", theirs: "90s (Starter) · 3 min (Pro)" },
    ],
    deepDive: [
      {
        title: "Real Free Access Whenever You Create",
        analysis: "Platforms without a permanent free tier immediately lock creators out after an introductory window ends.",
        userBenefit: "Kaptions stays open anytime you need captions — zero billing deadlines or locked projects.",
      },
    ],
    userBenefits: [
      "Save $180–$708/year.",
      "Zero 90-second limit on clips.",
      "Open in any browser without creating a billing account.",
    ],
    chooseOursIf: [
      "You want an always-free studio with clean exports and zero card prompts.",
    ],
    chooseTheirsIf: [
      "You want paid AI faceless short automation bundled with social scheduling.",
    ],
  },
  {
    slug: "mixcaptions",
    competitor: "MixCaptions",
    competitorUrl: "https://www.mixcord.co/pages/mixcaptions",
    category: "Short-Form AI Captions",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Desktop + mobile browser freedom & unlimited length vs. 3-minute free limits and app watermarks.",
    summary:
      "MixCaptions is a mobile utility app capping free trials around the first 3-minute clip, gating longer 10-to-30 minute videos and watermark removal behind mobile subscriptions. Kaptions runs everywhere in the browser free with zero watermarks or duration caps.",
    freeTierSnapshot: "First video trial (up to 3 min) · MixCaptions watermark",
    paidStartingAt: "App Store / Google Play subscription tiers",
    highlights: [
      { label: "Duration Cap", ours: "Unlimited length", theirs: "3m free / 10m Individual / 30m Business" },
      { label: "Watermarks", ours: "None ever", theirs: "Watermarked on lower/free tiers" },
      { label: "Workspace", ours: "Full NLE timeline + 120 templates", theirs: "Mobile transcription screen" },
      { label: "Indic Scripts", ours: "Roman, Mixed & Native built in", theirs: "Basic mobile text transcription" },
    ],
    rows: [
      { aspect: "Max Video Duration", ours: "No length ceiling", theirs: "3 min free · 10 min Individual · 30 min Business" },
      { aspect: "Watermark Policy", ours: "Never adds branding", theirs: "Adds MixCaptions watermark unless subscribed" },
      { aspect: "Cross-Platform Browser", ours: "Desktop & mobile web seamlessly", theirs: "iOS/Android app workflow" },
    ],
    deepDive: [
      {
        title: "Desktop Precision + Creative Styling Over Mobile-Only Transcription",
        analysis: "Mobile utility apps limit screen workspace, cap clips at 10–30 minutes even when paid, and add watermarks until subscribed.",
        userBenefit: "Edit fast on desktop or phone in Kaptions with waveform scrubbing, 120 style templates, and clean 1080p MP4 exports.",
      },
    ],
    userBenefits: [
      "Zero watermarks and zero 3-minute/10-minute length limits.",
      "120 curated templates + 36 Google fonts included free.",
      "No phone-to-laptop AirDrop juggling required.",
    ],
    chooseOursIf: [
      "You want watermark-free desktop & mobile captioning for clips of any length at $0.",
    ],
    chooseTheirsIf: [
      "You want a standalone iOS utility app for quick basic closed captions on the go.",
    ],
  },
  {
    slug: "bigvu",
    competitor: "BIGVU",
    competitorUrl: "https://bigvu.tv/",
    category: "Short-Form AI Captions",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Clean unbranded captions at $0 vs. BIGVU free watermarks, script caps, and $12–$49+/mo tiers.",
    summary:
      "BIGVU bundles a teleprompter with cloud editing, stamping a BIGVU watermark and limiting AI scripts/lengths on free accounts until paying $12–$49+/mo. Kaptions captions any pre-recorded video cleanly in your browser for free.",
    freeTierSnapshot: "BIGVU watermark · Limited duration & 3 AI scripts",
    paidStartingAt: "~$12–$19/mo Pro · AI Max $29–$49+/mo",
    highlights: [
      { label: "Watermarks", ours: "Zero watermarks", theirs: "Stamps BIGVU watermark on Free" },
      { label: "Price", ours: "$0 forever", theirs: "$12–$49+/month" },
      { label: "Privacy", ours: "Browser-only video", theirs: "Cloud account & uploads" },
      { label: "Styles", ours: "120 caption templates free", theirs: "Brand kits gated to paid tiers" },
    ],
    rows: [
      { aspect: "Watermarking", ours: "Always unbranded", theirs: "BIGVU watermark on Starter Free" },
      { aspect: "Monthly Cost", ours: "$0", theirs: "$12–$49+/mo paid tiers" },
      { aspect: "Indian Scripts", ours: "Telugu, Hindi, Tamil & English (Roman / Mixed / Native)", theirs: "General global captions" },
    ],
    deepDive: [
      {
        title: "Clean Post-Production Without Monthly Teleprompter Subscriptions",
        analysis: "If you record with your native camera or webcam already, BIGVU's free tier stamps its watermark over your footage unless paying $12–$49/month.",
        userBenefit: "Keep your native 4K/1080p camera sharpness and add word captions cleanly in Kaptions for $0.",
      },
    ],
    userBenefits: [
      "Save $144–$588/year.",
      "Zero corner logo watermarks on personal brand shoots.",
      "Instant access with no cloud signup.",
    ],
    chooseOursIf: [
      "You already filmed your video and want clean styled captions and SRT/VTT free.",
    ],
    chooseTheirsIf: [
      "You specifically want an integrated on-screen mobile teleprompter app with script AI.",
    ],
  },
  {
    slug: "subtitles-ai",
    competitor: "Subtitles.ai",
    competitorUrl: "https://www.subtitle.ai/",
    category: "Short-Form AI Captions",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Always-free studio vs. €3 one-time sign-up credit limit (~30 min lifetime trial).",
    summary:
      "Subtitles.ai gives new accounts €3 of one-off credits (~30 minutes of transcription) before requiring paid top-up credits. Kaptions offers unlimited browser captioning, 120 style templates, and MP4/SRT exports completely free.",
    freeTierSnapshot: "€3 one-time credit (~30 minutes lifetime trial)",
    paidStartingAt: "Pay-as-you-go credit purchases",
    highlights: [
      { label: "Credit Limit", ours: "Never runs out ($0)", theirs: "€3 one-off (~30 min total)" },
      { label: "Account Wall", ours: "Zero sign-up", theirs: "Account & credit balance required" },
      { label: "Video Upload", ours: "Video stays in browser", theirs: "Cloud processing credits" },
      { label: "Style Library", ours: "120 styles + 36 fonts", theirs: "Standard credit subtitle editor" },
    ],
    rows: [
      { aspect: "Trial vs Forever Free", ours: "Unlimited free forever", theirs: "Ends once €3 credit expires (~30 min)" },
      { aspect: "Pricing", ours: "$0", theirs: "Ongoing credit top-ups" },
      { aspect: "MP4 Burn-In & Utilities", ours: "Browser 1080p MP4 + 6 /tools subtitle utilities", theirs: "Cloud caption export flow" },
    ],
    deepDive: [
      {
        title: "Keep Creating Long Past 30 Trial Minutes",
        analysis: "One-off €3 credit grants barely cover a couple of creators' weekly uploads before prompting paid balance reloads.",
        userBenefit: "Use Kaptions every week with zero top-ups and zero login friction.",
      },
    ],
    userBenefits: [
      "Zero trial expiration after 30 minutes.",
      "No account creation needed.",
      "Browser-only file privacy with Indian code-mixed support.",
    ],
    chooseOursIf: [
      "You want permanent free captioning rather than a 30-minute one-time credit grant.",
    ],
    chooseTheirsIf: [
      "You prefer prepaid Euro credit packs for occasional batch files.",
    ],
  },
  {
    slug: "subtitled",
    competitor: "Subtitled.com",
    competitorUrl: "https://subtitled.com/",
    category: "Short-Form AI Captions",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Clean, watermark-free exports vs. ad waiting screens, export watermarks, and minute-card packs.",
    summary:
      "Subtitled offsets free access with ads or export watermarks unless purchasing Basic ($2.99–$5.99/mo) or minute packs ($2.49+). Kaptions delivers zero watermarks, zero waiting ads, 120 style presets, and full browser privacy free.",
    freeTierSnapshot: "Includes ads / export watermarks unless paying for Basic or minute packs",
    paidStartingAt: "$2.99–$5.99/mo Basic or $2.49+ minute packs",
    highlights: [
      { label: "Watermarks", ours: "Zero watermarks", theirs: "Watermark / ad gates on Free" },
      { label: "Cost", ours: "Completely $0", theirs: "Monthly tiers or minute packs" },
      { label: "Design Studio", ours: "120 styles, 36 fonts & silence finder", theirs: "Basic subtitle renderer" },
      { label: "Indic Scripts", ours: "Roman, Mixed & Native built in", theirs: "Generic transcript workflow" },
    ],
    rows: [
      { aspect: "Branding on Free Exports", ours: "Clean unbranded MP4, SRT, VTT & TXT", theirs: "Watermarks / ads unless upgraded" },
      { aspect: "Typography & Animation", ours: "120 templates, 15 word animations, 36 fonts", theirs: "Simple subtitle text presets" },
      { aspect: "Free Utilities", ours: "Includes 6 free /tools subtitle editors & converters", theirs: "Minute-gated flow" },
    ],
    deepDive: [
      {
        title: "Creator Studio Craft Without Ad Gates or Logo Stamps",
        analysis: "Even low-cost minute tools add friction through waiting-screen ads or corner branding until you pay.",
        userBenefit: "Open Kaptions, style with 120 presets, and download spotless 1080p MP4s immediately.",
      },
    ],
    userBenefits: [
      "Clean unbranded exports from day one.",
      "Zero waiting-room ads or minute-pack math.",
      "NLE waveform timeline + Telugu/Hindi/Tamil Romanized modes.",
    ],
    chooseOursIf: [
      "You want watermark-free pro styling and NLE controls without micro-payments.",
    ],
    chooseTheirsIf: [
      "You specifically want low-cost cloud minute cards.",
    ],
  },
  {
    slug: "runway",
    competitor: "Runway",
    competitorUrl: "https://runwayml.com/",
    category: "Short-Form AI Captions",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Unlimited clean captions vs. 125 one-time credits, Runway watermarks, and $15–$95/mo generative suites.",
    summary:
      "Runway is an AI video generation studio offering a one-time 125-credit grant with Runway watermarks on free exports ($15–$95/mo paid) and limited dedicated SRT/subtitle tooling. Kaptions is built cleanly for word-timed captions and clean free MP4/SRT exports.",
    freeTierSnapshot: "125 one-time credits · Runway watermark on exports",
    paidStartingAt: "$15/mo Standard ($12/mo annual) · Pro $35/mo · Max $95/mo",
    highlights: [
      { label: "Cost", ours: "$0 forever", theirs: "$15–$95/month" },
      { label: "Free Watermark", ours: "Never", theirs: "Runway watermark on Free" },
      { label: "SRT & VTT Workflows", ours: "Full SRT/VTT/TXT + 6 /tools", theirs: "Not a dedicated subtitle tool" },
      { label: "Indian Scripts", ours: "Roman, Mixed & Native built in", theirs: "Generative video focus" },
    ],
    rows: [
      { aspect: "Primary Focus", ours: "Word-timed captions, styling & subtitle exports", theirs: "Text-to-video / Gen-4 generative VFX" },
      { aspect: "Free Export Watermark", ours: "Clean unbranded 1080p", theirs: "Watermarked Free exports" },
      { aspect: "Monthly Credits", ours: "None — always unlimited", theirs: "125 one-time Free · 625+/mo paid" },
    ],
    deepDive: [
      {
        title: "Focused Caption Precision Instead of Generative AI Credit Burn",
        analysis: "Runway excels at generating synthetic AI footage, not quick word-by-word subtitle editing, custom keyterms, or clean .srt exports.",
        userBenefit: "Save Runway credits strictly for VFX/generation while captioning any footage free in Kaptions.",
      },
    ],
    userBenefits: [
      "Zero watermarks and zero monthly credits.",
      "Dedicated subtitle splitting, merging, and Indian transliteration.",
      "Clean .srt, .vtt, and .txt support.",
    ],
    chooseOursIf: [
      "You want dedicated, clean captioning and subtitle exports free.",
    ],
    chooseTheirsIf: [
      "You are generating synthetic AI shots with Gen-4 video models.",
    ],
  },
  {
    slug: "veed",
    competitor: "VEED.io",
    competitorUrl: "https://www.veed.io/",
    category: "Cloud Video Editors",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Clean 1080p exports vs. prominent VEED watermarks, 720p caps, and expiring annual credits.",
    summary:
      "VEED Free stamps a prominent watermark, caps exports at 720p, throttles auto-subtitles (~10 min/mo), and expires unused AI credits each cycle — even requiring paid users ($12–$45/mo) to re-export watermarked videos. Kaptions exports clean 1080p MP4 and subtitles free locally.",
    freeTierSnapshot: "Prominent VEED watermark · 720p max · ~10 min/mo subtitles",
    paidStartingAt: "~$20–$25/mo monthly (~$12–$15/mo annual Creator)",
    highlights: [
      { label: "Watermarks", ours: "Never", theirs: "Prominent watermark free" },
      { label: "Quality", ours: "1080p Full HD MP4", theirs: "720p Free cap" },
      { label: "Credit Expiry", ours: "No credits ever", theirs: "AI credits expire each cycle" },
      { label: "Video Hosting", ours: "Stays in browser", theirs: "Uploaded to GCP servers" },
    ],
    rows: [
      { aspect: "Watermarks", ours: "Always watermark-free", theirs: "Stamps VEED logo; upgrading requires re-exporting project" },
      { aspect: "Monthly Subtitle Limit", ours: "Unlimited", theirs: "~10 min/mo Free · 10 hrs/mo Creator" },
      { aspect: "Free Export Resolution", ours: "1080p & 720p MP4", theirs: "720p max Free" },
      { aspect: "Timeline Performance", ours: "Fast local browser handling", theirs: "Cloud timelines can lag on longer footage" },
      { aspect: "Indic Scripts", ours: "Roman, Mixed & Native built in", theirs: "Native ASR without Roman Tenglish/Hinglish toggles" },
    ],
    deepDive: [
      {
        title: "No Re-Export Watermark Penalty or Expiring Credits",
        analysis: "VEED users frequently report losing unused annual AI credits at cycle reset and being frustrated that upgrading doesn't clean past exported files.",
        userBenefit: "Every Kaptions download is unwatermarked 1080p HD immediately, with no credit clocks.",
      },
    ],
    userBenefits: [
      "Save $144–$540/year while getting clean 1080p MP4 exports.",
      "Zero multi-gigabyte cloud uploads.",
      "Fast local editing with 120 styles and 36 fonts.",
    ],
    chooseOursIf: [
      "You want watermark-free 1080p captions and SRT/VTT downloads completely free.",
    ],
    chooseTheirsIf: [
      "You want a cloud team workspace with built-in screen/webcam recording.",
    ],
  },
  {
    slug: "kapwing",
    competitor: "Kapwing",
    competitorUrl: "https://www.kapwing.com/",
    category: "Cloud Video Editors",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Unlimited free SRT/VTT & 1080p MP4s vs. 4-min limits, 3-day project deletion, and blocked SRT downloads.",
    summary:
      "Kapwing requires sign-up, caps free exports at 4 minutes and 720p with a watermark, deletes free projects after 3 days, gives 10 one-time AI credits, and blocks .srt/.vtt downloads until $24/month Pro ($16/mo annual). Kaptions makes every export unlimited and free.",
    freeTierSnapshot: "4-min limit · Watermark · 720p · 3-day delete · SRT blocked",
    paidStartingAt: "$24/mo ($16/mo annual per user)",
    highlights: [
      { label: "SRT / VTT Export", ours: "Free + 6 /tools utilities", theirs: "Blocked on Free plan" },
      { label: "Project Retention", ours: "Saved locally (no expiry)", theirs: "Free projects expire in 3 days" },
      { label: "Length Cap", ours: "Unlimited", theirs: "4 min/clip · 30 min/mo" },
      { label: "AI Allowance", ours: "Unlimited", theirs: "10 lifetime credits Free" },
    ],
    rows: [
      { aspect: "Subtitle Sidecars (.srt/.vtt)", ours: "Always free", theirs: "Locked behind $16–$24/mo Pro" },
      { aspect: "Project Storage Lifespan", ours: "Persists in local browser storage", theirs: "Auto-deleted after 3 days on Free" },
      { aspect: "Watermarks & Quality", ours: "Clean 1080p MP4", theirs: "720p + Kapwing watermark" },
      { aspect: "Login Wall", ours: "Zero sign-up", theirs: "Account required" },
    ],
    deepDive: [
      {
        title: "Free Subtitle Exports & Zero 72-Hour Deletion Risk",
        analysis: "Kapwing's 10-credit lifetime cap, 3-day deletion window, and locked SRT/VTT buttons block recurring solo creators almost immediately.",
        userBenefit: "Export .srt, .vtt, .txt, and 1080p MP4 freely in Kaptions and keep drafts locally as long as you wish.",
      },
    ],
    userBenefits: [
      "Unlock SRT & WebVTT files without $192–$288/year seat fees.",
      "Zero 4-minute ceiling or 3-day workspace purge.",
      "Zero account creation needed.",
    ],
    chooseOursIf: [
      "You want instant browser access, free SRT/VTT/MP4 exports, and local privacy.",
    ],
    chooseTheirsIf: [
      "You need real-time multiplayer team collaboration on cloud assets.",
    ],
  },
  {
    slug: "flexclip",
    competitor: "FlexClip",
    competitorUrl: "https://www.flexclip.com/",
    category: "Cloud Video Editors",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Unlimited 1080p exports vs. 720p watermarks, 12-project limits, and 60-min subtitle caps even on Plus.",
    summary:
      "FlexClip's free tier stamps a watermark at 720p, caps users at 12 projects/10 minutes, and limits AI auto-subtitles (even Plus at $11.99–$19.99/mo caps subtitles around 60 min/mo). Kaptions removes every watermark, project limit, and minute meter.",
    freeTierSnapshot: "720p · FlexClip watermark · 12 projects · Tight AI quota",
    paidStartingAt: "$11.99–$19.99/mo Plus · $19.99–$29.99/mo Business",
    highlights: [
      { label: "Watermarks", ours: "None", theirs: "FlexClip watermark free" },
      { label: "Quality", ours: "1080p Full HD", theirs: "720p Free cap" },
      { label: "Subtitle Minutes", ours: "Unlimited", theirs: "Tight free cap / 60m on Plus" },
      { label: "Custom Fonts", ours: "36 fonts unlocked free", theirs: "Plus tier required" },
    ],
    rows: [
      { aspect: "Free Output", ours: "Clean 1080p MP4 & SRT/VTT", theirs: "Watermarked 720p MP4" },
      { aspect: "Project Limit", ours: "Unlimited browser projects", theirs: "12 projects max Free" },
      { aspect: "Auto-Subtitle Allowance", ours: "Unlimited", theirs: "60 min/mo Plus · ~240 min/mo Business" },
    ],
    deepDive: [
      {
        title: "Pure Focus Without Marketing Template Paywalls",
        analysis: "Even after subscribing to FlexClip Plus, creators still face monthly subtitle minute ceilings.",
        userBenefit: "Kaptions lets you caption long courses, interviews, and social shorts freely at 1080p.",
      },
    ],
    userBenefits: [
      "Eliminate watermarks and 720p downgrades.",
      "Zero 12-project cap and zero minute allowance worry.",
      "Indian Roman, Mixed, and Native script support built right in.",
    ],
    chooseOursIf: [
      "You want unwatermarked 1080p captions and subtitles free without project caps.",
    ],
    chooseTheirsIf: [
      "You need stock photo slideshow marketing templates inside a cloud suite.",
    ],
  },
  {
    slug: "clipchamp",
    competitor: "Microsoft Clipchamp",
    competitorUrl: "https://clipchamp.com/",
    category: "Cloud Video Editors",
    reviewedOn: REVIEW_DATE,
    tagline:
      "120 creator styles, zero login & Indian code-switching vs. Microsoft sign-in & plain subtitle blocks.",
    summary:
      "Microsoft Clipchamp exports watermark-free 1080p videos, but requires a Microsoft account, lacks dynamic creator typography presets (like kinetic word highlights or glass pills), and struggles with Tenglish/Hinglish/Tanglish. Kaptions requires zero sign-up and ships 120 templates plus 3 Indian script modes.",
    freeTierSnapshot: "Unlimited 1080p watermark-free · Microsoft account required",
    paidStartingAt: "~$9.99–$12.99/mo (Microsoft 365 for 4K / Brand Kit)",
    highlights: [
      { label: "Account Wall", ours: "Zero sign-up", theirs: "Microsoft account required" },
      { label: "Caption Presets", ours: "120 templates + 36 fonts + 15 animations", theirs: "Plain functional lower-third text" },
      { label: "Indic Code-Switching", ours: "Roman, Mixed & Native switcher", theirs: "Generic ASR misses Hinglish/Tenglish" },
      { label: "Subtitle Toolkit", ours: "6 standalone /tools converters", theirs: "Basic account-bound export" },
    ],
    rows: [
      { aspect: "Login Requirement", ours: "Open studio immediately — zero login", theirs: "Microsoft account login required" },
      { aspect: "Typography & Pop Styles", ours: "120 styles across 8 categories + custom hex & animations", theirs: "Minimal flat subtitle formatting" },
      { aspect: "Indic Mixed Language", ours: "Tenglish / Hinglish / Tanglish Roman, Mixed & Native + 50 keyterms", theirs: "Needs manual fixing on bilingual slang" },
    ],
    deepDive: [
      {
        title: "Scroll-Stopping Creator Typography Without Logging Into Microsoft",
        analysis: "Clipchamp handles basic subtitles cleanly but gives creators plain static boxes lacking kinetic pop, neon glow, pill boxes, or Indian Romanization.",
        userBenefit: "Give every clip polished visual personality in Kaptions while keeping zero sign-up convenience.",
      },
    ],
    userBenefits: [
      "Skip Microsoft account sign-ins and cloud sync dialogs.",
      "Unlock 84 expressive styles, 36 curated fonts, and 15 animations free.",
      "Save massive editing time on Telugu, Hindi, and Tamil videos.",
    ],
    chooseOursIf: [
      "You want dynamic Reels/Shorts styles, zero login, or Romanized Indian scripts.",
    ],
    chooseTheirsIf: [
      "You want a general Windows/Microsoft 365 video timeline with built-in stock footage.",
    ],
  },
  {
    slug: "canva",
    competitor: "Canva",
    competitorUrl: "https://www.canva.com/",
    category: "Cloud Video Editors",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Fast NLE captions + clean .srt/.vtt downloads vs. missing native SRT export and cloud ML training defaults.",
    summary:
      "Canva offers clean visual design canvases, but lacks clean native standalone .srt exports, consumes shared monthly AI quotas, slows on multi-minute timelines, and stores uploads in cloud libraries with AI training settings users must manually opt out of. Kaptions exports clean MP4, SRT, VTT, and TXT files locally.",
    freeTierSnapshot: "5 GB cloud · Shared AI cap · No clean standalone .srt export",
    paidStartingAt: "~$15/mo Canva Pro (~$144/yr)",
    highlights: [
      { label: "SRT / VTT Export", ours: "Instant free .srt, .vtt & .txt", theirs: "Limited — no native .srt workflow" },
      { label: "Cloud & AI Policy", ours: "Video stays local in browser", theirs: "Cloud uploads (must opt out of ML training)" },
      { label: "Word-Timing Edit", ours: "Inline edit, scissors split, merge & silence finder", theirs: "Slide/design box timeline" },
      { label: "Indic Script Switch", ours: "Roman, Mixed & Native built in", theirs: "Generic auto-caption box" },
    ],
    rows: [
      { aspect: "Standalone Subtitle Export", ours: "1-click .srt, .vtt, .txt + 6 /tools editors", theirs: "Focused on canvas video, lacks clean standalone SRT output" },
      { aspect: "Audio & Word Sync Tools", ours: "Waveform scrub, word split, pause finder & 50 keyterms", theirs: "Basic clip text track" },
      { aspect: "Upload Privacy", ours: "Zero cloud media library uploads", theirs: "Hosted in Canva Cloud; requires privacy toggle opt-out" },
    ],
    deepDive: [
      {
        title: "Real Caption Sync Tools & Portable Subtitles",
        analysis: "Canva excels at posters and static social graphics, not timing thousands of spoken words cleanly or exporting clean `.srt`/`.vtt` files.",
        userBenefit: "Edit captions with dedicated NLE timing controls and export both finished 1080p MP4 and reusable subtitle files free.",
      },
    ],
    userBenefits: [
      "Get standalone .srt and .vtt files free for YouTube, courses, and client NLEs.",
      "Keep private video recordings off design clouds completely.",
      "Switch freely between Roman, Mixed, and Native Telugu/Hindi/Tamil scripts.",
    ],
    chooseOursIf: [
      "You need real caption workflows, clean SRT/VTT files, and Indic script support.",
    ],
    chooseTheirsIf: [
      "You are designing thumbnails, multi-slide graphics, or static social posts.",
    ],
  },
  {
    slug: "invideo-ai",
    competitor: "InVideo AI",
    competitorUrl: "https://invideo.io/",
    category: "Cloud Video Editors",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Clean unbranded captions for your real footage vs. weekly AI credit caps and watermarked free exports.",
    summary:
      "InVideo AI focuses on prompt-to-video generation with limited weekly free credits, watermarked exports, and $9–$60+/mo tiers (scaling to $300+/mo). Kaptions focuses cleanly on captioning your real recordings inside your browser at $0 with zero watermarks.",
    freeTierSnapshot: "Limited weekly AI credits · Watermarked free exports",
    paidStartingAt: "~$9–$20/mo Starter · $30–$60/mo Plus/Pro · $80–$300+/mo Max",
    highlights: [
      { label: "Watermarks", ours: "Never", theirs: "Watermarked on Free tier" },
      { label: "Cost", ours: "$0 forever", theirs: "$9–$300+/mo credit tiers" },
      { label: "Privacy", ours: "Videos stay in browser", theirs: "Cloud uploads subject to service terms" },
      { label: "Focus", ours: "Clean real-video caption studio", theirs: "Faceless script-to-stock AI video" },
    ],
    rows: [
      { aspect: "Primary Workflow", ours: "Add accurate word captions to real filmed videos", theirs: "Generate faceless stock videos from prompts" },
      { aspect: "Free Exports", ours: "Unbranded 1080p MP4, SRT, VTT & TXT", theirs: "Watermarked + tight weekly credit caps" },
      { aspect: "Data Storage", ours: "Zero cloud media hosting", theirs: "Cloud-hosted assets on AWS/GCP" },
    ],
    deepDive: [
      {
        title: "Built for Authentic Creator Footage, Not Synthetic Stock Prompts",
        analysis: "Prompt-video tools force real creators into credit-gated workflows when all they need is fast, stylish, clean captioning on footage they shot themselves.",
        userBenefit: "Drop your recording into Kaptions and export spotless captioned 1080p MP4 and subtitles in moments for $0.",
      },
    ],
    userBenefits: [
      "Zero watermarks and zero weekly credit limits.",
      "Keep real footage private in your browser.",
      "120 styles + standalone SRT/VTT tools included.",
    ],
    chooseOursIf: [
      "You film real videos and want free, fast, accurate captions and exports.",
    ],
    chooseTheirsIf: [
      "You want AI to synthesize faceless stock videos purely from text prompts.",
    ],
  },
  {
    slug: "simplified",
    competitor: "Simplified",
    competitorUrl: "https://simplified.com/",
    category: "Cloud Video Editors",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Clean focused caption NLE vs. multi-app AI marketing suites starting at ~$19/month.",
    summary:
      "Simplified bundles copywriting, design, and social scheduling with AI subtitles in paid Pro plans (~$19/mo annual). Kaptions gives creators an instant, zero-login browser studio dedicated to accurate captions, 120 styles, and free clean exports.",
    freeTierSnapshot: "Basic limited tier · Paid required for full clean brand workflows",
    paidStartingAt: "~$19/mo Pro (billed annually)",
    highlights: [
      { label: "Cost", ours: "$0 forever", theirs: "~$19+/mo Pro plans" },
      { label: "Sign-Up", ours: "Zero login", theirs: "Marketing suite account required" },
      { label: "Tools Included", ours: "120 styles, 36 fonts + 6 /tools utilities", theirs: "General marketing workspace" },
      { label: "Indic Control", ours: "Roman, Mixed & Native built in", theirs: "Generic global ASR" },
    ],
    rows: [
      { aspect: "Focus", ours: "Fast, uncluttered caption & subtitle studio", theirs: "Multi-tool AI marketing platform" },
      { aspect: "Monthly Fee", ours: "$0", theirs: "~$19/mo Pro+" },
      { aspect: "Browser Privacy", ours: "Videos never uploaded to cloud drives", theirs: "Cloud brand libraries" },
    ],
    deepDive: [
      {
        title: "Zero Marketing-Suite Clutter or Subscriptions",
        analysis: "Paying $19/month for an all-in-one marketing suite adds unnecessary dashboard weight when your goal is clean captions and quick MP4/SRT exports.",
        userBenefit: "Enjoy a quiet, ultra-responsive caption studio with 120 templates and 6 subtitle tools completely free.",
      },
    ],
    userBenefits: [
      "Save ~$228/year.",
      "Zero login or marketing dashboard bloat.",
      "Dedicated Telugu, Hindi, Tamil, and English script support.",
    ],
    chooseOursIf: [
      "You want an immediate, dedicated free caption editor in your browser.",
    ],
    chooseTheirsIf: [
      "Your marketing team uses Simplified's shared AI copywriter, scheduler, and brand kit.",
    ],
  },
  {
    slug: "clideo",
    competitor: "Clideo",
    competitorUrl: "https://clideo.com/",
    category: "Cloud Video Editors",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Unlimited 1080p browser exports vs. 10 credits/mo, Clideo watermarks, 500 MB caps, and 14-day deletion.",
    summary:
      "Clideo limits free accounts to 10 AI credits/month, stamps a bottom-right Clideo watermark at 720p, caps uploads at 500 MB, and deletes stored files after 14 days unless paying $9–$12/mo Pro. Kaptions imposes zero credits, zero file caps, and zero watermarks.",
    freeTierSnapshot: "10 AI credits/mo · 720p · 500 MB cap · Watermark · 14-day retention",
    paidStartingAt: "$9/mo ($108/yr) or ~$12/mo monthly Pro",
    highlights: [
      { label: "Watermarks", ours: "Never", theirs: "Clideo watermark on Free" },
      { label: "Free Quality", ours: "1080p MP4", theirs: "Capped at 720p" },
      { label: "File Size Limit", ours: "No 500 MB server cap", theirs: "500 MB max Free" },
      { label: "Subtitle Credits", ours: "Unlimited", theirs: "10 AI credits/month Free" },
    ],
    rows: [
      { aspect: "Watermarking & Resolution", ours: "Unbranded 1080p MP4", theirs: "Bottom-right Clideo watermark at 720p" },
      { aspect: "AI Subtitle Credits", ours: "Unlimited free", theirs: "10 credits/month on Free ($9–$12/mo for 500 credits)" },
      { aspect: "Upload Cap & Expiry", ours: "Browser-local — zero upload size wall or 14-day wipe", theirs: "500 MB upload limit & 14-day file retention" },
    ],
    deepDive: [
      {
        title: "No 500 MB Cap & No Corner Watermark",
        analysis: "High-bitrate phone 1080p/4K videos easily exceed 500 MB, triggering immediate upload blocks on Clideo Free — while smaller clips come back stamped and downgraded to 720p.",
        userBenefit: "Drop full-resolution phone videos directly in Kaptions and export clean 1080p MP4 and subtitles free.",
      },
    ],
    userBenefits: [
      "Zero watermarks and full 1080p HD resolution.",
      "Zero 500 MB server ceiling or 14-day expiry.",
      "120 visual styles + 36 curated fonts.",
    ],
    chooseOursIf: [
      "You want clean 1080p captions free on files larger than 500 MB.",
    ],
    chooseTheirsIf: [
      "You need quick cloud file format conversions alongside paid Clideo Pro storage.",
    ],
  },
  {
    slug: "flixier",
    competitor: "Flixier",
    competitorUrl: "https://flixier.com/",
    category: "Cloud Video Editors",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Unlimited free auto-captions vs. Flixier's 5 minutes/month subtitle limit, 720p cap, and watermark.",
    summary:
      "Flixier's free tier grants just 5 minutes of auto-subtitles/month (10 min total export), caps resolution at 720p with 2 GB cloud storage, and stamps a Flixier watermark until paying $19–$69/month. Kaptions runs locally free with unlimited captions.",
    freeTierSnapshot: "5 min auto-subtitles/mo · 10 min export · 720p · Watermark",
    paidStartingAt: "$19/mo Starter · Creator $39/mo · Business $69/mo",
    highlights: [
      { label: "Free Subtitles/Mo", ours: "Unlimited", theirs: "Just 5 minutes/month" },
      { label: "Watermarks", ours: "Never", theirs: "Flixier watermark free" },
      { label: "Free Quality", ours: "1080p MP4", theirs: "720p max free" },
      { label: "Cost", ours: "$0", theirs: "$19–$69/month" },
    ],
    rows: [
      { aspect: "Monthly Subtitle Limit", ours: "Unlimited", theirs: "5 minutes/month on Free" },
      { aspect: "Export Resolution & Stamp", ours: "1080p unbranded MP4 + SRT/VTT/TXT", theirs: "Watermarked 720p on Free" },
      { aspect: "Cloud Storage", ours: "No cloud upload required", theirs: "2 GB Free cloud quota" },
    ],
    deepDive: [
      {
        title: "Break Past a 5-Minute Monthly Subtitle Allowance",
        analysis: "Five minutes of free monthly subtitling finishes on literally one short YouTube explainer or 4 reels, immediately requiring $19/month Starter.",
        userBenefit: "Caption endlessly on Kaptions for free with clean 1080p rendering right inside your browser.",
      },
    ],
    userBenefits: [
      "Save $228–$828/year.",
      "Zero 5-minute subtitle limit or 720p watermark.",
      "Indian Roman, Mixed, and Native script options built right in.",
    ],
    chooseOursIf: [
      "You want more than 5 minutes of clean free captions per month.",
    ],
    chooseTheirsIf: [
      "You want cloud multi-track timeline rendering inside a $19–$69/mo team plan.",
    ],
  },
  {
    slug: "animoto",
    competitor: "Animoto",
    competitorUrl: "https://animoto.com/",
    category: "Cloud Video Editors",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Clean dynamic captions + SRT downloads vs. 'Made with Animoto' watermarks, 720p caps, and missing SRT.",
    summary:
      "Animoto builds template slideshow marketing videos, stamping 'Made with Animoto' branding at 720p on its free plan without dynamic word-timed caption presets or standalone SRT file exports ($8–$29+/mo paid). Kaptions delivers spotless word-synced captions and SRT/VTT/MP4 free.",
    freeTierSnapshot: "Prominent Animoto watermark · 720p · No native dynamic SRT",
    paidStartingAt: "~$8–$9/mo annual Basic · Pro $29+/mo",
    highlights: [
      { label: "Watermarks", ours: "Zero branding", theirs: "'Made with Animoto' watermark free" },
      { label: "Word-Timed Captions", ours: "120 dynamic presets free", theirs: "Static text/slideshow blocks" },
      { label: "SRT Exports", ours: "Full .srt, .vtt & .txt free", theirs: "No standard SRT sidecar suite" },
      { label: "Free Quality", ours: "1080p HD MP4", theirs: "720p Free cap" },
    ],
    rows: [
      { aspect: "Caption Engine", ours: "Word-accurate AI timing + 120 styles", theirs: "Manual slideshow text cards" },
      { aspect: "Watermark & Resolution", ours: "Unbranded 1080p MP4", theirs: "720p + 'Made with Animoto' badge" },
      { aspect: "SRT/VTT Deliverables", ours: "Built-in + 6 standalone /tools", theirs: "Not built for subtitle sidecars" },
    ],
    deepDive: [
      {
        title: "Real Spoken-Word Caption Sync Instead of Static Slideshow Boxes",
        analysis: "Animoto doesn't deliver animated word-by-word spoken speech timing or clean .srt subtitle downloads on free exports.",
        userBenefit: "Give every spoken clip razor-sharp word synchronization, 36 curated fonts, and clean unwatermarked exports at $0.",
      },
    ],
    userBenefits: [
      "Zero 'Made with' watermark.",
      "True word-by-word audio sync and clean SRT/VTT files.",
      "Full 1080p MP4 output free.",
    ],
    chooseOursIf: [
      "You want spoken-word caption animation and subtitle files on real video footage.",
    ],
    chooseTheirsIf: [
      "You are dragging stock photos into licensed Getty marketing slideshows.",
    ],
  },
  {
    slug: "pictory",
    competitor: "Pictory",
    competitorUrl: "https://pictory.ai/",
    category: "Cloud Video Editors",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Forever-free clean browser captioning vs. 14-day watermarked trials and $29–$59+/mo subscriptions.",
    summary:
      "Pictory has no permanent free tier — only a 14-day trial capped around 10 total minutes with a Pictory watermark, followed by $29/mo Starter and $59/mo Pro plans. Kaptions is permanently free with zero watermarks or trial expiration.",
    freeTierSnapshot: "14-day trial only (~10 min limit) · Pictory watermark",
    paidStartingAt: "~$29/mo Starter ($25 annual) · Pro $59/mo ($35 annual)",
    highlights: [
      { label: "Free Tier", ours: "Forever free", theirs: "14-day trial only (expires)" },
      { label: "Watermarks", ours: "Never", theirs: "Watermarked during trial" },
      { label: "Monthly Price", ours: "$0", theirs: "$29–$199/month" },
      { label: "Privacy", ours: "Stays in your browser", theirs: "Cloud processing workspace" },
    ],
    rows: [
      { aspect: "Long-Term Free Use", ours: "No expiration date ever", theirs: "Stops after 14-day trial (~10 video min)" },
      { aspect: "Watermarks", ours: "Zero branding", theirs: "Pictory watermark until paying $25–$59+/mo" },
      { aspect: "Caption & Font Control", ours: "120 templates, 36 fonts & inline word editor", theirs: "Script-to-stock assembly focus" },
    ],
    deepDive: [
      {
        title: "Keep Exporting Months Later Without Hitting a 14-Day Wall",
        analysis: "Trial-only platforms interrupt active content calendars two weeks after sign-up, forcing $300–$700/year commitments.",
        userBenefit: "Bookmark Kaptions once and generate clean 1080p captioned videos and subtitles whenever you need.",
      },
    ],
    userBenefits: [
      "Zero 14-day expiration timer.",
      "Zero trial watermarks and $300+/year saved.",
      "Instant direct upload with Telugu/Hindi/Tamil scripts.",
    ],
    chooseOursIf: [
      "You shoot your own videos and want a permanently free, unwatermarked caption studio.",
    ],
    chooseTheirsIf: [
      "You need automated article/blog-to-stock-video creation on a paid SaaS plan.",
    ],
  },
];
