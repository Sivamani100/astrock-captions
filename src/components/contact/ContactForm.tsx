"use client";

import React, { useState } from "react";
import { CheckCircle2, Loader2, Send } from "lucide-react";

type ContactTopic =
  | "support"
  | "billing"
  | "sales"
  | "bug"
  | "feature"
  | "grievance"
  | "privacy";

export function ContactForm({
  defaultTopic = "support",
}: {
  defaultTopic?: ContactTopic;
}) {
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [topic, setTopic] = useState<ContactTopic>(defaultTopic);
  const [orderRef, setOrderRef] = useState("");
  const [message, setMessage] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    referenceId: string;
    notice: string;
  } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      const response = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          name,
          email,
          topic,
          message,
          orderRef: orderRef.trim() || undefined,
        }),
      });
      const data = (await response.json()) as {
        ok?: boolean;
        error?: string;
        referenceId?: string;
        notice?: string;
      };
      if (!response.ok || !data.ok) {
        setError(data.error ?? "Unable to submit request.");
      } else {
        setResult({
          referenceId: data.referenceId ?? "REQ-UNKNOWN",
          notice: data.notice ?? "Submitted.",
        });
        setMessage("");
      }
    } catch {
      setError("Network error while submitting form.");
    } finally {
      setSubmitting(false);
    }
  };

  if (result) {
    return (
      <div
        data-testid="contact-success"
        className="rounded-[24px] border border-emerald-500/40 bg-emerald-500/10 p-6"
      >
        <div className="flex items-start gap-3">
          <CheckCircle2 className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
          <div>
            <h3 className="heading text-[20px] text-[var(--color-fg)]">
              Request Validated ({result.referenceId})
            </h3>
            <p className="mt-2 text-[14px] leading-relaxed text-[var(--color-fg-muted)]">
              {result.notice}
            </p>
            <button
              type="button"
              onClick={() => setResult(null)}
              className="mt-4 rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-4 py-2 text-[13px] font-medium text-[var(--color-fg)] hover:bg-[var(--color-card)]"
            >
              Send another message
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <form
      onSubmit={handleSubmit}
      className="space-y-4 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6 sm:p-8"
      data-testid="contact-form"
    >
      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-[13px]">
          <span className="font-medium text-[var(--color-fg)]">Your name</span>
          <input
            type="text"
            required
            minLength={2}
            value={name}
            onChange={(e) => setName(e.target.value)}
            placeholder="Siva Kumar"
            className="rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3.5 py-2.5 text-[14px] text-[var(--color-fg)] focus:border-[var(--color-accent)] focus:outline-none"
          />
        </label>

        <label className="flex flex-col gap-1.5 text-[13px]">
          <span className="font-medium text-[var(--color-fg)]">Email</span>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@domain.com"
            className="rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3.5 py-2.5 text-[14px] text-[var(--color-fg)] focus:border-[var(--color-accent)] focus:outline-none"
          />
        </label>
      </div>

      <div className="grid gap-4 sm:grid-cols-2">
        <label className="flex flex-col gap-1.5 text-[13px]">
          <span className="font-medium text-[var(--color-fg)]">Topic</span>
          <select
            value={topic}
            onChange={(e) => setTopic(e.target.value as ContactTopic)}
            className="rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3.5 py-2.5 text-[14px] text-[var(--color-fg)] focus:border-[var(--color-accent)] focus:outline-none"
          >
            <option value="support">Technical Support</option>
            <option value="billing">Billing / Refunds</option>
            <option value="feature">Feature Request</option>
            <option value="bug">Bug Report</option>
            <option value="privacy">Privacy / DPDP Deletion Request</option>
            <option value="grievance">Grievance Redressal</option>
            <option value="sales">Team / Agency Inquiry</option>
          </select>
        </label>

        <label className="flex flex-col gap-1.5 text-[13px]">
          <span className="font-medium text-[var(--color-fg)]">
            Order / Draft Reference (optional)
          </span>
          <input
            type="text"
            value={orderRef}
            onChange={(e) => setOrderRef(e.target.value)}
            placeholder="e.g. pay_xxx or draft ID"
            className="rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3.5 py-2.5 text-[14px] text-[var(--color-fg)] focus:border-[var(--color-accent)] focus:outline-none"
          />
        </label>
      </div>

      <label className="flex flex-col gap-1.5 text-[13px]">
        <span className="font-medium text-[var(--color-fg)]">Message</span>
        <textarea
          required
          minLength={10}
          rows={5}
          value={message}
          onChange={(e) => setMessage(e.target.value)}
          placeholder="Tell us what video format, language, or issue you are running into..."
          className="rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3.5 py-2.5 text-[14px] text-[var(--color-fg)] focus:border-[var(--color-accent)] focus:outline-none"
        />
      </label>

      {error && (
        <p role="alert" className="text-[13px] text-red-500">
          {error}
        </p>
      )}

      <button
        type="submit"
        disabled={submitting}
        className="inline-flex h-[46px] items-center gap-2 rounded-[14px] bg-[#0568fd] px-5 text-[15px] font-medium text-white transition-opacity hover:opacity-90 disabled:opacity-50"
      >
        {submitting ? (
          <>
            <Loader2 className="h-4 w-4 animate-spin" />
            Submitting...
          </>
        ) : (
          <>
            <Send className="h-4 w-4" />
            Send message
          </>
        )}
      </button>
    </form>
  );
}
