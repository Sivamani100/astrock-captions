import { NextResponse } from "next/server";
import { SITE_CONFIG } from "@/config/site";

export const runtime = "nodejs";

export async function GET() {
  const apiKeyConfigured = Boolean(process.env.SARVAM_API_KEY?.trim());
  const mockMode = process.env.MOCK_STT === "true";

  return NextResponse.json(
    {
      status: "ok",
      product: SITE_CONFIG.productName,
      domain: SITE_CONFIG.domain,
      service: "kaptions-engine",
      mode: "browser-only",
      timestamp: new Date().toISOString(),
      transcription: {
        provider: "Sarvam Speech-to-Text",
        apiKeyConfigured,
        mockMode,
      },
    },
    { status: 200 }
  );
}
