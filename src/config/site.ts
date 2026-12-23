export const SITE_CONFIG = {
  productName: "KapnCut",
  domain: "kapncut.vercel.app",
  companyName: "Arkio Labs",
  tagline: "Word-timed AI captions processed locally in your browser.",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "https://kapncut.vercel.app",
  lastUpdated: "22 December 2026",
  supabaseProjectRef: "lbfhhgxljmarypgxzqhp",
  supabaseRegion: "eu-west-1",
  supabaseUrl:
    process.env.NEXT_PUBLIC_SUPABASE_URL ??
    "https://lbfhhgxljmarypgxzqhp.supabase.co",
  needsInput: {
    productName:
      "[NEEDS INPUT: Trademark clearance — 'KapnCut' sounds close to ByteDance's CAPCUT mark; obtain trademark lawyer sign-off before brand spend]",
    legalEntity: "[NEEDS INPUT: Registered legal entity name under Arkio Labs]",
    registeredAddress:
      "[NEEDS INPUT: Registered physical address for UPI merchant compliance & legal notices]",
    supportEmail: "[NEEDS INPUT: Official support email address]",
    supportPhone: "[NEEDS INPUT: Official support phone number]",
    supportHours: "[NEEDS INPUT: Support business hours & response SLA]",
    securityContact:
      "[NEEDS INPUT: Confirm security contact inbox & PGP key for kapncut.vercel.app]",
    grievanceOfficer:
      "[NEEDS INPUT: Named Grievance Redressal Officer & email per IT Act / DPDP]",
    youpiCreds:
      "[NEEDS INPUT: Self-hosted YouPI-PG API URL, Merchant ID, API Key, and Webhook Secret]",
    paidPricing:
      "Plans active in config: Free (₹0 / 2 min), Feel It (₹15 once), Week Pass (₹69), Editor (₹299/mo), Editor Pro (₹469/mo), Editor MAX (₹969/mo), Auto Trim +120 min (₹49).",
    retentionPolicy:
      "[NEEDS INPUT: Retention duration if server uploads are added; raw videos stay local today (0 days server storage)]",
    backupPurgeWindow:
      "[NEEDS INPUT: Exact database backup purge timeline (e.g. 30 days) after user account deletion]",
    trainingCrawlers:
      "[NEEDS INPUT: Confirm whether robots.txt should Allow or Disallow AI training crawlers (GPTBot, ClaudeBot, Google-Extended)]",
    supabaseSecretKey:
      "[NEEDS INPUT: SUPABASE_SECRET_KEY required for YouPI-PG webhooks, admin UTR verification & hard auth user deletion]",
  },
} as const;

export const SOCIAL_AND_META = {
  defaultTitle: `${SITE_CONFIG.productName} — AI Caption & Subtitle Generator (${SITE_CONFIG.domain})`,
  defaultDescription:
    "Upload a video, generate word-timed captions in Telugu, Hindi, Tamil, and English right in your browser, edit in sync, save to Supabase, and export clean SRT and WebVTT.",
} as const;
