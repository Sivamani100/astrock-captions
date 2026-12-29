# Phase 0 Technical & SEO Audit — Kaptions (`https://kaptions.in`)

**Audit Date:** 29 December 2026  
**Workspace Inspected:** `c:\Users\LENOVO\OneDrive\Desktop\KAPTIONS` (Git branch: `main`)

---

## 1. Stack, Architecture & Route Inventory

- **Framework & Build:** Next.js `16.5.3` (App Router, Turbopack), React `19.3.1`, TypeScript `5.9.3`, Tailwind CSS `4.3.5`.
- **Rendering Breakdown:**
  - **Statically Prerendered Marketing, Documentation & Programmatic Routes (`○` / `●`, 169 total in build prior to Phase 1 refinements):**
    - `/` (`src/app/page.tsx`) — Server component landing page with crisp SSR HTML; interactive elements isolated cleanly to lightweight client islands (`SiteHeader`, `AnimatedHeroSeconds`, `LanguagePreviewCard`, `FaqAccordion`, `SiteFooter`).
    - `/features`, `/features/auto-captions`, `/features/styles`, `/features/editor`, `/features/export`
    - `/how-it-works`, `/templates`, `/examples`, `/learn`, `/facts`, `/questions`, `/benchmarks`, `/about`, `/contact`, `/faq`, `/security`, `/help`, `/troubleshooting`, `/changelog`, `/roadmap`, `/status`, `/feedback`, `/press`, `/sitemap`
    - `/tools` + 6 standalone client utilities (`/tools/srt-to-vtt`, `/tools/vtt-to-srt`, `/tools/srt-time-shifter`, `/tools/srt-to-txt`, `/tools/srt-editor`, `/tools/srt-merger`) — Note: tool UI components are `"use client"` inside server page wrappers (`PublicPageShell` provides SSR hero H1 and description).
    - `/languages` + 23 individual `/languages/[slug]` SSG pages (`english` + 22 Indian languages).
    - `/use-cases` + 5 `/use-cases/[slug]` SSG pages.
    - `/compare` + 55 `/compare/[slug]` SSG pages (`src/content/comparisons.ts`).
    - `/blog`, `/blog/[slug]` (6 posts), `/blog/category/[category]`, `/blog/tag/[tag]`, `/blog/author/[slug]`.
    - Legal pages: `/privacy`, `/terms`, `/cookies`, `/acceptable-use`, `/copyright`, `/processors`, `/data-deletion`, `/grievance`, `/accessibility`.
  - **Client Workspace / Non-Indexable System Routes (`noindex`):**
    - `/app` & `/studio` (`UnifiedStudioWorkspace` — full browser caption NLE; `noindex, nofollow`).
    - `/search` (internal client search), `/403`, `/offline`, `/maintenance`, `/too-many-requests`, `/feedback` (`noindex` needed on `/search` and `/feedback`).
  - **Dynamic API Routes (`ƒ`):**
    - `/api/transcribe` (Node.js runtime multipart Sarvam `saaras:v4` proxy with RIFF/WAV header validation, rate limiting, and `MOCK_STT=true` support)
    - `/api/health`, `/api/contact`, `/api/abuse`

---

## 2. External Reachability & DNS Finding (Critical Blocker Observed)

Commands run during Phase 0 (`nslookup` against `1.1.1.1` & `Invoke-WebRequest` probes):

```text
nslookup kaptions.in 1.1.1.1     => *** one.one.one.one can't find kaptions.in: Non-existent domain
nslookup www.kaptions.in 1.1.1.1 => *** one.one.one.one can't find www.kaptions.in: Non-existent domain
Invoke-WebRequest https://kaptions.in/robots.txt => ERR: The remote name could not be resolved: 'kaptions.in'
```

- **Root Cause Explaining 29 Dec 2026 Fetch Failure:** `kaptions.in` and `www.kaptions.in` do **not** currently resolve in public DNS (`NXDOMAIN`). Until the domain registrar's DNS A/CNAME records point to production hosting and SSL provisions, no external crawler (Googlebot, Bingbot, OAI-SearchBot) can reach `/` or `/robots.txt`.
- **Action:** DNS provisioning is host/registrar work owned by Siva — exact step-by-step instructions recorded in `OWNER-TODO.md`.

---

## 3. Duplicate Homes & Host Canonicalization Audit

- **Repository Check for Old Brands:** Legacy domain `kapncut.com` is NOT present in `src/`. Only backward-compatible `window.localStorage.removeItem(...)` / read fallbacks (`kapncut_template_favs_v1`, `captio_projects_v1`, `captio_theme`) exist locally for migrating browser users seamlessly.
- **Missing Redirect & Preview `noindex` Layer:** `src/proxy.ts` does not exist yet to 301-redirect `www.kaptions.in` and `http://kaptions.in` to canonical `https://kaptions.in` or attach `X-Robots-Tag: noindex, nofollow` to `*.vercel.app` preview URLs. (**Planned fix in Phase 1**).
- **Duplicate Internal Paths Found:**
  1. `/app` and `/studio` serve the same `UnifiedStudioWorkspace` (both carry `noindex, nofollow` layouts, safe as long as unblocked in `robots.txt` so bots read `noindex`).
  2. `/features/styles` and `/templates` both rendered `<StyleGalleryClient />` cleanly with nearly identical body content. (**De-duplicated in Phase 4** so `/templates` owns live specimen gallery intent and `/features/styles` explains style capabilities cleanly).

