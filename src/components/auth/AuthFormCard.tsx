"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { Loader2, Mail } from "lucide-react";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

type AuthMode = "login" | "signup";

export function AuthFormCard({
  mode,
  nextPath = "/app",
}: {
  mode: AuthMode;
  nextPath?: string;
}) {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [fullName, setFullName] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured()) {
      setError("Supabase environment variables are missing.");
      return;
    }
    setLoading(true);
    setError(null);
    setNotice(null);

    try {
      const supabase = createClient();
      const origin = window.location.origin;

      if (mode === "signup") {
        const { data, error: signUpError } = await supabase.auth.signUp({
          email,
          password,
          options: {
            emailRedirectTo: `${origin}/auth/confirm?next=/onboarding`,
            data: {
              full_name: fullName.trim() || email.split("@")[0],
            },
          },
        });
        if (signUpError) {
          setError(signUpError.message);
        } else if (data.session) {
          router.push("/onboarding");
          router.refresh();
        } else {
          setNotice(
            "Verification email dispatched! Click the link in your inbox (check spam) or continue to /verify-email."
          );
        }
      } else {
        const { error: signInError } = await supabase.auth.signInWithPassword({
          email,
          password,
        });
        if (signInError) {
          setError(signInError.message);
        } else {
          router.push(nextPath.startsWith("/") ? nextPath : "/app");
          router.refresh();
        }
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Authentication failed.");
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleOAuth = async () => {
    if (!isSupabaseConfigured()) {
      setError("Supabase not configured.");
      return;
    }
    setError(null);
    const supabase = createClient();
    const { error: oauthErr } = await supabase.auth.signInWithOAuth({
      provider: "google",
      options: {
        redirectTo: `${window.location.origin}/auth/callback?next=${encodeURIComponent(
          nextPath.startsWith("/") ? nextPath : "/app"
        )}`,
      },
    });
    if (oauthErr) {
      setError(
        `Google sign-in unavailable right now (${oauthErr.message}). Enable Google provider in Supabase Dashboard → Authentication → Providers.`
      );
    }
  };

  return (
    <div className="max-w-lg space-y-5 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8">
      <button
        type="button"
        onClick={() => void handleGoogleOAuth()}
        className="flex h-[46px] w-full items-center justify-center gap-2 rounded-[14px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-4 text-[14px] font-medium text-[var(--color-fg)] hover:bg-[var(--color-card-hover)]"
      >
        <Mail className="h-4 w-4 text-[var(--color-accent)]" />
        Continue with Google (OAuth)
      </button>

      <div className="flex items-center gap-3 text-[12px] text-[var(--color-fg-subtle)]">
        <span className="h-px flex-1 bg-[var(--color-line)]" />
        <span>or use email &amp; password</span>
        <span className="h-px flex-1 bg-[var(--color-line)]" />
      </div>

      <form onSubmit={handleSubmit} className="space-y-4" data-testid="auth-form">
        {mode === "signup" && (
          <label className="flex flex-col gap-1.5 text-[13px]">
            <span className="font-medium text-[var(--color-fg)]">Full name</span>
            <input
              type="text"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              placeholder="Siva Kumar"
              className="rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3.5 py-2.5 text-[14px] text-[var(--color-fg)] focus:border-[var(--color-accent)] focus:outline-none"
            />
          </label>
        )}

        <label className="flex flex-col gap-1.5 text-[13px]">
          <span className="font-medium text-[var(--color-fg)]">Email address</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@domain.com"
            data-testid="auth-email-input"
            className="rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3.5 py-2.5 text-[14px] text-[var(--color-fg)] focus:border-[var(--color-accent)] focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-[13px]">
          <span className="font-medium text-[var(--color-fg)]">Password</span>
          <input
            type="password"
            required
            minLength={6}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Minimum 6 characters"
            data-testid="auth-password-input"
            className="rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3.5 py-2.5 text-[14px] text-[var(--color-fg)] focus:border-[var(--color-accent)] focus:outline-none"
          />
        </label>

        {error && (
          <p role="alert" className="text-[13px] text-red-500">
            {error}
          </p>
        )}
        {notice && (
          <p role="status" className="rounded-[12px] border border-emerald-500/40 bg-emerald-500/10 p-3 text-[13px] text-emerald-700">
            {notice}
          </p>
        )}

        <button
          type="submit"
          disabled={loading}
          data-testid="auth-submit-button"
          className="inline-flex h-[46px] w-full items-center justify-center gap-2 rounded-[14px] bg-[#0568fd] px-5 text-[15px] font-medium text-white hover:opacity-90 disabled:opacity-50"
        >
          {loading ? (
            <>
              <Loader2 className="h-4 w-4 animate-spin" />
              {mode === "signup" ? "Creating account..." : "Signing in..."}
            </>
          ) : mode === "signup" ? (
            "Create Supabase account"
          ) : (
            "Log in"
          )}
        </button>
      </form>

      <div className="flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-line)] pt-4 text-[13px] text-[var(--color-fg-muted)]">
        {mode === "login" ? (
          <>
            <Link href="/forgot-password" className="text-[var(--color-accent)] underline">
              Forgot password?
            </Link>
            <span>
              No account yet?{" "}
              <Link href="/signup" className="text-[var(--color-accent)] underline">
                Sign up
              </Link>
            </span>
          </>
        ) : (
          <span>
            Already registered?{" "}
            <Link href="/login" className="text-[var(--color-accent)] underline">
              Log in
            </Link>
          </span>
        )}
      </div>
    </div>
  );
}
