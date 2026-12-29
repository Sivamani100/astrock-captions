# Product Facts — Kaptions (https://kaptions.in)

> Single source of truth derived strictly from verified source files in this repository. Every marketing page, schema block, comparison row, and outreach note must match this document word-for-word.

**Last verified against code:** 29 December 2026

## Brand Identity
- **Product Name:** Kaptions
- **Canonical Domain:** `https://kaptions.in` (`Kaptions.in`)
- **Primary Purpose:** Free, browser-only video caption generator, inline word-level editor, style previewer, and subtitle utility suite (`https://kaptions.in`).
- **Accounts & Cloud Saving:** None. No sign-up, no login, and no cloud video or draft storage. Videos decode and render in browser memory (`URL.createObjectURL` / HTML5 Canvas / WebCodecs + `@ffmpeg/ffmpeg`); saved drafts persist locally in `window.localStorage` (`kaptions_projects_v1`).
- **Support Email:** `support@kaptions.in` (`security@kaptions.in` in `public/.well-known/security.txt`)

## Pricing & Restrictions
- **Price:** $0 / 100% free (`isAccessibleForFree: true`, `price: "0"` in `SoftwareApplication` JSON-LD). No paid tiers, subscriptions, INR billing, trial countdowns, or minute packs exist in code.
- **Watermarks:** Zero watermarks on MP4 video exports or `.srt` / `.vtt` / `.txt` exports.
- **Duration & Upload Caps:** No paywall caps in client validation (`src/engine/validate.ts`); audio is split client-side into <30-second PCM 16-bit mono 16kHz WAV chunks (`CHUNK_MIN_SECONDS = 20`, `CHUNK_MAX_SECONDS = 28`, `CHUNK_HARD_LIMIT_SECONDS = 30`, `MAX_CHUNK_UPLOAD_BYTES = 4 MB`) to meet Sarvam REST API chunk limits cleanly across long or short videos.

## Supported Video Formats & Orientations
- **Video Containers:** MP4 (`.mp4`), QuickTime (`.mov`), WebM (`.webm`) containing an audio track (`SUPPORTED_VIDEO_EXTENSIONS`).
- **Aspect Ratios in Studio:** Auto (`original`), Portrait `9:16`, Widescreen `16:9`, Square `1:1`.

## Speech Recognition Engine & Languages (`src/app/api/transcribe/route.ts`, `src/config/limits.ts`)
- **Upstream Model:** Sarvam AI Speech-to-Text (`https://api.sarvam.ai/speech-to-text`, `model: "saaras:v4"`, `timestamp_granularity: "word"`).
- **Supported Language Tags (`23 languages + Auto-detect`):**
  - `unknown` (Auto-detect)
  - `en-IN` (English — India & Global English)
  - `te-IN` (Telugu), `hi-IN` (Hindi), `ta-IN` (Tamil), `kn-IN` (Kannada), `ml-IN` (Malayalam)
  - `mr-IN` (Marathi), `bn-IN` (Bengali), `gu-IN` (Gujarati), `pa-IN` (Punjabi), `od-IN` (Odia)
  - `as-IN` (Assamese), `ur-IN` (Urdu), `ne-IN` (Nepali), `kok-IN` (Konkani), `ks-IN` (Kashmiri)
  - `sd-IN` (Sindhi), `sa-IN` (Sanskrit), `sat-IN` (Santali), `mni-IN` (Manipuri), `brx-IN` (Bodo)
  - `mai-IN` (Maithili), `doi-IN` (Dogri)
- **Script Output Modes:**
  1. `translit` (**Roman** — everyday English-letter spelling, e.g., Tenglish/Hinglish/Tanglish)
  2. `codemix` (**Mixed** — regional Unicode script paired cleanly with English words)
  3. `transcribe` (**Native** — original regional Unicode script)
- **Custom Keyterms:** Up to `50` custom terms per request (`MAX_KEYTERM_LENGTH = 64` chars).

## Styling, Typography & Studio Editing (`src/config/captionTemplates.ts`, `src/lib/studio/fonts.ts`)
- **Caption Style Templates:** `120` curated built-in templates across 8 categories (`Signature Script`, `Viral Reels`, `Kinetic`, `Editorial`, `Minimal`, `Glass & Pill`, `Neon Glow`, `Bold Poster`).
- **Fonts Loaded (`src/app/layout.tsx`):** `36` selectable Google caption fonts across Sans Serif, Display & Punch, Serif & Slab, Handwriting & Script, and Monospace, backed by `13` preloaded Indic & Latin Google Noto font families (`Noto Sans`, `Telugu`, `Devanagari`, `Tamil`, `Kannada`, `Malayalam`, `Bengali`, `Gujarati`, `Gurmukhi`, `Oriya`, `Arabic`, `Ol Chiki`, `Meetei Mayek`).
- **Word Animations:** `15` configurable modes (`none`, `pop`, `bounce`, `slide-up`, `slide-down`, `slide-left`, `slide-right`, `fade`, `pulse`, `scale-fade`, `rotation-snap`, `blur-up`, `blur-down`, `type-chars`, `punch-build`).
- **Studio Features:** Inline word editing, bulk Find & Replace (`replaceWordMatches`), line split/merge, Words-per-line & Line-width grouping controls, Global Timing Sync (`Earlier -0.2s` / `Later +0.2s`), Silence Finder (WAV RMS pause detection), Transform frame controls (zoom/pan/tilt/opacity), Safe Caption Zone guide overlay, Playback Speed (`0.75x`–`2x`), interactive NLE timeline with poster thumbnail capture, Copy Transcript button, and auto-saved browser project drafts (`useProjectsStore`).

## Export Outputs & Standalone Browser Tools
- **Video & Subtitle Exports:** Burned-in MP4 (`1080p` / `720p` via WebCodecs or client-side `@ffmpeg/ffmpeg` libx264), SubRip (`.srt`), WebVTT (`.vtt`), Plain Script (`.txt`).
- **Standalone Utilities (`/tools`):**
  1. `/tools/srt-to-vtt` — SRT to WebVTT converter
  2. `/tools/vtt-to-srt` — WebVTT to SRT converter
  3. `/tools/srt-time-shifter` — Positive/negative timestamp shifter
  4. `/tools/srt-to-txt` — Clean transcript extractor
  5. `/tools/srt-editor` — Cue-by-cue browser SRT editor
  6. `/tools/srt-merger` — Dual SRT file merger with offset
