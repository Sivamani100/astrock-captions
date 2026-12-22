import { revalidatePath } from "next/cache";
import { NextResponse, type NextRequest } from "next/server";
import { createClient, hasSupabaseEnv } from "@/lib/supabase/server";

async function handleSignout(request: NextRequest) {
  if (hasSupabaseEnv()) {
    const supabase = await createClient();
    await supabase.auth.signOut();
  }
  revalidatePath("/", "layout");
  return NextResponse.redirect(new URL("/logout", request.url), { status: 302 });
}

export async function POST(request: NextRequest) {
  return handleSignout(request);
}

export async function GET(request: NextRequest) {
  return handleSignout(request);
}
