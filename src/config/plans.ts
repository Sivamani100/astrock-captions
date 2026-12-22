export type PlanTier = {
  id: string;
  name: string;
  badge: string;
  status: "active" | "coming_soon";
  monthlyPriceInr: string;
  monthlyPriceUsd: string;
  yearlyPriceInr: string;
  yearlyPriceUsd: string;
  minutesRule: string;
  maxFileRule: string;
  watermarkRule: string;
  exportsRule: string;
  features: string[];
  ctaLabel: string;
  ctaHref: string;
};

export const PLAN_TIERS: readonly PlanTier[] = [
  {
    id: "browser-free",
    name: "Browser Studio (Current)",
    badge: "Works Today",
    status: "active",
    monthlyPriceInr: "₹0",
    monthlyPriceUsd: "$0",
    yearlyPriceInr: "₹0",
    yearlyPriceUsd: "$0",
    minutesRule: "Unlimited local sessions (subject to server STT API quota)",
    maxFileRule: "Up to 500 MB · 10 min per video (MP4, MOV, WebM)",
    watermarkRule: "No watermark on subtitle exports",
    exportsRule: "UTF-8 .srt and .vtt downloads",
    features: [
      "16 kHz mono WAV extraction in browser via FFmpeg WebAssembly",
      "RMS pause-aware chunking under 30 seconds",
      "Auto, Telugu, Hindi, Tamil, and English (Roman, Mixed, Native)",
      "Up to 50 custom keyterms per run",
      "Clean, Highlight, and 120 ms Pop canvas preview styles",
      "Inline word editing, caption split/merge, SRT & VTT export",
    ],
    ctaLabel: "Open Studio Now",
    ctaHref: "/studio",
  },
  {
    id: "creator-cloud",
    name: "Creator Cloud",
    badge: "Coming Soon · Needs Pricing Input",
    status: "coming_soon",
    monthlyPriceInr: "[NEEDS INPUT: INR/mo]",
    monthlyPriceUsd: "[NEEDS INPUT: USD/mo]",
    yearlyPriceInr: "[NEEDS INPUT: INR/yr]",
    yearlyPriceUsd: "[NEEDS INPUT: USD/yr]",
    minutesRule: "[NEEDS INPUT: Caption minutes per month]",
    maxFileRule: "[NEEDS INPUT: Max file size & duration]",
    watermarkRule: "Zero watermark",
    exportsRule: "SRT, VTT + Burned-in MP4 (Planned)",
    features: [
      "Cloud project sync & account dashboard",
      "Razorpay INR & international card billing with GST invoices",
      "Server-rendered burned-in MP4 exports (planned)",
      "Everything in Browser Studio",
    ],
    ctaLabel: "View Billing Roadmap",
    ctaHref: "/app/billing",
  },
  {
    id: "pro-studio",
    name: "Pro & Teams",
    badge: "Coming Soon · Needs Pricing Input",
    status: "coming_soon",
    monthlyPriceInr: "[NEEDS INPUT: INR/mo]",
    monthlyPriceUsd: "[NEEDS INPUT: USD/mo]",
    yearlyPriceInr: "[NEEDS INPUT: INR/yr]",
    yearlyPriceUsd: "[NEEDS INPUT: USD/yr]",
    minutesRule: "[NEEDS INPUT: High-volume minutes/mo]",
    maxFileRule: "[NEEDS INPUT: Team upload limits]",
    watermarkRule: "Zero watermark",
    exportsRule: "SRT, VTT + 4K Burned-in MP4 (Planned)",
    features: [
      "Higher monthly minute allowance & overage pack support",
      "Custom font & template presets (planned)",
      "Team workspace access controls (planned)",
      "Priority email support",
    ],
    ctaLabel: "Contact for Early Access",
    ctaHref: "/contact",
  },
];

export const BILLING_NOTES = {
  taxes:
    "[NEEDS INPUT: Specify whether listed INR prices are exclusive or inclusive of 18% GST and how GSTIN invoices are issued.]",
  gateway:
    "Razorpay is planned as the payment gateway for UPI, Indian cards, netbanking, and supported international cards once live merchant review and keys are enabled.",
  overage:
    "[NEEDS INPUT: Define behavior when monthly minutes run out — hard stop until top-up pack vs pay-as-you-go overage.]",
} as const;
