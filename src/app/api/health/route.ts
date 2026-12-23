import { createClient as createSupabaseClient } from "@supabase/supabase-js";
import { NextResponse } from "next/server";
import { SITE_CONFIG } from "@/config/site";
import type { Database } from "@/lib/supabase/database.types";
import { getYoupiEnvConfig } from "@/lib/youpi";

export const runtime = "nodejs";

export async function GET() {
  const apiKeyConfigured = Boolean(process.env.SARVAM_API_KEY?.trim());
  const mockMode = process.env.MOCK_STT === "true";
  const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const supabaseKey = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY;
  const supabaseConfigured = Boolean(supabaseUrl && supabaseKey);

  let supabaseConnected = false;
  let activePlanCount = 0;

  if (supabaseUrl && supabaseKey) {
    try {
      const sb = createSupabaseClient<Database>(supabaseUrl, supabaseKey, {
        auth: { persistSession: false, autoRefreshToken: false },
      });
      const { data, error } = await sb
        .from("plans")
        .select("id", { count: "exact" });
      if (!error && Array.isArray(data)) {
        supabaseConnected = true;
        activePlanCount = data.length;
      }
    } catch {
      supabaseConnected = false;
    }
  }

  return NextResponse.json(
    {
      status: "ok",
      product: SITE_CONFIG.productName,
      service: "kapncut-engine",
      timestamp: new Date().toISOString(),
      transcription: {
        provider: "Sarvam Saaras v4",
        apiKeyConfigured,
        mockMode,
      },
      database: {
        provider: "Supabase Postgres",
        region: SITE_CONFIG.supabaseRegion,
        supabaseConfigured,
        supabaseConnected,
        activePlanCount,
      },
      youpiConfigured: getYoupiEnvConfig().configured,
      youpiPaymentMethod: getYoupiEnvConfig().paymentMethod,
    },
    { status: 200 }
  );
}
