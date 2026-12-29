import { REVIEW_DATE, type ComparisonPageData } from "./types";

export const INDIAN_TRANSCRIPTION_AND_NLE_COMPARISONS: readonly ComparisonPageData[] = [
  {
    slug: "fluxocut",
    competitor: "FluxoCut",
    competitorUrl: "https://fluxocut.com/",
    category: "Indian Regional & Plugins",
    reviewedOn: REVIEW_DATE,
    tagline:
      "100% free browser captioning vs. paid ₹15/₹69 passes, Editor subscriptions, device seats & Adobe plugins.",
    summary:
      "FluxoCut focuses on desktop plugins (Premiere Pro, After Effects, DaVinci Resolve) and account-based web plans (small free minutes, ₹15/₹69 passes, monthly Editor tiers + Auto Trim add-on packs). Kaptions gives Indian creators completely free browser captioning with Roman, Mixed, and Native scripts.",
    freeTierSnapshot: "Small lifetime trial minutes · Paid passes (₹15 / ₹69) & subscriptions",
    paidStartingAt: "₹15 trial · ₹69 week pass · Monthly/annual Editor plans",
    highlights: [
      { label: "Cost", ours: "100% free (₹0 / $0)", theirs: "Paid passes & Editor plans" },
      { label: "Login & Devices", ours: "Zero login or device seat cap", theirs: "Account & 1–5 active device caps" },
      { label: "Install", ours: "Pure web browser", theirs: "CEP extension installer required" },
      { label: "Indic Modes", ours: "Roman, Mixed & Native built in", theirs: "Hinglish / Telugish / Tanglish presets" },
    ],
    rows: [
      { aspect: "Billing Model", ours: "Always ₹0 — zero passes or add-on credit packs", theirs: "Free trial limit, ₹15/₹69 passes, Editor plans + Auto Trim add-ons" },
      { aspect: "Sign-Up & Seat Tracking", ours: "No login and no device seat limit", theirs: "Account login + 1–5 device tiers" },
      { aspect: "Software Dependencies", ours: "Runs cleanly in Chrome, Edge, Safari & Firefox", theirs: "Requires Premiere/AE/Resolve plugin or web account" },
      { aspect: "Indic Scripts & Exports", ours: "Roman, Mixed & Native + 1080p MP4, SRT, VTT, TXT", theirs: "82 presets & plugin layer generation" },
    ],
    deepDive: [
      {
        title: "Full Tenglish, Hinglish & Tanglish Support Without Micro-Passes or Plugins",
        analysis: "Both Kaptions and FluxoCut recognize that Indian speakers need readable Romanized captions rather than broken native character guesses — yet FluxoCut charges passes, monthly plans, and add-on packs.",
        userBenefit: "Open Kaptions from any laptop or phone completely free, choose Roman/Mixed/Native script, style with 120 templates, and export MP4 or clean .srt back into Premiere/Resolve.",
      },
    ],
    userBenefits: [
      "Zero ₹15/₹69 passes, subscriptions, or Auto Trim add-ons.",
      "Zero CEP plugin installation or Adobe version mismatch.",
      "Works on any computer with browser-local privacy.",
    ],
    chooseOursIf: [
      "You want Roman/Mixed/Native Telugu, Hindi, Tamil & English captions completely free without login.",
    ],
    chooseTheirsIf: [
      "You specifically want native editable text layers created directly inside an Adobe After Effects panel.",
    ],
  },
  {
    slug: "kavioo",
    competitor: "Kavioo",
    competitorUrl: "https://www.kavioo.in/",
    category: "Indian Regional & Plugins",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Unlimited free Indic captions vs. a 30-minute free trial and ₹499–₹1,099/mo subscriptions.",
    summary:
      "Kavioo aligns 22 Indian languages across a web studio and Premiere plugin, but stops free trials at 30 minutes before charging ₹499–₹1,099/month. Kaptions offers unlimited free Telugu, Hindi, Tamil, and English captions in Roman, Mixed, or Native script right in your browser.",
    freeTierSnapshot: "30-minute total free trial · Account required",
    paidStartingAt: "₹499/mo Editor · ₹1,099/mo Agency",
    highlights: [
      { label: "Free Cap", ours: "No trial minute limit", theirs: "Ends after 30 minutes total" },
      { label: "Pricing", ours: "₹0 forever", theirs: "₹499–₹1,099/month" },
      { label: "Login & Seats", ours: "No sign-up or workstation cap", theirs: "Login + 2-workstation limit" },
      { label: "Privacy", ours: "Video remains on your device", theirs: "Uploaded to web workspace" },
    ],
    rows: [
      { aspect: "Trial vs Forever Free", ours: "Unlimited free forever", theirs: "30-minute one-time trial" },
      { aspect: "Monthly Price (INR)", ours: "₹0", theirs: "₹499/mo Editor · ₹1,099/mo Agency" },
      { aspect: "Indic Modes & Custom Dictionary", ours: "Roman, Mixed & Native + 50 keyterms", theirs: "22 Indian languages + Tanglish/Hinglish" },
    ],
    deepDive: [
      {
        title: "Save ₹6,000–₹13,000+ Per Year With Zero 30-Minute Wall",
        analysis: "Thirty trial minutes run out quickly on a couple of podcasts or multi-take shoots, forcing creators into ₹499–₹1,099/month billing.",
        userBenefit: "Enjoy unlimited Telugu, Hindi, Tamil & English captioning, 120 styles, and clean MP4/SRT/VTT exports in Kaptions permanently free.",
      },
    ],
    userBenefits: [
      "Save ₹6,000–₹13,000+/year.",
      "Zero trial countdown and zero workstation limits.",
      "Full 1080p MP4 rendering + 6 free /tools subtitle utilities.",
    ],
    chooseOursIf: [
      "You want unlimited free Tenglish, Hinglish, Tanglish, or Native captions right in your browser.",
    ],
    chooseTheirsIf: [
      "You specifically want an integrated Adobe Premiere plugin across 22 Indian languages.",
    ],
  },
  {
    slug: "autocap",
    competitor: "AutoCap",
    competitorUrl: "https://autocap.in/",
    category: "Indian Regional & Plugins",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Unlimited length & zero watermarks vs. 2-min/mo free limits, 60s clip caps & ₹99–₹1,499/mo paywalls.",
    summary:
      "AutoCap focuses on Indian languages/Hinglish, but caps its free plan at just 2 minutes of transcription per month and 60 seconds per clip with an AutoCap watermark (charging ₹99 per watermark removal or ₹399–₹1,499/mo). Kaptions removes every cap and watermark forever.",
    freeTierSnapshot: "2 min/month limit · 60s clip cap · Watermarked (₹99 single unlock)",
    paidStartingAt: "₹399/mo Starter (90m) · ₹699 Editor · ₹999–₹1,499 Studio",
    highlights: [
      { label: "Free Transcription", ours: "Unlimited", theirs: "2 minutes/month total" },
      { label: "Clip Length Cap", ours: "Unlimited", theirs: "60 seconds max Free" },
      { label: "Watermark", ours: "Zero branding", theirs: "AutoCap watermark (₹99 to remove 1 clip)" },
      { label: "Monthly Price", ours: "₹0 forever", theirs: "₹399–₹1,499/month" },
    ],
    rows: [
      { aspect: "Free Monthly Allowance", ours: "Unlimited minutes & videos", theirs: "2 minutes/month · 60s max clip" },
      { aspect: "Watermark Removal", ours: "Always watermark-free", theirs: "₹99 per video or ₹399–₹1,499/mo subscription" },
      { aspect: "Indic Support", ours: "Telugu, Hindi, Tamil & English (Roman / Mixed / Native)", theirs: "Indian languages & Hinglish focus" },
    ],
    deepDive: [
      {
        title: "No 2-Minute Monthly Cap & No ₹99 Per-Clip Watermark Fee",
        analysis: "Two minutes of monthly free captions covers roughly two short reels before AutoCap forces either ₹99 single-clip payments or ₹399–₹1,499/month plans.",
        userBenefit: "Kaptions lets Indian creators export unlimited Reels, Shorts, and long videos clean at 1080p for ₹0 forever.",
      },
    ],
    userBenefits: [
      "Save ₹4,788–₹17,988/year vs AutoCap plans.",
      "Zero 60-second limit and zero ₹99 watermark fees.",
      "120 styles + 36 Google fonts + full SRT/VTT toolkit free.",
    ],
    chooseOursIf: [
      "You want unlimited watermark-free Indian captions without a 2-minute/month ceiling.",
    ],
    chooseTheirsIf: [
      "You specifically want AutoCap's ₹399–₹1,499 Studio account templates.",
    ],
  },
  {
    slug: "tanglishcaptions",
    competitor: "TanglishCaptions",
    competitorUrl: "https://tanglishcaptions.com/",
    category: "Indian Regional & Plugins",
    reviewedOn: REVIEW_DATE,
    tagline:
      "All-in-one free video & subtitle studio vs. single-language Tanglish prepaid credit packs.",
    summary:
      "TanglishCaptions sells prepaid INR credit packs focused specifically on Tamil-to-Tanglish captions/SRTs. Kaptions supports Tamil/Tanglish alongside Telugu/Tenglish, Hindi/Hinglish, and English — complete with 120 animated styles and free 1080p MP4 rendering.",
    freeTierSnapshot: "Prepaid INR credit packs based on audio length",
    paidStartingAt: "Pay-as-you-go INR credit bundles",
    highlights: [
      { label: "Cost Model", ours: "100% free — no credit packs", theirs: "Prepaid INR credit model" },
      { label: "Languages Supported", ours: "Tamil, Telugu, Hindi & English", theirs: "Focused primarily on Tamil/Tanglish" },
      { label: "Burned-In Video Render", ours: "120 styles + 1080p MP4 free", theirs: "SRT/caption formatting focus" },
      { label: "Timeline & Tools", ours: "Waveform NLE + 6 /tools utilities", theirs: "Credit transcription tool" },
    ],
    rows: [
      { aspect: "Payments & Credits", ours: "₹0 — never buy audio credits", theirs: "Prepaid audio-length credits in INR" },
      { aspect: "Regional Language Breadth", ours: "Telugu, Hindi, Tamil & English (Roman / Mixed / Native)", theirs: "Specialized Tamil/Tanglish focus" },
      { aspect: "Full Studio Styling", ours: "120 templates, 36 fonts & browser MP4 export", theirs: "Geared toward clean Tanglish SRT deliverables" },
    ],
    deepDive: [
      {
        title: "Tamil + Telugu + Hindi + Full MP4 Rendering Without Buying Credits",
        analysis: "Creators making multi-language South Indian content or needing direct stylized MP4 downloads outgrow single-language prepaid SRT utilities.",
        userBenefit: "Keep one free Kaptions link for Tamil, Telugu, Hindi, and English — exporting both clean .srt and stylized 1080p MP4s immediately.",
      },
    ],
    userBenefits: [
      "Zero credit pack spending.",
      "Unified studio for Tamil, Telugu, Hindi & English.",
      "Instant burned-in animated MP4 + clean SRT/VTT/TXT.",
    ],
    chooseOursIf: [
      "You want free Tanglish/Tamil, Telugu, and Hindi captions with full 1080p styling and zero credit packs.",
    ],
    chooseTheirsIf: [
      "You exclusively need batch prepaid Tanglish SRT exports.",
    ],
  },
  {
    slug: "capflow",
    competitor: "CapFlow",
    competitorUrl: "https://play.google.com/",
    category: "Indian Regional & Plugins",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Desktop & mobile browser NLE studio at $0 vs. mobile-only app store in-app purchases.",
    summary:
      "CapFlow targets Indian mobile creators with Hinglish, Tamil, and Telugu captions, but relies on mobile in-app purchases to unlock full clean exports and premium styles and runs strictly as a mobile app. Kaptions runs free across desktop and mobile browsers.",
    freeTierSnapshot: "Mobile base generation · Clean/pro styling locked behind IAP",
    paidStartingAt: "Mobile app-store subscriptions / in-app upgrades",
    highlights: [
      { label: "Cost", ours: "100% free — zero in-app purchases", theirs: "Mobile IAP unlocks required" },
      { label: "Device Flexibility", ours: "Big desktop monitor OR mobile browser", theirs: "Phone app workflow only" },
      { label: "Styling Power", ours: "120 styles + 36 fonts + hex pickers + animations", theirs: "Mobile preset selection" },
      { label: "Subtitle Files", ours: "Clean MP4, SRT, VTT, TXT + 6 /tools", theirs: "Mobile video export focus" },
    ],
    rows: [
      { aspect: "Paywalls", ours: "Zero IAP upgrades", theirs: "Clean unwatermarked exports/styles gated by IAP" },
      { aspect: "Big-Screen Editing", ours: "Full NLE waveform bar, shortcuts & word scissors", theirs: "Touch-only small phone UI" },
      { aspect: "Indic Languages", ours: "Roman, Mixed & Native scripts + 50 keyterms", theirs: "Hinglish & Indian app focus" },
    ],
    deepDive: [
      {
        title: "Desktop Keyboard & Timeline Precision Without Mobile App Upgrades",
        analysis: "Editing precise caption breaks on a small phone screen while hitting IAP prompts slows down serious creators and editors.",
        userBenefit: "Enjoy Kaptions free in Chrome/Safari on desktop OR phone with instant 1080p MP4 and .srt downloads.",
      },
    ],
    userBenefits: [
      "Zero mobile in-app purchases or watermarks.",
      "Comfortable desktop mouse & keyboard precision + free /tools suite.",
      "Full control over Roman, Mixed, and Native scripts.",
    ],
    chooseOursIf: [
      "You want free Hinglish, Tenglish, and Tamil captions on desktop or browser without IAPs.",
    ],
    chooseTheirsIf: [
      "You strictly want an Android Play Store app installed on your phone.",
    ],
  },
  {
    slug: "harmar-ai",
    competitor: "Harmar.ai",
    competitorUrl: "https://harmar.ai/",
    category: "Indian Regional & Plugins",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Unlimited browser captioning vs. monthly processing caps ($8.99–$27.99/mo).",
    summary:
      "Harmar.ai limits free accounts on volume and features, scaling across paid tiers (~$8.99 to ~$27.99/month) based on monthly processing usage. Kaptions offers unlimited browser captioning, 120 templates, and clean MP4/SRT exports completely free.",
    freeTierSnapshot: "Limited volume on free plan · Paid tiers $8.99–$27.99/mo",
    paidStartingAt: "~$8.99/mo Harmar 10 · $16.99 Harmar 60 · $27.99 Harmar 120",
    highlights: [
      { label: "Cost", ours: "$0 unlimited", theirs: "$8.99–$27.99/month" },
      { label: "Volume Limit", ours: "No monthly processing quota", theirs: "Tiered clip/minute allowance" },
      { label: "Design Library", ours: "120 templates & 36 curated fonts", theirs: "Tier-dependent tools" },
      { label: "Browser Privacy", ours: "No cloud video storage", theirs: "Cloud processing account" },
    ],
    rows: [
      { aspect: "Monthly Price", ours: "$0 forever", theirs: "~$8.99 / $16.99 / $27.99 per month" },
      { aspect: "Usage Limits", ours: "No clip or minute counter", theirs: "Usage limits govern each tier" },
      { aspect: "Full Browser Toolkit", ours: "Studio + 6 free standalone /tools", theirs: "Account portal workflow" },
    ],
    deepDive: [
      {
        title: "Zero Tier Metering for Active Bilingual Creators",
        analysis: "Once a creator moves past basic testing, tiered plans quickly require $16.99–$27.99/month to keep up with frequent posting.",
        userBenefit: "Kaptions keeps every feature — Roman/Mixed/Native scripts, 120 styles, and 1080p MP4/SRT exports — completely free.",
      },
    ],
    userBenefits: [
      "Save $108–$336/year.",
      "No monthly tier limits to monitor.",
      "Open Studio immediately without signing up.",
    ],
    chooseOursIf: [
      "You want unlimited bilingual/Indic captioning and full styling at $0.",
    ],
    chooseTheirsIf: [
      "You already use a paid Harmar workflow.",
    ],
  },
  {
    slug: "subtitlebee",
    competitor: "SubtitleBee",
    competitorUrl: "https://subtitlebee.com/",
    category: "Transcription & Subtitles",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Unlimited free downloads vs. preview-only trials that block exporting MP4 and SRT files.",
    summary:
      "SubtitleBee lets users preview generated subtitles up to 10 minutes, but disables every video and .srt/.txt download button until paying $19/mo (~$16.60/mo annual). Kaptions exports crisp 1080p MP4, SRT, VTT, and TXT files freely.",
    freeTierSnapshot: "10-min preview only · Video & SRT downloads completely disabled",
    paidStartingAt: "$19/mo (~$16.60/mo annual)",
    highlights: [
      { label: "Free Downloads", ours: "MP4, SRT, VTT & TXT unlocked", theirs: "All downloads blocked on Free" },
      { label: "Max Length", ours: "Unlimited", theirs: "10-min trial limit" },
      { label: "Account Wall", ours: "None", theirs: "Account + paid plan required" },
      { label: "Price", ours: "$0", theirs: "$19+/month" },
    ],
    rows: [
      { aspect: "Working Export Buttons", ours: "Yes — clean 1080p MP4, SRT, VTT & TXT", theirs: "Disabled without paying $19/mo" },
      { aspect: "Preview Duration Limit", ours: "Unlimited", theirs: "10 minutes max" },
      { aspect: "Bonus Utilities", ours: "6 free standalone /tools (SRT/VTT/Time Shift)", theirs: "Subscription web portal" },
    ],
    deepDive: [
      {
        title: "Real Free Exports Instead of Locked Preview Screens",
        analysis: "SubtitleBee lets creators generate and review captions, only to lock every export format behind a $19/mo upgrade.",
        userBenefit: "Every edit inside Kaptions exports immediately as 1080p MP4 or clean .srt/.vtt/.txt for $0.",
      },
    ],
    userBenefits: [
      "Save ~$200–$228/year with working free exports.",
      "Zero wasted edits ending at a disabled Download button.",
      "Full Indian script options included.",
    ],
    chooseOursIf: [
      "You want actually downloadable free videos and subtitle tracks.",
    ],
    chooseTheirsIf: [
      "You already hold a paid SubtitleBee subscription.",
    ],
  },
  {
    slug: "checksub",
    competitor: "Checksub",
    competitorUrl: "https://www.checksub.com/",
    category: "Transcription & Subtitles",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Unbranded free 1080p exports vs. no forever-free plan and watermarks even on Checksub's $12/mo Junior tier.",
    summary:
      "Checksub is built for paid localization ($12/mo annual Junior and $48/mo Starter) — even its paid Junior plan exports watermarked video unless stepping up to $48/month ($576/year). Kaptions exports watermark-free 1080p MP4 and subtitles free.",
    freeTierSnapshot: "Trial-based · Even $12/mo Junior tier still exports watermarked",
    paidStartingAt: "$12/mo annual ($144/yr watermarked) · $48/mo ($576/yr clean)",
    highlights: [
      { label: "Watermark Removal Cost", ours: "$0 forever", theirs: "Requires $48/mo Starter ($576/yr)" },
      { label: "Free Plan", ours: "Unlimited forever", theirs: "Paid-tier subscription focus" },
      { label: "Raw Video Privacy", ours: "Stays in your browser", theirs: "4 GB max upload to cloud" },
      { label: "Standalone Tools", ours: "6 free /tools subtitle editors", theirs: "Subscription workspace" },
    ],
    rows: [
      { aspect: "Watermark-Free Access", ours: "$0 forever", theirs: "Junior ($12/mo annual) has watermark; clean requires $48/mo Starter" },
      { aspect: "Credit Allowances", ours: "Unlimited", theirs: "24 hrs/yr Junior · 60 hrs/yr Starter" },
      { aspect: "Creative Caption Presets", ours: "120 templates & 36 curated fonts free", theirs: "Localization/dubbing workflow focus" },
    ],
    deepDive: [
      {
        title: "Clean Videos Without Paying $576/Year",
        analysis: "Even entry paying users on Checksub Junior ($144/year) still get a watermark on video exports unless jumping to the $48/month tier.",
        userBenefit: "Download zero-watermark 1080p MP4s, SRTs, VTTs, and TXTs in Kaptions at $0 forever.",
      },
    ],
    userBenefits: [
      "Save $576/year just to get unwatermarked caption videos.",
      "No 4 GB cloud upload cap.",
      "Instant browser access with 120 styles.",
    ],
    chooseOursIf: [
      "You want clean unwatermarked captions and subtitle files without $48/mo localization overhead.",
    ],
    chooseTheirsIf: [
      "You pay for enterprise 200-language AI dubbing & voice cloning.",
    ],
  },
  {
    slug: "maestra",
    competitor: "Maestra AI",
    competitorUrl: "https://maestra.ai/",
    category: "Transcription & Subtitles",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Unlimited length & 120 social templates vs. 15-min Personal session caps and $15–$39+/mo PAYG rates.",
    summary:
      "Maestra AI operates on pay-as-you-go hourly rates or $15–$39+/mo subscriptions that cap Personal sessions at 15 minutes and skip modern stylized creator presets. Kaptions offers unlimited browser session lengths, 120 templates, and clean MP4/SRT exports free.",
    freeTierSnapshot: "Short snippet trial · 15-min session cap on Personal",
    paidStartingAt: "Pay-as-you-go or ~$15–$19/mo annual · Meetings $39+/mo",
    highlights: [
      { label: "Cost", ours: "$0 unlimited", theirs: "$15–$39+/mo or PAYG hourly" },
      { label: "Session Limit", ours: "No session length cap", theirs: "15-min limit on Personal tier" },
      { label: "Caption Templates", ours: "120 stylized templates + 36 fonts", theirs: "Plain transcript & dubbing UI" },
      { label: "Browser Privacy", ours: "Videos never uploaded to cloud drives", theirs: "Cloud media processing" },
    ],
    rows: [
      { aspect: "Session Length Cap", ours: "Unlimited", theirs: "15 min Personal · 75 min Meetings" },
      { aspect: "Billing", ours: "$0 forever", theirs: "Pay-as-you-go / $15–$39+/mo" },
      { aspect: "Visual Reels Styling", ours: "120 presets + 15 word animations", theirs: "Subtitles/voiceover utility focus" },
    ],
    deepDive: [
      {
        title: "Creator Visual Polish + Zero Session Duration Cutoffs",
        analysis: "Maestra is built for multi-language corporate translation rooms and PAYG dubbing rather than free visual short-form caption design.",
        userBenefit: "Enjoy unlimited recording lengths, rich word-highlight styling, and clean free exports in Kaptions.",
      },
    ],
    userBenefits: [
      "Eliminate pay-as-you-go per-minute charges.",
      "Zero 15-minute session cap.",
      "Vibrant word-by-word typography for social video.",
    ],
    chooseOursIf: [
      "You want stylish free captions and SRT/VTT files with zero duration limits.",
    ],
    chooseTheirsIf: [
      "You need live multi-speaker enterprise event translation or paid AI voiceover rooms.",
    ],
  },
  {
    slug: "happy-scribe",
    competitor: "Happy Scribe",
    competitorUrl: "https://www.happyscribe.com/",
    category: "Transcription & Subtitles",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Unlimited watermark-free captions vs. Happy Scribe's 10-minute total trial & watermarked exports.",
    summary:
      "Happy Scribe's free trial stops after just 10 total minutes of transcription and stamps watermarks on video exports, charging $17/mo (120 min) to $29/mo (600 min) or $0.20/min overages. Kaptions runs unlimited free in your browser with zero watermarks.",
    freeTierSnapshot: "10 minutes total trial · Watermarked video exports",
    paidStartingAt: "$17/mo ($8.50/mo annual for 120 min) · Pro $29/mo",
    highlights: [
      { label: "Free Minute Cap", ours: "Unlimited", theirs: "10 minutes total trial" },
      { label: "Watermarks", ours: "Never", theirs: "Watermarked free video exports" },
      { label: "Social Styling", ours: "120 templates & 36 fonts", theirs: "Plain enterprise subtitle editor" },
      { label: "Overage Rates", ours: "$0", theirs: "$0.20/min AI ($2.00/min human)" },
    ],
    rows: [
      { aspect: "Free Cap", ours: "Zero minute cap", theirs: "10 minutes lifetime free trial" },
      { aspect: "Paid Plans", ours: "$0 forever", theirs: "$17/mo (120 min) · $29/mo (600 min) · $89/mo Biz" },
      { aspect: "Visual Styling", ours: "120 animated templates & custom fonts", theirs: "Minimal enterprise subtitle styling" },
    ],
    deepDive: [
      {
        title: "Creator Styling Without Hitting a 10-Minute Trial Wall",
        analysis: "One 10-minute lecture exhausts Happy Scribe's entire trial before locking exports or billing $17+/month for 120 minutes.",
        userBenefit: "Kaptions keeps captioning, inline editing, animated styles, and 1080p MP4/SRT exports 100% free.",
      },
    ],
    userBenefits: [
      "Never run out after 10 trial minutes.",
      "Zero watermark on exported videos.",
      "Fast word-by-word social animation presets.",
    ],
    chooseOursIf: [
      "You want unlimited free subtitles and stylish 1080p MP4 exports.",
    ],
    chooseTheirsIf: [
      "You specifically want to hire human-verified translators starting at $2.00/min.",
    ],
  },
  {
    slug: "sonix",
    competitor: "Sonix",
    competitorUrl: "https://sonix.ai/",
    category: "Transcription & Subtitles",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Free styled MP4 & subtitle exports vs. 30-minute one-time trials and $10/hr or $25–$80/mo subscriptions.",
    summary:
      "Sonix limits free users to a single 30-minute trial before billing $10/hour PAYG or $25–$80/month subscriptions and lacks social word-animation templates. Kaptions delivers unlimited free transcripts, `.srt`/`.vtt` exports, and stylized 1080p MP4s.",
    freeTierSnapshot: "30-minute one-time trial · Text/transcript focus",
    paidStartingAt: "$10/hr PAYG or $25/mo Core · $50/mo Advanced · $80/mo Pro",
    highlights: [
      { label: "Cost", ours: "$0 forever", theirs: "$10/hour or $25–$80/month" },
      { label: "Free Trial Limit", ours: "Unlimited", theirs: "30 minutes total" },
      { label: "Social Caption Design", ours: "120 templates & 36 curated fonts", theirs: "Verbatim transcript platform" },
      { label: "Indic Code-Switching", ours: "Roman, Mixed & Native built in", theirs: "Standard transcription focus" },
    ],
    rows: [
      { aspect: "Billing Rate", ours: "$0 forever", theirs: "$10/hr PAYG or $25–$80/mo" },
      { aspect: "Animated MP4 Output", ours: "Browser 1080p MP4 with live word pop", theirs: "Enterprise transcript/subtitle file focus" },
      { aspect: "Privacy", ours: "Local browser storage", theirs: "Cloud media storage" },
    ],
    deepDive: [
      {
        title: "Skip Per-Hour Cloud Fees & Get Ready-to-Post Video Captions",
        analysis: "Even when paying $10/hour for transcripts on Sonix, you still must load captions into a separate editor to style Reels or YouTube Shorts.",
        userBenefit: "Transcribe, edit inline, style with 120 looks, and render clean MP4s all in one free browser workspace.",
      },
    ],
    userBenefits: [
      "Save $10/hr to $960/year.",
      "One step from upload to styled 1080p video or clean SRT.",
      "Zero 30-minute trial barrier.",
    ],
    chooseOursIf: [
      "You want free transcription paired with rich visual MP4 styling and subtitle tools.",
    ],
    chooseTheirsIf: [
      "You need multi-team enterprise transcript indexing over 50+ audio hours.",
    ],
  },
  {
    slug: "rev",
    competitor: "Rev / Rev AI",
    competitorUrl: "https://www.rev.com/",
    category: "Transcription & Subtitles",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Free Telugu, Hindi, Tamil & English captions vs. Rev's English-only 45-min free tier and $29.99+/seat/mo plans.",
    summary:
      "Rev's free workspace plan allows 45 minutes/month in English only — excluding Hindi, Telugu, and Tamil unless upgrading to $59.99/seat/mo Pro (with human services at $1.99/min). Kaptions runs unlimited free in Indian and English scripts with full styling.",
    freeTierSnapshot: "45 AI min/month · English-only on Free tier",
    paidStartingAt: "$29.99/seat/mo Essentials (EN/ES) · $59.99/seat/mo Pro",
    highlights: [
      { label: "Indian Free Access", ours: "Telugu, Hindi, Tamil & English free", theirs: "Rev Free is English-only" },
      { label: "Monthly Free Cap", ours: "Unlimited", theirs: "45 minutes/month" },
      { label: "Paid Cost", ours: "$0 forever", theirs: "$29.99–$59.99/seat/mo ($1.99/min human)" },
      { label: "Visual Styling", ours: "120 styles + 1080p MP4 burn-in", theirs: "Enterprise caption/transcript suite" },
    ],
    rows: [
      { aspect: "Languages on Free Plan", ours: "Telugu, Hindi, Tamil, English & Auto", theirs: "English only on Free (Pro $59.99/mo for 37+ languages)" },
      { aspect: "Monthly Quota", ours: "Unlimited", theirs: "45 minutes/month Free" },
      { aspect: "Burned-In Style Presets", ours: "120 creator templates + 36 fonts", theirs: "Plain compliance transcripts/captions" },
    ],
    deepDive: [
      {
        title: "Multilingual & Romanized Captions Without $60/Month Pro Seats",
        analysis: "Rev locks non-English/Spanish languages behind its $59.99/seat/month Pro tier and limits free usage to 45 English-only minutes.",
        userBenefit: "Enjoy Telugu, Hindi, Tamil, and English captions with Roman/Mixed/Native control plus 120 visual styles for $0.",
      },
    ],
    userBenefits: [
      "Save $360–$720/seat/year.",
      "Zero English-only restriction on free accounts.",
      "Vibrant video caption rendering alongside clean SRT/VTT/TXT.",
    ],
    chooseOursIf: [
      "You create English or Indian multilingual videos and want free stylized MP4 & SRT outputs.",
    ],
    chooseTheirsIf: [
      "You require 99% human-typed ADA/FCC broadcast legal compliance at $1.99/minute.",
    ],
  },
  {
    slug: "youtube-studio",
    competitor: "YouTube Studio",
    competitorUrl: "https://studio.youtube.com/",
    category: "Transcription & Subtitles",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Burned-in animated styles for every platform vs. plain YouTube player CC and hour-long delays.",
    summary:
      "YouTube Studio generates free soft-coded closed captions only inside YouTube — often taking minutes to hours to appear, offering zero font/animation styling, failing to burn captions into vertical Shorts, and struggling with slang + background music. Kaptions builds styled MP4s + accurate SRTs instantly.",
    freeTierSnapshot: "YouTube-only soft CC · Delays · Zero visual typography or burn-in",
    paidStartingAt: "Free within YouTube hosting",
    highlights: [
      { label: "Hardcode MP4 Output", ours: "Clean burned-in 1080p MP4", theirs: "Soft YouTube player CC only" },
      { label: "Typography & Pop", ours: "120 templates & 36 curated fonts", theirs: "Zero visual caption styling" },
      { label: "Processing Wait", ours: "Immediate in browser", theirs: "Minutes to hours server queue" },
      { label: "Indic Code-Switching", ours: "Roman, Mixed & Native + 50 keyterms", theirs: "Garbles mixed slang & tech words" },
    ],
    rows: [
      { aspect: "Cross-Platform Portability", ours: "MP4, SRT, VTT & TXT ready for Reels, WhatsApp, Shorts & LMS", theirs: "Soft captions locked to YouTube viewer" },
      { aspect: "Custom Vocabulary", ours: "Up to 50 brand/slang words preloaded", theirs: "Frequently mishears channel names & Indian words" },
      { aspect: "Editing Experience", ours: "Inline word/sentence editor + scissors split + silence finder", theirs: "Basic line editor inside Studio" },
    ],
    deepDive: [
      {
        title: "Better Captions Inside YouTube AND Everywhere Else",
        analysis: "Even creators who publish primarily on YouTube upload cleaned custom `.srt` files generated externally because YouTube auto-CC misspells regional terms and offers zero animated styling for Shorts.",
        userBenefit: "Use Kaptions to burn bold animated captions directly into Shorts/Reels AND download clean custom-keyterm `.srt` tracks to boost YouTube accessibility & SEO.",
      },
    ],
    userBenefits: [
      "Zero queue delays — start editing captions seconds after dropping a file.",
      "Share bold styled MP4s on Instagram, WhatsApp & LinkedIn cleanly.",
      "50 custom keyterms eliminate embarrassing channel/brand misspellings.",
    ],
    chooseOursIf: [
      "You want stylized burned-in Shorts/Reels OR clean accurate .srt tracks before uploading to YouTube.",
    ],
    chooseTheirsIf: [
      "You only need basic optional viewer CC directly on long YouTube uploads.",
    ],
  },
  {
    slug: "loom",
    competitor: "Loom",
    competitorUrl: "https://www.loom.com/",
    category: "Transcription & Subtitles",
    reviewedOn: REVIEW_DATE,
    tagline:
      "120 creator styles & portable MP4/SRT files vs. unstyled Loom player captions.",
    summary:
      "Loom adds automatic closed captions for async workplace screen recordings, but offers near-zero customization over fonts, colors, or word highlights and keeps captions tied inside Loom's player. Kaptions lets you style and export clean MP4 and subtitle files for anywhere.",
    freeTierSnapshot: "Player-only CC · Zero font/color/animation styling · 5-min free recording caps",
    paidStartingAt: "Loom Business paid workspaces",
    highlights: [
      { label: "Caption Design", ours: "120 styles, 36 fonts & custom hex", theirs: "Zero font or animation styling" },
      { label: "File Ownership", ours: "Portable 1080p MP4 + SRT/VTT/TXT", theirs: "Hosted inside Loom player links" },
      { label: "Account Wall", ours: "None", theirs: "Loom workspace sign-in" },
      { label: "Privacy", ours: "Browser-local", theirs: "Cloud screen-recording host" },
    ],
    rows: [
      { aspect: "Visual Styling Control", ours: "Fonts, colors, boxes, underlines & animations", theirs: "Plain player CC line only" },
      { aspect: "Exporting Clean Video", ours: "Direct browser burned-in 1080p MP4", theirs: "Not built as a burn-in caption design tool" },
      { aspect: "Custom Dictionary", ours: "Up to 50 technical/product words", theirs: "Often struggles with technical API acronyms" },
    ],
    deepDive: [
      {
        title: "Polish Screen Walkthroughs Into Shareable Course & Social Clips",
        analysis: "Once you download an async demo or tutorial, Loom leaves you without visual caption styles, brand color boxes, or vertical framing tools.",
        userBenefit: "Drop any screen recording into Kaptions, teach it your 50 product/API terms, apply Clean/Minimal typography, and download crisp MP4 + WebVTT free.",
      },
    ],
    userBenefits: [
      "Add 50 product/code terms so technical walkthroughs read accurately.",
      "Style clean captions and export portable WebVTT/SRT tracks for LMS portals.",
      "Keep sensitive internal walkthroughs in your browser instead of cloud links.",
    ],
    chooseOursIf: [
      "You want styled downloadable videos and clean subtitles for courses or product demos.",
    ],
    chooseTheirsIf: [
      "You want instant cloud link sharing for internal Slack async video notes.",
    ],
  },
  {
    slug: "heygen",
    competitor: "HeyGen",
    competitorUrl: "https://www.heygen.com/",
    category: "Transcription & Subtitles",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Fast free captioning & 120 styles for real videos vs. avatar subscription credits & basic subtitle blocks.",
    summary:
      "HeyGen focuses on synthetic AI avatars and video dubbing credits, restricting advanced subtitle customization and free usage limits. Kaptions captions both real camera footage and exported AI clips with 120 visual styles and Indian script modes completely free.",
    freeTierSnapshot: "Restricted trial credits · Basic subtitle controls on low tiers",
    paidStartingAt: "Creator monthly credit subscriptions",
    highlights: [
      { label: "Cost", ours: "$0 unlimited", theirs: "AI credit subscription plans" },
      { label: "Typography Library", ours: "120 styles & 36 Google fonts", theirs: "Basic template subtitle toggles" },
      { label: "SRT/VTT Suite", ours: "Full exports + 6 browser /tools", theirs: "Avatar generation focus" },
      { label: "Indic Romanization", ours: "Tenglish / Hinglish / Tanglish built in", theirs: "Global dubbing focus" },
    ],
    rows: [
      { aspect: "Focus", ours: "Dedicated word-timed caption styling & subtitle export studio", theirs: "Synthetic AI presenter video generator" },
      { aspect: "Price", ours: "$0 forever", theirs: "Monthly credit tiers" },
      { aspect: "Custom Looks", ours: "Save unlimited custom font/color presets locally", theirs: "Avatar template layouts" },
    ],
    deepDive: [
      {
        title: "Upgrade AI Presenter Outputs With Punchy Word Captions at Zero Extra Credit Cost",
        analysis: "Creators often generate voice/presenter clips elsewhere and find default built-in captions rigid or credit-expensive.",
        userBenefit: "Drop generated or filmed clips into Kaptions to add dynamic kinetic captions, clean framing, and downloadable SRTs free.",
      },
    ],
    userBenefits: [
      "Spend zero AI credits on caption styling or re-edits.",
      "120 creator presets + 36 fonts unlocked immediately.",
      "Easy Roman / Mixed / Native Indian scripts.",
    ],
    chooseOursIf: [
      "You want dedicated free captioning and styling for real or exported videos.",
    ],
    chooseTheirsIf: [
      "You need AI synthetic lip-synced talking avatars generated from text scripts.",
    ],
  },
  {
    slug: "synthesia",
    competitor: "Synthesia",
    competitorUrl: "https://www.synthesia.io/",
    category: "Transcription & Subtitles",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Expressive creator captions & free WebVTT/SRT vs. enterprise training pricing & rigid corporate blocks.",
    summary:
      "Synthesia specializes in enterprise LMS/SCORM training presenters with fixed lower-third closed-caption formatting and paid corporate plans. Kaptions offers 84 modern templates, free WebVTT/SRT/MP4 exports, and zero subscription cost.",
    freeTierSnapshot: "Limited free demo · Rigid corporate text formatting",
    paidStartingAt: "Paid Starter / Creator / Enterprise plans",
    highlights: [
      { label: "Caption Variety", ours: "120 styles (Viral, Minimal, Editorial, Neon)", theirs: "Uniform corporate lower-third text" },
      { label: "Cost", ours: "$0 forever", theirs: "Paid corporate subscriptions" },
      { label: "Standalone Utilities", ours: "6 free /tools (SRT/VTT editors)", theirs: "LMS/SCORM script focus" },
      { label: "Sign-Up", ours: "Zero login", theirs: "Workspace account required" },
    ],
    rows: [
      { aspect: "Design Flexibility", ours: "36 fonts, colors, sizes, positions & 15 animations", theirs: "Compliance-styled uniform blocks" },
      { aspect: "Pricing", ours: "$0 forever", theirs: "Paid corporate SaaS subscriptions" },
      { aspect: "Browser Privacy", ours: "Zero cloud media upload", theirs: "Cloud enterprise portal" },
    ],
    deepDive: [
      {
        title: "Modern Social & Course Polish Without Enterprise Contracts",
        analysis: "Synthesia optimizes for static corporate compliance presentations, leaving social managers and indie educators wanting flexible animated typography.",
        userBenefit: "Give training clips and social explainers polished Minimal or Viral styling plus clean `.vtt`/`.srt` files in Kaptions for $0.",
      },
    ],
    userBenefits: [
      "Zero corporate subscription overhead.",
      "Both subtle Minimal educational captions and high-impact Reels styles in one place.",
      "Instant free `.vtt` and `.srt` files.",
    ],
    chooseOursIf: [
      "You want free, flexible caption styling and clean subtitles for courses or social video.",
    ],
    chooseTheirsIf: [
      "Your enterprise HR team produces compliance modules with synthetic avatars and SCORM packages.",
    ],
  },
  {
    slug: "premiere-pro",
    competitor: "Adobe Premiere Pro & After Effects",
    competitorUrl: "https://www.adobe.com/products/premiere.html",
    category: "Desktop NLE Suites",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Instant 1-click animated captions & intuitive word splits vs. $22.99–$59.99+/mo subscriptions & After Effects Dynamic Link headaches.",
    summary:
      "Adobe Premiere Pro requires an ongoing Creative Cloud subscription ($22.99–$59.99+/mo), struggles with intuitive word splitting, lacks one-click Tenglish/Hinglish switching, and pushes editors into slow After Effects Dynamic Link setups for bouncy Reels styling. Kaptions does it in seconds free.",
    freeTierSnapshot: "Paid Creative Cloud subscription required (7-day trial only)",
    paidStartingAt: "$22.99/mo Premiere single-app · $59.99+/mo All Apps",
    highlights: [
      { label: "Annual Cost", ours: "$0 forever", theirs: "$275–$720+/year Creative Cloud" },
      { label: "Word-by-Word Pop", ours: "84 one-click presets ready now", theirs: "Needs AE keyframes / paid MOGRTs" },
      { label: "Line Splitting", ours: "Click scissors on exact word", theirs: "Playhead caption box splitting frustration" },
      { label: "Timeline Roundtrip", ours: "Exports instant clean .srt for Premiere", theirs: "Heavy local speech model & proxy prep" },
    ],
    rows: [
      { aspect: "Animated Kinetic Styling", ours: "1 click across 120 styles & 36 curated fonts", theirs: "Requires After Effects Dynamic Link, expressions, or MOGRT packs" },
      { aspect: "Line Split & Merge UX", ours: "Scissors word-boundary split + 1-click merge", theirs: "Native caption tools frequently split text awkwardly" },
      { aspect: "Indic Code-Switching", ours: "Roman, Mixed & Native toggle for Telugu/Hindi/Tamil", theirs: "No native Tenglish/Hinglish switcher" },
      { aspect: "Sidecar Synergy", ours: "Exports clean .srt straight back into Premiere timelines", theirs: "Imports .srt cleanly onto video caption tracks" },
    ],
    deepDive: [
      {
        title: "Skip Dynamic Link Lag Without Compromising NLE Speed",
        analysis: "Even veteran Premiere editors hate sending short social reels through Dynamic Link to After Effects just to highlight one active word in yellow or resize vertical text wrappers.",
        userBenefit: "Drop your finished Premiere export into Kaptions for instant 84-style animated captions at 1080p — OR grab the super-clean Indian/English `.srt` file in seconds and pull it back onto your Premiere timeline.",
      },
    ],
    userBenefits: [
      "Save hours per week skipping After Effects Dynamic Link caption templates.",
      "Get clean Tenglish / Hinglish / Tanglish text without manual retyping.",
      "Zero subscription or plugin installation.",
    ],
    chooseOursIf: [
      "You want effortless viral caption animation or super-fast Indic SRT generation alongside your NLE.",
    ],
    chooseTheirsIf: [
      "You are cutting multi-cam client cinema projects, audio mastering stems, and custom VFX.",
    ],
  },
  {
    slug: "davinci-resolve",
    competitor: "DaVinci Resolve",
    competitorUrl: "https://www.blackmagicdesign.com/products/davinciresolve",
    category: "Desktop NLE Suites",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Unlimited free AI auto-captions vs. DaVinci Resolve's $295 Studio paywall & Fusion node complexity.",
    summary:
      "DaVinci Resolve's free edition disables Neural Engine Automatic Subtitles behind the $295 Resolve Studio license, and kinetic word-highlight animations require complex Fusion node graphs. Kaptions gives Resolve Free and Studio users instant free `.srt` files and stylized MP4 exports.",
    freeTierSnapshot: "Auto-Subtitles completely disabled on Free ($295 Studio required)",
    paidStartingAt: "$295 one-time Resolve Studio license",
    highlights: [
      { label: "AI Auto-Captions Free?", ours: "Yes — 100% free forever", theirs: "Locked in $295 Studio only" },
      { label: "Word Highlighting", ours: "84 one-click animated presets", theirs: "Requires Fusion node graphs" },
      { label: "Resolve Workflow", ours: "Exports clean .srt right into Resolve Free", theirs: "Imports .srt tracks natively for free" },
      { label: "Indic Romanization", ours: "Roman, Mixed & Native built in", theirs: "No built-in Tenglish/Hinglish mode" },
    ],
    rows: [
      { aspect: "Automatic Speech-to-Text Cost", ours: "$0 in any browser", theirs: "Disabled on Resolve Free — requires $295 Studio" },
      { aspect: "Animated Caption Design", ours: "Zero node graphs — click a look preset", theirs: "Kinetic active-word highlights demand complex Fusion node trees" },
      { aspect: "Companion Compatibility", ours: "Download .srt in seconds -> drag straight onto Resolve Free timeline", theirs: "Resolve Free renders manual/imported .srt tracks natively" },
    ],
    deepDive: [
      {
        title: "Unlock Instant AI Subtitles for DaVinci Resolve Free — Without Spending $295",
        analysis: "Countless creators run the incredible free version of DaVinci Resolve only to hit a brick wall on Timeline -> Create Subtitles From Audio (Studio Only).",
        userBenefit: "Kaptions bridges that exact gap for free: generate synced Indian or English captions in your browser, download `.srt` cleanly, and drop it straight onto your Resolve Free timeline — or export your styled 1080p MP4 directly.",
      },
    ],
    userBenefits: [
      "Save $295 upfront while keeping DaVinci Resolve Free as your main editor.",
      "Zero Fusion node troubleshooting just for animated active-word colors.",
      "Full Telugu, Hindi, Tamil & English Romanized caption support.",
    ],
    chooseOursIf: [
      "You edit in DaVinci Resolve Free and want fast AI `.srt` generation or instant stylized Reels MP4s.",
    ],
    chooseTheirsIf: [
      "You need professional color grading wheels, Fairlight audio mixing, and RAW camera timelines.",
    ],
  },
  {
    slug: "filmora",
    competitor: "Wondershare Filmora",
    competitorUrl: "https://filmora.wondershare.com/",
    category: "Desktop NLE Suites",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Watermark-free browser captions at $0 vs. Filmora's trial watermarks & recurring AI credit subscriptions.",
    summary:
      "Wondershare Filmora stamps a prominent watermark on free trial exports and separates basic annual plans ($49.99–$69.99/yr with zero recurring AI credits) from AI credit subscriptions ($59.99–$119.99/yr). Kaptions runs clean, watermark-free, and credit-free in your browser.",
    freeTierSnapshot: "Free trial stamps prominent Filmora watermark",
    paidStartingAt: "~$49.99–$69.99/yr Basic (0 AI credits) · $59.99–$119.99/yr AI tiers",
    highlights: [
      { label: "Watermarks", ours: "Zero watermarks ever", theirs: "Trial stamps Filmora watermark" },
      { label: "AI Credit Cost", ours: "$0 — unlimited AI captions", theirs: "Basic license grants 0 recurring AI credits" },
      { label: "Install Needed?", ours: "No install (instant browser studio)", theirs: "Desktop/mobile app installer" },
      { label: "Indic Romanization", ours: "Roman, Mixed & Native switcher", theirs: "Standard speech-to-text languages" },
    ],
    rows: [
      { aspect: "Free Export Watermark", ours: "Always clean & unbranded", theirs: "Prominent Filmora watermark on trial" },
      { aspect: "AI Subtitle Credits", ours: "Unlimited free", theirs: "Basic paid plans include 0 recurring AI credits; AI plans run ~$60–$120/yr" },
      { aspect: "Instant Subtitle Tools", ours: "Studio + 6 browser /tools utilities", theirs: "Desktop suite install" },
    ],
    deepDive: [
      {
        title: "No Watermarked Trial & No Separate AI Credit Upcharge",
        analysis: "Even users who pay for Filmora's Basic annual tier discover zero recurring AI credits are included for dynamic AI captions unless paying higher tiers.",
        userBenefit: "Enjoy unlimited word-timed captions, 120 visual styles, and clean 1080p MP4/SRT exports free in Kaptions.",
      },
    ],
    userBenefits: [
      "Zero Filmora watermark and zero recurring AI credit charges.",
      "Zero app downloads or heavy disk installers.",
      "Instant Roman, Mixed & Native Indian captions.",
    ],
    chooseOursIf: [
      "You want watermark-free captions and SRT/VTT exports fast in the browser for $0.",
    ],
    chooseTheirsIf: [
      "You want an installed consumer timeline video editor with stock transition packs.",
    ],
  },
];
