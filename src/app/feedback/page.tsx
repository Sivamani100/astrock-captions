import type { Metadata } from "next";
import { ContactForm } from "@/components/contact/ContactForm";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Feedback & Feature Requests | ${SITE_CONFIG.productName}`,
  description:
    "Suggest languages, caption styles, or workflow improvements for Captio Studio.",
};

export default function FeedbackPage() {
  return (
    <PublicPageShell
      eyebrow="Feedback"
      title="Request a Feature or Language."
      description="Tell us which aspect ratios, editing shortcuts, export formats, or languages you need most."
    >
      <div className="max-w-2xl">
        <ContactForm defaultTopic="feature" />
      </div>
    </PublicPageShell>
  );
}
