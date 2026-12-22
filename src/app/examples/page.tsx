import type { Metadata } from "next";
import Link from "next/link";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { SITE_CONFIG } from "@/config/site";

export const metadata: Metadata = {
  title: `Examples & Timing Method Report | ${SITE_CONFIG.productName}`,
  description:
    "Inspect real output examples across Roman, Mixed, and Native scripts plus how we test caption sync timing cleanly.",
};

export default function ExamplesPage() {
  return (
    <PublicPageShell
      eyebrow="Verified Output & Method"
      title="Real Output Samples & Sync Verification Method."
      description="Zero fabricated accuracy percentages or fake logos—here is actual script output format and our reproducible browser sync verification method."
      primaryCta={{ label: "Test With Your Video in Studio", href: "/studio" }}
    >
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              title: "Telugu-English (Roman · translit)",
              cue: "00:00:01,200 --> 00:00:03,450",
              text: "Ee video lo Telugu mariyu English sync lo unnai.",
            },
            {
              title: "Hindi-English (Mixed · codemix)",
              cue: "00:00:03,600 --> 00:00:06,100",
              text: "इस video में हर word बिल्कुल perfect timing पर होगा।",
            },
            {
              title: "Tamil Native (transcribe)",
              cue: "00:00:06,250 --> 00:00:08,900",
              text: "ஒவ்வொரு வார்த்தையும் சரியான நேரத்தில் தோன்றும்.",
            },
          ].map((ex) => (
            <section key={ex.title} className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
              <p className="text-[12px] font-semibold text-[var(--color-accent)]">{ex.title}</p>
              <p className="mt-2 font-mono text-[12px] text-[var(--color-fg-subtle)]">{ex.cue}</p>
              <p className="studio-shell mt-3 text-[17px] text-[var(--color-fg)]">{ex.text}</p>
            </section>
          ))}
        </div>

        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
          <h2 className="heading text-[22px] text-[var(--color-fg)]">
            How Sync Timing Is Verified in Automated Tests
          </h2>
          <p className="mt-2 text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
            Instead of quoting artificial AI marketing accuracy scores, our Vitest
            and Playwright verification scripts test sample-count chunk continuity
            across 5-minute PCM tracks, zero millisecond rounding overflow near{" "}
            <code className="font-mono">1000 ms</code>, delayed-audio stream alignment
            from <code className="font-mono">t = 0</code>, and canvas yellow highlight
            rendering at spot-checked caption timestamps.
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-[14px]">
            <Link href="/how-it-works" className="text-[var(--color-accent)] underline">
              Read 6-stage architecture →
            </Link>
            <Link href="/templates" className="text-[var(--color-accent)] underline">
              Interactive style presets →
            </Link>
          </div>
        </section>
      </div>
    </PublicPageShell>
  );
}
