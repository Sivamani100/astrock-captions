"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";

const CONSENT_KEY = "captio_cookie_consent_v1";

export function CookiePreferences() {
  const [analyticsEnabled, setAnalyticsEnabled] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CONSENT_KEY);
      if (!raw) return;
      const parsed = JSON.parse(raw) as { analytics?: boolean };
      if (typeof parsed.analytics === "boolean") {
        setAnalyticsEnabled(parsed.analytics);
      }
    } catch {
      // ignore invalid JSON
    }
  }, []);

  const handleSave = (nextAnalytics: boolean) => {
    setAnalyticsEnabled(nextAnalytics);
    try {
      window.localStorage.setItem(
        CONSENT_KEY,
        JSON.stringify({
          essential: true,
          analytics: nextAnalytics,
          updatedAt: new Date().toISOString(),
        })
      );
      setSavedNotice(true);
    } catch {
      setSavedNotice(false);
    }
  };

  return (
    <section
      aria-labelledby="cookie-controls-heading"
      className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8"
    >
      <h2
        id="cookie-controls-heading"
        className="heading text-[22px] text-[var(--color-fg)]"
      >
        Browser Storage &amp; Consent Controls
      </h2>
      <p className="mt-2 text-[14px] text-[var(--color-fg-muted)]">
        We currently do not set advertising or third-party tracking cookies.
        Only essential localStorage keys are written when you toggle theme,
        save drafts in Studio, or save your preference here.
      </p>

      <div className="mt-5 space-y-4">
        <div className="flex items-center justify-between rounded-[16px] border border-[var(--color-line)] bg-[var(--color-bg)] p-4">
          <div>
            <p className="font-semibold text-[var(--color-fg)]">
              Strictly Necessary Local Storage
            </p>
            <p className="text-[13px] text-[var(--color-fg-muted)]">
              Stores theme choice (`captio_theme`), local drafts (`captio_projects_v1`),
              and this consent record. Always active.
            </p>
          </div>
          <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-[12px] font-semibold text-emerald-600">
            Always On
          </span>
        </div>

        <label className="flex cursor-pointer items-center justify-between rounded-[16px] border border-[var(--color-line)] bg-[var(--color-bg)] p-4">
          <div>
            <p className="font-semibold text-[var(--color-fg)]">
              Optional Product Analytics (Future)
            </p>
            <p className="text-[13px] text-[var(--color-fg-muted)]">
              No analytics scripts are loaded today. Opting out guarantees none run when enabled later.
            </p>
          </div>
          <input
            type="checkbox"
            checked={analyticsEnabled}
            onChange={(e) => handleSave(e.target.checked)}
            className="h-5 w-5 accent-[#0568fd]"
          />
        </label>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={() => handleSave(analyticsEnabled)}
          data-testid="save-cookie-preferences"
          className="rounded-[12px] bg-[#0568fd] px-4 py-2 text-[14px] font-medium text-white hover:opacity-90"
        >
          Save preference
        </button>
        {savedNotice && (
          <span className="inline-flex items-center gap-1.5 text-[13px] text-emerald-600">
            <CheckCircle2 className="h-4 w-4" />
            Preference saved in browser
          </span>
        )}
      </div>
    </section>
  );
}
