export type BillingInterval = "once" | "one_time" | "weekly" | "monthly" | "yearly";

export type PlanTier = {
  id: string;
  group: "starter" | "recurring" | "topup";
  name: string;
  headline: string;
  badge: string;
  popular?: boolean;
  manyPreferThis?: boolean;
  status: "active" | "coming_soon";
  monthlyPriceInr: string;
  monthlyPricePaise: number;
  monthlyPriceUsd: string;
  yearlyPriceInr: string;
  yearlyPricePaise: number;
  yearlyPriceUsd: string;
  yearlyMonthlyEquivalentInr?: string;
  priceSuffixMonthly: string;
  priceSuffixYearly: string;
  oneTimeBuyOnceInr?: string;
  oneTimeBuyOncePaise?: number;
  captionSeconds: number;
  isStackableTopUp?: boolean;
  oncePerAccount?: boolean;
  minutesRule: string;
  maxFileRule: string;
  watermarkRule: string;
  exportsRule: string;
  devicesRule: string;
  supportRule: string;
  features: string[];
  comingSoonNotes: string[];
  ctaLabel: string;
  ctaHref: string;
};

export const STARTER_PLANS: readonly PlanTier[] = [
  {
    id: "browser-free",
    group: "starter",
    name: "Free",
    headline: "Free — try it, no card, no clock.",
    badge: "Yours forever",
    status: "active",
    monthlyPriceInr: "₹0",
    monthlyPricePaise: 0,
    monthlyPriceUsd: "$0",
    yearlyPriceInr: "₹0",
    yearlyPricePaise: 0,
    yearlyPriceUsd: "$0",
    priceSuffixMonthly: "forever",
    priceSuffixYearly: "forever",
    captionSeconds: 120,
    minutesRule: "2 caption minutes — yours forever",
    maxFileRule: "Up to 500 MB · 10 min per video (MP4, MOV, WebM)",
    watermarkRule: "Zero watermark on SRT & VTT caption files",
    exportsRule: "UTF-8 .srt and .vtt downloads",
    devicesRule: "1 device / session",
    supportRule: "Help center & community guides",
    features: [
      "2 caption minutes — yours forever (never expires)",
      "Every caption template (80 presets) & animation",
      "2 Silence Scan minutes (local Web Worker PCM)",
      "5 Indian & English language options · 16 fonts",
      "Zero-watermark UTF-8 .srt & .vtt downloads",
    ],
    comingSoonNotes: [
      "720p watermarked MP4 video export (Coming soon)",
      "NLE premiere / Resolve plugins (Coming soon)",
    ],
    ctaLabel: "Start free",
    ctaHref: "/app",
  },
  {
    id: "feel-it",
    group: "starter",
    name: "Feel It",
    headline: "Feel It — taste everything, once.",
    badge: "Once per account",
    status: "active",
    monthlyPriceInr: "₹15",
    monthlyPricePaise: 1500,
    monthlyPriceUsd: "$1",
    yearlyPriceInr: "₹15",
    yearlyPricePaise: 1500,
    yearlyPriceUsd: "$1",
    priceSuffixMonthly: "once",
    priceSuffixYearly: "once",
    captionSeconds: 180,
    isStackableTopUp: true,
    oncePerAccount: true,
    minutesRule: "3 caption minutes (stackable, never expire)",
    maxFileRule: "Up to 500 MB · 10 min per video (MP4, MOV, WebM)",
    watermarkRule: "3 clean watermark-free project exports",
    exportsRule: "UTF-8 .srt & .vtt + cloud project archive",
    devicesRule: "1 device / session",
    supportRule: "Email support",
    features: [
      "3 caption minutes — full studio taste for ₹15",
      "3 watermark-free cloud project exports (.srt & .vtt)",
      "Full 80 caption templates & stacked calligraphy fonts",
      "1 device / session",
      "Email support",
    ],
    comingSoonNotes: ["1080p HD burned-in MP4 export (Coming soon)"],
    ctaLabel: "Feel It — ₹15",
    ctaHref: "/pricing#feel-it",
  },
  {
    id: "week-pass",
    group: "starter",
    name: "Week Pass",
    headline: "Week Pass — one project, one week.",
    badge: "No auto-renew",
    status: "active",
    monthlyPriceInr: "₹69",
    monthlyPricePaise: 6900,
    monthlyPriceUsd: "$2",
    yearlyPriceInr: "₹69",
    yearlyPricePaise: 6900,
    yearlyPriceUsd: "$2",
    priceSuffixMonthly: "once",
    priceSuffixYearly: "once",
    captionSeconds: 900,
    minutesRule: "15 caption minutes (valid 7 days)",
    maxFileRule: "Up to 1 GB · 20 min per video",
    watermarkRule: "Clean watermark-free exports",
    exportsRule: "SRT & WebVTT + cloud sync",
    devicesRule: "1 device / session",
    supportRule: "Email support",
    features: [
      "15 caption minutes — pay once, no mandate",
      "Clean UTF-8 .srt & .vtt exports",
      "All 80 templates + Silence Detector scans",
      "1 device / session",
      "Email support",
    ],
    comingSoonNotes: [
      "Clean 1080p burned-in MP4 export (Coming soon)",
      "All plugins access (Coming soon)",
    ],
    ctaLabel: "Get Week Pass — ₹69",
    ctaHref: "/pricing#week-pass",
  },
] as const;

