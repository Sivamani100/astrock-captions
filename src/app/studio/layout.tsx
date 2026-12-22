import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Studio | Video Caption Engine",
  description:
    "Upload MP4, MOV, or WebM videos, extract audio in browser, generate word-timed captions, edit lines, and export SRT or VTT.",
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
