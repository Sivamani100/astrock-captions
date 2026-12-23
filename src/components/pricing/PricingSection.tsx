"use client";

import React, { useState } from "react";
import Link from "next/link";
import { AlertCircle, ArrowRight, CheckCircle2, Info, Sparkles, Zap } from "lucide-react";
import { YoupiCheckoutButton } from "@/components/pricing/YoupiCheckoutButton";
import {
  BILLING_NOTES,
  RECURRING_PLANS,
  STARTER_PLANS,
  TOPUP_PACK,
} from "@/config/plans";

export function PricingSection() {
  const [interval, setInterval] = useState<"monthly" | "yearly">("monthly");
  const [currency, setCurrency] = useState<"INR" | "USD">("INR");
  const [checkoutError, setCheckoutError] = useState<string | null>(null);

  return (
    <div className="space-y-14 pb-10">
      {/* Start Free Banner Strip */}
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[22px] border border-[#0568fd]/35 bg-[#dfeaff]/65 px-5 py-4 text-[#0b0b0b]">
        <div className="flex items-center gap-3">
          <span className="inline-flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#0568fd] text-white">
            <Sparkles className="h-4 w-4" />
          </span>
          <p className="text-[14.5px] font-medium">
            Start free — <strong>2 caption minutes, yours forever</strong> · Zero watermark on .srt &amp; .vtt exports.
          </p>
        </div>
        <Link
          href="/app"
          className="inline-flex items-center gap-1.5 rounded-[12px] bg-[#0568fd] px-4 py-2 text-[13.5px] font-semibold text-white transition-opacity hover:opacity-90"
        >
          Start free
          <ArrowRight className="h-3.5 w-3.5" />
        </Link>
      </div>

      {checkoutError && (
        <div
          role="alert"
          data-testid="pricing-checkout-error"
          className="flex items-start gap-3 rounded-[18px] border border-red-500/40 bg-red-500/10 px-5 py-4 text-[13.5px] text-red-700"
        >
          <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-red-600" />
          <div>
            <p className="font-semibold">Checkout Notice</p>
            <p className="mt-0.5">{checkoutError}</p>
          </div>
        </div>
      )}

      {/* SECTION 1: ONE-TIME & TRYOUT PLANS (Free · Feel It · Week Pass) */}
      <section aria-labelledby="one-time-plans-heading" className="space-y-5">
        <div className="flex flex-wrap items-end justify-between gap-3">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--color-accent)]">
              No card · No clock · No mandate
            </p>
            <h2
              id="one-time-plans-heading"
              className="heading mt-1 text-[26px] tracking-[-0.03em] text-[var(--color-fg)]"
            >
              Tryout &amp; Single-Project Passes
            </h2>
          </div>

          <div
            role="group"
            aria-label="Display currency"
            className="inline-flex rounded-[12px] border border-[var(--color-line)] bg-[var(--color-bg-subtle)] p-1"
          >
            {(["INR", "USD"] as const).map((curr) => (
              <button
                key={curr}
                type="button"
                onClick={() => setCurrency(curr)}
                className={`rounded-[9px] px-3 py-1 text-[12.5px] font-medium transition-colors ${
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

        <div className="grid gap-4 md:grid-cols-3">
          {STARTER_PLANS.map((plan) => {
            const displayPrice =
              currency === "INR" ? plan.monthlyPriceInr : plan.monthlyPriceUsd;
            return (
              <section
                key={plan.id}
                id={plan.id}
                aria-label={plan.name}
                className="flex flex-col justify-between rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-7"
              >
                <div>
                  <div className="flex items-center justify-between gap-2">
                    <h3 className="heading text-[22px] tracking-[-0.03em] text-[var(--color-fg)]">
                      {plan.name}
                    </h3>
                    <span className="rounded-full bg-[var(--color-bg-overlay)] px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide text-[var(--color-fg-muted)]">
                      {plan.badge}
                    </span>
                  </div>

                  <p className="mt-2 text-[14px] text-[var(--color-fg-muted)]">
                    {plan.headline}
                  </p>

                  <div className="mt-5 flex items-baseline gap-1.5">
                    <span className="heading text-[34px] leading-none tracking-[-0.04em] text-[var(--color-fg)]">
                      {displayPrice}
                    </span>
                    <span className="text-[13px] font-medium text-[var(--color-fg-subtle)]">
                      {plan.priceSuffixMonthly}
                    </span>
                  </div>

                  <ul className="mt-5 space-y-2.5 border-t border-[var(--color-line)] pt-5 text-[13.5px] text-[var(--color-fg-muted)]">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0568fd]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                    {plan.comingSoonNotes.map((note) => (
                      <li
                        key={note}
                        className="flex items-start gap-2 text-[12.5px] text-[var(--color-fg-subtle)]"
                      >
                        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-65" />
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6">
                  {plan.id === "browser-free" ? (
                    <Link
                      href="/app"
                      data-testid={`plan-cta-${plan.id}`}
                      className="inline-flex h-[46px] w-full items-center justify-center gap-2 rounded-[14px] bg-[#0b0b0b] px-4 text-[14.5px] font-medium text-white transition-opacity hover:opacity-90"
                    >
                      {plan.ctaLabel}
                      <ArrowRight className="h-4 w-4" />
                    </Link>
                  ) : (
                    <YoupiCheckoutButton
                      planId={plan.id}
                      interval={plan.id === "week-pass" ? "weekly" : "once"}
                      label={plan.ctaLabel}
                      onErrorMessage={setCheckoutError}
                      dataTestId={`plan-cta-${plan.id}`}
                      className="h-[46px] rounded-[14px] bg-[#0568fd] px-4 text-[14.5px] font-medium text-white hover:opacity-90"
                    />
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </section>

      {/* SECTION 2: RECURRING PLANS WITH MONTHLY / YEARLY 2 MONTHS FREE */}
      <section aria-labelledby="recurring-plans-heading" className="space-y-6">
        <div className="flex flex-wrap items-center justify-between gap-4 rounded-[22px] border border-[var(--color-line)] bg-[var(--color-card)] p-4 sm:px-6 sm:py-5">
          <div>
            <p className="text-[12px] font-semibold uppercase tracking-[0.08em] text-[var(--color-accent)]">
              No lock-in — cancel anytime
            </p>
            <h2
              id="recurring-plans-heading"
              className="heading mt-0.5 text-[24px] tracking-[-0.03em] text-[var(--color-fg)]"
            >
              Recurring Studio Plans
            </h2>
          </div>

          <div
            role="group"
            aria-label="Billing interval"
            className="inline-flex items-center gap-1.5 rounded-[14px] bg-[var(--color-bg-subtle)] p-1.5"
          >
            <button
              type="button"
              onClick={() => setInterval("monthly")}
              data-testid="billing-interval-monthly"
              className={`rounded-[10px] px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
                interval === "monthly"
                  ? "bg-[var(--color-fg)] text-[var(--color-bg)]"
                  : "text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
              }`}
            >
              Monthly
            </button>
            <button
              type="button"
              onClick={() => setInterval("yearly")}
              data-testid="billing-interval-yearly"
              className={`inline-flex items-center gap-2 rounded-[10px] px-3.5 py-1.5 text-[13px] font-semibold transition-colors ${
                interval === "yearly"
                  ? "bg-[var(--color-fg)] text-[var(--color-bg)]"
                  : "text-[var(--color-fg-muted)] hover:text-[var(--color-fg)]"
              }`}
            >
              <span>Yearly</span>
              <span className="rounded-full bg-[#0568fd] px-2 py-0.5 text-[10px] font-bold uppercase tracking-wide text-white">
                2 MONTHS FREE
              </span>
            </button>
          </div>
        </div>

        <div className="grid gap-4 md:grid-cols-3">
          {RECURRING_PLANS.map((plan) => {
            const displayPrice =
              currency === "INR"
                ? interval === "monthly"
                  ? plan.monthlyPriceInr
                  : plan.yearlyPriceInr
                : interval === "monthly"
                  ? plan.monthlyPriceUsd
                  : plan.yearlyPriceUsd;

            const suffix =
              interval === "monthly"
                ? plan.priceSuffixMonthly
                : plan.priceSuffixYearly;

            return (
              <section
                key={plan.id}
                id={plan.id}
                aria-label={plan.name}
                className={`flex flex-col justify-between rounded-[24px] border p-6 sm:p-7 ${
                  plan.popular
                    ? "border-2 border-[#0568fd] bg-[var(--color-card)] shadow-sm"
                    : "border-[var(--color-line)] bg-[var(--color-card)]"
                }`}
              >
                <div>
                  <div className="flex flex-wrap items-center justify-between gap-2">
                    <h3 className="heading text-[22px] tracking-[-0.03em] text-[var(--color-fg)]">
                      {plan.name}
                    </h3>
                    <span
                      className={`rounded-full px-2.5 py-0.5 text-[11px] font-bold uppercase tracking-wide ${
                        plan.popular
                          ? "bg-[#0568fd] text-white"
                          : "bg-[var(--color-bg-overlay)] text-[var(--color-fg-muted)]"
                      }`}
                    >
                      {plan.badge}
                    </span>
                  </div>

                  <p className="mt-2 text-[13.5px] text-[var(--color-fg-muted)]">
                    {plan.headline}
                  </p>

                  <div className="mt-5 flex items-baseline gap-1.5">
                    <span className="heading text-[34px] leading-none tracking-[-0.04em] text-[var(--color-fg)]">
                      {displayPrice}
                    </span>
                    <span className="text-[13px] font-medium text-[var(--color-fg-subtle)]">
                      {suffix}
                    </span>
                  </div>
                  {interval === "yearly" && currency === "INR" && plan.yearlyMonthlyEquivalentInr && (
                    <p className="mt-1 text-[12px] font-medium text-[#0568fd]">
                      Works out to {plan.yearlyMonthlyEquivalentInr}/mo · 2 months free
                    </p>
                  )}

                  <ul className="mt-5 space-y-2.5 border-t border-[var(--color-line)] pt-5 text-[13.5px] text-[var(--color-fg-muted)]">
                    {plan.features.map((feat) => (
                      <li key={feat} className="flex items-start gap-2">
                        <CheckCircle2 className="mt-0.5 h-4 w-4 shrink-0 text-[#0568fd]" />
                        <span>{feat}</span>
                      </li>
                    ))}
                    {plan.comingSoonNotes.map((note) => (
                      <li
                        key={note}
                        className="flex items-start gap-2 text-[12.5px] text-[var(--color-fg-subtle)]"
                      >
                        <Info className="mt-0.5 h-3.5 w-3.5 shrink-0 opacity-65" />
                        <span>{note}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 space-y-2.5">
                  {plan.manyPreferThis && (
                    <p className="text-center font-mono text-[10px] font-bold uppercase tracking-[0.12em] text-[#0568fd]">
                      MANY PREFER THIS
                    </p>
                  )}
                  <YoupiCheckoutButton
                    planId={plan.id}
                    interval={interval}
                    label={plan.ctaLabel}
                    onErrorMessage={setCheckoutError}
                    dataTestId={`plan-subscribe-${plan.id}`}
                    className={`h-[46px] rounded-[14px] px-4 text-[14.5px] font-semibold ${
                      plan.popular
                        ? "bg-[#0568fd] text-white hover:opacity-90"
                        : "bg-[var(--color-fg)] text-[var(--color-bg)] hover:opacity-90"
                    }`}
                  />

                  {plan.oneTimeBuyOnceInr && (
                    <YoupiCheckoutButton
                      planId={plan.id}
                      interval="one_time"
                      label={`Buy once — 1 month · ${plan.oneTimeBuyOnceInr} (no auto-renew)`}
                      onErrorMessage={setCheckoutError}
                      dataTestId={`plan-onetime-${plan.id}`}
                      className="h-[40px] rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3 text-[12px] font-medium text-[var(--color-fg)] hover:bg-[var(--color-bg-subtle)]"
                    />
                  )}
                </div>
              </section>
            );
          })}
        </div>
      </section>

      {/* SECTION 3: TOP-UP PACK (+120 min ₹49) */}
      <section
        id="topup-120"
        aria-label={TOPUP_PACK.name}
        className="flex flex-wrap items-center justify-between gap-5 rounded-[24px] border border-[var(--color-line-strong)] bg-[var(--color-card)] p-6 sm:p-7"
      >
        <div className="max-w-xl">
          <div className="flex items-center gap-2">
            <span className="inline-flex h-7 w-7 items-center justify-center rounded-lg bg-[#0568fd]/15 text-[#0568fd]">
              <Zap className="h-4 w-4" />
            </span>
            <h3 className="heading text-[21px] tracking-[-0.03em] text-[var(--color-fg)]">
              {TOPUP_PACK.name}
            </h3>
            <span className="rounded-full bg-[var(--color-bg-overlay)] px-2.5 py-0.5 text-[11px] font-semibold uppercase text-[var(--color-fg-muted)]">
              Never expires
            </span>
          </div>
          <p className="mt-2 text-[14px] text-[var(--color-fg-muted)]">
            {TOPUP_PACK.headline}
          </p>
        </div>

        <div className="w-full sm:w-[190px]">
          <YoupiCheckoutButton
            planId={TOPUP_PACK.id}
            interval="once"
            label={TOPUP_PACK.ctaLabel}
            onErrorMessage={setCheckoutError}
            dataTestId="plan-cta-topup-120"
            className="h-[46px] rounded-[14px] bg-[#0568fd] px-5 text-[15px] font-semibold text-white hover:opacity-90"
          />
        </div>
      </section>

      {/* SECTION 4: FULL COMPARISON TABLE */}
      <section aria-labelledby="compare-heading" className="space-y-4">
        <h2
          id="compare-heading"
          className="heading text-[26px] tracking-[-0.03em] text-[var(--color-fg)]"
        >
          Plan Comparison Table
        </h2>
        <div className="overflow-x-auto rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)]">
          <table className="w-full min-w-[780px] border-collapse text-left text-[13.5px]">
            <thead>
              <tr className="border-b border-[var(--color-line)] text-[var(--color-fg)]">
                <th className="px-4 py-3.5 font-semibold">Feature</th>
                <th className="px-4 py-3.5 font-semibold">Free</th>
                <th className="px-4 py-3.5 font-semibold">Feel It</th>
                <th className="px-4 py-3.5 font-semibold">Week Pass</th>
                <th className="px-4 py-3.5 font-semibold text-[#0568fd]">Editor</th>
                <th className="px-4 py-3.5 font-semibold">Editor Pro</th>
                <th className="px-4 py-3.5 font-semibold">Editor MAX</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[var(--color-line)] text-[var(--color-fg-muted)]">
              <tr>
                <td className="px-4 py-3 font-medium text-[var(--color-fg)]">INR Price</td>
                <td className="px-4 py-3">₹0 forever</td>
                <td className="px-4 py-3">₹15 once</td>
                <td className="px-4 py-3">₹69 once</td>
                <td className="px-4 py-3 font-semibold text-[var(--color-fg)]">₹299/mo</td>
                <td className="px-4 py-3 font-semibold text-[var(--color-fg)]">₹469/mo</td>
                <td className="px-4 py-3 font-semibold text-[var(--color-fg)]">₹969/mo</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-[var(--color-fg)]">Caption Minutes</td>
                <td className="px-4 py-3">2 min forever</td>
                <td className="px-4 py-3">3 min once</td>
                <td className="px-4 py-3">15 min / wk</td>
                <td className="px-4 py-3">90 min / mo</td>
                <td className="px-4 py-3">4 hrs / mo</td>
                <td className="px-4 py-3">10 hrs / mo</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-[var(--color-fg)]">80 Templates &amp; 16 Fonts</td>
                <td className="px-4 py-3">Included</td>
                <td className="px-4 py-3">Included</td>
                <td className="px-4 py-3">Included</td>
                <td className="px-4 py-3">Included</td>
                <td className="px-4 py-3">Included</td>
                <td className="px-4 py-3">Included</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-[var(--color-fg)]">SRT &amp; WebVTT Export</td>
                <td className="px-4 py-3">Clean · Zero watermark</td>
                <td className="px-4 py-3">Clean · Zero watermark</td>
                <td className="px-4 py-3">Clean · Zero watermark</td>
                <td className="px-4 py-3">Clean · Zero watermark</td>
                <td className="px-4 py-3">Clean · Zero watermark</td>
                <td className="px-4 py-3">Clean · Zero watermark</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-[var(--color-fg)]">Devices / Sessions</td>
                <td className="px-4 py-3">1</td>
                <td className="px-4 py-3">1</td>
                <td className="px-4 py-3">1</td>
                <td className="px-4 py-3">2</td>
                <td className="px-4 py-3">3</td>
                <td className="px-4 py-3">5</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-[var(--color-fg)]">Support</td>
                <td className="px-4 py-3">Help Center</td>
                <td className="px-4 py-3">Email</td>
                <td className="px-4 py-3">Email</td>
                <td className="px-4 py-3">Email</td>
                <td className="px-4 py-3">Priority Chat</td>
                <td className="px-4 py-3">Priority Chat</td>
              </tr>
              <tr>
                <td className="px-4 py-3 font-medium text-[var(--color-fg)]">Burned-in MP4 &amp; Plugins</td>
                <td className="px-4 py-3">Coming soon</td>
                <td className="px-4 py-3">Coming soon</td>
                <td className="px-4 py-3">Coming soon</td>
                <td className="px-4 py-3">Coming soon</td>
                <td className="px-4 py-3">Coming soon</td>
                <td className="px-4 py-3">Coming soon</td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* SECTION 5: BILLING, GST & YOUPI-PG NOTES */}
      <section
        aria-label="Billing & Tax Notes"
        className="rounded-[20px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 text-[14px] text-[var(--color-fg-muted)]"
      >
        <div className="flex items-start gap-3">
          <Info className="mt-0.5 h-5 w-5 shrink-0 text-[var(--color-accent)]" />
          <div className="space-y-2">
            <h3 className="font-semibold text-[var(--color-fg)]">
              Direct UPI Checkout (YouPI-PG), GST &amp; Cancellation Policy
            </h3>
            <p>{BILLING_NOTES.taxes}</p>
            <p>
              <strong className="text-[var(--color-fg)]">Gateway: </strong>
              {BILLING_NOTES.gateway}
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
