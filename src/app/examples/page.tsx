import type { Metadata } from "next";
import Link from "next/link";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { HeroLanguageMatrixVisual } from "@/components/site/VisualShowcaseBlocks";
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
      heroImage="/asserts/visual-languages.jpg"
      heroSideVisual={<HeroLanguageMatrixVisual />}
      primaryCta={{ label: "Test With Your Video in App", href: "/app" }}
    >
      <div className="space-y-6">
        <div className="grid gap-4 md:grid-cols-3">
          {[
            {
              title: "Telugu-English (Roman · translit)",
              cue: "00:00:01,200 --> 00:00:03,450",
              text: "Ee video lo Telugu mariyu English sync lo unnai.",
              image: "/asserts/card-indigo.jpg",
            },
            {
              title: "Hindi-English (Mixed · codemix)",
              cue: "00:00:03,600 --> 00:00:06,100",
              text: "इस video में हर word बिल्कुल perfect timing पर होगा।",
              image: "/asserts/card-emerald.jpg",
            },
            {
              title: "Tamil Native (transcribe)",
              cue: "00:00:06,250 --> 00:00:08,900",
              text: "ஒவ்வொரு வார்த்தையும் சரியான நேரத்தில் தோன்றும்.",
              image: "/asserts/visual-languages.jpg",
            },
          ].map((ex) => (
            <section
              key={ex.title}
              className="relative isolate overflow-hidden rounded-[24px] bg-[#0b0b0e] p-6 text-white"
            >
              <div aria-hidden="true" className="grain absolute inset-0 -z-10">
                <img src={ex.image} alt="" className="h-full w-full object-cover opacity-70" />
                <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/45 to-black/60" />
              </div>
              <p className="inline-flex rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold text-[#facc15] backdrop-blur">
                {ex.title}
              </p>
              <p className="mt-4 font-mono text-[11.5px] text-white/70">{ex.cue}</p>
              <p className="studio-shell mt-2.5 rounded-[14px] border border-white/15 bg-black/55 p-4 text-[17px] leading-snug text-white">
                {ex.text}
              </p>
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
