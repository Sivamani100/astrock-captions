import tls from "node:tls";
import { parseBankCreditAlert } from "@/lib/billing/bankSmsParser";
import { fulfillYoupiPayment } from "@/lib/billing/fulfill";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Database } from "@/lib/supabase/database.types";

type PaymentRow = Database["public"]["Tables"]["payments"]["Row"];

export const TRUSTED_BANK_EMAIL_DOMAINS = [
  "bank.in",
  "sbi.co.in",
  "onlinesbi.com",
  "hdfcbank.net",
  "hdfcbank.com",
  "icicibank.com",
  "axisbank.com",
  "kotak.com",
  "phonepe.com",
  "paytm.com",
  "paytmbank.com",
  "google.com",
  "npci.org.in",
  "yesbank.in",
  "idfcfirstbank.com",
  "indusind.com",
] as const;

export function isTrustedBankEmailSender(fromHeader: string): boolean {
  if (!fromHeader || typeof fromHeader !== "string") return false;
  const emailMatch = fromHeader.match(/<([^>]+)>/);
  const rawAddr = (emailMatch?.[1] ?? fromHeader).trim().toLowerCase();
  const atIdx = rawAddr.lastIndexOf("@");
  const domain = atIdx >= 0 ? rawAddr.slice(atIdx + 1) : rawAddr;
  if (!domain) return false;

  const extra = (process.env.GMAIL_IMAP_TRUSTED_DOMAINS ?? "")
    .split(",")
    .map((s) => s.trim().toLowerCase())
    .filter(Boolean);

  const allowed = [...TRUSTED_BANK_EMAIL_DOMAINS, ...extra];
  return allowed.some((d) => domain === d || domain.endsWith(`.${d}`));
}

export function decodeMimeEmailText(raw: string): string {
  if (!raw) return "";
  // Join quoted-printable soft line breaks
  let text = raw.replace(/=\r?\n/g, "");
  // Decode quoted-printable =XX hex bytes
  text = text.replace(/=([0-9A-Fa-f]{2})/g, (_, hex: string) =>
    String.fromCharCode(parseInt(hex, 16))
  );
  // Strip HTML tags & collapse whitespace cleanly
  text = text
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/gi, " ")
    .replace(/&amp;/gi, "&")
    .replace(/\s+/g, " ")
    .trim();
  return text.slice(0, 4096);
}

function formatImapSinceDate(date: Date): string {
  const months = [
    "Jan",
    "Feb",
    "Mar",
    "Apr",
    "May",
    "Jun",
    "Jul",
    "Aug",
    "Sep",
    "Oct",
    "Nov",
    "Dec",
  ];
  const day = String(date.getUTCDate()).padStart(2, "0");
  const mon = months[date.getUTCMonth()] ?? "Jan";
  const year = date.getUTCFullYear();
  return `${day}-${mon}-${year}`;
}

function quoteImapString(val: string): string {
  return `"${val.replace(/\\/g, "\\\\").replace(/"/g, '\\"')}"`;
}

class SimpleImapClient {
  private socket: tls.TLSSocket;
  private buffer = "";
  private tagCounter = 0;

  private constructor(socket: tls.TLSSocket) {
    this.socket = socket;
    this.socket.setEncoding("utf8");
    this.socket.on("data", (chunk: string) => {
      this.buffer += chunk;
    });
  }

  static async connect(host: string, port: number, timeoutMs = 6000): Promise<SimpleImapClient> {
    return new Promise((resolve, reject) => {
      let settled = false;
      const timer = setTimeout(() => {
        if (!settled) {
          settled = true;
          socket.destroy();
          reject(new Error("IMAP connection timed out"));
        }
      }, timeoutMs);

      const socket = tls.connect(
        { host, port, rejectUnauthorized: true },
        async () => {
          try {
            const client = new SimpleImapClient(socket);
            await client.waitForRegex(/\r\n/);
            clearTimeout(timer);
            if (!settled) {
              settled = true;
              resolve(client);
            }
          } catch (err) {
            clearTimeout(timer);
            if (!settled) {
              settled = true;
              socket.destroy();
              reject(err);
            }
          }
        }
      );

      socket.on("error", (err) => {
        clearTimeout(timer);
        if (!settled) {
          settled = true;
          reject(err);
        }
      });
    });
  }

  private waitForRegex(pattern: RegExp, timeoutMs = 5000): Promise<string> {
    return new Promise((resolve, reject) => {
      const check = () => {
        const m = this.buffer.match(pattern);
        if (m && typeof m.index === "number") {
          const endIdx = m.index + m[0].length;
          const out = this.buffer.slice(0, endIdx);
          this.buffer = this.buffer.slice(endIdx);
          return out;
        }
        return null;
      };

      const existing = check();
      if (existing !== null) {
        resolve(existing);
        return;
      }

      const timer = setTimeout(() => {
        cleanup();
        reject(new Error("IMAP response timed out"));
      }, timeoutMs);

      const onData = () => {
        const hit = check();
        if (hit !== null) {
          cleanup();
          resolve(hit);
        }
      };

      const onClose = () => {
        cleanup();
        reject(new Error("IMAP socket closed unexpectedly"));
      };

      const cleanup = () => {
        clearTimeout(timer);
        this.socket.off("data", onData);
        this.socket.off("close", onClose);
        this.socket.off("error", onClose);
      };

      this.socket.on("data", onData);
      this.socket.on("close", onClose);
      this.socket.on("error", onClose);
    });
  }

  async command(cmd: string): Promise<string> {
    const tag = `k${++this.tagCounter}`;
    this.socket.write(`${tag} ${cmd}\r\n`);
    const tagDone = new RegExp(`(?:^|\\r\\n)${tag} (OK|NO|BAD)[^\\r\\n]*\\r\\n`);
    const response = await this.waitForRegex(tagDone);
    if (!new RegExp(`(?:^|\\r\\n)${tag} OK`).test(response)) {
      throw new Error(`IMAP command failed (${cmd.split(" ")[0]})`);
    }
    return response;
  }

