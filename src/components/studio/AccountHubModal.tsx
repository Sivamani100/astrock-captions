"use client";

import React, { useEffect, useState } from "react";
import { createPortal } from "react-dom";
import Link from "next/link";
import { useRouter } from "next/navigation";
import {
  AlertTriangle,
  ArrowRight,
  ArrowUpRight,
  CheckCircle2,
  CreditCard,
  Crown,
  Download,
  FolderKanban,
  Gauge,
  HelpCircle,
  Headphones,
  Loader2,
  LogOut,
  MonitorSmartphone,
  ShieldAlert,
  Sparkles,
  Trash2,
  X,
} from "lucide-react";
import { YoupiCheckoutButton } from "@/components/pricing/YoupiCheckoutButton";
import { LANGUAGE_OPTIONS, MODE_OPTIONS } from "@/config/limits";
import { BILLING_NOTES, PLAN_TIERS, TOPUP_PACK } from "@/config/plans";
import { FAQ_ITEMS } from "@/content/faq";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { useProjectsStore } from "@/store/projectsStore";
import type { AccountSnapshot } from "@/components/studio/StudioAccountMenu";

export type AccountModalTab =
  | "plan"
  | "usage"
  | "devices"
  | "payments"
  | "support"
  | "help"
  | "delete";

type UsageJobRow = {
  id: number;
  chunk_index: number;
  audio_seconds: number;
  language_code: string;
  mode: string;
  is_mock: boolean;
  status: string;
  created_at: string;
};

type TicketRow = {
  reference_id: string;
  topic: string;
  status: string;
  message: string;
  created_at: string;
};

type InvoiceRow = {
  id: number;
  invoice_number: string;
  currency: string;
  total: number;
  tax_amount: number;
  issued_at: string;
};

