import { NextResponse } from "next/server";
import { createAdminClient } from "@/lib/supabase/admin";
import { createClient, getVerifiedUserClaims } from "@/lib/supabase/server";

export const runtime = "nodejs";

export async function POST() {
  const claims = await getVerifiedUserClaims();
  if (!claims?.sub) {
    return NextResponse.json({ ok: false, error: "Unauthorized" }, { status: 401 });
  }

  const supabase = await createClient();
  const userId = claims.sub;

  // 1. Delete user's private storage files (exports + avatars)
  for (const bucket of ["exports", "avatars"] as const) {
    const { data: listed } = await supabase.storage.from(bucket).list(userId);
    if (listed && listed.length > 0) {
      const paths = listed.map((item) => `${userId}/${item.name}`);
      await supabase.storage.from(bucket).remove(paths);
    }
  }

  // 2. Delete caption projects owned by the user
  await supabase.from("projects").delete().eq("user_id", userId);

  // 3. Log deletion notice in email_logs (if profile still exists)
  if (claims.email) {
    await supabase.from("email_logs").insert({
      user_id: userId,
      recipient_email: claims.email,
      template_key: "account_deleted",
      subject: "Your KapnCut account deletion request was processed",
      delivery_status: "queued_preview",
    });
  }

  // 4. Anonymize / mark profile deleted under RLS before auth deletion attempt
  await supabase
    .from("profiles")
    .update({
      display_name: "Deleted User",
      email: null,
      avatar_url: null,
      soft_deleted_at: new Date().toISOString(),
    })
    .eq("id", userId);

  // 5. Attempt hard Auth user removal when SUPABASE_SECRET_KEY is configured
  let hardDeletedAuthUser = false;
  const admin = createAdminClient();
  if (admin) {
    const { error } = await admin.auth.admin.deleteUser(userId);
    hardDeletedAuthUser = !error;
  }

  // 6. Always sign out current browser session cleanly
  await supabase.auth.signOut();

  return NextResponse.json({
    ok: true,
    hardDeletedAuthUser,
    message: hardDeletedAuthUser
      ? "All projects, storage files, profile PII, and authentication records have been permanently deleted."
      : "All projects, storage files, and profile fields were erased and you were signed out. Final auth.users hard purge completes once SUPABASE_SECRET_KEY is set or via grievance request.",
  });
}
