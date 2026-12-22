import fs from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { MAX_FILE_SIZE_BYTES } from "@/config/limits";
import {
  VideoValidationError,
  formatBytes,
  formatDuration,
  getVideoOrientation,
  inspectContainerAudio,
  sniffContainerKind,
  validateFileBasic,
} from "@/engine/validate";

function concatBytes(...chunks: Uint8Array[]): Uint8Array<ArrayBuffer> {
  const total = chunks.reduce((acc, c) => acc + c.length, 0);
  const out = new Uint8Array(new ArrayBuffer(total));
  let offset = 0;
  for (const chunk of chunks) {
    out.set(chunk, offset);
    offset += chunk.length;
  }
  return out;
}

function ascii(str: string): Uint8Array {
  return new TextEncoder().encode(str);
}

function makeIsoBox(type: string, payload: Uint8Array, use64Bit = false): Uint8Array {
  if (use64Bit) {
    const out = new Uint8Array(16 + payload.length);
    const view = new DataView(out.buffer);
    view.setUint32(0, 1);
    out.set(ascii(type), 4);
    view.setUint32(8, 0);
    view.setUint32(12, 16 + payload.length);
    out.set(payload, 16);
    return out;
  }
  const out = new Uint8Array(8 + payload.length);
  const view = new DataView(out.buffer);
  view.setUint32(0, 8 + payload.length);
  out.set(ascii(type), 4);
  out.set(payload, 8);
  return out;
}

function makeHdlrBox(handlerType: "vide" | "soun"): Uint8Array {
  const payload = new Uint8Array(12);
  payload.set(ascii(handlerType), 8);
  return makeIsoBox("hdlr", payload);
}

function makeMp4WithTracks(handlers: Array<"vide" | "soun">, use64BitMoov = false): Blob {
  const ftyp = makeIsoBox("ftyp", ascii("isom\x00\x00\x02\x00isom"));
  const mdat = makeIsoBox("mdat", new Uint8Array(16));
  const traks = handlers.map((h) => makeIsoBox("trak", makeIsoBox("mdia", makeHdlrBox(h))));
  const moov = makeIsoBox("moov", concatBytes(...traks), use64BitMoov);
  return new Blob([concatBytes(ftyp, mdat, moov)], { type: "video/mp4" });
}

function makeEbmlElement(idBytes: number[], payload: Uint8Array): Uint8Array {
  const len = payload.length;
  // Encode size as 2-byte VINT (0x4000 | len) when < 16383
  const sizeBytes =
    len < 126
      ? new Uint8Array([0x80 | len])
      : new Uint8Array([0x40 | ((len >> 8) & 0x3f), len & 0xff]);
  return concatBytes(new Uint8Array(idBytes), sizeBytes, payload);
}

function makeWebmWithTracks(trackTypes: number[]): Blob {
  const ebml = makeEbmlElement([0x1a, 0x45, 0xdf, 0xa3], ascii("\x42\x82\x84webm"));
  const trackEntries = trackTypes.map((t) =>
    makeEbmlElement(
      [0xae],
      makeEbmlElement([0x83], new Uint8Array([t]))
    )
  );
  const tracks = makeEbmlElement([0x16, 0x54, 0xae, 0x6b], concatBytes(...trackEntries));
  const cluster = makeEbmlElement([0x1f, 0x43, 0xb6, 0x75], new Uint8Array(8));
  const segment = makeEbmlElement([0x18, 0x53, 0x80, 0x67], concatBytes(tracks, cluster));
  return new Blob([concatBytes(ebml, segment)], { type: "video/webm" });
}

describe("validateFileBasic", () => {
  it("accepts valid mp4, mov, and webm files", () => {
    expect(() =>
      validateFileBasic({ name: "clip.mp4", type: "video/mp4", size: 1024 })
    ).not.toThrow();
    expect(() =>
      validateFileBasic({ name: "phone.MOV", type: "video/quicktime", size: 1024 })
    ).not.toThrow();
    expect(() =>
      validateFileBasic({ name: "screen.webm", type: "", size: 1024 })
    ).not.toThrow();
  });

  it("rejects unsupported types", () => {
    expect(() =>
      validateFileBasic({ name: "clip.avi", type: "video/x-msvideo", size: 1024 })
    ).toThrowError(VideoValidationError);
    expect(() =>
      validateFileBasic({ name: "notes.txt", type: "text/plain", size: 1024 })
    ).toThrowError(/Unsupported file type/);
  });

  it("rejects empty and oversized files", () => {
    expect(() =>
      validateFileBasic({ name: "empty.mp4", type: "video/mp4", size: 0 })
    ).toThrowError(/empty/i);
    expect(() =>
      validateFileBasic({
        name: "huge.mp4",
        type: "video/mp4",
        size: MAX_FILE_SIZE_BYTES + 1,
      })
    ).toThrowError(/too large/i);
  });
});

