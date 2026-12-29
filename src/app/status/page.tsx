import type { Metadata } from "next";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { StatusLiveCheck } from "@/components/status/StatusLiveCheck";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `System Status | ${SITE_CONFIG.productName}`,
  description:
    "Live status check for Kaptions.in browser studio and caption generation.",
  alternates: { canonical: "/status" },
};

export default function StatusPage() {
  return (
    <PublicPageShell
      eyebrow="System Health"
      title="System Status"
      description="Live status of Kaptions.in browser studio and speech recognition."
    >
      <StatusLiveCheck />
    </PublicPageShell>
  );
}
