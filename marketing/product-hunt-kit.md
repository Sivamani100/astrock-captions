# Product Hunt Launch Kit — Kaptions (https://kaptions.in)

> Drafted strictly from `PRODUCT-FACTS.md`. Owner review & brand clearance (`kaptions.xyz` check in `OWNER-TODO.md`) required before publishing.

## Core Listing Details
- **Name:** Kaptions
- **URL:** `https://kaptions.in`
- **Tagline (max 60 chars):** Free browser video captions in 22 Indian languages + English
- **Topics:** Artificial Intelligence, Video, Productivity, Indie Dev, Creator Tools
- **Pricing Model:** Free (`$0`, no accounts, no watermarks, no subscriptions)

## Description
Kaptions (`kaptions.in`) is a free, browser-only video caption generator built for creators speaking English and 22 Indian languages (Telugu, Hindi, Tamil, Kannada, Malayalam, Marathi, Bengali, Gujarati, Punjabi, Odia, Assamese, Urdu, Nepali, Konkani, Kashmiri, Sindhi, Sanskrit, Santali, Manipuri, Bodo, Maithili, and Dogri).

Unlike cloud editors that lock clean downloads behind watermarks or require uploading large videos to accounts, Kaptions keeps your video inside your browser:
- **3 Script Modes:** Roman (Tenglish, Hinglish, Tanglish), Mixed (native script + crisp English words), or full Native Unicode script.
- **120 Built-In Styles & 36 Fonts:** Minimal Apple-inspired typography, frosted glass capsules, serif editorial lockups, animated highlights, and preloaded Noto fonts across 13 scripts.
- **Precision Inline Editor:** Edit words without breaking timestamps, bulk Find & Replace, split/merge lines, silence finder, global `-0.2s`/`+0.2s` sync nudge, and Safe Caption Zone preview.
- **Clean Downloads:** Burned-in 1080p/720p MP4 video, SubRip (`.srt`), WebVTT (`.vtt`), and plain text (`.txt`) — completely watermark-free.

## First Maker Comment Draft
Hey Product Hunt — Siva here!

I built Kaptions (`https://kaptions.in`) after watching creators in India constantly run into two headaches on existing caption tools: either global apps turn Telugu, Hindi, and Tamil speech into broken look-alike English words, or local apps put clean exports behind watermarks and prepaid minute packs.

Here is how Kaptions works:
1. Drop any MP4, MOV, or WebM clip directly in your browser (no login, no cloud project saving).
2. Browser Web Audio decodes your audio locally into compact `<30s` segments and transcribes word timestamps via Sarvam AI (`saaras:v4`) in Roman, Mixed, or Native script across 23 languages.
3. Style with 120 clean presets, edit words inline, preview safe zones for 9:16 Reels/Shorts, and download clean 1080p MP4s or `.srt`/`.vtt` files completely free.

If you have real noisy street vlogs or code-switched clips where recognition misses words, send feedback so we can log real test cases and keep improving!
