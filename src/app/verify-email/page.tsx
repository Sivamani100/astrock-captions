"use client";

import React, { useState } from "react";
import Link from "next/link";
import { MailCheck } from "lucide-react";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function VerifyEmailPage() {
  const [email, setEmail] = useState("");
  const [status, setStatus] = useState<string | null>(null);

  const handleResend = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured()) return;
    const supabase = createClient();
    const { error } = await supabase.auth.resend({
      type: "signup",
      email,
      options: { emailRedirectTo: `${window.location.origin}/auth/confirm?next=/onboarding` },
    });
    setStatus(
      error
        ? error.message
        : "Verification email re-sent. Check your inbox and spam folder."
    );
  };

  return (
    <PublicPageShell
      eyebrow="Email Verification"
      title="Check Your Inbox."
      description="Open the confirmation link sent by Supabase Auth to activate your account."
    >
      <div className="max-w-lg space-y-5 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
        <MailCheck className="h-8 w-8 text-[var(--color-accent)]" />
        <p className="text-[14px] text-[var(--color-fg-muted)]">
          Didn&apos;t see the email? Enter your address to resend confirmation:
        </p>
        <form onSubmit={handleResend} className="space-y-3">
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@domain.com"
            className="w-full rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3.5 py-2.5 text-[14px] text-[var(--color-fg)]"
          />
          <button
            type="submit"
            className="rounded-[12px] bg-[#0568fd] px-4 py-2 text-[14px] font-medium text-white hover:opacity-90"
          >
            Resend verification link
          </button>
        </form>
        {status && <p className="text-[13px] text-[var(--color-fg-muted)]">{status}</p>}
        <Link href="/login" className="inline-block text-[13px] text-[var(--color-accent)] underline">
          Return to Log in →
        </Link>
      </div>
    </PublicPageShell>
  );
}
