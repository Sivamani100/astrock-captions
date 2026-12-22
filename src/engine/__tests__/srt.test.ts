import { describe, expect, it } from "vitest";
import { captionsToSrt, formatSrtTimestamp } from "@/engine/srt";
import type { Caption } from "@/types/caption";

describe("formatSrtTimestamp", () => {
  it("formats standard timestamps and handles carry rounding near 1000 ms", () => {
    expect(formatSrtTimestamp(0)).toBe("00:00:00,000");
    expect(formatSrtTimestamp(-1.5)).toBe("00:00:00,000");
    expect(formatSrtTimestamp(1.234)).toBe("00:00:01,234");
    expect(formatSrtTimestamp(1.9994)).toBe("00:00:01,999");
    expect(formatSrtTimestamp(1.9996)).toBe("00:00:02,000");
    expect(formatSrtTimestamp(59.9996)).toBe("00:01:00,000");
    expect(formatSrtTimestamp(3599.9996)).toBe("01:00:00,000");
  });

  it("formats timestamps over 1 hour cleanly", () => {
    expect(formatSrtTimestamp(3661.5)).toBe("01:01:01,500");
    expect(formatSrtTimestamp(7325.007)).toBe("02:02:05,007");
  });
});

describe("captionsToSrt", () => {
  it("produces UTF-8 SRT numbered from 1 including Telugu/Hindi/Tamil text", () => {
    const captions: Caption[] = [
      {
        id: "c0",
        start: 0.5,
        end: 1.9996,
        words: [
          { id: "w0", text: "నమస్కారం", start: 0.5, end: 1.2 },
          { id: "w1", text: "friends", start: 1.3, end: 1.9996 },
        ],
      },
      {
        id: "c1",
        start: 3661.2,
        end: 3664.85,
        words: [
          { id: "w2", text: "नमस्ते", start: 3661.2, end: 3663.0 },
          { id: "w3", text: "வணக்கம்", start: 3663.2, end: 3664.85 },
        ],
      },
    ];

    const srt = captionsToSrt(captions);
    expect(srt).toBe(
      [
        "1",
        "00:00:00,500 --> 00:00:02,000",
        "నమస్కారం friends",
        "",
        "2",
        "01:01:01,200 --> 01:01:04,850",
        "नमस्ते வணக்கம்",
        "",
      ].join("\n")
    );
  });
});
