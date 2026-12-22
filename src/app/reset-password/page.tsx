"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { PublicPageShell } from "@/components/site/PublicPageShell";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured()) return;
    setError(null);
    const supabase = createClient();
    const { error: updateErr } = await supabase.auth.updateUser({ password });
    if (updateErr) {
      setError(updateErr.message);
    } else {
      setDone(true);
      setTimeout(() => router.push("/app"), 1200);
    }
  };

  return (
    <PublicPageShell
      eyebrow="Security"
      title="Set a New Password"
      description="Choose a strong new password (minimum 6 characters)."
    >
      <form
        onSubmit={handleSubmit}
        className="max-w-lg space-y-4 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8"
      >
        <label className="flex flex-col gap-1.5 text-[13px]">
          <span className="font-medium text-[var(--color-fg)]">New password</span>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            className="rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3.5 py-2.5 text-[14px] text-[var(--color-fg)]"
          />
        </label>

        {error && <p className="text-[13px] text-red-500">{error}</p>}
        {done && <p className="text-[13px] text-emerald-600">Password updated. Redirecting to /app...</p>}

        <button
          type="submit"
          className="rounded-[12px] bg-[#0568fd] px-5 py-2.5 text-[14px] font-medium text-white hover:opacity-90"
        >
          Update password
        </button>
      </form>
    </PublicPageShell>
  );
}
