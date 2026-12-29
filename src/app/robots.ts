import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/config/site";

/**
 * Only API routes are disallowed here.
 * Routes that carry `<meta name="robots" content="noindex">` (/app, /studio, /search,
 * /feedback, /offline, /maintenance, /403, /too-many-requests) must stay crawlable
 * in robots.txt so Googlebot and Bingbot can read the noindex tag cleanly.
 */
const DISALLOWED_PATHS = ["/api/"];

export default function robots(): MetadataRoute.Robots {
  const base = SITE_CONFIG.siteUrl.replace(/\/+$/, "");
  return {
    rules: [
      {
        userAgent: [
          "Googlebot",
          "Bingbot",
          "OAI-SearchBot",
          "Claude-SearchBot",
          "PerplexityBot",
          "*",
        ],
        allow: "/",
        disallow: DISALLOWED_PATHS,
      },
      {
        // Owner policy note in OWNER-TODO.md: allowed by default unless restricted
        userAgent: ["GPTBot", "ClaudeBot", "Google-Extended"],
        allow: "/",
        disallow: DISALLOWED_PATHS,
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
