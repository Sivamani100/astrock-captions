import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { POST as postTranscribe } from "@/app/api/transcribe/route";
import { encodeWavPcm16 } from "@/engine/chunkAudio";
import { captionsToSrt } from "@/engine/srt";
import { captionsToVtt } from "@/engine/vtt";
import {
  __resetSecurityCountersForTests,
  isValidRiffWave,
  sanitizeSubtitleLine,
} from "@/lib/security";
import type { Caption } from "@/types/caption";

describe("Security in Depth adversarial proof suite", () => {
  beforeEach(() => {
    __resetSecurityCountersForTests();
    process.env.MOCK_STT = "true";
  });

  afterEach(() => {
    __resetSecurityCountersForTests();
  });

  it("rejects disguised non-WAV payloads (HTML / PE EXE) claiming audio/wav MIME", async () => {
    const disguisedHtml = new Blob(
      [new TextEncoder().encode("<html><script>alert('xss')</script></html>")],
      { type: "audio/wav" }
    );
    const formHtml = new FormData();
    formHtml.append("file", disguisedHtml, "evil.wav");
    const resHtml = await postTranscribe(
      new Request("https://kaptions.in/api/transcribe", {
        method: "POST",
        body: formHtml,
      })
    );
    expect(resHtml.status).toBe(400);
    const jsonHtml = (await resHtml.json()) as { error: { code: string } };
    expect(jsonHtml.error.code).toBe("invalid_audio_header");

    // MZ executable bytes padded past 44 bytes disguised as .wav
    const exeBytes = new Uint8Array(128);
    exeBytes[0] = 0x4d; // 'M'
    exeBytes[1] = 0x5a; // 'Z'
    expect(isValidRiffWave(exeBytes)).toBe(false);

    const formExe = new FormData();
    formExe.append("file", new Blob([exeBytes], { type: "audio/wav" }), "payload.wav");
    const resExe = await postTranscribe(
      new Request("https://kaptions.in/api/transcribe", {
        method: "POST",
        body: formExe,
      })
    );
    expect(resExe.status).toBe(400);
  });

  it("enforces HTTP 429 sliding-window rate limit cleanly on extreme burst requests", async () => {
    const wav = encodeWavPcm16(new Int16Array(16000 * 1), 16000, 1);

    for (let i = 0; i < 300; i++) {
      const form = new FormData();
      form.append("file", wav, "chunk.wav");
      const res = await postTranscribe(
        new Request("https://kaptions.in/api/transcribe", {
          method: "POST",
          headers: { "x-forwarded-for": "203.0.113.55" },
          body: form,
        })
      );
      expect(res.status).toBe(200);
    }

    const blockedForm = new FormData();
    blockedForm.append("file", wav, "chunk.wav");
    const blockedRes = await postTranscribe(
      new Request("https://kaptions.in/api/transcribe", {
        method: "POST",
        headers: { "x-forwarded-for": "203.0.113.55" },
        body: blockedForm,
      })
    );
    expect(blockedRes.status).toBe(429);
    expect(blockedRes.headers.get("Retry-After")).toBeTruthy();
  });

  it("sanitizes subtitle injection attempts in SRT and VTT exports", () => {
    const malicious: Caption[] = [
      {
        id: "c0",
        start: 1,
        end: 2,
        words: [
          { id: "w0", text: "Hello --> 99:99:99,000\x00", start: 1, end: 2 },
        ],
      },
    ];
    expect(sanitizeSubtitleLine("foo --> bar")).toBe("foo -> bar");
    const srt = captionsToSrt(malicious);
    const vtt = captionsToVtt(malicious);
    // Only the genuine timestamp line should contain "-->"
    expect(srt.match(/-->/g)).toHaveLength(1);
    expect(vtt.match(/-->/g)).toHaveLength(1);
  });
});
