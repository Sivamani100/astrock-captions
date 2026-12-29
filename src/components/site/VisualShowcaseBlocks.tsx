import React from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, FileAudio2, ShieldCheck, Sparkles, Subtitles } from "lucide-react";

const WAVE_BARS = [24, 58, 42, 76, 30, 88, 62, 16, 12, 68, 84, 48, 72, 26, 90, 54, 14, 70, 82, 46];

/** Visual waveform + word highlight card for /features & /how-it-works heroes */
export function HeroPipelineVisual() {
  return (
    <div className="space-y-3 text-white">
      <div className="flex items-center justify-between text-[11px] text-white/75">
        <span className="inline-flex items-center gap-1.5 text-emerald-300">
          <FileAudio2 className="h-3.5 w-3.5" />
          Browser Audio
        </span>
        <span>Automatic word sync</span>
      </div>

      {/* Waveform bar strip */}
      <div className="flex h-12 items-end gap-1 rounded-[12px] bg-white/10 px-3 py-2">
        {WAVE_BARS.map((h, i) => {
          const isPause = i === 7 || i === 8 || i === 16;
          return (
            <div
              key={i}
              className={`flex-1 rounded-full ${
                isPause ? "bg-[#facc15]" : "bg-[#60a5fa]/85"
              }`}
              style={{ height: `${h}%` }}
            />
          );
        })}
      </div>

      {/* Simulated 2-line active word caption */}
      <div className="rounded-[12px] bg-black/75 px-3.5 py-2.5 text-center">
        <p className="text-[14px] font-bold tracking-tight text-white sm:text-[15px]">
          <span>Ee video lo </span>
          <span className="inline-block rounded bg-[#facc15]/20 px-1.5 text-[#facc15]">
            captions
          </span>
          <span> exact sync lo unnai</span>
        </p>
        <p className="mt-1 text-[10.5px] text-white/60">
          Live word-by-word highlight preview
        </p>
      </div>
    </div>
  );
}

/** Multi-script sample preview visual for /languages/* & /examples heroes */
export function HeroLanguageMatrixVisual({
  romanSample = "Ee video lo Telugu & English sync lo unnai",
  nativeSample = "ఈ వీడియోలో ప్రతి word time lo వస్తుంది",
}: {
  romanSample?: string;
  nativeSample?: string;
}) {
  return (
    <div className="space-y-2.5 text-white">
      <div className="flex items-center justify-between text-[11px] text-white/75">
        <span>Word-Timed Scripts</span>
        <span className="rounded-full bg-[#facc15]/20 px-2 py-0.5 text-[#facc15]">
          3 Script Styles
        </span>
      </div>

      <div className="rounded-[12px] border border-white/15 bg-black/60 p-3">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-sky-300">
          Roman
        </p>
        <p className="mt-1 text-[14px] font-semibold text-white">
          {romanSample}
        </p>
      </div>

      <div className="rounded-[12px] border border-white/15 bg-black/60 p-3">
        <p className="text-[10px] font-semibold uppercase tracking-wider text-emerald-300">
          Mixed / Native Script
        </p>
        <p className="mt-1 text-[14px] font-semibold text-[#facc15]">
          {nativeSample}
        </p>
      </div>
    </div>
  );
}

/** Architecture boundary flow visual for /security, /about & /facts heroes */
export function HeroSecurityShieldVisual() {
  return (
    <div className="space-y-2.5 text-white">
      <div className="flex items-center justify-between text-[11px] text-emerald-300">
        <span className="inline-flex items-center gap-1.5">
          <ShieldCheck className="h-3.5 w-3.5" />
          Browser-Only Privacy
        </span>
        <span>No cloud saving</span>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center text-[11px]">
        <div className="rounded-[12px] border border-white/15 bg-white/10 p-2.5">
          <p className="font-semibold text-white">Your Video</p>
          <p className="mt-0.5 text-white/70">Stays on device</p>
        </div>
        <div className="rounded-[12px] border border-[#facc15]/40 bg-[#facc15]/15 p-2.5">
          <p className="font-semibold text-[#facc15]">Your Drafts</p>
          <p className="mt-0.5 text-white/80">Saved in browser</p>
        </div>
        <div className="rounded-[12px] border border-emerald-400/40 bg-emerald-500/15 p-2.5">
          <p className="font-semibold text-emerald-300">Your Exports</p>
          <p className="mt-0.5 text-white/80">Free &amp; clean</p>
        </div>
      </div>

      <p className="text-[11px] text-white/70">
        No account needed · No cloud storage · Videos never leave your device
      </p>
    </div>
  );
}

