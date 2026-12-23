import type { Caption } from "@/types/caption";
import { sanitizeSubtitleLine } from "@/lib/security";

export function formatSrtTimestamp(seconds: number): string {
  const safeMs = Number.isFinite(seconds)
    ? Math.max(0, Math.round(seconds * 1000))
    : 0;

  const hours = Math.floor(safeMs / 3_600_000);
  const minutes = Math.floor((safeMs % 3_600_000) / 60_000);
  const secs = Math.floor((safeMs % 60_000) / 1000);
  const ms = safeMs % 1000;

  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(
    2,
    "0"
  )}:${String(secs).padStart(2, "0")},${String(ms).padStart(3, "0")}`;
}

export function captionsToSrt(captions: readonly Caption[]): string {
  const blocks: string[] = [];
  let index = 1;

  for (const caption of captions) {
    const text = sanitizeSubtitleLine(
      caption.words
        .map((w) => w.text.trim())
        .filter((t) => t.length > 0)
        .join(" ")
    );

    if (!text) continue;

    const startMs = Math.max(0, Math.round(caption.start * 1000));
    const endMsRaw = Math.max(0, Math.round(caption.end * 1000));
    const endMs = endMsRaw > startMs ? endMsRaw : startMs + 1;

    blocks.push(
      `${index}\n${formatSrtTimestamp(startMs / 1000)} --> ${formatSrtTimestamp(
        endMs / 1000
      )}\n${text}`
    );
    index += 1;
  }

  return blocks.join("\n\n") + (blocks.length > 0 ? "\n" : "");
}
