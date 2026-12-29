import type { Metadata } from "next";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Studio | ${SITE_CONFIG.productName}`,
  description:
    "Add word-timed captions to MP4, MOV, or WebM videos right in your browser, edit lines, and export MP4, SRT, or VTT for free.",
  robots: {
    index: false,
    follow: false,
  },
};

export default function StudioLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return children;
}
