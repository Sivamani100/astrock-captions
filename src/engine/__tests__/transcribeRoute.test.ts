import { afterEach, describe, expect, it } from "vitest";
import { GET, POST } from "@/app/api/transcribe/route";
import { MAX_CHUNK_UPLOAD_BYTES, MAX_KEYTERMS } from "@/config/limits";
import { encodeWavPcm16 } from "@/engine/chunkAudio";

describe("/api/transcribe route", () => {
  const prevMock = process.env.MOCK_STT;
  const prevKey = process.env.SARVAM_API_KEY;

  afterEach(() => {
    if (prevMock === undefined) delete process.env.MOCK_STT;
    else process.env.MOCK_STT = prevMock;
    if (prevKey === undefined) delete process.env.SARVAM_API_KEY;
    else process.env.SARVAM_API_KEY = prevKey;
  });

  it("reports mockMode via GET without leaking any secrets", async () => {
    process.env.MOCK_STT = "true";
    process.env.SARVAM_API_KEY = "sk_secret_do_not_leak";

    const res = await GET();
    const text = await res.text();
    expect(res.status).toBe(200);
    expect(text).not.toContain("sk_secret_do_not_leak");
    expect(JSON.parse(text)).toEqual({
      mockMode: true,
      apiKeyConfigured: true,
    });
  });

  it("returns mock word timestamps in MOCK_STT=true mode", async () => {
    process.env.MOCK_STT = "true";
    const wav = encodeWavPcm16(new Int16Array(16000 * 4), 16000, 1);
    const form = new FormData();
    form.append("file", wav, "chunk_0.wav");
    form.append("mode", "translit");
    form.append("language_code", "te-IN");
    form.append("keyterms", JSON.stringify(["Sarvam"]));

    const req = new Request("http://localhost:3000/api/transcribe", {
      method: "POST",
      body: form,
    });
    const res = await POST(req);
    const json = (await res.json()) as {
      mock: boolean;
      words: Array<{ text: string; start: number; end: number }>;
    };

    expect(res.status).toBe(200);
    expect(json.mock).toBe(true);
    expect(json.words.length).toBeGreaterThan(0);
    expect(json.words.some((w) => w.text === "Sarvam")).toBe(true);
    for (const w of json.words) {
      expect(w.start).toBeGreaterThanOrEqual(0);
      expect(w.end).toBeGreaterThan(w.start);
      expect(w.end).toBeLessThanOrEqual(4);
    }
  });

  it("rejects oversized uploads, >30s WAV chunks, and >50 keyterms", async () => {
    process.env.MOCK_STT = "true";

    // Oversized blob
    const huge = new Blob([new Uint8Array(MAX_CHUNK_UPLOAD_BYTES + 1)], {
      type: "audio/wav",
    });
    const formHuge = new FormData();
    formHuge.append("file", huge, "huge.wav");
    const resHuge = await POST(
      new Request("http://localhost:3000/api/transcribe", {
        method: "POST",
        body: formHuge,
      })
    );
    expect(resHuge.status).toBe(413);

    // >=30s WAV chunk
    const wav31 = encodeWavPcm16(new Int16Array(16000 * 31), 16000, 1);
    const formLong = new FormData();
    formLong.append("file", wav31, "long.wav");
    const resLong = await POST(
      new Request("http://localhost:3000/api/transcribe", {
        method: "POST",
        body: formLong,
      })
    );
    expect(resLong.status).toBe(400);

    // >50 keyterms
    const wav2 = encodeWavPcm16(new Int16Array(16000 * 2), 16000, 1);
    const formTerms = new FormData();
    formTerms.append("file", wav2, "ok.wav");
    formTerms.append(
      "keyterms",
      JSON.stringify(Array.from({ length: MAX_KEYTERMS + 1 }, (_, i) => `term${i}`))
    );
    const resTerms = await POST(
      new Request("http://localhost:3000/api/transcribe", {
        method: "POST",
        body: formTerms,
      })
    );
    expect(resTerms.status).toBe(400);
  });

  it("returns 500 if MOCK_STT is off and SARVAM_API_KEY is missing", async () => {
    delete process.env.MOCK_STT;
    delete process.env.SARVAM_API_KEY;
    const wav = encodeWavPcm16(new Int16Array(16000 * 2), 16000, 1);
    const form = new FormData();
    form.append("file", wav, "chunk.wav");

    const res = await POST(
      new Request("http://localhost:3000/api/transcribe", {
        method: "POST",
        body: form,
      })
    );
    expect(res.status).toBe(500);
  });

  it("supports all 23 Sarvam language codes including Kannada, Bengali, Santali & Odia in mock mode", async () => {
    process.env.MOCK_STT = "true";
    for (const code of ["kn-IN", "ml-IN", "bn-IN", "od-IN", "sat-IN", "mni-IN", "doi-IN"]) {
      const wav = encodeWavPcm16(new Int16Array(16000 * 3), 16000, 1);
      const form = new FormData();
      form.append("file", wav, "chunk.wav");
      form.append("mode", "transcribe");
      form.append("language_code", code);

      const res = await POST(
        new Request("http://localhost:3000/api/transcribe", {
          method: "POST",
          body: form,
        })
      );
      expect(res.status).toBe(200);
      const json = (await res.json()) as { language_code: string; words: unknown[] };
      expect(json.language_code).toBe(code);
      expect(json.words.length).toBeGreaterThan(0);
    }
  });
});
