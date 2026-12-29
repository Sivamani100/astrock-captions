# Owner Action Checklist — Kaptions (`https://kaptions.in`)

Tasks below require registrar logins, hosting console access, external accounts, or owner policy decisions that code cannot perform directly.

---

## 1. Fix Live DNS & Reachability FIRST (Urgent Blocker)

As verified on 29 December 2026, `kaptions.in` and `www.kaptions.in` returned `NXDOMAIN` (`Non-existent domain`) from public DNS (`1.1.1.1`). Search engines cannot crawl `/robots.txt` or index any page until DNS resolves.

1. Log in to your domain registrar for `kaptions.in` and point DNS to your production host (e.g., Vercel project Domains tab):
   - Add Apex (`@` / `kaptions.in`) **A record** or **ALIAS/ANAME** recommended by your hosting provider.
   - Add `www` (`www.kaptions.in`) **CNAME** pointing to your hosting target.
2. In your hosting dashboard (Vercel → Project → Settings → Domains):
   - Add `kaptions.in` as the **Primary** domain.
   - Add `www.kaptions.in` with a permanent redirect to `kaptions.in` (single-hop `301`/`308` matches `src/proxy.ts`).
3. Wait for TLS/SSL provisioning, then run:
   ```bash
   curl -I https://kaptions.in/
   curl -I https://kaptions.in/robots.txt
   curl -I https://kaptions.in/sitemap.xml
   ```
   Verify all three return `HTTP/2 200`, zero 4xx/5xx errors, and single-hop redirects from `http://kaptions.in` and `https://www.kaptions.in`.

---

## 2. Decide on `https://kaptions.xyz` & Trademark Risk

- `https://kaptions.xyz` is a live browser AI video caption tool also named **Kaptions**.
- **If you own `kaptions.xyz`:** Add a 1:1 `301` redirect from every route on `kaptions.xyz` to `https://kaptions.in`, then open Google Search Console → Settings → **Change of Address**.
- **If you do NOT own `kaptions.xyz`:** Avoid referencing or linking to it, consult an IP/trademark advisor in India regarding the "Kaptions" mark alongside existing tools ("Kaption", "Kaptioned", "Captions"), and distinguish brand styling/copy strictly as **"Kaptions (kaptions.in)"**.

---

## 3. Search Console, Bing Webmaster & Analytics Setup

1. **Google Search Console:**
   - Open [Google Search Console](https://search.google.com/search-console) → Add **Domain property** (`kaptions.in`).
   - Copy the DNS TXT verification record into your registrar and verify.
   - Once `kaptions.in` returns HTTP 200, go to **Sitemaps** → submit `https://kaptions.in/sitemap.xml`.
   - Inspect **Manual Actions** and **Security Issues** tabs (especially important due to suspected prior Instagram-caption Medium/domain history).
   - Check `web.archive.org` manually once Internet Archive maintenance ends to review any historical paths that should return cleanly `404`/`410` or redirect if genuinely matched.
2. **Search Generative AI Features:** Confirm clean indexing of `/`, `/features`, `/languages/*`, and `/facts` under **Page indexing** and ensure snippets are unrestricted (default).
3. **Bing Webmaster Tools & IndexNow:**
   - Verify `https://kaptions.in` in [Bing Webmaster Tools](https://www.bing.com/webmasters) (can import directly from verified Google Search Console).
   - Submit `https://kaptions.in/sitemap.xml`.
   - Enable IndexNow key file under `/public/` when ready to ping newly published blog guides/tools automatically.
4. **Privacy-Friendly Analytics (Optional):** Add a lightweight cookieless tracker (e.g., Plausible, Cloudflare Web Analytics, or Vercel Analytics) so we can measure weekly `visit -> video load -> caption ready -> MP4/SRT export` conversion funnel cleanly without cookie banners.

---

## 4. Crawler Policy & Owner Policy Decisions

- **AI Training Crawlers (`src/app/robots.ts`):** Currently `GPTBot`, `ClaudeBot`, and `Google-Extended` are allowed alongside search bots (`OAI-SearchBot`, `Claude-SearchBot`, `PerplexityBot`). Tell us if you want training crawlers set to `disallow: "/"` while keeping search bots allowed.
- **Instagram Text Caption Decision:** Decide whether you want a separate working tool (`/tools/social-post-captions`?) for text captions pasted under posts, or want to keep focus strictly on video subtitles.
- **Accuracy Lab Test Clips (Needed Before Publishing Error Counts):** Record 4–5 short clips (with speaker permission): quiet speech, noisy street vlog, rapid Tenglish Reels, Hinglish tutorial. Run them through live Kaptions (`SARVAM_API_KEY` active), save transcripts & audio notes so we can publish real dated error rates transparently.

---

## 5. Brand Accounts & Publishing (Owner Creates & Publishes)

Create official profiles using the exact name **"Kaptions"** and link back to **`https://kaptions.in`**, keeping bio copy consistent with `PRODUCT-FACTS.md`:
- YouTube (`@kaptionsin` or similar)
- Instagram
- X (Twitter)
- LinkedIn Company Page
- GitHub Organization / Repo (if publishing open tools)
- Product Hunt profile (before launching with `marketing/product-hunt-kit.md`)

Once created, share the real profile URLs so we add them to `Organization.sameAs` in `src/components/seo/JsonLd.tsx`.

*(Draft launch posts, directory submissions, and creator messages sit ready in `/marketing/`. Send/post only after DNS is live and `kaptions.xyz` question is resolved.)*