export function AccountHubModal({
  open,
  onClose,
  account,
  onAccountUpdated,
  onSwitchToProjects,
  isDark = false,
}: {
  open: boolean;
  onClose: () => void;
  account: AccountSnapshot;
  onAccountUpdated?: (patch: Partial<AccountSnapshot>) => void;
  onSwitchToProjects?: () => void;
  isDark?: boolean;
}) {
  const router = useRouter();
  const clearLocalProjects = useProjectsStore((s) => s.clearAll);

  const [activeTab, setActiveTab] = useState<AccountModalTab>("plan");
  const [loadingData, setLoadingData] = useState(false);

  // Usage state
  const [usedSeconds, setUsedSeconds] = useState<number>(0);
  const [limitSeconds, setLimitSeconds] = useState<number>(account.limitSeconds ?? 1800);
  const [jobs, setJobs] = useState<UsageJobRow[]>([]);

  // Profile / Devices state
  const [displayName, setDisplayName] = useState(account.displayName);
  const [defaultLang, setDefaultLang] = useState("unknown");
  const [defaultMode, setDefaultMode] = useState("translit");
  const [marketingOptIn, setMarketingOptIn] = useState(false);
  const [providers, setProviders] = useState<string[]>(["email"]);
  const [lastSignInAt, setLastSignInAt] = useState<string | null>(null);
  const [savingProfile, setSavingProfile] = useState(false);
  const [revokingOthers, setRevokingOthers] = useState(false);
  const [deviceNotice, setDeviceNotice] = useState<string | null>(null);

  // Invoices & Subscription cancel state
  const [invoices, setInvoices] = useState<InvoiceRow[]>([]);
  const [cancellingPlan, setCancellingPlan] = useState(false);
  const [planNotice, setPlanNotice] = useState<string | null>(null);
  const [checkoutErr, setCheckoutErr] = useState<string | null>(null);

  // Support state
  const [ticketName, setTicketName] = useState(account.displayName);
  const [ticketEmail, setTicketEmail] = useState(account.email ?? "");
  const [ticketTopic, setTicketTopic] = useState<"support" | "billing" | "bug" | "feature">("support");
  const [ticketMsg, setTicketMsg] = useState("");
  const [sendingTicket, setSendingTicket] = useState(false);
  const [ticketStatus, setTicketStatus] = useState<string | null>(null);
  const [tickets, setTickets] = useState<TicketRow[]>([]);

  // Delete confirmation state
  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [deleting, setDeleting] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    setDisplayName(account.displayName);
    setTicketName(account.displayName);
    if (account.email) setTicketEmail(account.email);
  }, [account.displayName, account.email]);

  // Fetch live Postgres details whenever modal opens while authenticated
  useEffect(() => {
    if (!open || !isSupabaseConfigured()) return;
    let cancelled = false;

    const loadDetails = async () => {
      setLoadingData(true);
      try {
        const supabase = createClient();
        const { data: userRes } = await supabase.auth.getUser();
        const user = userRes.user;
        if (!user || cancelled) {
          setLoadingData(false);
          return;
        }

        const provs = user.identities?.map((i) => i.provider) ?? ["email"];
        setProviders(provs);
        setLastSignInAt(user.last_sign_in_at ?? null);

        const [profRes, ledgerRes, jobsRes, ticketsRes, invRes] = await Promise.all([
          supabase.from("profiles").select("*").eq("id", user.id).maybeSingle(),
          supabase.from("usage_ledger").select("delta_seconds").eq("user_id", user.id),
          supabase
            .from("transcription_jobs")
            .select("id, chunk_index, audio_seconds, language_code, mode, is_mock, status, created_at")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })
            .limit(12),
          supabase
            .from("support_tickets")
            .select("reference_id, topic, status, message, created_at")
            .eq("user_id", user.id)
            .order("created_at", { ascending: false })
            .limit(10),
          supabase
            .from("invoices")
            .select("id, invoice_number, currency, total, tax_amount, issued_at")
            .eq("user_id", user.id)
            .order("issued_at", { ascending: false }),
        ]);

        if (cancelled) return;

        if (profRes.data) {
          setDisplayName(profRes.data.display_name || account.displayName);
          setDefaultLang(profRes.data.default_language || "unknown");
          setDefaultMode(profRes.data.default_mode || "translit");
          setMarketingOptIn(Boolean(profRes.data.email_marketing_opt_in));
        }

        const sumUsed = (ledgerRes.data ?? []).reduce(
          (s, row) => s + (row.delta_seconds ?? 0),
          0
        );
        setUsedSeconds(sumUsed);
        if (account.limitSeconds) setLimitSeconds(account.limitSeconds);
        setJobs(jobsRes.data ?? []);
        setTickets(ticketsRes.data ?? []);
        setInvoices(invRes.data ?? []);
      } catch {
        // Ignore transient network errors inside modal gracefully
      } finally {
        if (!cancelled) setLoadingData(false);
      }
    };

    void loadDetails();
    return () => {
      cancelled = true;
    };
  }, [open, account.displayName, account.limitSeconds]);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape") onClose();
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [open, onClose]);

  if (!open || typeof document === "undefined") return null;

  const initials =
    account.displayName
      .split(/\s+/)
      .slice(0, 2)
      .map((p) => p[0]?.toUpperCase() ?? "")
      .join("") || "KC";

  const remainingSeconds = Math.max(0, limitSeconds - usedSeconds);
  const usedPct = Math.min(100, Math.round((usedSeconds / Math.max(1, limitSeconds)) * 100));

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!isSupabaseConfigured() || !account.authenticated) return;
    setSavingProfile(true);
    setDeviceNotice(null);
    try {
      const supabase = createClient();
      const { data: userRes } = await supabase.auth.getUser();
      if (!userRes.user) {
        setDeviceNotice("Session expired — please log in again.");
        return;
      }
      const cleanedName = displayName.trim() || account.displayName;
      const { error } = await supabase
        .from("profiles")
        .update({
          display_name: cleanedName,
          default_language: defaultLang,
          default_mode: defaultMode,
          email_marketing_opt_in: marketingOptIn,
        })
        .eq("id", userRes.user.id);

      if (error) {
        setDeviceNotice(error.message);
      } else {
        onAccountUpdated?.({ displayName: cleanedName });
        setDeviceNotice("Profile preferences saved to Supabase Postgres.");
      }
    } finally {
      setSavingProfile(false);
    }
  };

  const handleRevokeOtherSessions = async () => {
    if (!isSupabaseConfigured() || !account.authenticated) return;
    setRevokingOthers(true);
    setDeviceNotice(null);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.signOut({ scope: "others" });
      setDeviceNotice(
        error
          ? error.message
          : "All other browser sessions signed out cleanly."
      );
    } finally {
      setRevokingOthers(false);
    }
  };

  const handleCancelRenewal = async () => {
    if (!isSupabaseConfigured() || !account.authenticated) return;
    setCancellingPlan(true);
    setPlanNotice(null);
    try {
      const supabase = createClient();
      const { data: userRes } = await supabase.auth.getUser();
      if (!userRes.user) return;
      const { error } = await supabase
        .from("subscriptions")
        .update({ cancel_at_period_end: true })
        .eq("user_id", userRes.user.id);
      setPlanNotice(
        error
          ? error.message
          : "Auto-renewal cancelled cleanly (`cancel_at_period_end = true`). Access stays active through period end."
      );
    } finally {
      setCancellingPlan(false);
    }
  };

  const handleSendTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    setSendingTicket(true);
    setTicketStatus(null);
    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name: ticketName.trim() || "KapnCut User",
          email: ticketEmail.trim(),
          topic: ticketTopic,
          message: ticketMsg.trim(),
        }),
      });
      const json = (await res.json()) as {
        ok?: boolean;
        referenceId?: string;
        error?: string;
      };
      if (!res.ok || !json.ok) {
        setTicketStatus(json.error ?? "Failed to send support ticket.");
        return;
      }
      const refId = json.referenceId ?? "REQ-SAVED";
      setTickets((prev) => [
        {
          reference_id: refId,
          topic: ticketTopic,
          status: "open",
          message: ticketMsg.trim(),
          created_at: new Date().toISOString(),
        },
        ...prev,
      ]);
      setTicketMsg("");
      setTicketStatus(`Submitted (${refId}) and saved in Supabase support_tickets.`);
    } catch {
      setTicketStatus("Network error while sending ticket.");
    } finally {
      setSendingTicket(false);
    }
  };

  const handleDeleteAccount = async (e: React.FormEvent) => {
    e.preventDefault();
    if (deleteConfirm.trim().toUpperCase() !== "DELETE") {
      setDeleteError("Type DELETE in capitals to confirm erasure.");
      return;
    }
    setDeleting(true);
    setDeleteError(null);
    try {
      const res = await fetch("/api/account/delete", { method: "POST" });
      const data = (await res.json()) as { ok?: boolean; error?: string };
      if (!res.ok || !data.ok) {
        setDeleteError(data.error ?? "Could not delete account.");
        return;
      }
      clearLocalProjects();
      onClose();
      router.push("/logout");
    } catch {
      setDeleteError("Network error while deleting account.");
    } finally {
      setDeleting(false);
    }
  };

  const NAV_ITEMS: ReadonlyArray<{
    id: AccountModalTab;
    label: string;
    Icon: React.ComponentType<{ className?: string }>;
  }> = [
    { id: "plan", label: "Manage plan", Icon: Crown },
    { id: "usage", label: "Usage", Icon: Gauge },
    { id: "devices", label: "Devices / Sessions", Icon: MonitorSmartphone },
    { id: "payments", label: "Payments", Icon: CreditCard },
    { id: "support", label: "Support", Icon: Headphones },
    { id: "help", label: "Help", Icon: HelpCircle },
  ];

  return createPortal(
    <div
      role="dialog"
      aria-modal="true"
      aria-label="Account hub"
      data-testid="account-hub-modal"
      className="fixed inset-0 z-50 flex items-center justify-center bg-black/55 p-3 backdrop-blur-md sm:p-5"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div
        className={`flex max-h-[90vh] w-full max-w-[780px] flex-col overflow-hidden rounded-[28px] border shadow-2xl ${
          isDark
            ? "border-white/12 bg-[#111315] text-zinc-100"
            : "border-black/10 bg-[#fcfcfc] text-[#0b0b0b]"
        }`}
      >
        {/* Top Modal Bar matching Concat Palette */}
        <header
          className={`flex items-center justify-between gap-3 border-b px-4 py-3.5 sm:px-6 ${
            isDark ? "border-white/10" : "border-black/8"
          }`}
        >
          <div className="flex min-w-0 items-center gap-3">
            {account.avatarUrl ? (
              <img
                src={account.avatarUrl}
                alt={account.displayName}
                referrerPolicy="no-referrer"
                className="h-10 w-10 shrink-0 rounded-full object-cover ring-1 ring-black/10"
              />
            ) : (
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[#0568fd] text-xs font-bold text-white">
                {initials}
              </span>
            )}
            <div className="min-w-0">
              <p className="truncate text-[14px] font-semibold">
                {account.displayName}
              </p>
              <p className={`truncate text-[12px] ${isDark ? "text-zinc-400" : "text-black/55"}`}>
                {account.email ?? "Local browser mode — sign in to sync cloud account"}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-2.5">
            <span
              className={`rounded-full border px-3 py-1 text-[11px] font-semibold ${
                isDark
                  ? "border-white/15 bg-white/[0.04] text-zinc-300"
                  : "border-[#0568fd]/25 bg-[#dfeaff] text-[#0568fd]"
              }`}
            >
              {account.planName}
            </span>
            <button
              type="button"
              onClick={onClose}
              aria-label="Close account modal"
              data-testid="close-account-modal"
              className={`flex h-8 w-8 items-center justify-center rounded-full ${
                isDark
                  ? "text-zinc-400 hover:bg-white/10 hover:text-white"
                  : "text-black/55 hover:bg-black/5 hover:text-[#0b0b0b]"
              }`}
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </header>

        {/* Responsive Split Body: Sidebar Nav + Tab Panel */}
        <div className="grid min-h-0 flex-1 overflow-y-auto md:grid-cols-[210px_minmax(0,1fr)]">
          {/* Left Navigation Column */}
          <aside
            className={`flex flex-col justify-between border-b p-3 md:border-r md:border-b-0 ${
              isDark
                ? "border-white/10 bg-[#0d0f11]"
                : "border-black/8 bg-[#f3f2ed]"
            }`}
          >
            <nav aria-label="Account sections" className="flex gap-1 overflow-x-auto md:flex-col">
              {NAV_ITEMS.map(({ id, label, Icon }) => {
                const active = activeTab === id;
                return (
                  <button
                    key={id}
                    type="button"
                    onClick={() => setActiveTab(id)}
                    data-testid={`account-tab-${id}`}
                    className={`flex shrink-0 items-center gap-2.5 rounded-xl px-3 py-2 text-[13px] font-medium transition-colors ${
                      active
                        ? isDark
                          ? "bg-[#0568fd]/20 text-sky-300"
                          : "bg-[#dfeaff] text-[#0568fd]"
                        : isDark
                          ? "text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100"
                          : "text-black/65 hover:bg-black/5 hover:text-[#0b0b0b]"
                    }`}
                  >
                    <Icon className="h-4 w-4 shrink-0" />
                    <span>{label}</span>
                  </button>
                );
              })}
            </nav>

            <div
              className={`mt-4 hidden border-t pt-3 md:flex md:flex-col md:gap-1 ${
                isDark ? "border-white/10" : "border-black/10"
              }`}
            >
              {account.isAdmin && (
                <Link
                  href="/admin"
                  onClick={onClose}
                  data-testid="account-admin-link"
                  className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] font-medium transition-colors ${
                    isDark
                      ? "bg-[#0568fd]/15 text-sky-300 hover:bg-[#0568fd]/25"
                      : "bg-[#dfeaff]/80 text-[#0568fd] hover:bg-[#dfeaff]"
                  }`}
                >
                  <ShieldAlert className="h-4 w-4 shrink-0" />
                  Admin Console
                </Link>
              )}

              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSwitchToProjects?.();
                }}
                className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] ${
                  isDark
                    ? "text-zinc-400 hover:bg-white/[0.05] hover:text-zinc-100"
                    : "text-black/65 hover:bg-black/5 hover:text-[#0b0b0b]"
                }`}
              >
                <FolderKanban className="h-4 w-4 shrink-0" />
                Projects
              </button>

              {account.authenticated ? (
                <>
                  <form action="/auth/signout" method="post">
                    <button
                      type="submit"
                      className={`flex w-full items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] ${
                        isDark
                          ? "text-zinc-400 hover:bg-white/[0.05] hover:text-white"
                          : "text-black/65 hover:bg-black/5 hover:text-[#0b0b0b]"
                      }`}
                    >
                      <LogOut className="h-4 w-4 shrink-0" />
                      Log out
                    </button>
                  </form>
                  <button
                    type="button"
                    onClick={() => setActiveTab("delete")}
                    data-testid="account-tab-delete"
                    className={`flex items-center gap-2.5 rounded-xl px-3 py-2 text-left text-[13px] transition-colors ${
                      activeTab === "delete"
                        ? "bg-red-500/15 text-red-500"
                        : "text-red-500/75 hover:bg-red-500/10 hover:text-red-600"
                    }`}
                  >
                    <Trash2 className="h-4 w-4 shrink-0" />
                    Delete account
                  </button>
                </>
              ) : (
                <Link
                  href="/login?next=/app"
                  onClick={onClose}
                  className="flex items-center gap-2.5 rounded-xl bg-[#0568fd] px-3 py-2 text-[13px] font-medium text-white hover:opacity-90"
                >
                  Log in / Sign up ↗
                </Link>
              )}
            </div>
          </aside>

          {/* Right Dynamic Tab Panel */}
          <div className="min-w-0 overflow-y-auto p-5 sm:p-6">
            {loadingData && (
              <div className={`mb-4 flex items-center gap-2 text-xs ${isDark ? "text-zinc-400" : "text-black/60"}`}>
                <Loader2 className="h-3.5 w-3.5 animate-spin text-[#0568fd]" />
                Syncing live Supabase account data...
              </div>
            )}

            {/* TAB 1: MANAGE PLAN */}
            {activeTab === "plan" && (
              <div className="space-y-4">
                <div className="grain relative isolate overflow-hidden rounded-2xl bg-[#0568fd] p-5 text-white">
                  <img
                    src="/asserts/hero-wave.jpg"
                    alt=""
                    className="absolute inset-0 -z-10 h-full w-full object-cover opacity-85"
                  />
                  <p className="font-mono text-[10.5px] uppercase tracking-[0.14em] text-white/80">
                    CURRENT PLAN
                  </p>
                  <div className="mt-2 flex items-center gap-2.5">
                    <Sparkles className="h-5 w-5 text-[#dfeaff]" strokeWidth={1.75} />
                    <h3 className="heading text-[24px] font-bold text-white">
                      {account.planName}
                    </h3>
                  </div>
                  <p className="mt-1.5 text-[12.5px] text-white/90">
                    Up to 500 MB &amp; 10 min per video · Zero watermark on .srt &amp; .vtt exports.
                  </p>
                </div>

                <div className="grid gap-3 sm:grid-cols-2">
                  {PLAN_TIERS.filter((t) => t.id !== "browser-free").map((tier) => (
                    <div
                      key={tier.id}
                      className={`flex flex-col justify-between rounded-xl border p-4 transition-colors ${
                        isDark
                          ? "border-white/10 bg-white/[0.03]"
                          : "border-black/8 bg-[#f3f2ed]"
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span
                          className={`text-[14px] font-semibold ${
                            tier.popular
                              ? "text-[#0568fd]"
                              : isDark
                                ? "text-zinc-200"
                                : "text-[#0b0b0b]"
                          }`}
                        >
                          {tier.name}
                        </span>
                        <span className="font-mono text-[11px] font-semibold opacity-80">
                          {tier.monthlyPriceInr}
                          {tier.priceSuffixMonthly}
                        </span>
                      </div>
                      <p className={`mt-1 text-[11.5px] ${isDark ? "text-zinc-400" : "text-black/60"}`}>
                        {tier.minutesRule}
                      </p>
                      <div className="mt-3">
                        <YoupiCheckoutButton
                          planId={tier.id}
                          interval={
                            tier.id === "feel-it"
                              ? "once"
                              : tier.id === "week-pass"
                                ? "weekly"
                                : "monthly"
                          }
                          label={tier.id === "feel-it" || tier.id === "week-pass" ? tier.ctaLabel : `Pay ${tier.monthlyPriceInr}/mo UPI`}
                          onErrorMessage={setCheckoutErr}
                          className={`h-8 rounded-lg px-2.5 text-[11.5px] font-semibold ${
                            tier.popular
                              ? "bg-[#0568fd] text-white hover:opacity-90"
                              : isDark
                                ? "bg-white/10 text-zinc-100 hover:bg-white/15"
                                : "bg-black/8 text-[#0b0b0b] hover:bg-black/15"
                          }`}
                        />
                      </div>
                    </div>
                  ))}
                  <div
                    className={`flex flex-col justify-between rounded-xl border p-4 sm:col-span-2 ${
                      isDark
                        ? "border-white/10 bg-white/[0.03]"
                        : "border-black/8 bg-[#f3f2ed]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[13.5px] font-semibold">
                        {TOPUP_PACK.name}
                      </span>
                      <span className="font-mono text-[11px] font-semibold text-[#0568fd]">
                        {TOPUP_PACK.monthlyPriceInr} once · stacks forever
                      </span>
                    </div>
                    <div className="mt-2.5 w-full sm:w-44">
                      <YoupiCheckoutButton
                        planId={TOPUP_PACK.id}
                        interval="once"
                        label={TOPUP_PACK.ctaLabel}
                        onErrorMessage={setCheckoutErr}
                        className="h-8 rounded-lg bg-[#0568fd] px-3 text-[11.5px] font-semibold text-white hover:opacity-90"
                      />
                    </div>
                  </div>
                </div>

                {checkoutErr && (
                  <p role="alert" className="rounded-xl border border-red-500/35 bg-red-500/10 p-3 text-xs text-red-500">
                    {checkoutErr}
                  </p>
                )}

                <div className="flex flex-wrap gap-2.5 pt-1">
                  <Link
                    href="/pricing"
                    onClick={onClose}
                    className="flex h-11 flex-1 items-center justify-center gap-1.5 rounded-xl bg-[#0568fd] px-4 text-[14px] font-semibold text-white hover:opacity-90"
                  >
                    Compare Plans &amp; Yearly (2 Mo Free)
                    <ArrowUpRight className="h-4 w-4" />
                  </Link>
                  {account.authenticated && (
                    <button
                      type="button"
                      disabled={cancellingPlan}
                      onClick={() => void handleCancelRenewal()}
                      className={`h-11 rounded-xl border px-4 text-[12.5px] font-medium ${
                        isDark
                          ? "border-white/15 text-zinc-300 hover:bg-white/[0.06]"
                          : "border-black/15 text-[#0b0b0b] hover:bg-black/5"
                      }`}
                    >
                      {cancellingPlan ? "Updating..." : "Cancel renewal"}
                    </button>
                  )}
                </div>

                {planNotice && (
                  <p className="rounded-xl border border-[#0568fd]/30 bg-[#dfeaff] p-3 text-xs text-[#0568fd]">
                    {planNotice}
                  </p>
                )}

                <p className={`text-[11.5px] leading-relaxed ${isDark ? "text-zinc-500" : "text-black/55"}`}>
                  {BILLING_NOTES.gateway} {BILLING_NOTES.taxes}
                </p>
              </div>
            )}

            {/* TAB 2: USAGE */}
            {activeTab === "usage" && (
              <div className="space-y-4">
                {!account.authenticated ? (
                  <div className={`rounded-2xl border p-6 text-center ${isDark ? "border-white/10 bg-white/[0.03]" : "border-black/8 bg-[#f3f2ed]"}`}>
                    <p className="text-[14px] font-semibold">
                      Running in Local Browser Mode
                    </p>
                    <p className={`mt-1 text-[12.5px] ${isDark ? "text-zinc-400" : "text-black/60"}`}>
                      Sign in with Supabase Auth to view monthly Postgres second-by-second usage
                      and recent chunk transcription logs.
                    </p>
                    <Link
                      href="/login?next=/app"
                      onClick={onClose}
                      className="mt-4 inline-flex rounded-xl bg-[#0568fd] px-4 py-2 text-xs font-semibold text-white"
                    >
                      Log in to track usage
                    </Link>
                  </div>
                ) : (
                  <>
                    <div className={`rounded-2xl border p-4 ${isDark ? "border-white/10 bg-white/[0.03]" : "border-black/8 bg-[#f3f2ed]"}`}>
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono uppercase opacity-65">
                          MONTHLY QUOTA REMAINING
                        </span>
                        <span className="font-mono font-semibold text-[#0568fd]">
                          {(remainingSeconds / 60).toFixed(1)} min left
                        </span>
                      </div>
                      <div className={`mt-2.5 h-2 w-full overflow-hidden rounded-full ${isDark ? "bg-white/10" : "bg-black/10"}`}>
                        <div
                          className="h-full rounded-full bg-[#0568fd]"
                          style={{ width: `${usedPct}%` }}
                        />
                      </div>
                      <p className="mt-2 text-[11.5px] opacity-70">
                        {usedSeconds}s transcribed of {limitSeconds}s monthly allowance. Mock STT runs do not deduct paid quota.
                      </p>
                    </div>

                    <div>
                      <h4 className="mb-2 text-xs font-semibold uppercase tracking-wider opacity-65">
                        Recent Transcription Chunks
                      </h4>
                      {jobs.length === 0 ? (
                        <p className={`rounded-xl border p-4 text-xs opacity-70 ${isDark ? "border-white/10 bg-white/[0.02]" : "border-black/8 bg-[#f3f2ed]"}`}>
                          No chunk transcriptions recorded while signed in yet.
                        </p>
                      ) : (
                        <div className="max-h-56 space-y-1.5 overflow-y-auto pr-1">
                          {jobs.map((j) => (
                            <div
                              key={j.id}
                              className={`flex items-center justify-between rounded-xl border px-3 py-2 text-[12px] ${isDark ? "border-white/10 bg-black/35" : "border-black/8 bg-[#f3f2ed]"}`}
                            >
                              <div>
                                <span className="font-mono font-semibold text-[#0568fd]">
                                  Chunk #{j.chunk_index + 1}
                                </span>
                                <span className="ml-2 opacity-80">
                                  {j.audio_seconds}s · {j.language_code} ({j.mode})
                                </span>
                              </div>
                              <span className="font-mono text-[10px] opacity-65">
                                {j.status} {j.is_mock ? "· MOCK" : ""}
                              </span>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>
                  </>
                )}
              </div>
            )}

            {/* TAB 3: DEVICES / SESSIONS & PROFILE PREFS */}
            {activeTab === "devices" && (
              <div className="space-y-4">
                {!account.authenticated ? (
                  <div className={`rounded-2xl border p-6 text-center ${isDark ? "border-white/10 bg-white/[0.03]" : "border-black/8 bg-[#f3f2ed]"}`}>
                    <p className="text-sm font-semibold">
                      No Active Cloud Session
                    </p>
                    <p className={`mt-1 text-xs ${isDark ? "text-zinc-400" : "text-black/60"}`}>
                      Sign in to manage active browser sessions, display name, and default caption script settings.
                    </p>
                    <Link
                      href="/login?next=/app"
                      onClick={onClose}
                      className="mt-4 inline-flex rounded-xl bg-[#0568fd] px-4 py-2 text-xs font-semibold text-white"
                    >
                      Log in
                    </Link>
                  </div>
                ) : (
                  <>
                    <div className={`rounded-2xl border p-4 ${isDark ? "border-white/10 bg-white/[0.03]" : "border-black/8 bg-[#f3f2ed]"}`}>
                      <div className="flex flex-wrap items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-semibold">
                            Current Session ({providers.join(", ")})
                          </p>
                          <p className="mt-0.5 text-[11.5px] opacity-65">
                            Last sign-in:{" "}
                            {lastSignInAt ? new Date(lastSignInAt).toLocaleString() : "Active now"}
                          </p>
                        </div>
                        <button
                          type="button"
                          disabled={revokingOthers}
                          onClick={() => void handleRevokeOtherSessions()}
                          className={`rounded-xl border px-3 py-1.5 text-[11.5px] font-medium ${isDark ? "border-white/15 text-zinc-200 hover:bg-white/[0.07]" : "border-black/15 bg-white text-[#0b0b0b] hover:bg-black/5"}`}
                        >
                          {revokingOthers ? "Signing out..." : "Sign out other devices"}
                        </button>
                      </div>
                    </div>

                    <form onSubmit={handleSaveProfile} className={`space-y-3 rounded-2xl border p-4 text-xs ${isDark ? "border-white/10 bg-white/[0.02]" : "border-black/8 bg-[#f3f2ed]"}`}>
                      <p className="font-semibold">Profile &amp; Studio Defaults</p>
                      <label className="flex flex-col gap-1">
                        <span className="text-[11px] opacity-65">Display Name</span>
                        <input
                          type="text"
                          value={displayName}
                          onChange={(e) => setDisplayName(e.target.value)}
                          className={`rounded-xl border px-3 py-2 text-xs ${isDark ? "border-white/12 bg-black/40 text-white" : "border-black/12 bg-white text-[#0b0b0b]"}`}
                        />
                      </label>
                      <div className="grid gap-3 sm:grid-cols-2">
                        <label className="flex flex-col gap-1">
                          <span className="text-[11px] opacity-65">Default Language</span>
                          <select
                            value={defaultLang}
                            onChange={(e) => setDefaultLang(e.target.value)}
                            className={`rounded-xl border px-3 py-2 text-xs ${isDark ? "border-white/12 bg-black/40 text-white" : "border-black/12 bg-white text-[#0b0b0b]"}`}
                          >
                            {LANGUAGE_OPTIONS.map((o) => (
                              <option key={o.value} value={o.value}>
                                {o.label}
                              </option>
                            ))}
                          </select>
                        </label>
                        <label className="flex flex-col gap-1">
                          <span className="text-[11px] opacity-65">Default Script Mode</span>
                          <select
                            value={defaultMode}
                            onChange={(e) => setDefaultMode(e.target.value)}
                            className={`rounded-xl border px-3 py-2 text-xs ${isDark ? "border-white/12 bg-black/40 text-white" : "border-black/12 bg-white text-[#0b0b0b]"}`}
                          >
                            {MODE_OPTIONS.map((o) => (
                              <option key={o.value} value={o.value}>
                                {o.label}
                              </option>
                            ))}
                          </select>
                        </label>
                      </div>
                      <label className="flex items-center gap-2 opacity-85">
                        <input
                          type="checkbox"
                          checked={marketingOptIn}
                          onChange={(e) => setMarketingOptIn(e.target.checked)}
                          className="accent-[#0568fd]"
                        />
                        Receive optional product release notes
                      </label>
                      <button
                        type="submit"
                        disabled={savingProfile}
                        className="rounded-xl bg-[#0568fd] px-4 py-2 font-semibold text-white hover:opacity-90"
                      >
                        {savingProfile ? "Saving..." : "Save Profile Settings"}
                      </button>
                    </form>

                    {deviceNotice && (
                      <p className="rounded-xl border border-[#0568fd]/30 bg-[#dfeaff] p-3 text-xs text-[#0568fd]">
                        {deviceNotice}
                      </p>
                    )}
                  </>
                )}
              </div>
            )}

            {/* TAB 4: PAYMENTS & INVOICES */}
            {activeTab === "payments" && (
              <div className="space-y-4">
                <div className={`rounded-2xl border p-4 text-xs ${isDark ? "border-white/10 bg-white/[0.03] text-zinc-300" : "border-black/8 bg-[#f3f2ed] text-[#0b0b0b]"}`}>
                  <p className="font-semibold">YouPI-PG Direct UPI Billing Status</p>
                  <p className="mt-1 opacity-75">{BILLING_NOTES.gateway}</p>
                </div>

                {account.authenticated && invoices.length > 0 ? (
                  <div className="space-y-2">
                    {invoices.map((inv) => (
                      <div
                        key={inv.id}
                        className={`flex items-center justify-between rounded-xl border px-4 py-3 text-xs ${isDark ? "border-white/10 bg-black/35" : "border-black/8 bg-[#f3f2ed]"}`}
                      >
                        <div>
                          <p className="font-mono font-semibold">
                            {inv.invoice_number}
                          </p>
                          <p className="opacity-65">
                            {new Date(inv.issued_at).toLocaleDateString()}
                          </p>
                        </div>
                        <span className="font-mono font-semibold text-[#0568fd]">
                          {inv.currency} {(inv.total / 100).toFixed(2)}
                        </span>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className={`rounded-xl border p-5 text-center text-xs opacity-65 ${isDark ? "border-white/10 bg-white/[0.02]" : "border-black/8 bg-[#f3f2ed]"}`}>
                    No paid invoices yet. Browser App Studio runs free at ₹0 today.
                  </p>
                )}

                <div className="flex flex-wrap gap-2 text-xs">
                  <Link
                    href="/app/billing"
                    onClick={onClose}
                    className={`inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 font-medium ${isDark ? "border-white/15 text-zinc-200 hover:bg-white/[0.06]" : "border-black/12 bg-white text-[#0b0b0b] hover:bg-black/5"}`}
                  >
                    Open Billing Details
                    <ArrowRight className="h-3.5 w-3.5" />
                  </Link>
                  <Link
                    href="/refund-policy"
                    onClick={onClose}
                    className={`rounded-xl border px-3.5 py-2 font-medium ${isDark ? "border-white/15 text-zinc-200 hover:bg-white/[0.06]" : "border-black/12 bg-white text-[#0b0b0b] hover:bg-black/5"}`}
                  >
                    Refund Policy
                  </Link>
                </div>
              </div>
            )}

            {/* TAB 5: SUPPORT (Live Supabase Ticket Form + History) */}
            {activeTab === "support" && (
              <div className="space-y-4">
                <form onSubmit={handleSendTicket} className={`space-y-3 rounded-2xl border p-4 text-xs ${isDark ? "border-white/10 bg-white/[0.03]" : "border-black/8 bg-[#f3f2ed]"}`}>
                  <p className="font-semibold">Submit a Support Request</p>
                  <div className="grid gap-2.5 sm:grid-cols-2">
                    <input
                      type="text"
                      required
                      minLength={2}
                      value={ticketName}
                      onChange={(e) => setTicketName(e.target.value)}
                      placeholder="Your name"
                      className={`rounded-xl border px-3 py-2 ${isDark ? "border-white/12 bg-black/40 text-white" : "border-black/12 bg-white text-[#0b0b0b]"}`}
                    />
                    <input
                      type="email"
                      required
                      value={ticketEmail}
                      onChange={(e) => setTicketEmail(e.target.value)}
                      placeholder="you@domain.com"
                      className={`rounded-xl border px-3 py-2 ${isDark ? "border-white/12 bg-black/40 text-white" : "border-black/12 bg-white text-[#0b0b0b]"}`}
                    />
                  </div>
                  <select
                    value={ticketTopic}
                    onChange={(e) =>
                      setTicketTopic(e.target.value as "support" | "billing" | "bug" | "feature")
                    }
                    className={`w-full rounded-xl border px-3 py-2 ${isDark ? "border-white/12 bg-black/40 text-white" : "border-black/12 bg-white text-[#0b0b0b]"}`}
                  >
                    <option value="support">General Studio Support</option>
                    <option value="bug">Bug / Sync Issue Report</option>
                    <option value="billing">Billing &amp; Plan Question</option>
                    <option value="feature">Feature Request</option>
                  </select>
                  <textarea
                    required
                    minLength={10}
                    rows={3}
                    value={ticketMsg}
                    onChange={(e) => setTicketMsg(e.target.value)}
                    placeholder="Describe your video format, browser, or timing issue (min 10 chars)..."
                    className={`w-full rounded-xl border p-3 ${isDark ? "border-white/12 bg-black/40 text-white" : "border-black/12 bg-white text-[#0b0b0b]"}`}
                  />
                  <button
                    type="submit"
                    disabled={sendingTicket}
                    data-testid="modal-support-submit"
                    className="rounded-xl bg-[#0568fd] px-4 py-2 font-semibold text-white hover:opacity-90 disabled:opacity-50"
                  >
                    {sendingTicket ? "Sending..." : "Send Support Ticket"}
                  </button>
                  {ticketStatus && (
                    <p className="flex items-center gap-1.5 text-[#0568fd]">
                      <CheckCircle2 className="h-3.5 w-3.5 shrink-0" />
                      {ticketStatus}
                    </p>
                  )}
                </form>

                {tickets.length > 0 && (
                  <div className="space-y-2">
                    <p className="text-xs font-semibold uppercase tracking-wider opacity-65">
                      Your Ticket History
                    </p>
                    {tickets.map((t) => (
                      <div
                        key={t.reference_id}
                        className={`rounded-xl border p-3 text-xs ${isDark ? "border-white/10 bg-black/35" : "border-black/8 bg-[#f3f2ed]"}`}
                      >
                        <div className="flex items-center justify-between font-mono text-[11px]">
                          <span className="font-semibold text-[#0568fd]">{t.reference_id}</span>
                          <span className="uppercase opacity-65">{t.status}</span>
                        </div>
                        <p className="mt-1 opacity-85">{t.message}</p>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            )}

            {/* TAB 6: HELP */}
            {activeTab === "help" && (
              <div className="space-y-3">
                <div className="grid gap-2.5 sm:grid-cols-2">
                  <Link
                    href="/help"
                    onClick={onClose}
                    className={`rounded-xl border p-4 ${isDark ? "border-white/10 bg-white/[0.03] hover:border-white/25" : "border-black/8 bg-[#f3f2ed] hover:border-[#0568fd]/40"}`}
                  >
                    <p className="inline-flex items-center gap-1 text-[13px] font-semibold">
                      Help Centre Docs
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-70" />
                    </p>
                    <p className="mt-1 text-[11.5px] opacity-65">
                      Search guides on uploading, keyterms, and SRT/VTT export.
                    </p>
                  </Link>
                  <Link
                    href="/troubleshooting"
                    onClick={onClose}
                    className={`rounded-xl border p-4 ${isDark ? "border-white/10 bg-white/[0.03] hover:border-white/25" : "border-black/8 bg-[#f3f2ed] hover:border-[#0568fd]/40"}`}
                  >
                    <p className="inline-flex items-center gap-1 text-[13px] font-semibold">
                      Troubleshooting
                      <ArrowUpRight className="h-3.5 w-3.5 opacity-70" />
                    </p>
                    <p className="mt-1 text-[11.5px] opacity-65">
                      Fix audio-track errors, memory limits, and language scripts.
                    </p>
                  </Link>
                </div>

                <div className="space-y-2">
                  {FAQ_ITEMS.slice(0, 4).map((item) => (
                    <div
                      key={item.question}
                      className={`rounded-xl border p-3.5 text-xs ${isDark ? "border-white/10 bg-white/[0.02]" : "border-black/8 bg-[#f3f2ed]"}`}
                    >
                      <p className="font-semibold">{item.question}</p>
                      <p className="mt-1 leading-relaxed opacity-75">{item.answer}</p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* TAB 7: DELETE ACCOUNT & EXPORT */}
            {activeTab === "delete" && (
              <div className="space-y-4">
                <div className={`rounded-2xl border p-4 text-xs ${isDark ? "border-white/10 bg-white/[0.03]" : "border-black/8 bg-[#f3f2ed]"}`}>
                  <p className="font-semibold">1. Export Account Backup First</p>
                  <p className="mt-1 opacity-75">
                    Download a JSON archive of your Supabase profile, saved captions, ledger, and support history.
                  </p>
                  <a
                    href="/api/account/export"
                    className={`mt-3 inline-flex items-center gap-1.5 rounded-xl border px-3.5 py-2 font-medium ${isDark ? "border-white/15 bg-white/[0.06] text-white hover:bg-white/[0.12]" : "border-black/15 bg-white text-[#0b0b0b] hover:bg-black/5"}`}
                  >
                    <Download className="h-3.5 w-3.5" />
                    Download JSON Data Archive
                  </a>
                </div>

                <form
                  onSubmit={handleDeleteAccount}
                  className={`space-y-3 rounded-2xl border p-4 text-xs ${
                    isDark
                      ? "border-red-500/35 bg-red-950/25"
                      : "border-red-200 bg-red-50/90"
                  }`}
                >
                  <div className="flex items-start gap-2.5">
                    <ShieldAlert
                      className={`mt-0.5 h-4 w-4 shrink-0 ${
                        isDark ? "text-red-400" : "text-red-600"
                      }`}
                    />
                    <div>
                      <p
                        className={`font-semibold ${
                          isDark ? "text-red-200" : "text-red-900"
                        }`}
                      >
                        2. Permanently Delete Account &amp; Cloud Data
                      </p>
                      <p
                        className={`mt-1 ${
                          isDark ? "text-red-200/80" : "text-red-800/80"
                        }`}
                      >
                        Immediately removes saved projects, private storage objects, and profile PII under DPDP/GDPR.
                      </p>
                    </div>
                  </div>
                  <input
                    type="text"
                    value={deleteConfirm}
                    onChange={(e) => setDeleteConfirm(e.target.value)}
                    placeholder="Type DELETE to confirm"
                    className={`w-full rounded-xl border px-3 py-2 font-mono text-xs ${
                      isDark
                        ? "border-red-500/40 bg-black/40 text-white placeholder:text-zinc-500"
                        : "border-red-300 bg-white text-[#0b0b0b] placeholder:text-zinc-400"
                    }`}
                  />
                  {deleteError && (
                    <p
                      className={`flex items-center gap-1 ${
                        isDark ? "text-red-300" : "text-red-700"
                      }`}
                    >
                      <AlertTriangle className="h-3.5 w-3.5" />
                      {deleteError}
                    </p>
                  )}
                  <button
                    type="submit"
                    disabled={deleting}
                    className="rounded-xl bg-red-600 px-4 py-2 font-semibold text-white hover:bg-red-500 disabled:opacity-50"
                  >
                    {deleting ? "Erasing..." : "Delete Account Permanently"}
                  </button>
                </form>
              </div>
            )}

            {/* Mobile-only quick footer links inside modal */}
            <div
              className={`mt-5 flex flex-wrap gap-2 border-t pt-3 text-xs md:hidden ${
                isDark ? "border-white/10" : "border-black/10"
              }`}
            >
              {account.isAdmin && (
                <Link
                  href="/admin"
                  onClick={onClose}
                  data-testid="account-admin-link-mobile"
                  className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 font-medium ${
                    isDark
                      ? "border-[#0568fd]/45 bg-[#0568fd]/15 text-sky-300"
                      : "border-[#0568fd]/30 bg-[#dfeaff] text-[#0568fd]"
                  }`}
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Admin Console
                </Link>
              )}
              <button
                type="button"
                onClick={() => {
                  onClose();
                  onSwitchToProjects?.();
                }}
                className={`rounded-lg border px-3 py-1.5 ${
                  isDark
                    ? "border-white/15 text-zinc-200"
                    : "border-black/15 text-[#0b0b0b]"
                }`}
              >
                Projects
              </button>
              {account.authenticated && (
                <>
                  <form action="/auth/signout" method="post">
                    <button
                      type="submit"
                      className={`rounded-lg border px-3 py-1.5 ${
                        isDark
                          ? "border-white/15 text-zinc-200"
                          : "border-black/15 text-[#0b0b0b]"
                      }`}
                    >
                      Log out
                    </button>
                  </form>
                  <button
                    type="button"
                    onClick={() => setActiveTab("delete")}
                    className="rounded-lg border border-red-500/35 px-3 py-1.5 text-red-500"
                  >
                    Delete account
                  </button>
                </>
              )}
            </div>
          </div>
        </div>
      </div>
    </div>,
    document.body
  );
}
