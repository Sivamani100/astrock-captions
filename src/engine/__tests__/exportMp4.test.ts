import { describe, expect, it } from "vitest";
import {
  computeExportDimensions,
  computeRenderedVideoBox,
  concatUint8Arrays,
  formatExportFilename,
  selectBestVideoBitrate,
} from "@/engine/exportMp4";

describe("exportMp4 1080p helpers", () => {
  it("computes even 1080p dimensions across 9:16, 16:9, 1:1, and original aspect ratios", () => {
    expect(computeExportDimensions(720, 1280, "original", "1080p")).toEqual({
      width: 1080,
      height: 1920,
    });
    expect(computeExportDimensions(1280, 720, "original", "1080p")).toEqual({
      width: 1920,
      height: 1080,
    });
    expect(computeExportDimensions(1280, 720, "9:16", "1080p")).toEqual({
      width: 1080,
      height: 1920,
    });
    expect(computeExportDimensions(720, 1280, "16:9", "1080p")).toEqual({
      width: 1920,
      height: 1080,
    });
    expect(computeExportDimensions(720, 1280, "1:1", "1080p")).toEqual({
      width: 1080,
      height: 1080,
    });
    expect(computeExportDimensions(720, 1280, "9:16", "720p")).toEqual({
      width: 720,
      height: 1280,
    });
  });

  it("centers video box cleanly inside mixed-ratio stages without distortion", () => {
    expect(computeRenderedVideoBox(1080, 1920, 1920, 1080)).toEqual({
      left: 0,
      top: 656.25,
      width: 1080,
      height: 607.5,
    });
    expect(computeRenderedVideoBox(1920, 1080, 1080, 1920)).toEqual({
      left: 656.25,
      top: 0,
      width: 607.5,
      height: 1080,
    });
  });

  it("picks 8 Mbps for 1080p and concatenates byte chunks cleanly", () => {
    expect(selectBestVideoBitrate(1080, 1920, 30)).toBe(8_000_000);
    expect(selectBestVideoBitrate(720, 1280, 30)).toBe(4_500_000);

    const joined = concatUint8Arrays([
      new Uint8Array([1, 2]),
      new Uint8Array([3, 4, 5]),
    ]);
    expect(Array.from(joined)).toEqual([1, 2, 3, 4, 5]);
  });

  it("sanitizes output mp4 filenames cleanly", () => {
    expect(formatExportFilename("Find Subdomains😎.mp4", "1080p")).toBe(
      "Find Subdomains😎-captioned-1080p.mp4"
    );
    expect(formatExportFilename("clip/test?.mov", "720p")).toBe(
      "clip_test_-captioned-720p.mp4"
    );
  });
});
