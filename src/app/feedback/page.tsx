import type { Metadata } from "next";
import { ContactForm } from "@/components/contact/ContactForm";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { buildPageMetadata, SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = buildPageMetadata({
  title: `Feedback & Feature Requests | ${SITE_CONFIG.productName}`,
  description:
    "Suggest new languages, caption styles, or workflow improvements for Kaptions Studio.",
  path: "/feedback",
  noindex: true,
});

export default function FeedbackPage() {
  return (
    <PublicPageShell
      eyebrow="Feedback"
      title="Suggest a Feature or Language."
      description="Let us know which caption styles, tools, or languages would make Kaptions even better."
    >
      <div className="max-w-2xl">
        <ContactForm defaultTopic="feature" />
      </div>
    </PublicPageShell>
  );
}
