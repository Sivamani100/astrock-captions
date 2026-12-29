import { REVIEW_DATE, type ComparisonPageData } from "./types";

export const PODCAST_AND_REPURPOSING_COMPARISONS: readonly ComparisonPageData[] = [
  {
    slug: "descript",
    competitor: "Descript",
    competitorUrl: "https://www.descript.com/",
    category: "Podcast & Repurposing",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Unlimited captioning vs. 1 media-hour/mo limits, 720p watermarks, and counting quotas on un-transcribed files.",
    summary:
      "Descript Free meters every uploaded file (only 1 media hour/month), adds a Descript watermark at 720p, and limits AI tools to 100 lifetime credits unless paying $24–$65/mo ($16–$50/mo annual). Kaptions runs locally in your browser free with zero hour meters or watermarks.",
    freeTierSnapshot: "1 media hr/mo total · Watermark · 720p · 100 lifetime credits",
    paidStartingAt: "$24/mo ($16/mo annual) Hobbyist · Creator $35/mo",
    highlights: [
      { label: "Media Hours Limit", ours: "Unlimited", theirs: "1 hr/mo (all uploaded media counts)" },
      { label: "Watermarks", ours: "Never", theirs: "Descript watermark on Free" },
      { label: "Free Resolution", ours: "1080p MP4 + SRT/VTT/TXT", theirs: "720p cap free" },
      { label: "Cloud Quota", ours: "No cloud upload", theirs: "5 GB cloud storage free" },
    ],
    rows: [
      { aspect: "Quota Metering", ours: "No hour counter — test/re-edit infinitely", theirs: "Deducts uploaded media hours even before transcribing; unused mins expire" },
      { aspect: "Watermarks & Quality", ours: "1080p MP4 without branding", theirs: "720p + Descript watermark on Free" },
      { aspect: "Indic Script Switcher", ours: "Roman, Mixed & Native scripts + 50 keyterms", theirs: "Designed primarily around global/English scripts" },
    ],
    deepDive: [
      {
        title: "No Burned Media Hours From B-Roll or Alternate Takes",
        analysis: "Because Descript meters media hours across every uploaded clip regardless of transcription, a few test files exhaust the free tier quickly and unused minutes disappear monthly.",
        userBenefit: "Swap clips, test multiple edits, and re-transcribe freely in Kaptions without hour-allowance anxiety.",
      },
    ],
    userBenefits: [
      "Save $192–$600+/year.",
      "Zero watermarks and full 1080p browser MP4 exports.",
      "Instant Silence Finder + 120 creator templates built in.",
    ],
    chooseOursIf: [
      "You want fast word-timed captions, pause finding, and clean 1080p/SRT downloads free.",
    ],
    chooseTheirsIf: [
      "You need multi-track podcast overdub cloning or document-style long-form transcript cutting.",
    ],
  },
  {
    slug: "opusclip",
    competitor: "OpusClip",
    competitorUrl: "https://www.opus.pro/",
    category: "Podcast & Repurposing",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Never-expiring browser editing vs. per-minute source credits, watermarks, and 3-day clip expiration.",
    summary:
      "OpusClip Free caps monthly credits at 60 source minutes, charges credits on raw upload duration even if clips aren't kept, stamps a watermark, and locks free clips after 3 days. Kaptions exports clean 1080p MP4s and subtitles free forever with zero expiry clocks.",
    freeTierSnapshot: "60 credits/mo · Watermark · Clips expire after 3 days",
    paidStartingAt: "$15/mo Starter · $29/mo Pro ($174/yr)",
    highlights: [
      { label: "Clip Expiration", ours: "Never expires", theirs: "Free clips lock after 3 days" },
      { label: "Credit Burn", ours: "Zero credits", theirs: "1 credit = 1 min uploaded source" },
      { label: "Watermarks", ours: "Never", theirs: "OpusClip watermark on Free" },
      { label: "Cost", ours: "$0 forever", theirs: "$15–$29/mo+" },
    ],
    rows: [
      { aspect: "Export Expiration Window", ours: "Unlimited permanent downloads", theirs: "Strict 3-day download window on Free" },
      { aspect: "Credit Math", ours: "No credits — no penalty on long interviews", theirs: "60-min podcast consumes all 60 free monthly credits immediately" },
      { aspect: "Inline Typography & Edits", ours: "120 styles, 36 fonts, scissors split & merge", theirs: "Automated clip scoring focus" },
    ],
    deepDive: [
      {
        title: "No 72-Hour Expiration Countdown or Wasted Source Credits",
        analysis: "OpusClip locks free outputs after 3 days and cuts workspace access on cancelled paid plans.",
        userBenefit: "Your source videos never leave your device in Kaptions, and exports stay clean whenever you're ready.",
      },
    ],
    userBenefits: [
      "Zero watermarks and zero 3-day lockouts.",
      "No wasted credits on raw unclipped podcast minutes.",
      "Free Indian Romanized & Mixed caption control.",
    ],
    chooseOursIf: [
      "You want direct caption styling, timeline precision, and unbranded exports at $0.",
    ],
    chooseTheirsIf: [
      "You want cloud AI to automatically scan 2-hour streams for viral highlight slices.",
    ],
  },
  {
    slug: "klap",
    competitor: "Klap AI",
    competitorUrl: "https://klap.app/",
    category: "Podcast & Repurposing",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Immediate free MP4 & SRT downloads vs. preview-only free trials that block exporting.",
    summary:
      "Klap AI lets you preview 1 video trial but completely blocks downloading or publishing until paying $29/mo ($14.50/mo annual) up to $189/mo. Kaptions lets you download finished 1080p MP4s, SRTs, VTTs, and TXTs freely without paying.",
    freeTierSnapshot: "1 preview only · Downloads disabled on free trial",
    paidStartingAt: "$29/mo ($14.50 annual) · Pro $59/mo · Pro+ $189/mo",
    highlights: [
      { label: "Free Downloads", ours: "MP4, SRT, VTT & TXT unlocked", theirs: "Downloads blocked free" },
      { label: "Price", ours: "$0 forever", theirs: "$29–$189/mo monthly" },
      { label: "Account Wall", ours: "No login", theirs: "Account + paid tier to download" },
      { label: "Privacy", ours: "Browser-only video", theirs: "Cloud upload required" },
    ],
    rows: [
      { aspect: "Working Free Downloads", ours: "Yes — unwatermarked 1080p MP4 & subtitles", theirs: "Trial only previews; downloading requires paid plan" },
      { aspect: "Monthly Cost", ours: "$0", theirs: "$14.50–$94.50/mo billed annually ($29–$189 monthly)" },
      { aspect: "Subtitle Files", ours: "Instant .srt, .vtt & .txt", theirs: "Shorts clip rendering focus" },
    ],
    deepDive: [
      {
        title: "Working Export Buttons From Your Very First Upload",
        analysis: "Preview-only trials hold your finished clip hostage behind checkout when you click Download.",
        userBenefit: "Every single video edited in Kaptions downloads cleanly in 1080p MP4 and .srt without a card.",
      },
    ],
    userBenefits: [
      "Save $174–$1,134/year.",
      "Zero blocked download buttons.",
      "Indian code-switching + 120 templates built in.",
    ],
    chooseOursIf: [
      "You want actually usable free exports instead of paid preview lock screens.",
    ],
    chooseTheirsIf: [
      "You want paid AI clip slicing & speaker auto-reframe across YouTube URLs.",
    ],
  },
  {
    slug: "quso-ai",
    competitor: "Quso.ai (formerly Vidyo.ai)",
    competitorUrl: "https://quso.ai/",
    category: "Podcast & Repurposing",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Clean 1080p universal exports vs. quso.ai watermarks, 720p caps, 7-day wipes & TikTok-only free export.",
    summary:
      "Quso.ai (formerly Vidyo.ai) caps free plans at 75 credits/mo, stamps a quso.ai watermark at 720p, purges projects after 7 days, and restricts free direct publishing to TikTok until paying $29–$49/mo. Kaptions exports clean 1080p MP4s usable everywhere.",
    freeTierSnapshot: "75 credits/mo · 720p · quso.ai watermark · 7-day delete · TikTok-only pub",
    paidStartingAt: "~$29/mo Lite · Essential $39/mo · Growth $49/mo",
    highlights: [
      { label: "Watermarks", ours: "Never", theirs: "quso.ai watermark on Free" },
      { label: "Free Quality", ours: "1080p Full HD MP4", theirs: "Capped at 720p" },
      { label: "Retention", ours: "Local — zero 7-day delete", theirs: "7-day project retention free" },
      { label: "Free Destination", ours: "Export anywhere (.mp4/.srt/.vtt)", theirs: "Free publishing limited to TikTok" },
    ],
    rows: [
      { aspect: "Export Restrictions", ours: "Download clean 1080p MP4 & subtitles for any platform", theirs: "720p watermarked; free publishing locked to TikTok" },
      { aspect: "Data Purge Timer", ours: "Browser-local — no 7-day deletion", theirs: "7-day cloud project retention on Free" },
      { aspect: "Entry Paid Tier", ours: "$0 forever", theirs: "~$29/mo Lite (100 credits)" },
    ],
    deepDive: [
      {
        title: "No TikTok-Only Gatekeeping or 720p Watermarks",
        analysis: "Creators publishing across Instagram Reels, YouTube Shorts, WhatsApp Status, and LinkedIn hit Quso.ai's free 720p watermark, 7-day retention limit, and TikTok-only publishing gates.",
        userBenefit: "Download universal clean 1080p MP4s and .srt/.vtt files from Kaptions to post wherever your audience lives.",
      },
    ],
    userBenefits: [
      "Save $348–$588/year.",
      "Zero quso.ai watermark and full 1080p resolution.",
      "No 7-day server purge.",
    ],
    chooseOursIf: [
      "You want platform-agnostic clean 1080p captioned MP4 & SRT downloads free.",
    ],
    chooseTheirsIf: [
      "You want paid social media post scheduling & analytics across 7–12 networks.",
    ],
  },
  {
    slug: "vizard",
    competitor: "Vizard.ai",
    competitorUrl: "https://vizard.ai/",
    category: "Podcast & Repurposing",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Clean local drafts vs. 3-day project storage, Vizard watermarks, 720p caps & 10-min export limits.",
    summary:
      "Vizard.ai Free limits uploads to 60 minutes/mo with 10-minute max exports at 720p, adds a Vizard watermark, and wipes cloud projects after just 3 days unless paying ~$29/mo (~$14.50/mo annual). Kaptions exports cleanly at 1080p free forever.",
    freeTierSnapshot: "60 credits/mo · 720p · Watermark · 10-min cap · 3-day storage",
    paidStartingAt: "~$29/mo Creator (~$14.50/mo annual) · Business ~$39/mo",
    highlights: [
      { label: "Cloud Wipe", ours: "No 3-day wipe", theirs: "3-day free project storage" },
      { label: "Watermarks", ours: "None", theirs: "Vizard watermark on Free" },
      { label: "Free Quality", ours: "1080p MP4", theirs: "720p max Free" },
      { label: "Duration Cap", ours: "Unlimited", theirs: "60m/mo · 10m export cap" },
    ],
    rows: [
      { aspect: "Project Expiry", ours: "Browser storage stays under your control", theirs: "3-day cloud storage limit on Free" },
      { aspect: "Watermark & Resolution", ours: "Clean 1080p MP4 + SRT/VTT/TXT", theirs: "Watermarked 720p Free" },
      { aspect: "Paid Subscription", ours: "$0", theirs: "$14.50–$39/mo" },
    ],
    deepDive: [
      {
        title: "Keep Creating Past 3 Days Without Losing Cloud Projects",
        analysis: "Free cloud clippers routinely combine 720p watermarks with 72-hour project deletion timers to nudge $29/mo upgrades.",
        userBenefit: "Kaptions keeps your files on your machine and renders clean 1080p free with zero expiration countdowns.",
      },
    ],
    userBenefits: [
      "Zero watermarks and zero 3-day project loss.",
      "No 10-minute export limit.",
      "84 typography templates + Indian bilingual script modes free.",
    ],
    chooseOursIf: [
      "You want unwatermarked 1080p captions and lasting browser privacy free.",
    ],
    chooseTheirsIf: [
      "You want paid auto-reframed speaker clips pushed to cloud social queues.",
    ],
  },
  {
    slug: "munch",
    competitor: "Munch",
    competitorUrl: "https://www.getmunch.com/",
    category: "Podcast & Repurposing",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Immediate free access vs. no forever-free plan and $38–$60+/mo entry pricing.",
    summary:
      "Munch targets paid social agencies ($38–$60+/mo) and lacks a permanent forever-free tier, keeping watermark removal as a paid tier perk. Kaptions delivers unlimited free word-timed captions, 120 styles, and clean exports with $0 entry cost.",
    freeTierSnapshot: "No permanent forever-free tier · Trial watermarks",
    paidStartingAt: "~$38–$49+/mo Pro packages",
    highlights: [
      { label: "Cost", ours: "$0 forever", theirs: "~$38–$60+/month" },
      { label: "Free Tier", ours: "Permanent unrestricted access", theirs: "No permanent forever-free plan" },
      { label: "Watermarks", ours: "Never", theirs: "Clean output restricted to paid plans" },
      { label: "Indic Transliteration", ours: "Roman / Mixed / Native built in", theirs: "Marketing trend analysis focus" },
    ],
    rows: [
      { aspect: "Access Without Subscription", ours: "100% open & free forever", theirs: "No forever-free tier" },
      { aspect: "Annual Cost", ours: "$0", theirs: "$456–$720+/year" },
      { aspect: "Control Over Words", ours: "Inline word split/edit/merge & 50 custom terms", theirs: "Automated black-box clipping" },
    ],
    deepDive: [
      {
        title: "Full Word Precision Without $49/Month Agency Overhead",
        analysis: "High-priced repurposing platforms bundle trend-scoring features solo creators don't need while omitting a permanent free workflow.",
        userBenefit: "Save ~$450+/year with direct word-by-word control, 120 styles, and clean MP4/SRT downloads in Kaptions.",
      },
    ],
    userBenefits: [
      "Save $450–$720/year immediately.",
      "Zero watermark anxiety or card requirement.",
      "Granular editing for Telugu, Hindi, Tamil & English.",
    ],
    chooseOursIf: [
      "You want direct creative captioning without paying high agency subscriptions.",
    ],
    chooseTheirsIf: [
      "You pay for enterprise marketing trend scoring over long YouTube libraries.",
    ],
  },
  {
    slug: "wisecut",
    competitor: "Wisecut",
    competitorUrl: "https://www.wisecut.ai/",
    category: "Podcast & Repurposing",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Full 1080p HD & unlimited length vs. 480p resolution caps, 3-min limits & 30 credits/mo.",
    summary:
      "Wisecut avoids free-tier watermarks, but severely restricts free exports to blurry 480p resolution, 3 minutes max, and 30 credits/month unless paying $19–$118/mo. Kaptions delivers crisp 1080p HD MP4s, unlimited duration, and pause detection at $0.",
    freeTierSnapshot: "No watermark, but 480p resolution cap · 3-min limit · 30 credits/mo",
    paidStartingAt: "$19–$33/mo Starter ($16–$19 annual) · Pro $49–$118/mo",
    highlights: [
      { label: "Free Export Resolution", ours: "Full 1080p & 720p HD", theirs: "Capped at blurry 480p free" },
      { label: "Duration Cap", ours: "Unlimited", theirs: "3-min limit free" },
      { label: "Silence Tools", ours: "Built-in Pause/Silence Finder", theirs: "Automated jump cuts" },
      { label: "Credits", ours: "Zero credits", theirs: "30 credits/mo Free (300 Starter)" },
    ],
    rows: [
      { aspect: "Resolution Quality", ours: "1080p Full HD MP4", theirs: "480p cap on Free ($16–$33/mo for 1080p)" },
      { aspect: "Free Video Length", ours: "Unlimited", theirs: "3 minutes maximum free" },
      { aspect: "Pause Detection", ours: "Gentle / Balanced / Strict Silence Finder jump list", theirs: "Cloud silence trimming" },
    ],
    deepDive: [
      {
        title: "True 1080p HD Video — Not 480p Downgrades",
        analysis: "Even without a watermark, 480p exports look noticeably pixelated on modern 1080p phone feeds, pushing users into $19–$33/mo plans just for HD clarity.",
        userBenefit: "Export crisp 1080p HD MP4s and clean SRT/VTT subtitles directly from your browser free in Kaptions.",
      },
    ],
    userBenefits: [
      "Full 1080p resolution instead of 480p.",
      "Zero 3-minute length cap or credit counter.",
      "Includes Silence Finder + 120 dynamic templates free.",
    ],
    chooseOursIf: [
      "You want sharp 1080p captioned videos and subtitle files completely free.",
    ],
    chooseTheirsIf: [
      "You want paid AI background music ducking and auto jump-cut rendering in the cloud.",
    ],
  },
  {
    slug: "headliner",
    competitor: "Headliner",
    competitorUrl: "https://www.headliner.app/",
    category: "Podcast & Repurposing",
    reviewedOn: REVIEW_DATE,
    tagline:
      "120 dynamic caption templates & clean 1080p video vs. monthly transcription limits & $14.99–$29.99/mo tiers.",
    summary:
      "Headliner is strong for audio-only podcast audiograms, but caps free automated transcription minutes and reserves high-res unlimited workflows for Basic ($14.99/mo) and Pro ($29.99/mo). Kaptions focuses cleanly on live video captioning with 120 styles and free 1080p exports.",
    freeTierSnapshot: "Limited free auto-transcription minutes · Template branding limits",
    paidStartingAt: "~$14.99/mo Basic ($7.99 annual) · Pro $29.99/mo",
    highlights: [
      { label: "Caption Styles", ours: "120 styles + 36 fonts + word pop", theirs: "Audiogram waveform focus" },
      { label: "Transcription Limits", ours: "Unlimited free", theirs: "Monthly minute caps on Free" },
      { label: "Indic Code-Mixing", ours: "Roman, Mixed & Native built in", theirs: "Podcast transcription focus" },
      { label: "Cost", ours: "$0 forever", theirs: "$7.99–$29.99/mo paid" },
    ],
    rows: [
      { aspect: "Primary Medium", ours: "Real video footage with kinetic word-timed captions", theirs: "Audio podcasts converted into audiogram wave videos" },
      { aspect: "Free Transcription", ours: "No monthly minute ceiling", theirs: "Restricted monthly automated transcription quota" },
      { aspect: "Exports", ours: "1080p MP4, SRT, VTT & TXT unbranded", theirs: "High-volume 1080p & unwatermarked pools gated by tier" },
    ],
    deepDive: [
      {
        title: "Modern Video Captions Built for Face-to-Camera Creators",
        analysis: "While Headliner shines at turning MP3 audio files into static cover-art audiograms, modern Reels and video podcasts demand fast word-timed motion typography directly over footage.",
        userBenefit: "Kaptions adds 120 animated caption styles, custom aspect framing, and unlimited free transcripts directly to your video.",
      },
    ],
    userBenefits: [
      "Zero monthly transcription limit.",
      "120 creator video caption presets + interactive waveform timeline.",
      "Telugu, Hindi, Tamil & English 3-mode scripts free.",
    ],
    chooseOursIf: [
      "You are captioning filmed video podcasts, tutorials, or Reels without minute limits.",
    ],
    chooseTheirsIf: [
      "You run an audio-only podcast turning RSS MP3 tracks into automated audiograms.",
    ],
  },
  {
    slug: "riverside",
    competitor: "Riverside.fm",
    competitorUrl: "https://riverside.com/",
    category: "Podcast & Repurposing",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Forever-free caption studio vs. 14-day trials, 720p watermarked legacy tiers & $24–$29+/mo plans.",
    summary:
      "Riverside.fm shifted primarily to a 14-day free trial before $24–$29+/month Pro subscriptions (with restricted legacy free exports carrying a 720p cap and Riverside watermark). Kaptions gives podcasters permanent $0 access to style, edit, and export transcripts & 1080p MP4s.",
    freeTierSnapshot: "14-day trial (restricted legacy tier 720p + watermark)",
    paidStartingAt: "~$29/mo Pro (~$24/mo annual) · Grow $39+/mo",
    highlights: [
      { label: "Cost", ours: "$0 forever", theirs: "$24–$99+/month" },
      { label: "Watermark", ours: "Never", theirs: "Riverside watermark on legacy free" },
      { label: "Trial Cutoff", ours: "Zero time limit", theirs: "14-day trial limit" },
      { label: "Exports", ours: "1080p MP4, SRT, VTT & TXT", theirs: "Studio Pro paywall" },
    ],
    rows: [
      { aspect: "Permanent Free Access", ours: "Yes — open indefinitely", theirs: "14-day trial / tight 2-hr legacy recording ceiling" },
      { aspect: "Watermark & Quality", ours: "Clean 1080p MP4", theirs: "Watermarked 720p on free/legacy tier" },
      { aspect: "Use on Pre-Recorded Video", ours: "Drop any MP4/MOV/WebM immediately", theirs: "Geared toward live remote studio sessions" },
    ],
    deepDive: [
      {
        title: "Caption Existing Recordings Without Paying Remote-Studio Fees",
        analysis: "If you record with Zoom, OBS, a Sony camera, or your phone, subscribing to Riverside Pro ($29/mo) just for clean transcripts and captions wastes $348/year.",
        userBenefit: "Process any pre-recorded podcast clip in Kaptions, detect silent pauses cleanly, and export show notes (.txt), SRTs, and vertical 9:16 1080p promos free.",
      },
    ],
    userBenefits: [
      "Save $288–$348+/year.",
      "Zero 14-day trial expiry or watermarks.",
      "Dedicated Silence Finder & NLE timeline.",
    ],
    chooseOursIf: [
      "You already have recorded video/audio files and want free captions and subtitle downloads.",
    ],
    chooseTheirsIf: [
      "You need multi-guest remote double-ender 4K recording over the internet.",
    ],
  },
  {
    slug: "podcastle",
    competitor: "Podcastle (Async)",
    competitorUrl: "https://podcastle.ai/",
    category: "Podcast & Repurposing",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Persistent browser projects & unlimited 1080p vs. 1-export limits, 720p watermarks & 30-day wipes.",
    summary:
      "Podcastle's free tier limits exports (including watermarked 720p video elements / 1 file limits) and purges free projects after 30 days, charging ~$19.99+/mo for clean AI access. Kaptions keeps projects local without deletion clocks or export locks.",
    freeTierSnapshot: "Restricted exports / 720p watermarked video · 30-day project purge",
    paidStartingAt: "~$19.99+/month paid tiers",
    highlights: [
      { label: "Export Limits", ours: "Unlimited 1080p exports", theirs: "Restricted free exports / 720p watermark" },
      { label: "Storage Clock", ours: "Local — never auto-deleted", theirs: "Free files purged in 30 days" },
      { label: "Cost", ours: "$0 forever", theirs: "~$19.99+/month" },
      { label: "Indic Scripts", ours: "Roman, Mixed & Native built in", theirs: "English/podcast suite focus" },
    ],
    rows: [
      { aspect: "Free Export Caps", ours: "Unlimited MP4, SRT, VTT & TXT", theirs: "Tight free export/video restrictions" },
      { aspect: "Project Expiration", ours: "Saved locally in browser", theirs: "Deleted after 30 days on Free" },
      { aspect: "Visual Presets", ours: "120 templates & 36 curated fonts", theirs: "Audio podcast studio UI" },
    ],
    deepDive: [
      {
        title: "No Export Counting or 30-Day Deletion",
        analysis: "Podcast suites restrict clean video rendering behind $19.99/mo tiers and scrub free files every 30 days.",
        userBenefit: "Export freely at 1080p in Kaptions and keep drafts safely on your device.",
      },
    ],
    userBenefits: [
      "Save ~$240/year.",
      "Zero 30-day storage wipes or 720p watermarks.",
      "Fast Romanized & Native Indian captions.",
    ],
    chooseOursIf: [
      "You want free, unwatermarked video captions and subtitle files in your browser.",
    ],
    chooseTheirsIf: [
      "You specifically want Podcastle's cloud multitrack podcast recorder and AI voice studio.",
    ],
  },
  {
    slug: "castmagic",
    competitor: "Castmagic",
    competitorUrl: "https://www.castmagic.io/",
    category: "Podcast & Repurposing",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Unlimited free caption studio vs. no permanent free plan and $29–$199/mo cumulative library caps.",
    summary:
      "Castmagic has no permanent free plan — charging $29–$39/mo (30 cumulative hours), $59/mo (100 hours), and $199/mo for content repurposing without live visual MP4 caption rendering. Kaptions captions and renders 1080p videos completely free.",
    freeTierSnapshot: "No permanent free plan (trial episodes only)",
    paidStartingAt: "~$29–$39/mo Hobby · $59/mo Starter · $199/mo Team",
    highlights: [
      { label: "Free Plan", ours: "Permanent 100% free", theirs: "No forever-free tier" },
      { label: "Visual Video Render", ours: "120 styles + 1080p MP4 burn-in", theirs: "Text/content automation workflow" },
      { label: "Monthly Price", ours: "$0", theirs: "$29–$199/month" },
      { label: "Exports", ours: "MP4, SRT, VTT & TXT", theirs: "Transcript/text repurposing focus" },
    ],
    rows: [
      { aspect: "Forever-Free Availability", ours: "Yes", theirs: "Trial only — requires paid monthly tier" },
      { aspect: "Burned-In Video Captions", ours: "Direct browser 1080p MP4 export", theirs: "Does not act as an NLE visual caption renderer" },
      { aspect: "Cost", ours: "$0 forever", theirs: "$348–$2,388+/year" },
    ],
    deepDive: [
      {
        title: "See & Render Captions Visually Without $39/Month Library Limits",
        analysis: "Castmagic stops after a few trial episodes and bills cumulative library hours while focusing on written show notes rather than styled video exports.",
        userBenefit: "Use Kaptions for unlimited transcripts (.txt), clean subtitles (.srt/.vtt), AND stylized 1080p MP4 videos at $0.",
      },
    ],
    userBenefits: [
      "Zero monthly cost or library-hour limits.",
      "Visual canvas + 120 templates + .txt/.srt/.vtt exports combined.",
      "Browser privacy with no account login.",
    ],
    chooseOursIf: [
      "You want free video captions, stylish MP4s, and clean transcripts without paying $39+/mo.",
    ],
    chooseTheirsIf: [
      "You want automated LLM newsletter/tweet/thread generation workflows across podcast episodes.",
    ],
  },
  {
    slug: "restream",
    competitor: "Restream",
    competitorUrl: "https://restream.io/",
    category: "Podcast & Repurposing",
    reviewedOn: REVIEW_DATE,
    tagline:
      "Post-stream stylized 1080p captions vs. live RTMP forwarding lacking built-in stylized caption rendering.",
    summary:
      "Restream is built for broadcasting live streams to multiple platforms, relying on downstream hosts (like YouTube) or external OBS plugins for basic captions rather than stylized post-production typography. Kaptions turns recorded streams into sharp captioned 1080p clips free.",
    freeTierSnapshot: "Multistreaming hub · No native stylized burned-in caption studio",
    paidStartingAt: "Restream Standard/Pro streaming plans",
    highlights: [
      { label: "Stylized Captions", ours: "120 templates + 36 fonts + pop animations", theirs: "Relies on destination player CC" },
      { label: "MP4 Burn-In", ours: "Clean 1080p MP4 ready for Shorts/Reels", theirs: "RTMP live broadcast routing" },
      { label: "Post-Edit Precision", ours: "Inline edit, scissors split, silence finder", theirs: "Live transmission tool" },
      { label: "Price", ours: "$0 forever", theirs: "Streaming tier pricing" },
    ],
    rows: [
      { aspect: "Caption Styling & Animation", ours: "84 live styles + word highlights", theirs: "Lacks standalone burned-in caption studio" },
      { aspect: "Fixing Stream Typos", ours: "Click-to-edit words & custom 50-term dictionary", theirs: "Live auto-CC errors cannot be styled retrospectively" },
      { aspect: "Clean Exports", ours: "1080p MP4, SRT, VTT & TXT free", theirs: "Live broadcast workflow" },
    ],
    deepDive: [
      {
        title: "Turn Finished Livestreams Into Clean Captioned VODs & Clips",
        analysis: "After a livestream finishes on Restream, creators still need clean editable `.srt` subtitles or punchy stylized captions before repurposing VOD highlights to Shorts and Reels.",
        userBenefit: "Drop your downloaded stream MP4 into Kaptions, highlight silences, fix technical spellings cleanly, and export spotless 1080p clips or `.srt` files at $0.",
      },
    ],
    userBenefits: [
      "Fix live speech recognition mistakes cleanly before posting VODs.",
      "Style clips in vertical 9:16 with 120 animated templates.",
      "Export clean SRT/VTT files for archival Accessibility.",
    ],
    chooseOursIf: [
      "You want to caption and repurpose recorded livestreams with full visual polish free.",
    ],
    chooseTheirsIf: [
      "You are broadcasting a live RTMP stream simultaneously to Twitch, YouTube, and LinkedIn.",
    ],
  },
];
