"use client";

import React, { useEffect, useState } from "react";
import { HERO_SECONDS_SEQUENCE } from "@/content/languages";

const INTERVAL_MS = 1650;

/**
 * Cycles ONLY the "Seconds" word in the hero headline:
 * English -> Telugu -> English -> Hindi -> English -> Tamil -> ... across all 23 Sarvam languages,
 * giving each language its own luminous accent color.
 */
export function AnimatedHeroSeconds() {
  const [step, setStep] = useState(0);

  useEffect(() => {
    if (HERO_SECONDS_SEQUENCE.length <= 1) return;
    const reduced =
      typeof window !== "undefined" &&
      typeof window.matchMedia === "function" &&
      window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    if (reduced) return;

    const timer = window.setInterval(() => {
      setStep((prev) => (prev + 1) % HERO_SECONDS_SEQUENCE.length);
    }, INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, []);

  const current = HERO_SECONDS_SEQUENCE[step] ?? HERO_SECONDS_SEQUENCE[0]!;

  return (
    <span
      key={`${step}-${current.slug}`}
      data-testid="animated-hero-seconds"
      data-lang={current.slug}
      title={`${current.name} (${current.nativeName})`}
      style={{
        color: current.color,
        fontFamily: "var(--font-heading), var(--font-caption)",
        textShadow: "0 2px 18px rgba(0, 0, 0, 0.28)",
      }}
      className="hero-seconds-word inline-block px-[0.04em] font-semibold"
    >
      {current.word}
    </span>
  );
}
