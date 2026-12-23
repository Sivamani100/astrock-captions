"use client";

import React, { useEffect, useRef, useState } from "react";
import { ChevronDown } from "lucide-react";
import { AccountHubModal } from "@/components/studio/AccountHubModal";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export type AccountSnapshot = {
  authenticated: boolean;
  displayName: string;
  email: string | null;
  avatarUrl: string | null;
  planName: string;
  planId: string;
  remainingSeconds: number | null;
  limitSeconds: number | null;
  isAdmin?: boolean;
};

const DEFAULT_SNAPSHOT: AccountSnapshot = {
  authenticated: false,
  displayName: "Guest Creator",
  email: null,
  avatarUrl: null,
  planName: "Free",
  planId: "browser-free",
  remainingSeconds: null,
  limitSeconds: null,
  isAdmin: false,
};

export function StudioAccountMenu({
  initialAccount,
  onAccountLoaded,
  onSwitchToProjects,
  isDark = true,
}: {
  initialAccount?: AccountSnapshot | null;
  onAccountLoaded?: (snapshot: AccountSnapshot) => void;
  onSwitchToProjects?: () => void;
  isDark?: boolean;
}) {
  const [account, setAccount] = useState<AccountSnapshot>(
    initialAccount ?? DEFAULT_SNAPSHOT
  );
  const [modalOpen, setModalOpen] = useState(false);
  const onLoadedRef = useRef(onAccountLoaded);
  onLoadedRef.current = onAccountLoaded;

  useEffect(() => {
    if (initialAccount) {
      onLoadedRef.current?.(initialAccount);
    }
    if (!isSupabaseConfigured()) return;

    let cancelled = false;
    const loadAccount = async () => {
      try {
        const supabase = createClient();
        const { data: userRes } = await supabase.auth.getUser();
        const user = userRes.user;
        if (!user) {
          if (!cancelled) {
            setAccount(DEFAULT_SNAPSHOT);
            onLoadedRef.current?.(DEFAULT_SNAPSHOT);
          }
          return;
        }

        const [{ data: profile }, { data: sub }, { data: ledger }] =
          await Promise.all([
            supabase
              .from("profiles")
              .select("display_name, avatar_url, email, bonus_seconds")
              .eq("id", user.id)
              .maybeSingle(),
            supabase
              .from("subscriptions")
              .select("plan_id, status")
              .eq("user_id", user.id)
              .order("created_at", { ascending: false })
              .limit(1)
              .maybeSingle(),
            supabase
              .from("usage_ledger")
              .select("delta_seconds")
              .eq("user_id", user.id),
          ]);

        const planId = sub?.plan_id ?? "browser-free";
        const { data: planRow } = await supabase
          .from("plans")
          .select("name, monthly_seconds_limit")
          .eq("id", planId)
          .maybeSingle();

        const meta = (user.user_metadata ?? {}) as Record<string, unknown>;
        const rawName =
          profile?.display_name ||
          (typeof meta.full_name === "string" ? meta.full_name : "") ||
          (typeof meta.name === "string" ? meta.name : "") ||
          user.email?.split("@")[0] ||
          "Creator";

        const rawAvatar =
          profile?.avatar_url ||
          (typeof meta.avatar_url === "string" ? meta.avatar_url : null) ||
          (typeof meta.picture === "string" ? meta.picture : null);

        const baseLimit = planRow?.monthly_seconds_limit ?? 120;
        const bonusSeconds = Math.max(0, Number(profile?.bonus_seconds ?? 0));
        const limitSeconds = baseLimit + bonusSeconds;
        const usedSeconds = (ledger ?? []).reduce(
          (sum, row) => sum + Math.max(0, row.delta_seconds ?? 0),
          0
        );
        const remainingSeconds = Math.max(0, limitSeconds - usedSeconds);

        const next: AccountSnapshot = {
          authenticated: true,
          displayName: rawName,
          email: profile?.email ?? user.email ?? null,
          avatarUrl: rawAvatar,
          planName:
            planRow?.name === "Browser Studio" ? "Free" : (planRow?.name ?? "Free"),
          planId,
          remainingSeconds,
          limitSeconds,
          isAdmin: user.app_metadata?.role === "admin",
        };

        if (!cancelled) {
          setAccount(next);
          onLoadedRef.current?.(next);
        }
      } catch {
        // Leave fallback guest snapshot gracefully
      }
    };

    void loadAccount();
    return () => {
      cancelled = true;
    };
  }, [initialAccount]);

  const handleAccountUpdated = (patch: Partial<AccountSnapshot>) => {
    setAccount((prev) => {
      const updated = { ...prev, ...patch };
      onLoadedRef.current?.(updated);
      return updated;
    });
  };

  const initials =
    account.displayName
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("") || "KC";

  return (
    <>
      <button
        type="button"
        onClick={() => setModalOpen(true)}
        data-testid="studio-account-trigger"
        className={`flex items-center gap-2 rounded-full border py-1 pl-1 pr-2.5 text-left transition-colors ${
          isDark
            ? "border-white/15 bg-white/[0.06] text-white hover:bg-white/[0.12]"
            : "border-black/10 bg-[#dfeaff]/65 text-[#0b0b0b] hover:bg-[#dfeaff]"
        }`}
      >
        {account.avatarUrl ? (
          <img
            src={account.avatarUrl}
            alt={account.displayName}
            referrerPolicy="no-referrer"
            className="h-7 w-7 rounded-full object-cover ring-1 ring-black/10"
          />
        ) : (
          <span className="flex h-7 w-7 items-center justify-center rounded-full bg-[#0568fd] text-[11px] font-bold text-white">
            {initials}
          </span>
        )}
        <span className="hidden max-w-[130px] truncate text-[12.5px] font-medium sm:inline">
          {account.displayName}
        </span>
        <ChevronDown className="h-3.5 w-3.5 opacity-65" />
      </button>

      <AccountHubModal
        open={modalOpen}
        onClose={() => setModalOpen(false)}
        account={account}
        onAccountUpdated={handleAccountUpdated}
        onSwitchToProjects={onSwitchToProjects}
        isDark={isDark}
      />
    </>
  );
}
