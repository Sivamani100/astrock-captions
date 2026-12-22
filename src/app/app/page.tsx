import type { Metadata } from "next";
import { ProjectsDashboardClient } from "@/components/app/ProjectsDashboardClient";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Saved Projects | ${SITE_CONFIG.productName}`,
  robots: { index: false, follow: false },
};

export default function AppProjectsPage() {
  return (
    <PublicPageShell
      eyebrow="Local Workspace (/app)"
      title="Saved Caption Drafts"
      description="Re-export SRT/WebVTT files from saved Studio sessions stored locally in this browser."
      primaryCta={{ label: "New Video in Studio", href: "/studio" }}
    >
      <ProjectsDashboardClient />
    </PublicPageShell>
  );
}
