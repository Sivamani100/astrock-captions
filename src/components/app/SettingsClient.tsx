"use client";

import React, { useState } from "react";
import Link from "next/link";
import { CheckCircle2 } from "lucide-react";
import { LANGUAGE_OPTIONS, MODE_OPTIONS } from "@/config/limits";
import { createClient } from "@/lib/supabase/client";

type Props = {
  userId: string;
  email: string;
  initialDisplayName: string;
  initialLanguage: string;
  initialMode: string;
  initialMarketingOptIn: boolean;
  initialNotificationsOptIn: boolean;
  providers: string[];
};

export function SettingsClient(props: Props) {
  const [displayName, setDisplayName] = useState(props.initialDisplayName);
  const [language, setLanguage] = useState(props.initialLanguage);
  const [mode, setMode] = useState(props.initialMode);
  const [marketingOptIn, setMarketingOptIn] = useState(props.initialMarketingOptIn);
  const [notificationsOptIn, setNotificationsOptIn] = useState(props.initialNotificationsOptIn);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setSaved(false);
    setError(null);
    const supabase = createClient();
    const { error: upErr } = await supabase
      .from("profiles")
      .update({
        display_name: displayName.trim() || null,
        default_language: language,
        default_mode: mode,
        email_marketing_opt_in: marketingOptIn,
        product_notifications_opt_in: notificationsOptIn,
      })
      .eq("id", props.userId);
    setSaving(false);
    if (upErr) {
      setError(upErr.message);
    } else {
      setSaved(true);
    }
  };

  return (
    <div className="space-y-8">
      <form
        onSubmit={handleSave}
        className="space-y-5 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8"
      >
        <h2 className="heading text-[22px] text-[var(--color-fg)]">
          Profile, Defaults &amp; Notification Preferences
        </h2>

        <div className="grid gap-4 sm:grid-cols-2">
          <label className="flex flex-col gap-1.5 text-[13px]">
            <span className="font-medium text-[var(--color-fg)]">Email (Auth)</span>
            <input
              type="text"
              disabled
              value={props.email}
              className="rounded-[12px] border border-[var(--color-line)] bg-[var(--color-bg-subtle)] px-3.5 py-2.5 text-[var(--color-fg-muted)]"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-[13px]">
            <span className="font-medium text-[var(--color-fg)]">Display Name</span>
            <input
              type="text"
              value={displayName}
              onChange={(e) => setDisplayName(e.target.value)}
              className="rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3.5 py-2.5 text-[var(--color-fg)]"
            />
          </label>

          <label className="flex flex-col gap-1.5 text-[13px]">
            <span className="font-medium text-[var(--color-fg)]">Default Language</span>
            <select
              value={language}
              onChange={(e) => setLanguage(e.target.value)}
              className="rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3.5 py-2.5 text-[var(--color-fg)]"
            >
              {LANGUAGE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>

          <label className="flex flex-col gap-1.5 text-[13px]">
            <span className="font-medium text-[var(--color-fg)]">Default Script Mode</span>
            <select
              value={mode}
              onChange={(e) => setMode(e.target.value)}
              className="rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3.5 py-2.5 text-[var(--color-fg)]"
            >
              {MODE_OPTIONS.map((o) => (
                <option key={o.value} value={o.value}>
                  {o.label}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="space-y-3 border-t border-[var(--color-line)] pt-4 text-[14px]">
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={notificationsOptIn}
              onChange={(e) => setNotificationsOptIn(e.target.checked)}
              className="h-4 w-4 accent-[#0568fd]"
            />
            <span className="text-[var(--color-fg)]">
              Receive critical billing, processing, and account security emails
            </span>
          </label>
          <label className="flex items-center gap-3">
            <input
              type="checkbox"
              checked={marketingOptIn}
              onChange={(e) => setMarketingOptIn(e.target.checked)}
              className="h-4 w-4 accent-[#0568fd]"
            />
            <span className="text-[var(--color-fg)]">
              Receive product release notes and language guides (opt-in)
            </span>
          </label>
        </div>

        {error && <p className="text-[13px] text-red-500">{error}</p>}
        <div className="flex flex-wrap items-center gap-3">
          <button
            type="submit"
            disabled={saving}
            className="rounded-[12px] bg-[#0568fd] px-5 py-2.5 text-[14px] font-medium text-white hover:opacity-90"
          >
            {saving ? "Saving..." : "Save settings to Supabase"}
          </button>
          {saved && (
            <span className="inline-flex items-center gap-1.5 text-[13px] text-emerald-600">
              <CheckCircle2 className="h-4 w-4" />
              Saved to profiles table
            </span>
          )}
        </div>
      </form>

      <div className="grid gap-4 md:grid-cols-2">
        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
          <h3 className="heading text-[19px] text-[var(--color-fg)]">
            Connected Accounts &amp; Security
          </h3>
          <p className="mt-2 text-[14px] text-[var(--color-fg-muted)]">
            Active Auth Providers:{" "}
            <strong className="text-[var(--color-fg)]">
              {props.providers.length > 0 ? props.providers.join(", ") : "email"}
            </strong>
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-[13px]">
            <Link href="/reset-password" className="text-[var(--color-accent)] underline">
              Change Password
            </Link>
            <form action="/auth/signout" method="post">
              <button type="submit" className="text-[var(--color-accent)] underline">
                Log out everywhere cleanly
              </button>
            </form>
          </div>
        </section>

        <section className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6">
          <h3 className="heading text-[19px] text-[var(--color-fg)]">
            Your Data Rights (DPDP / GDPR)
          </h3>
          <p className="mt-2 text-[14px] text-[var(--color-fg-muted)]">
            Download a JSON archive of your projects/usage or permanently erase your account.
          </p>
          <div className="mt-4 flex flex-wrap gap-3 text-[13px]">
            <Link
              href="/app/data-export"
              className="rounded-[10px] border border-[var(--color-line-strong)] px-3.5 py-2 font-medium text-[var(--color-fg)]"
            >
              Export Account JSON
            </Link>
            <Link
              href="/app/delete-account"
              className="rounded-[10px] border border-red-500/40 px-3.5 py-2 font-medium text-red-500"
            >
              Delete Account
            </Link>
          </div>
        </section>
      </div>
    </div>
  );
}
