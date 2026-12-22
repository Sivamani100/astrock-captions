export const SITE_CONFIG = {
  productName: "KapnCut",
  companyName: "Arkio Labs",
  tagline: "Word-timed captions processed locally in your browser.",
  siteUrl: process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000",
  lastUpdated: "22 December 2026",
  supabaseProjectRef: "lbfhhgxljmarypgxzqhp",
  supabaseRegion: "eu-west-1",
  supabaseUrl:
    process.env.NEXT_PUBLIC_SUPABASE_URL ??
    "https://lbfhhgxljmarypgxzqhp.supabase.co",
  needsInput: {
    productName:
      "[NEEDS INPUT: Using connected Supabase project name 'KapnCut'; confirm final brand name]",
    legalEntity: "[NEEDS INPUT: Registered legal entity name under Arkio Labs]",
    registeredAddress:
      "[NEEDS INPUT: Registered physical address for Razorpay & legal notices]",
    supportEmail: "[NEEDS INPUT: Official support email address]",
    supportPhone: "[NEEDS INPUT: Official support phone number]",
    supportHours: "[NEEDS INPUT: Support business hours & response SLA]",
    grievanceOfficer:
      "[NEEDS INPUT: Named Grievance Redressal Officer & email per IT Act / DPDP]",
    razorpayCreds:
      "[NEEDS INPUT: Live Razorpay Key ID, Secret, and Webhook Secret]",
    paidPricing:
      "[NEEDS INPUT: Final INR / USD plan prices, GST inclusive/exclusive rule, and minute quotas]",
    retentionPolicy:
      "[NEEDS INPUT: Retention duration once optional server-side media storage launches]",
    supabaseSecretKey:
      "[NEEDS INPUT: Optional SUPABASE_SECRET_KEY for Razorpay webhooks & hard auth user deletion]",
  },
} as const;

export const SOCIAL_AND_META = {
  defaultTitle: `${SITE_CONFIG.productName} — Browser Word-Timed Video Caption Engine`,
  defaultDescription:
    "Extract 16 kHz audio locally in your browser, transcribe Telugu, Hindi, Tamil, and English with Sarvam Saaras v4, edit words in sync, save projects to Supabase, and export UTF-8 SRT and WebVTT.",
} as const;
