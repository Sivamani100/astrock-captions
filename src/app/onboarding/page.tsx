"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { LANGUAGE_OPTIONS, MODE_OPTIONS } from "@/config/limits";
import { SITE_CONFIG } from "@/config/site";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function OnboardingPage() {
  const router = useRouter();
  const [language, setLanguage] = useState("unknown");
  const [mode, setMode] = useState("translit");
  const [saving, setSaving] = useState(false);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    try {
      if (isSupabaseConfigured()) {
        const supabase = createClient();
        const { data } = await supabase.auth.getUser();
        if (data.user) {
          await supabase
            .from("profiles")
            .update({
              default_language: language,
              default_mode: mode,
              onboarding_completed_at: new Date().toISOString(),
            })
            .eq("id", data.user.id);
        }
      }
      router.push("/studio");
    } finally {
      setSaving(false);
    }
  };

  return (
    <PublicPageShell
      eyebrow="First-Project Walkthrough"
      title={`Welcome to ${SITE_CONFIG.productName}.`}
      description="Pick your default language & caption script mode, saved straight to your Supabase profile."
    >
      <form
        onSubmit={handleSave}
        className="max-w-xl space-y-5 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8"
      >
        <label className="flex flex-col gap-1.5 text-[14px]">
          <span className="font-medium text-[var(--color-fg)]">Primary Video Language</span>
          <select
            value={language}
            onChange={(e) => setLanguage(e.target.value)}
            className="rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3.5 py-2.5 text-[var(--color-fg)]"
          >
            {LANGUAGE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label} ({o.value})
              </option>
            ))}
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-[14px]">
          <span className="font-medium text-[var(--color-fg)]">Preferred Caption Script</span>
          <select
            value={mode}
            onChange={(e) => setMode(e.target.value)}
            className="rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3.5 py-2.5 text-[var(--color-fg)]"
          >
            {MODE_OPTIONS.map((o) => (
              <option key={o.value} value={o.value}>
                {o.label} — {o.description}
              </option>
            ))}
          </select>
        </label>

        <button
          type="submit"
          disabled={saving}
          className="h-[46px] rounded-[14px] bg-[#0568fd] px-6 text-[15px] font-medium text-white hover:opacity-90"
        >
          {saving ? "Saving..." : "Save Defaults & Open Studio →"}
        </button>
      </form>
    </PublicPageShell>
  );
}
