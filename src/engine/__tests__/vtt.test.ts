import { describe, expect, it } from "vitest";
import {
  captionsToVtt,
  formatVttTimestamp,
  mergeSrtFiles,
  parseSrt,
  shiftSrtTimestamps,
  srtToTxt,
  srtToVtt,
  vttToSrt,
} from "@/engine/vtt";
import type { Caption } from "@/types/caption";

describe("VTT formatting and conversion", () => {
  it("formats VTT timestamps with dot separator and millisecond carry", () => {
    expect(formatVttTimestamp(0)).toBe("00:00:00.000");
    expect(formatVttTimestamp(1.9996)).toBe("00:00:02.000");
    expect(formatVttTimestamp(3661.25)).toBe("01:01:01.250");
  });

  it("exports WEBVTT from Caption[]", () => {
    const captions: Caption[] = [
      {
        id: "c0",
        start: 0.5,
        end: 1.8,
        words: [
          { id: "w0", text: "నమస్కారం", start: 0.5, end: 1.1 },
          { id: "w1", text: "friends", start: 1.2, end: 1.8 },
        ],
      },
    ];
    expect(captionsToVtt(captions)).toBe(
      "WEBVTT\n\n00:00:00.500 --> 00:00:01.800\nనమస్కారం friends\n"
    );
  });

  it("converts SRT to VTT and handles BOM + multiline cues", () => {
    const srt =
      "\uFEFF1\r\n00:00:01,000 --> 00:00:02,500\r\nFirst line\r\nSecond line\r\n\r\n2\r\n01:00:00,000 --> 01:00:03,125\r\nHour mark\r\n";
    const res = srtToVtt(srt);
    expect(res.cueCount).toBe(2);
    expect(res.vtt).toBe(
      "WEBVTT\n\n00:00:01.000 --> 00:00:02.500\nFirst line\nSecond line\n\n01:00:00.000 --> 01:00:03.125\nHour mark\n"
    );
  });

  it("shifts SRT timestamps forward and clamps negative shifts at 00:00:00,000", () => {
    const srt =
      "1\n00:00:01,000 --> 00:00:02,000\nHello\n\n2\n00:00:05,500 --> 00:00:07,000\nWorld\n";

    const forward = shiftSrtTimestamps(srt, 1.5);
    expect(forward.cueCount).toBe(2);
    expect(parseSrt(forward.srt)[0]).toMatchObject({
      startSeconds: 2.5,
      endSeconds: 3.5,
    });

    const backward = shiftSrtTimestamps(srt, -3.0);
    const parsedBack = parseSrt(backward.srt);
    expect(parsedBack[0]?.startSeconds).toBe(0);
    expect(parsedBack[0]?.endSeconds).toBeCloseTo(0.001, 3);
    expect(parsedBack[1]?.startSeconds).toBeCloseTo(2.5, 3);
    expect(parsedBack[1]?.endSeconds).toBeCloseTo(4.0, 3);
  });

  it("converts VTT to SRT, extracts TXT transcript, and merges two SRT files", () => {
    const vtt = "WEBVTT\n\n00:01.000 --> 00:02.500\nLine one\n\n00:03.000 --> 00:05.000\nLine two\n";
    const srtRes = vttToSrt(vtt);
    expect(srtRes.cueCount).toBe(2);
    expect(srtRes.srt).toContain("00:00:01,000 --> 00:00:02,500");

    const txtRes = srtToTxt(srtRes.srt, false);
    expect(txtRes.cueCount).toBe(2);
    expect(txtRes.txt).toBe("Line one\nLine two");

    const merged = mergeSrtFiles(
      "1\n00:00:00,500 --> 00:00:02,000\nIntro\n",
      "1\n00:00:01,000 --> 00:00:03,000\nBody\n",
      10
    );
    expect(merged.cueCount).toBe(2);
    expect(merged.srt).toContain("00:00:11,000 --> 00:00:13,000");
  });
});
