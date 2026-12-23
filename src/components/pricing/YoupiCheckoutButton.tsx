"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { ArrowRight, Loader2 } from "lucide-react";
import type { BillingInterval } from "@/config/plans";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";

export function YoupiCheckoutButton({
  planId,
  interval = "monthly",
  label,
  className = "",
  dataTestId,
  onErrorMessage,
}: {
  planId: string;
  interval?: BillingInterval;
  label: string;
  className?: string;
  dataTestId?: string;
  onErrorMessage?: (msg: string | null) => void;
}) {
  const router = useRouter();
  const [loading, setLoading] = useState(false);
  const [localError, setLocalError] = useState<string | null>(null);

  const handleClick = async () => {
    setLoading(true);
    setLocalError(null);
    onErrorMessage?.(null);

    try {
      if (isSupabaseConfigured()) {
        const supabase = createClient();
        const { data } = await supabase.auth.getSession();
        if (!data.session) {
          router.push("/login?next=/pricing");
          return;
        }
      }

      const res = await fetch("/api/billing/checkout", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ planId, interval }),
      });

      if (res.status === 401) {
        router.push("/login?next=/pricing");
        return;
      }

      const data = (await res.json()) as {
        ok?: boolean;
        checkoutUrl?: string;
        error?: string;
      };

      if (!res.ok || !data.checkoutUrl) {
        const msg =
          data.error ?? "Could not start YouPI-PG UPI checkout session.";
        setLocalError(msg);
        onErrorMessage?.(msg);
        return;
      }

      window.location.assign(data.checkoutUrl);
    } catch {
      const msg = "Network error contacting YouPI-PG checkout server.";
      setLocalError(msg);
      onErrorMessage?.(msg);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full">
      <button
        type="button"
        onClick={() => void handleClick()}
        disabled={loading}
        data-testid={dataTestId}
        className={`inline-flex w-full items-center justify-center gap-2 transition-all disabled:cursor-not-allowed disabled:opacity-60 ${className}`}
      >
        {loading ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Connecting YouPI UPI...
          </>
        ) : (
          <>
            {label}
            <ArrowRight className="h-4 w-4 shrink-0" />
          </>
        )}
      </button>
      {localError && !onErrorMessage && (
        <p role="alert" className="mt-2 text-xs text-red-500">
          {localError}
        </p>
      )}
    </div>
  );
}