---

## 4. Brand Collision Finding: `https://kaptions.xyz` (Owner Action Required)

Live DNS & HTTP verification during Phase 0:

```text
nslookup kaptions.xyz 1.1.1.1 => Address: 216.198.79.1 (Vercel)
curl.exe -sI https://kaptions.xyz/ => HTTP/1.1 200 OK | Server: Vercel | X-Nextjs-Prerender: 1 | Content-Length: 292137
```

- Web search & live HTML headers show **`https://kaptions.xyz/` is a live AI video caption product also branded "Kaptions"** running on Vercel (offering browser Whisper captioning, styles, and framing layouts).
- **Decision Required from Owner (in `OWNER-TODO.md`):**
  1. **If `kaptions.xyz` IS owned by you:** configure `301` redirects from every `kaptions.xyz` route to the matching `https://kaptions.in` route and submit Change of Address in Google Search Console.
  2. **If `kaptions.xyz` is NOT owned by you:** do not copy, link to, or redirect to it; be aware that two independent AI caption products share the exact name **"Kaptions"** (trademark/brand-confusion risk in Indian and international markets before investing heavily in directory listings and social handles).

---

## 5. Domain History & Previous Life Investigation

- Automated query to Wayback Machine CDX API (`https://web.archive.org/cdx/search/cdx?url=kaptions.in/*`) on 29 Dec 2026 returned Internet Archive's HTTP maintenance page (`Internet Archive: Temporarily Offline`).
- Known historical signal from owner notes: a Medium profile once referenced `kaptions.in` for Instagram text caption posts ("captions to paste under Instagram posts" vs video subtitles).
- **Requirements Added to `OWNER-TODO.md`:** Check Google Search Console **Manual Actions**, **Security Issues**, and **External Links / Pages** once `kaptions.in` DNS is live, and inspect Wayback snapshots once Internet Archive resumes serving CDX data. Ensure unrecognized old URLs return real `404` / `410` (already handled cleanly via Next.js `not-found.tsx`) rather than redirecting blindly to `/`.

---

## 6. Codebase SEO Audit Snapshot (Before Fixes)

Automated static inspection of all App Router routes revealed these specific pre-fix gaps:

1. **Self-referencing `canonical` missing (`0` routes had explicit `alternates.canonical`):** Neither root `layout.tsx` (`metadataBase` absent) nor individual pages declared canonical URLs.
2. **Homepage (`src/app/page.tsx`) lacked explicit `metadata`:** Fell back to layout title `"Kaptions — Free Browser Video Captions (Kaptions.in)"` without `canonical: "/"`.
3. **`robots.txt` (`src/app/robots.ts`) blocked `noindex` pages:** `disallow` listed `/app`, `/studio`, `/offline`, `/maintenance`, `/403`, `/too-many-requests`, preventing bots from reading `<meta name="robots" content="noindex">` tags on those routes.
4. **`sitemap.xml` (`src/app/sitemap.ts`) included `/search` and `/feedback`:** `/search` was also missing `robots: { index: false }` while appearing inside `sitemap.xml`.
5. **Social Preview Images:** No `opengraph-image` or Twitter card metadata configured.
6. **Facts Drift:** `src/config/site.ts`, `src/components/seo/JsonLd.tsx`, `src/app/facts/page.tsx`, `src/app/about/page.tsx`, `src/app/features/styles/page.tsx`, `src/app/examples/page.tsx`, `src/content/faq.ts`, `src/content/questions.ts`, and `src/content/help.ts` still referenced *"4 languages (Telugu, Hindi, Tamil, English)"* and *"Over 80 templates"* instead of the actual **`23 languages (22 Indian languages + English)`**, **`120 caption templates`**, and **`36 Google fonts`** verified in code.
7. **Schema Gaps:** Root homepage lacked `Organization` and `WebSite` JSON-LD (`name: "Kaptions"`, `alternateName: "Kaptions.in"`), and `SoftwareApplication` lacked an explicit `Offer` (`price: "0"`).

---

## Questions for the Owner (`Siva`)

1. Do you own **`https://kaptions.xyz`**? (See Section 4 above for next steps depending on Yes vs. No.)
2. Should AI training crawlers (**`GPTBot`**, **`ClaudeBot`**, **`Google-Extended`**) remain **allowed** or be **disallowed** in `robots.txt`? *(Note: AI search retrieval bots `OAI-SearchBot`, `Claude-SearchBot`, and `PerplexityBot` stay allowed either way.)*
3. Do you want to build a dedicated **Instagram/Social Post Text Caption Generator** tool separately in the future to capture the second meaning of "captions" (copy-paste social post captions), or focus purely on video subtitles?
4. When DNS is live for `https://kaptions.in`, can you supply 4–5 real spoken audio/video test recordings (quiet speech, street noise, fast Tenglish, Hinglish) so we can run Kaptions for real and publish an honest, dated Accuracy Lab benchmark?