export const RECURRING_PLANS: readonly PlanTier[] = [
  {
    id: "editor",
    group: "recurring",
    name: "Editor",
    headline: "No lock-in — cancel anytime · Everything a weekly creator needs",
    badge: "Popular",
    popular: true,
    manyPreferThis: true,
    status: "active",
    monthlyPriceInr: "₹299",
    monthlyPricePaise: 29900,
    monthlyPriceUsd: "$5",
    yearlyPriceInr: "₹2,990",
    yearlyPricePaise: 299000,
    yearlyPriceUsd: "$50",
    yearlyMonthlyEquivalentInr: "₹249",
    priceSuffixMonthly: "/month",
    priceSuffixYearly: "/year",
    oneTimeBuyOnceInr: "₹299",
    oneTimeBuyOncePaise: 29900,
    captionSeconds: 5400,
    minutesRule: "90 caption minutes / month",
    maxFileRule: "Up to 2 GB · 40 min per clip",
    watermarkRule: "Zero watermark",
    exportsRule: "SRT, VTT + cloud project history",
    devicesRule: "2 devices / sessions",
    supportRule: "Email support",
    features: [
      "90 caption minutes / month",
      "30 Silence Scan minutes / month",
      "All 80 templates + 16 display fonts + SRT & VTT export",
      "2 devices / sessions",
      "Email support",
    ],
    comingSoonNotes: [
      "Clean 1080p · 60fps MP4 video export & 10 custom fonts (Coming soon)",
      "All NLE plugins (Coming soon)",
    ],
    ctaLabel: "Subscribe — cancel anytime",
    ctaHref: "/pricing#editor",
  },
  {
    id: "editor-pro",
    group: "recurring",
    name: "Editor Pro",
    headline: "No lock-in — cancel anytime · Built for long-form volume",
    badge: "Long-Form",
    manyPreferThis: true,
    status: "active",
    monthlyPriceInr: "₹469",
    monthlyPricePaise: 46900,
    monthlyPriceUsd: "$8",
    yearlyPriceInr: "₹4,690",
    yearlyPricePaise: 469000,
    yearlyPriceUsd: "$80",
    yearlyMonthlyEquivalentInr: "₹391",
    priceSuffixMonthly: "/month",
    priceSuffixYearly: "/year",
    oneTimeBuyOnceInr: "₹469",
    oneTimeBuyOncePaise: 46900,
    captionSeconds: 14400,
    minutesRule: "4 hours of captions / month",
    maxFileRule: "Up to 4 GB · 60 min per clip",
    watermarkRule: "Zero watermark",
    exportsRule: "SRT, VTT + priority queue",
    devicesRule: "3 devices / sessions",
    supportRule: "Priority support chat",
    features: [
      "4 hours (240 min) of captions / month",
      "90 Silence Scan minutes / month",
      "All 80 templates + 16 display fonts + SRT & VTT export",
      "3 devices / sessions · First access to new features",
      "Priority support chat",
    ],
    comingSoonNotes: [
      "4K + 2K burned-in MP4 export & 20 custom fonts (Coming soon)",
      "All NLE plugins (Coming soon)",
    ],
    ctaLabel: "Subscribe — cancel anytime",
    ctaHref: "/pricing#editor-pro",
  },
  {
    id: "editor-max",
    group: "recurring",
    name: "Editor MAX",
    headline: "No lock-in — cancel anytime · The whole studio, one seat price",
    badge: "Studio MAX",
    manyPreferThis: true,
    status: "active",
    monthlyPriceInr: "₹969",
    monthlyPricePaise: 96900,
    monthlyPriceUsd: "$15",
    yearlyPriceInr: "₹9,690",
    yearlyPricePaise: 969000,
    yearlyPriceUsd: "$150",
    yearlyMonthlyEquivalentInr: "₹808",
    priceSuffixMonthly: "/month",
    priceSuffixYearly: "/year",
    oneTimeBuyOnceInr: "₹969",
    oneTimeBuyOncePaise: 96900,
    captionSeconds: 36000,
    minutesRule: "10 hours of captions / month",
    maxFileRule: "Up to 5 GB · 90 min per clip",
    watermarkRule: "Zero watermark",
    exportsRule: "SRT, VTT + highest throughput",
    devicesRule: "5 devices / sessions",
    supportRule: "Priority support chat",
    features: [
      "10 hours (600 min) of captions / month",
      "220 Silence Scan minutes / month",
      "All 80 templates + 16 display fonts + SRT & VTT export",
      "5 devices / sessions · First access to new features",
      "Priority support chat",
    ],
    comingSoonNotes: [
      "4K · 60fps burned-in MP4 export & 40 custom fonts (Coming soon)",
      "All NLE plugins (Coming soon)",
    ],
    ctaLabel: "Subscribe — cancel anytime",
    ctaHref: "/pricing#editor-max",
  },
] as const;

