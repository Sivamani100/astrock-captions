"use client";

import React, { useState } from "react";
import { ChevronDown } from "lucide-react";
import type { FaqItem } from "@/content/faq";

export function FaqAccordion({ items }: { items: readonly FaqItem[] }) {
  const [openId, setOpenId] = useState<string | null>(items[0]?.id ?? null);

  return (
    <div className="divide-y divide-[var(--color-line)] rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)]">
      {items.map((item) => {
        const isOpen = openId === item.id;
        return (
          <div key={item.id} className="px-6 py-5 sm:px-8">
            <button
              type="button"
              aria-expanded={isOpen}
              onClick={() => setOpenId(isOpen ? null : item.id)}
              className="flex w-full items-center justify-between gap-4 text-left"
            >
              <div>
                <span className="text-[11px] font-medium uppercase tracking-wider text-[var(--color-accent)]">
                  {item.category}
                </span>
                <h3 className="heading mt-0.5 text-[18px] font-medium tracking-[-0.015em] text-[var(--color-fg)] sm:text-[20px]">
                  {item.question}
                </h3>
              </div>
              <ChevronDown
                className={`h-5 w-5 shrink-0 text-[var(--color-fg-muted)] transition-transform duration-300 ease-out-expo ${
                  isOpen ? "rotate-180 text-[var(--color-accent)]" : ""
                }`}
              />
            </button>
            {isOpen && (
              <p className="mt-3 max-w-[74ch] text-[15px] leading-relaxed text-[var(--color-fg-muted)]">
                {item.answer}
              </p>
            )}
          </div>
        );
      })}
    </div>
  );
}
