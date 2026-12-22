"use client";

import React, { useState } from "react";
import Link from "next/link";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured()) return;
    setMessage(null);
    setError(null);
    const supabase = createClient();
    const { error: resetErr } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/auth/confirm?type=recovery&next=/reset-password`,
    });
    if (resetErr) {
      setError(resetErr.message);
    } else {
      setMessage("If that email exists in Supabase Auth, a password reset link is on the way.");
    }
  };

  return (
    <PublicPageShell
      eyebrow="Password Recovery"
      title="Forgot Password"
      description="Enter your account email and Supabase Auth will send a recovery link."
    >
      <form
        onSubmit={handleSubmit}
        className="max-w-lg space-y-4 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8"
      >
        <label className="flex flex-col gap-1.5 text-[13px]">
          <span className="font-medium text-[var(--color-fg)]">Account Email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@domain.com"
            className="rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3.5 py-2.5 text-[14px] text-[var(--color-fg)]"
          />
        </label>

        {error && <p className="text-[13px] text-red-500">{error}</p>}
        {message && <p className="text-[13px] text-emerald-600">{message}</p>}

        <button
          type="submit"
          className="rounded-[12px] bg-[#0568fd] px-5 py-2.5 text-[14px] font-medium text-white hover:opacity-90"
        >
          Send recovery email
        </button>

        <div className="pt-2 text-[13px]">
          <Link href="/login" className="text-[var(--color-accent)] underline">
            Back to Log in
          </Link>
        </div>
      </form>
    </PublicPageShell>
  );
}
