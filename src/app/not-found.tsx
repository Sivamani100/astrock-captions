import Link from "next/link";
import { PublicPageShell } from "@/components/site/PublicPageShell";

export default function NotFoundPage() {
  return (
    <PublicPageShell
      eyebrow="Error 404"
      title="Page Not Found."
      description="The route you requested does not exist or moved."
    >
      <div className="flex flex-wrap gap-3">
        <Link
          href="/"
          className="rounded-[14px] bg-[#0568fd] px-5 py-3 text-[15px] font-medium text-white hover:opacity-90"
        >
          Return Home
        </Link>
        <Link
          href="/studio"
          className="rounded-[14px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-5 py-3 text-[15px] font-medium text-[var(--color-fg)] hover:bg-[var(--color-card-hover)]"
        >
          Open Studio
        </Link>
        <Link
          href="/help"
          className="rounded-[14px] border border-[var(--color-line-strong)] bg-[var(--color-card)] px-5 py-3 text-[15px] font-medium text-[var(--color-fg)] hover:bg-[var(--color-card-hover)]"
        >
          Search Help Centre
        </Link>
      </div>
    </PublicPageShell>
  );
}