  close() {
    try {
      this.socket.write("k999 LOGOUT\r\n");
    } catch {
      // ignore
    }
    this.socket.destroy();
  }
}

type ImapFetchedMessage = {
  uid: string;
  from: string;
  subject: string;
  dateMs: number;
  bodyText: string;
};

function parseImapFetchBlock(rawResponse: string): ImapFetchedMessage[] {
  const messages: ImapFetchedMessage[] = [];
  const chunks = rawResponse.split(/(?:^|\r\n)\* \d+ FETCH /);

  for (const rawChunk of chunks) {
    const uidMatch = rawChunk.match(/UID (\d+)/i);
    if (!uidMatch) continue;
    const uid = uidMatch[1] ?? "";

    const fromMatch = rawChunk.match(/^From:\s*([^\r\n]+)/im);
    const subjectMatch = rawChunk.match(/^Subject:\s*([^\r\n]+)/im);
    const dateMatch = rawChunk.match(/^Date:\s*([^\r\n]+)/im);
    const internalDateMatch = rawChunk.match(/INTERNALDATE "([^"]+)"/i);

    let dateMs = Date.now();
    if (dateMatch?.[1]) {
      const parsed = Date.parse(dateMatch[1].trim());
      if (Number.isFinite(parsed)) dateMs = parsed;
    } else if (internalDateMatch?.[1]) {
      const parsed = Date.parse(internalDateMatch[1].trim());
      if (Number.isFinite(parsed)) dateMs = parsed;
    }

    const from = fromMatch?.[1]?.trim() ?? "";
    const subject = subjectMatch?.[1]?.trim() ?? "";
    const decoded = decodeMimeEmailText(`${subject} ${rawChunk}`);

    messages.push({
      uid,
      from,
      subject,
      dateMs,
      bodyText: decoded,
    });
  }

  return messages;
}

let lastPollStartedMs = 0;
let activePollPromise: Promise<{ matchedOrderId?: string } | null> | null = null;

/**
 * Polls Gmail via TLS IMAP for recent trusted bank credit emails matching an active pending order.
 * Safe under high-frequency polling via single-flight lock + 2.5s cooldown.
 */
export async function pollGmailBankAlertsForOrder(
  targetOrder: PaymentRow
): Promise<{ matchedOrderId?: string } | null> {
  const user = process.env.GMAIL_IMAP_USER?.trim();
  const appPassword = process.env.GMAIL_IMAP_APP_PASSWORD?.trim();
  if (!user || !appPassword) return null;

  const admin = createAdminClient();
  if (!admin) return null;

  if (activePollPromise) {
    return activePollPromise;
  }

  const now = Date.now();
  if (now - lastPollStartedMs < 2500) {
    return null;
  }

  lastPollStartedMs = now;
  activePollPromise = (async () => {
    const host = process.env.GMAIL_IMAP_HOST?.trim() || "imap.gmail.com";
    const port = Number(process.env.GMAIL_IMAP_PORT || 993);
    let client: SimpleImapClient | null = null;

    try {
      client = await SimpleImapClient.connect(host, port, 6000);
      await client.command(`LOGIN ${quoteImapString(user)} ${quoteImapString(appPassword)}`);
      await client.command("EXAMINE INBOX");

      const yesterday = new Date(Date.now() - 24 * 60 * 60 * 1000);
      const searchRes = await client.command(`UID SEARCH SINCE ${formatImapSinceDate(yesterday)}`);
      const searchLine = searchRes
        .split(/\r?\n/)
        .find((l) => l.startsWith("* SEARCH"));

      const uids = (searchLine ?? "")
        .replace("* SEARCH", "")
        .trim()
        .split(/\s+/)
        .filter((u) => /^\d+$/.test(u));

      if (uids.length === 0) return null;

      // Inspect only the newest 15 emails for fast, bounded execution
      const recentUids = uids.slice(-15).join(",");
      const fetchRes = await client.command(
        `UID FETCH ${recentUids} (UID INTERNALDATE BODY.PEEK[HEADER.FIELDS (FROM SUBJECT DATE)] BODY.PEEK[TEXT])`
      );

      const messages = parseImapFetchBlock(fetchRes).reverse();
      const orderCreatedMs = new Date(targetOrder.created_at).getTime();

      for (const msg of messages) {
        if (!isTrustedBankEmailSender(msg.from)) continue;
        // Reject historical alerts from long before checkout started
        if (msg.dateMs < orderCreatedMs - 45_000) continue;

        const parsedAlert = parseBankCreditAlert(msg.bodyText);
        if (!parsedAlert) continue;
        if (parsedAlert.amountPaise !== targetOrder.amount) continue;

        if (parsedAlert.utr) {
          const { data: dupUtr } = await admin
            .from("payments")
            .select("id")
            .eq("utr", parsedAlert.utr)
            .in("status", ["paid", "captured"])
            .limit(1)
            .maybeSingle();
          if (dupUtr) continue;
        }

        const fulfillment = await fulfillYoupiPayment({
          payment: targetOrder,
          utr: parsedAlert.utr,
          note: `Auto-verified via Gmail IMAP Bank Alert${parsedAlert.utr ? ` (UTR ${parsedAlert.utr})` : ""}`,
        });

        if (fulfillment.ok) {
          return { matchedOrderId: targetOrder.order_id ?? String(targetOrder.id) };
        }
      }

      return null;
    } catch {
      return null;
    } finally {
      if (client) client.close();
      activePollPromise = null;
    }
  })();

  return activePollPromise;
}
