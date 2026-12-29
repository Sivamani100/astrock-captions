import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Studio | ${SITE_CONFIG.productName}`,
  description:
    "Add word-timed captions to MP4, MOV, and WebM videos directly in your browser. 100% free with no limits or watermarks.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function AppWorkspaceLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
