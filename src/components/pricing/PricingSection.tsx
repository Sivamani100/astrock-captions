"use client";

import React, { useState } from "react";
import Link from "next/link";
import { ArrowRight, CheckCircle2, Info } from "lucide-react";
import { BILLING_NOTES, PLAN_TIERS } from "@/config/plans";

export function PricingSection() {
  const [interval, setInterval] = useState<"monthly" | "yearly">("monthly");
  const [currency, setCurrency] = useState<"INR" | "USD">("INR");

  return (
    <div className="space-y-12 pb-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)] p-4 sm:p-5">
        <div className="flex items-center gap-2">
          <span className="text-[13px] font-medium text-[var(--color-fg-muted)]">
            Billing interval:
          </span>
          <div
            role="group"
            aria-label="Billing interval"
            className="inline-flex rounded-[12px] bg-[var(--color-bg-subtle)] p-1"
          >
            {(["monthly", "yearly"] as const).map((opt) => (
              <button
                key={opt}
                type="button"
                onClick={() => setInterval(opt)}
                className={`rounded-[9px] px-3 py-1.5 text-[13px] font-medium capitalize transition-colors ${
                  interval === opt
                    ? "bg-[var(--color-fg)] text-[var(--color-bg)]"
                    : "text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
                }`}
              >
                {opt}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <span className="text-[13px] font-medium text-[var(--color-fg-muted)]">
            Currency:
          </span>
          <div
            role="group"
            aria-label="Currency"
            className="inline-flex rounded-[12px] bg-[var(--color-bg-subtle)] p-1"
          >
            {(["INR", "USD"] as const).map((curr) => (
              <button
                key={curr}
                type="button"
                onClick={() => setCurrency(curr)}
                className={`rounded-[9px] px-3 py-1.5 text-[13px] font-medium transition-colors ${
                  currency === curr
                    ? "bg-[var(--color-fg)] text-[var(--color-bg)]"
                    : "text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
                }`}
              >
                {curr === "INR" ? "₹ INR" : "$ USD"}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        {PLAN_TIERS.map((plan) => {
          const displayedPrice =
            currency === "INR"
              ? interval === "monthly"
                ? plan.monthlyPriceInr
                : plan.yearlyPriceInr
              : interval === "monthly"
                ? plan.monthlyPriceUsd
                : plan.yearlyPriceUsd;

          return (
            <section
              key={plan.id}
              aria-label={plan.name}
              className={`flex flex-col justify-between rounded-[24px] border p-6 sm:p-7 ${
                plan.status === "active"
                  ? "border-[#0568fd] bg-[var(--color-card)]"
                  : "border-[var(--color-line)] bg-[var(--color-card)]"
              }`}
            >
              <div>
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <h2 className="heading text-[22px] tracking-[-0.03em] text-[var(--color-fg)]">
                    {plan.name}
                  </h2>
                  <span
                    className={`rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide ${
                      plan.status === "active"
                        ? "bg-emerald-500/15 text-emerald-600"
                        : "bg-[var(--color-bg-overlay)] text-[var(--color-fg-muted)]"
                    }`}
                  >
                    {plan.badge}
                  </span>
                </div>

                <p className="heading mt-5 text-[30px] leading-tight tracking-[-0.04em] text-[var(--color-fg)]">
                  {displayedPrice}
                </p>
                <p className="mt-1 text-[13px] text-[var(--color-fg-subtle)]">
                  {interval === "monthly" ? "per month" : "per year"} ·{" "}
                  {plan.watermarkRule}
                </p>

                <dl className="mt-4 space-y-1.5 border-y border-[var(--color-line)] py-4 text-[13px]">
                  <div>
                    <dt className="inline font-medium text-[var(--color-fg)]">
                      Minutes:{" "}
                    </dt>
                    <dd className="inline text-[var(--color-fg-muted)]">
                      {plan.minutesRule}
                    </dd>
                  </div>
                  <div>
                    <dt className="inline font-medium text-[var(--color-fg)]">
                      Limits:{" "}
                    </dt>
                    <dd className="inline text-[var(--color-fg-muted)]">
                      {plan.maxFileRule}
                    </dd>
                  </div>
                  <div>
                    <dt className="inline font-medium text-[var(--color-fg)]">
                      Exports:{" "}
                    </dt>
                    <dd className="inline text-[var(--color-fg-muted)]">
                      {plan.exportsRule}
                    </dd>
                  </div>
                </dl>

                <ul className="mt-4 space-y-2.5 text-[14px] text-[var(--color-fg-muted)]">
                  {plan.features.map((feat) => (
                    <li key={feat} className="flex items-start gap-2">
                      <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[var(--color-accent)]" />
                      <span>{feat}</span>
                    </li>
                  ))}
                </ul>
              </div>

              <Link
                href={plan.ctaHref}
                className={`mt-6 inline-flex h-[46px] items-center justify-center gap-2 rounded-[14px] px-4 text-[15px] font-medium transition-opacity hover:opacity-90 ${
                  plan.status === "active"
                    ? "bg-[#0568fd] text-white"
                    : "border border-[var(--color-line-strong)] bg-[var(--color-bg)] text-[var(--color-fg)]"
                }`}
              >
                {plan.ctaLabel}
                <ArrowRight className="h-4 w-4" />
              </Link>
            </section>
          );
        })}
      </div>

      <section aria-labelledby="compare-heading" className="space-y-4">
        <h2
          id="compare-heading"
          className="heading text-[26px] tracking-[-0.03em] text-[var(--color-fg)]"
        >
          Plan Comparison Table
        </h2>
        <div className="overflow-x-auto rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)]">
          <table className="w-full min-w-[600px] border-collapse text-left text-[14px]">
            <thead>
              <tr className="border-b border-[var(--color-line)] text-[var(--color-fg)]">
                <th className="px-5 py-3.5 font-semibold">Capability</th>
                <th className="px-5 py-3.5 font-semibold">Browser Studio (Today)</th>
                <th className="px-5 py-3.5 font-semibold">Creator Cloud (Planned)</th>
                <th className="px-5 py-3.5 font-semibold">Pro &amp; Teams (Planned)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-line)] text-[var(--color-fg-muted)]">
              <tr>
                <td className="px-5 py-3 font-medium text-[var(--color-fg)]">
                  Client-side 16 kHz extraction
                </td>
                <td className="px-5 py-3">Included today</td>
                <td className="px-5 py-3">Included</td>
                <td className="px-5 py-3">Included</td>
              </tr>
              <tr>
                <td className="px-5 py-3 font-medium text-[var(--color-fg)]">
                  Max file / length
                </td>
                <td className="px-5 py-3">500 MB / 10 min</td>
                <td className="px-5 py-3">[NEEDS INPUT]</td>
                <td className="px-5 py-3">[NEEDS INPUT]</td>
              </tr>
              <tr>
                <td className="px-5 py-3 font-medium text-[var(--color-fg)]">
                  SRT &amp; WebVTT export
                </td>
                <td className="px-5 py-3">Included (zero watermark)</td>
                <td className="px-5 py-3">Included (zero watermark)</td>
                <td className="px-5 py-3">Included (zero watermark)</td>
              </tr>
              <tr>
                <td className="px-5 py-3 font-medium text-[var(--color-fg)]">
                  Burned-in MP4 export
                </td>
                <td className="px-5 py-3">Coming soon</td>
                <td className="px-5 py-3">Coming soon</td>
                <td className="px-5 py-3">Coming soon</td>
              </tr>
              <tr>
                <td className="px-5 py-3 font-medium text-[var(--color-fg)]">
                  Cloud workspace sync
                </td>
                <td className="px-5 py-3">Browser drafts (/app)</td>
                <td className="px-5 py-3">Planned</td>
                <td className="px-5 py-3">Planned</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      <section
        aria-label="Billing & Tax Notes"
        className="rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 text-[14px] text-[var(--color-fg-muted)]"
      >
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-accent)]" />
          <div className="space-y-2">
            <h3 className="font-semibold text-[var(--color-fg)]">
              Billing, GST &amp; Overage Notes
            </h3>
            <p>
              <strong className="text-[var(--color-fg)]">Gateway: </strong>
              {BILLING_NOTES.gateway}
            </p>
            <p>
              <strong className="text-[var(--color-fg)]">Taxes (GST): </strong>
              {BILLING_NOTES.taxes}
            </p>
            <p>
              <strong className="text-[var(--color-fg)]">Overage policy: </strong>
              {BILLING_NOTES.overage}
            </p>
            <p className="pt-1">
              Review our{" "}
              <Link href="/refund-policy" className="text-[var(--color-accent)] underline">
                Refund &amp; Cancellation Policy
              </Link>{" "}
              and{" "}
              <Link href="/shipping-policy" className="text-[var(--color-accent)] underline">
                Digital Delivery Policy
              </Link>
              .
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
