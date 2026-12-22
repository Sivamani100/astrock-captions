import type { Metadata } from "next";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { StatusLiveCheck } from "@/components/status/StatusLiveCheck";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `System Status | ${SITE_CONFIG.productName}`,
  description:
    "Live runtime probe of Captio health, speech-to-text configuration, and billing environment.",
};

export default function StatusPage() {
  return (
    <PublicPageShell
      eyebrow="Runtime Health"
      title="System Status"
      description="Live check of /api/health, Sarvam Saaras v4 key configuration, and payment readiness."
    >
      <StatusLiveCheck />
    </PublicPageShell>
  );
}
