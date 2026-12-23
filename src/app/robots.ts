import type { MetadataRoute } from "next";
import { SITE_CONFIG } from "@/config/site";

const PRIVATE_PATHS = [
  "/studio",
  "/app",
  "/admin",
  "/login",
  "/signup",
  "/verify-email",
  "/forgot-password",
  "/reset-password",
  "/logout",
  "/onboarding",
  "/auth/",
  "/api/",
  "/session-expired",
  "/too-many-requests",
  "/offline",
  "/maintenance",
  "/403",
];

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
        disallow: PRIVATE_PATHS,
      },
      // Training crawlers kept separate per decision [NEEDS INPUT: GPTBot / ClaudeBot / Google-Extended policy]
      {
        userAgent: ["GPTBot", "ClaudeBot", "Google-Extended"],
        allow: "/",
        disallow: PRIVATE_PATHS,
      },
    ],
    sitemap: `${base}/sitemap.xml`,
  };
}
