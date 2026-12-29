"use client";

import React, { useEffect, useState } from "react";
import { CheckCircle2 } from "lucide-react";

const CONSENT_KEY = "kaptions_cookie_consent_v1";

export function CookiePreferences() {
  const [savedNotice, setSavedNotice] = useState(false);

  useEffect(() => {
    try {
      const raw = window.localStorage.getItem(CONSENT_KEY);
      if (raw) JSON.parse(raw);
    } catch {
      // ignore invalid JSON
    }
  }, []);

  const handleSave = () => {
    try {
      window.localStorage.setItem(
        CONSENT_KEY,
        JSON.stringify({
          essential: true,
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
        Browser Storage Only
      </h2>
      <p className="mt-2 text-[14px] text-[var(--color-fg-muted)]">
        Kaptions.in does not use tracking cookies, advertising cookies, or cloud
        accounts. Only local browser storage is used on your device to remember
        your theme, favorite caption looks, and saved project drafts.
      </p>

      <div className="mt-5 space-y-4">
        <div className="flex items-center justify-between rounded-[16px] border border-[var(--color-line)] bg-[var(--color-bg)] p-4">
          <div>
            <p className="font-semibold text-[var(--color-fg)]">
              Local Browser Storage
            </p>
            <p className="text-[13px] text-[var(--color-fg-muted)]">
              Stores your theme preference, saved caption drafts, and custom
              looks directly in your browser. Nothing leaves your device.
            </p>
          </div>
          <span className="rounded-full bg-emerald-500/15 px-3 py-1 text-[12px] font-semibold text-emerald-600">
            Browser Only
          </span>
        </div>
      </div>

      <div className="mt-5 flex flex-wrap items-center gap-3">
        <button
          type="button"
          onClick={handleSave}
          data-testid="save-cookie-preferences"
          className="rounded-[12px] bg-[#0568fd] px-4 py-2 text-[14px] font-medium text-white hover:opacity-90"
        >
          Confirm browser-only setting
        </button>
        {savedNotice && (
          <span className="inline-flex items-center gap-1.5 text-[13px] text-emerald-600">
            <CheckCircle2 className="h-4 w-4" />
            Confirmed in browser
          </span>
        )}
      </div>
    </section>
  );
}
