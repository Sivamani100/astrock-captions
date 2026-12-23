import type { Caption } from "@/types/caption";
import { sanitizeSubtitleLine } from "@/lib/security";

export type SubtitleCue = {
  index: number;
  startSeconds: number;
  endSeconds: number;
  text: string;
};

export function formatVttTimestamp(seconds: number): string {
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
  )}:${String(secs).padStart(2, "0")}.${String(ms).padStart(3, "0")}`;
}

export function captionsToVtt(captions: readonly Caption[]): string {
  const cues: string[] = [];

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

    cues.push(
      `${formatVttTimestamp(startMs / 1000)} --> ${formatVttTimestamp(
        endMs / 1000
      )}\n${text}`
    );
  }

  if (cues.length === 0) return "";
  return `WEBVTT\n\n${cues.join("\n\n")}\n`;
}

function parseSrtTimecode(raw: string): number | null {
  const cleaned = raw.trim();
  const full = /^(\d{1,3}):(\d{2}):(\d{2})[,.](\d{3})$/.exec(cleaned);
  if (full) {
    const hrs = Number.parseInt(full[1] ?? "0", 10);
    const mins = Number.parseInt(full[2] ?? "0", 10);
    const secs = Number.parseInt(full[3] ?? "0", 10);
    const ms = Number.parseInt(full[4] ?? "0", 10);
    if (mins >= 60 || secs >= 60) return null;
    return hrs * 3600 + mins * 60 + secs + ms / 1000;
  }
  const shortVtt = /^(\d{1,2}):(\d{2})\.(\d{3})$/.exec(cleaned);
  if (shortVtt) {
    const mins = Number.parseInt(shortVtt[1] ?? "0", 10);
    const secs = Number.parseInt(shortVtt[2] ?? "0", 10);
    const ms = Number.parseInt(shortVtt[3] ?? "0", 10);
    if (mins >= 60 || secs >= 60) return null;
    return mins * 60 + secs + ms / 1000;
  }
  return null;
}

export function formatSrtTimecodeFromSeconds(seconds: number): string {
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

export function parseSrt(input: string): SubtitleCue[] {
  const normalized = input.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n").trim();
  if (!normalized) return [];

  const blocks = normalized.split(/\n{2,}/);
  const cues: SubtitleCue[] = [];

  for (const block of blocks) {
    const lines = block.split("\n").map((l) => l.trimEnd());
    if (lines.length < 2) continue;

    let timeLineIdx = 0;
    if (/^\d+$/.test((lines[0] ?? "").trim())) {
      timeLineIdx = 1;
    }

    const timeLine = lines[timeLineIdx] ?? "";
    const arrowParts = timeLine.split("-->");
    if (arrowParts.length !== 2) continue;

    const startSeconds = parseSrtTimecode(arrowParts[0] ?? "");
    const endPartRaw = (arrowParts[1] ?? "").trim().split(/\s+/)[0] ?? "";
    const endSeconds = parseSrtTimecode(endPartRaw);
    if (startSeconds === null || endSeconds === null) continue;

    const text = lines
      .slice(timeLineIdx + 1)
      .join("\n")
      .trim();
    if (!text) continue;

    cues.push({
      index: cues.length + 1,
      startSeconds,
      endSeconds: Math.max(startSeconds + 0.001, endSeconds),
      text,
    });
  }

  return cues;
}

export function srtToVtt(srtInput: string): {
  vtt: string;
  cueCount: number;
} {
  const cues = parseSrt(srtInput);
  if (cues.length === 0) {
    return { vtt: "", cueCount: 0 };
  }

  const body = cues
    .map(
      (cue) =>
        `${formatVttTimestamp(cue.startSeconds)} --> ${formatVttTimestamp(
          cue.endSeconds
        )}\n${cue.text}`
    )
    .join("\n\n");

  return {
    vtt: `WEBVTT\n\n${body}\n`,
    cueCount: cues.length,
  };
}

export function shiftSrtTimestamps(
  srtInput: string,
  offsetSeconds: number
): { srt: string; cueCount: number } {
  const cues = parseSrt(srtInput);
  if (cues.length === 0) {
    return { srt: "", cueCount: 0 };
  }

  const delta = Number.isFinite(offsetSeconds) ? offsetSeconds : 0;
  const blocks: string[] = [];

  for (let i = 0; i < cues.length; i++) {
    const cue = cues[i]!;
    const shiftedStart = Math.max(0, cue.startSeconds + delta);
    const shiftedEnd = Math.max(shiftedStart + 0.001, cue.endSeconds + delta);

    blocks.push(
      `${i + 1}\n${formatSrtTimecodeFromSeconds(
        shiftedStart
      )} --> ${formatSrtTimecodeFromSeconds(shiftedEnd)}\n${cue.text}`
    );
  }

  return {
    srt: `${blocks.join("\n\n")}\n`,
    cueCount: cues.length,
  };
}

export function cuesToSrt(cues: readonly SubtitleCue[]): string {
  if (cues.length === 0) return "";
  return (
    cues
      .map(
        (cue, idx) =>
          `${idx + 1}\n${formatSrtTimecodeFromSeconds(
            cue.startSeconds
          )} --> ${formatSrtTimecodeFromSeconds(cue.endSeconds)}\n${cue.text.trim()}`
      )
      .filter((b) => b.length > 0)
      .join("\n\n") + "\n"
  );
}

export function parseVtt(vttInput: string): SubtitleCue[] {
  const stripped = vttInput
    .replace(/^\uFEFF/, "")
    .replace(/\r\n?/g, "\n")
    .replace(/^WEBVTT[^\n]*\n+/i, "")
    .trim();
  if (!stripped) return [];
  return parseSrt(stripped);
}

export function vttToSrt(vttInput: string): {
  srt: string;
  cueCount: number;
} {
  const cues = parseVtt(vttInput);
  return { srt: cuesToSrt(cues), cueCount: cues.length };
}

export function srtToTxt(
  subtitleInput: string,
  includeTimestamps = false
): { txt: string; cueCount: number } {
  const cues = subtitleInput.trimStart().startsWith("WEBVTT")
    ? parseVtt(subtitleInput)
    : parseSrt(subtitleInput);
  if (cues.length === 0) return { txt: "", cueCount: 0 };

  const lines = cues.map((cue) => {
    const cleanText = cue.text.replace(/\s+/g, " ").trim();
    return includeTimestamps
      ? `[${formatVttTimestamp(cue.startSeconds)}] ${cleanText}`
      : cleanText;
  });
  return {
    txt: lines.join("\n"),
    cueCount: cues.length,
  };
}

export function mergeSrtFiles(
  firstSrt: string,
  secondSrt: string,
  secondOffsetSeconds = 0
): { srt: string; cueCount: number } {
  const cuesA = parseSrt(firstSrt);
  const delta = Number.isFinite(secondOffsetSeconds) ? secondOffsetSeconds : 0;
  const cuesB = parseSrt(secondSrt).map((cue) => {
    const s = Math.max(0, cue.startSeconds + delta);
    const e = Math.max(s + 0.001, cue.endSeconds + delta);
    return { ...cue, startSeconds: s, endSeconds: e };
  });

  const combined = [...cuesA, ...cuesB].sort(
    (a, b) => a.startSeconds - b.startSeconds
  );
  return { srt: cuesToSrt(combined), cueCount: combined.length };
}
