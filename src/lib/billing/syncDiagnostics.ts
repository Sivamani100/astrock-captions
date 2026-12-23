import { hasSupabaseSecretKey } from "@/lib/supabase/admin";
import { getYoupiEnvConfig } from "@/lib/youpi";

export type BillingSyncDiagnostics = {
  hasAdminKey: boolean;
  hasWebhookSecret: boolean;
  hasGmailImap: boolean;
  hasExternalYoupi: boolean;
  autoSyncReady: boolean;
  channelLabel: string;
};

/**
 * Inspects server-side payment verification capabilities safely without leaking secret values.
 */
export function getBillingSyncDiagnostics(): BillingSyncDiagnostics {
  const hasAdminKey = hasSupabaseSecretKey();
  const hasWebhookSecret = Boolean(process.env.BANK_ALERT_WEBHOOK_SECRET?.trim());
  const hasGmailImap = Boolean(
    process.env.GMAIL_IMAP_USER?.trim() &&
      process.env.GMAIL_IMAP_APP_PASSWORD?.trim()
  );
  const hasExternalYoupi = getYoupiEnvConfig().configured;

  const autoSyncReady =
    hasAdminKey && (hasWebhookSecret || hasGmailImap || hasExternalYoupi);

  let channelLabel = "Manual Reference Verification";
  if (autoSyncReady) {
    const activeChannels: string[] = [];
    if (hasWebhookSecret) activeChannels.push("Bank SMS/Script Webhook");
    if (hasGmailImap) activeChannels.push("Gmail IMAP Observer");
    if (hasExternalYoupi) activeChannels.push("YouPI-PG Server");
    channelLabel = `Live Bank Sync Active (${activeChannels.join(" + ")})`;
  } else if (!hasAdminKey && (hasWebhookSecret || hasGmailImap || hasExternalYoupi)) {
    channelLabel = "Observer Configured — Waiting on SUPABASE_SECRET_KEY";
  }

  return {
    hasAdminKey,
    hasWebhookSecret,
    hasGmailImap,
    hasExternalYoupi,
    autoSyncReady,
    channelLabel,
  };
}
