import React from "react";
import Link from "next/link";

export function StudioShowcaseFrame() {
  return (
    <div className="mx-auto mt-8 -mb-1.5 w-full max-w-[76rem] rounded-t-[14px] bg-[#151517] p-1.5 pb-0 shadow-frame sm:mt-11 sm:-mb-3 sm:rounded-t-[22px] sm:p-2.5 sm:pb-0">
      <Link
        href="/app"
        data-testid="hero-studio-demo"
        aria-label="Open Kaptions Studio in your browser"
        className="group relative block overflow-hidden rounded-t-[10px] border border-white/15 bg-[#090b10] transition-transform duration-300 ease-out focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-white sm:rounded-t-[14px]"
      >
        <img
          src="/asserts/studio-hero-demo.jpg"
          alt="Kaptions Studio workspace showing word-timed captions on a vertical creator video, caption style templates, inline line editor, and timeline"
          width={1917}
          height={1078}
          loading="eager"
          decoding="async"
          fetchPriority="high"
          className="block h-auto w-full select-none object-cover"
        />
      </Link>
    </div>
  );
}
