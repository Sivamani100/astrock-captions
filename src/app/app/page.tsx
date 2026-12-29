import type { Metadata } from "next";
import { UnifiedStudioWorkspace } from "@/components/studio/UnifiedStudioWorkspace";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Studio | ${SITE_CONFIG.productName}`,
  robots: { index: false, follow: false },
};

export default function AppProjectsPage() {
  return <UnifiedStudioWorkspace />;
}
