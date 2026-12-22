"use client";

import React, { useEffect, useState } from "react";
import Link from "next/link";
import { ArrowRight, Cloud, Download, FolderOpen, HardDrive, Trash2 } from "lucide-react";
import { captionsToSrt } from "@/engine/srt";
import { formatDuration } from "@/engine/validate";
import { captionsToVtt } from "@/engine/vtt";
import { createClient, isSupabaseConfigured } from "@/lib/supabase/client";
import { useProjectsStore } from "@/store/projectsStore";

function downloadText(content: string, filename: string, mime: string) {
  const blob = new Blob([content], { type: mime });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export function ProjectsDashboardClient() {
  const drafts = useProjectsStore((s) => s.drafts);
  const hydrated = useProjectsStore((s) => s.hydrated);
  const cloudSynced = useProjectsStore((s) => s.cloudSynced);
  const syncingCloud = useProjectsStore((s) => s.syncingCloud);
  const hydrate = useProjectsStore((s) => s.hydrate);
  const syncFromSupabase = useProjectsStore((s) => s.syncFromSupabase);
  const deleteDraft = useProjectsStore((s) => s.deleteDraft);
  const clearAll = useProjectsStore((s) => s.clearAll);
  const [signedInEmail, setSignedInEmail] = useState<string | null>(null);

  useEffect(() => {
    hydrate();
    void syncFromSupabase();
    if (isSupabaseConfigured()) {
      const sb = createClient();
      void sb.auth.getUser().then(({ data }) => {
        setSignedInEmail(data.user?.email ?? null);
      });
    }
  }, [hydrate, syncFromSupabase]);

  if (!hydrated) {
    return (
      <div className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-8 text-[15px] text-[var(--color-fg-muted)]">
        Loading workspace projects...
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-center justify-between gap-4 rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-5">
        <div className="flex items-center gap-2.5 text-[14px] text-[var(--color-fg-muted)]">
          {cloudSynced ? (
            <Cloud className="h-4 w-4 text-emerald-500" />
          ) : (
            <HardDrive className="h-4 w-4 text-[var(--color-accent)]" />
          )}
          <span>
            <strong className="text-[var(--color-fg)]">Storage:</strong>{" "}
            {signedInEmail
              ? `Synced to Supabase (${signedInEmail})${syncingCloud ? " · syncing..." : ""}`
              : "Local browser storage only — "}
            {!signedInEmail && (
              <Link href="/login" className="text-[var(--color-accent)] underline">
                Log in to sync across devices
              </Link>
            )}
          </span>
        </div>

        <nav aria-label="Workspace navigation" className="flex flex-wrap items-center gap-2 text-[13px]">
          <Link
            href="/app/usage"
            className="rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3 py-1.5 font-medium text-[var(--color-fg)] hover:bg-[var(--color-card-hover)]"
          >
            Usage &amp; Minutes
          </Link>
          <Link
            href="/app/billing"
            className="rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3 py-1.5 font-medium text-[var(--color-fg)] hover:bg-[var(--color-card-hover)]"
          >
            Billing
          </Link>
          <Link
            href="/app/settings"
            className="rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3 py-1.5 font-medium text-[var(--color-fg)] hover:bg-[var(--color-card-hover)]"
          >
            Settings
          </Link>
          <Link
            href="/app/support"
            className="rounded-[12px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3 py-1.5 font-medium text-[var(--color-fg)] hover:bg-[var(--color-card-hover)]"
          >
            Support
          </Link>
          {drafts.length > 0 && (
            <button
              type="button"
              onClick={clearAll}
              className="rounded-[12px] border border-red-500/35 px-3 py-1.5 font-medium text-red-500 hover:bg-red-500/10"
            >
              Clear local cache
            </button>
          )}
        </nav>
      </div>

      {drafts.length === 0 ? (
        <div
          data-testid="projects-empty-state"
          className="rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-10 text-center"
        >
          <FolderOpen className="mx-auto h-10 w-10 text-[var(--color-fg-muted)]" />
          <h2 className="heading mt-4 text-[24px] text-[var(--color-fg)]">
            No saved caption drafts yet
          </h2>
          <p className="mx-auto mt-2 max-w-md text-[15px] text-[var(--color-fg-muted)]">
            Process a video in Studio and click &ldquo;Save Draft&rdquo; to keep
            caption tracks and quick SRT/VTT downloads here.
          </p>
          <Link
            href="/studio"
            className="mt-6 inline-flex h-[46px] items-center gap-2 rounded-[14px] bg-[#0568fd] px-5 text-[15px] font-medium text-white hover:opacity-90"
          >
            Create your first caption project
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {drafts.map((draft) => {
            const base = draft.name.replace(/\.[^.]+$/, "");
            return (
              <section
                key={draft.id}
                data-testid="saved-project-card"
                className="flex flex-col justify-between rounded-[24px] border border-[var(--color-line)] bg-[var(--color-card)] p-6"
              >
                <div>
                  <div className="flex items-start justify-between gap-2">
                    <h2 className="heading break-all text-[20px] text-[var(--color-fg)]">
                      {draft.name}
                    </h2>
                    <span className="shrink-0 rounded-full bg-[#0568fd]/12 px-2.5 py-0.5 font-mono text-[11px] font-semibold text-[#0568fd]">
                      {draft.languageCode} · {draft.mode}
                    </span>
                  </div>
                  <p className="mt-2 text-[13px] text-[var(--color-fg-muted)]">
                    {draft.captions.length} captions · {draft.words.length} words
                    · Duration {formatDuration(draft.duration)} ·{" "}
                    {draft.source === "cloud" ? "Cloud + Local" : "Browser Local"}
                  </p>
                  <p className="mt-1 text-[12px] text-[var(--color-fg-subtle)]">
                    Saved {new Date(draft.updatedAt).toLocaleString()}
                  </p>
                </div>

                <div className="mt-5 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-line)] pt-4">
                  <div className="flex flex-wrap gap-2">
                    <button
                      type="button"
                      onClick={() =>
                        downloadText(
                          captionsToSrt(draft.captions),
                          `${base}.srt`,
                          "text/plain;charset=utf-8"
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-[10px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3 py-1.5 text-[12px] font-medium text-[var(--color-fg)] hover:bg-[var(--color-card-hover)]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      SRT
                    </button>
                    <button
                      type="button"
                      onClick={() =>
                        downloadText(
                          captionsToVtt(draft.captions),
                          `${base}.vtt`,
                          "text/vtt;charset=utf-8"
                        )
                      }
                      className="inline-flex items-center gap-1 rounded-[10px] border border-[var(--color-line-strong)] bg-[var(--color-bg)] px-3 py-1.5 text-[12px] font-medium text-[var(--color-fg)] hover:bg-[var(--color-card-hover)]"
                    >
                      <Download className="h-3.5 w-3.5" />
                      VTT
                    </button>
                    <Link
                      href={`/studio?draft=${encodeURIComponent(draft.id)}`}
                      className="inline-flex items-center gap-1 rounded-[10px] bg-[#0568fd] px-3 py-1.5 text-[12px] font-medium text-white hover:opacity-90"
                    >
                      Open in Studio
                    </Link>
                  </div>

                  <button
                    type="button"
                    onClick={() => deleteDraft(draft.id)}
                    aria-label={`Delete ${draft.name}`}
                    className="rounded-[10px] p-1.5 text-[var(--color-fg-muted)] hover:bg-red-500/10 hover:text-red-500"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}