describe("container sniffing and audio track detection", () => {
  it("sniffs ISOBMFF and WebM headers and rejects plain text", () => {
    const mp4Head = makeIsoBox("ftyp", ascii("isom"));
    const webmHead = new Uint8Array([0x1a, 0x45, 0xdf, 0xa3, 0x9f, 0x42, 0x86, 0x81]);
    const textHead = ascii("not a video file");

    expect(sniffContainerKind(mp4Head)).toBe("isobmff");
    expect(sniffContainerKind(webmHead)).toBe("webm");
    expect(sniffContainerKind(textHead)).toBe("unknown");
  });

  it("detects audio presence and absence in MP4/MOV moov boxes (including 64-bit box size)", async () => {
    const withAudio = makeMp4WithTracks(["vide", "soun"]);
    const withoutAudio = makeMp4WithTracks(["vide"]);
    const withAudio64 = makeMp4WithTracks(["vide", "soun"], true);

    expect(await inspectContainerAudio(withAudio)).toEqual({
      kind: "isobmff",
      audio: "has_audio",
    });
    expect(await inspectContainerAudio(withoutAudio)).toEqual({
      kind: "isobmff",
      audio: "no_audio",
    });
    expect(await inspectContainerAudio(withAudio64)).toEqual({
      kind: "isobmff",
      audio: "has_audio",
    });
  });

  it("detects audio presence and absence in WebM Tracks", async () => {
    const withAudio = makeWebmWithTracks([1, 2]);
    const withoutAudio = makeWebmWithTracks([1]);

    expect(await inspectContainerAudio(withAudio)).toEqual({
      kind: "webm",
      audio: "has_audio",
    });
    expect(await inspectContainerAudio(withoutAudio)).toEqual({
      kind: "webm",
      audio: "no_audio",
    });
  });
});

describe("formatting and orientation helpers", () => {
  it("classifies landscape, portrait, and square frames", () => {
    expect(getVideoOrientation(1920, 1080)).toBe("landscape");
    expect(getVideoOrientation(1080, 1920)).toBe("portrait");
    expect(getVideoOrientation(1080, 1080)).toBe("square");
  });

  it("formats bytes and durations cleanly", () => {
    expect(formatBytes(512)).toBe("512 B");
    expect(formatBytes(500 * 1024 * 1024)).toBe("500.0 MB");
    expect(formatDuration(65)).toBe("1:05");
    expect(formatDuration(600)).toBe("10:00");
    expect(formatDuration(3661)).toBe("1:01:01");
  });
});

const fixturesDir = path.resolve(process.cwd(), "test-fixtures");

describe.skipIf(!fs.existsSync(fixturesDir))("real ffmpeg fixtures", () => {
  const readFixtureBlob = (filename: string, mimeType: string) => {
    const bytes = fs.readFileSync(path.join(fixturesDir, filename));
    return new Blob([bytes], { type: mimeType });
  };

  it("detects audio in MP4, MOV, WebM, and rotated MP4 fixtures", async () => {
    expect(
      await inspectContainerAudio(readFixtureBlob("landscape_16x9.mp4", "video/mp4"))
    ).toEqual({ kind: "isobmff", audio: "has_audio" });

    expect(
      await inspectContainerAudio(readFixtureBlob("portrait_9x16.mp4", "video/mp4"))
    ).toEqual({ kind: "isobmff", audio: "has_audio" });

    expect(
      await inspectContainerAudio(readFixtureBlob("rotated_phone.mp4", "video/mp4"))
    ).toEqual({ kind: "isobmff", audio: "has_audio" });

    expect(
      await inspectContainerAudio(readFixtureBlob("sample.mov", "video/quicktime"))
    ).toEqual({ kind: "isobmff", audio: "has_audio" });

    expect(
      await inspectContainerAudio(readFixtureBlob("sample.webm", "video/webm"))
    ).toEqual({ kind: "webm", audio: "has_audio" });
  });

  it("rejects video-only MP4 and corrupt bytes", async () => {
    expect(
      await inspectContainerAudio(readFixtureBlob("no_audio.mp4", "video/mp4"))
    ).toEqual({ kind: "isobmff", audio: "no_audio" });

    expect(
      await inspectContainerAudio(readFixtureBlob("corrupt.mp4", "video/mp4"))
    ).toEqual({ kind: "unknown", audio: "unknown" });
  });
});