/** 9:16 & 16:9 safe-zone visual frame for /use-cases/* & /learn heroes */
export function HeroSafeAreaVisual() {
  return (
    <div className="flex items-center justify-center gap-4 text-white">
      {/* Mini Vertical Phone Preview */}
      <div className="relative flex h-36 w-24 shrink-0 flex-col justify-between overflow-hidden rounded-[14px] border border-white/25 bg-[#0e1726] p-2">
        <div className="flex items-center justify-between text-[8px] text-white/60">
          <span>Vertical</span>
          <span className="h-1.5 w-1.5 rounded-full bg-red-400" />
        </div>
        <div className="rounded bg-black/75 px-1.5 py-1 text-center text-[10px] font-bold leading-tight">
          Safe <span className="text-[#facc15]">Zone</span>
        </div>
        <div className="h-5 rounded border border-dashed border-white/25 px-1 text-center text-[7px] leading-5 text-white/45">
          App Buttons
        </div>
      </div>

      <div className="space-y-2 text-[12px] text-white/85">
        <p className="inline-flex items-center gap-1 font-semibold text-[#facc15]">
          <Sparkles className="h-3.5 w-3.5" />
          Clear Mobile Placement
        </p>
        <p className="leading-snug text-white/75">
          Keep words comfortably above video descriptions, handles, and like buttons.
        </p>
        <p className="text-[11px] text-sky-300">
          Crisp two-line wrapping on every screen
        </p>
      </div>
    </div>
  );
}

/** SRT <-> WebVTT conversion & watermark-free visual for /tools heroes */
export function HeroToolsVisual() {
  return (
    <div className="space-y-2.5 text-white">
      <div className="flex items-center justify-between text-[11px] text-white/75">
        <span className="inline-flex items-center gap-1.5 text-sky-300">
          <Subtitles className="h-3.5 w-3.5" />
          Free Subtitle Tools
        </span>
        <span className="text-emerald-300">Free · No Watermark</span>
      </div>

      <div className="grid grid-cols-[1fr_auto_1fr] items-center gap-2 text-[11px]">
        <div className="rounded-[10px] border border-white/15 bg-black/65 p-2.5">
          <p className="text-[9px] text-white/55">SubRip</p>
          <p className="mt-0.5 font-medium text-white">.srt</p>
        </div>
        <span className="font-bold text-[#facc15]">→</span>
        <div className="rounded-[10px] border border-white/15 bg-black/65 p-2.5">
          <p className="text-[9px] text-emerald-300">WebVTT</p>
          <p className="mt-0.5 font-medium text-[#facc15]">.vtt</p>
        </div>
      </div>

      <p className="text-[11px] text-white/75">
        Convert, edit, shift, or merge subtitle files instantly inside your browser.
      </p>
    </div>
  );
}

/** Gradient feature/category banner */
export function GradientVisualBanner({
  eyebrow,
  title,
  description,
  image = "/asserts/card-indigo.jpg",
  ctaLabel,
  ctaHref,
  bullets,
}: {
  eyebrow: string;
  title: string;
  description: string;
  image?: string;
  ctaLabel: string;
  ctaHref: string;
  bullets?: readonly string[];
}) {
  return (
    <section className="relative isolate overflow-hidden rounded-[24px] bg-[#0b0b0e] p-6 text-white sm:rounded-[32px] sm:p-10">
      <div aria-hidden="true" className="grain absolute inset-0 -z-10">
        <img src={image} alt="" className="h-full w-full object-cover opacity-80" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#041d56]/80 via-[#0b0b0e]/60 to-[#0b0b0e]/85" />
      </div>

      <div className="grid items-center gap-6 lg:grid-cols-[1.2fr_0.8fr]">
        <div>
          <p className="inline-flex rounded-full bg-white/15 px-3 py-1 text-[11px] font-semibold uppercase tracking-wider text-white/90">
            {eyebrow}
          </p>
          <h2 className="heading mt-3 text-[clamp(1.5rem,3vw,2.4rem)] leading-[1.06] tracking-[-0.035em] text-white">
            {title}
          </h2>
          <p className="mt-2.5 max-w-2xl text-[15px] leading-relaxed text-white/85">
            {description}
          </p>
          <Link
            href={ctaHref}
            className="mt-5 inline-flex h-[44px] items-center gap-2 rounded-[14px] bg-white px-5 text-[14px] font-medium text-[#0b0b0b] transition-colors hover:bg-white/90"
          >
            {ctaLabel}
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {bullets && bullets.length > 0 && (
          <ul className="space-y-2.5 rounded-[20px] border border-white/20 bg-black/45 p-5 text-[14px] text-white/90 backdrop-blur-lg">
            {bullets.map((b) => (
              <li key={b} className="flex items-start gap-2.5">
                <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#facc15]" />
                <span>{b}</span>
              </li>
            ))}
          </ul>
        )}
      </div>
    </section>
  );
}