export const TOPUP_PACK: PlanTier = {
  id: "topup-autotrim-120",
  group: "topup",
  name: "Auto Trim +120 min",
  headline: "Top-up pack for heavy trimmers — the minutes never expire and stack with your plan.",
  badge: "Top-Up Pack",
  status: "active",
  monthlyPriceInr: "₹49",
  monthlyPricePaise: 4900,
  monthlyPriceUsd: "$1",
  yearlyPriceInr: "₹49",
  yearlyPricePaise: 4900,
  yearlyPriceUsd: "$1",
  priceSuffixMonthly: "once",
  priceSuffixYearly: "once",
  captionSeconds: 7200,
  isStackableTopUp: true,
  minutesRule: "+120 stackable audio / silence minutes (never expire)",
  maxFileRule: "Stacks onto any Free or paid plan",
  watermarkRule: "Zero watermark",
  exportsRule: "SRT & VTT exports",
  devicesRule: "Matches active plan",
  supportRule: "Email support",
  features: [
    "+120 audio/silence minutes added permanently",
    "Never expires and stacks with your active plan",
  ],
  comingSoonNotes: [],
  ctaLabel: "Add — ₹49",
  ctaHref: "/pricing#topup-120",
};

export const PLAN_TIERS: readonly PlanTier[] = [
  ...STARTER_PLANS,
  ...RECURRING_PLANS,
];

export const ALL_BILLABLE_PLANS: readonly PlanTier[] = [
  ...STARTER_PLANS,
  ...RECURRING_PLANS,
  TOPUP_PACK,
];

export function resolvePlanCheckout(
  planId: string,
  interval: BillingInterval = "monthly"
): {
  plan: PlanTier;
  amountPaise: number;
  billingInterval: BillingInterval;
  durationDays: number | null;
} | null {
  const plan = ALL_BILLABLE_PLANS.find((p) => p.id === planId);
  if (!plan || plan.id === "browser-free") return null;

  if (plan.id === "feel-it" || plan.id === "topup-autotrim-120") {
    return {
      plan,
      amountPaise: plan.monthlyPricePaise,
      billingInterval: "once",
      durationDays: null,
    };
  }

  if (plan.id === "week-pass") {
    return {
      plan,
      amountPaise: plan.monthlyPricePaise,
      billingInterval: "weekly",
      durationDays: 7,
    };
  }

  if (interval === "yearly") {
    return {
      plan,
      amountPaise: plan.yearlyPricePaise,
      billingInterval: "yearly",
      durationDays: 365,
    };
  }

  if (interval === "one_time") {
    return {
      plan,
      amountPaise: plan.oneTimeBuyOncePaise ?? plan.monthlyPricePaise,
      billingInterval: "one_time",
      durationDays: 30,
    };
  }

  return {
    plan,
    amountPaise: plan.monthlyPricePaise,
    billingInterval: "monthly",
    durationDays: 30,
  };
}

export const BILLING_NOTES = {
  taxes:
    "Prices include GST where applicable. Subscriptions can be cancelled anytime and stay active until the end of the paid period. Caption minutes are counted by the audio duration you transcribe.",
  gateway:
    "Payments are processed via YouPI-PG direct UPI settlement — we never see or store your UPI PIN, bank credentials, or card numbers.",
  overage:
    "When your plan minutes reach 0, upload pauses cleanly until you top up with Auto Trim +120 min (₹49) or upgrade your plan — existing saved projects and .srt/.vtt exports remain accessible anytime.",
} as const;
