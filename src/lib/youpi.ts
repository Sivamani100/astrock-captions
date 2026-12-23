import crypto from "node:crypto";
import QRCode from "qrcode";

export function isValidVpa(vpa: string): boolean {
  const clean = vpa.trim();
  return /^[a-zA-Z0-9._-]{2,256}@[a-zA-Z0-9._-]{2,64}$/.test(clean);
}

export function buildUpiPayUri(params: {
  payeeVpa: string;
  payeeName: string;
  amountInPaise: number;
  orderId: string;
  note?: string;
}): string {
  if (!isValidVpa(params.payeeVpa)) {
    throw new Error("Invalid receiving UPI ID (VPA).");
  }
  const vpa = params.payeeVpa.trim();
  const name = (params.payeeName.trim() || "Merchant").slice(0, 64);
  const amountStr = (Math.max(0, Math.round(params.amountInPaise)) / 100).toFixed(2);
  const cleanNote = (params.note ?? `KapnCut ${params.orderId}`)
    .replace(/[^a-zA-Z0-9 ._-]/g, " ")
    .replace(/\s+/g, " ")
    .trim()
    .slice(0, 60);

  return `upi://pay?pa=${vpa}&pn=${encodeURIComponent(name)}&am=${amountStr}&cu=INR&tn=${encodeURIComponent(cleanNote)}`;
}

export async function generateUpiQrDataUrl(upiUri: string): Promise<string> {
  return QRCode.toDataURL(upiUri, {
    type: "image/png",
    width: 520,
    margin: 4,
    errorCorrectionLevel: "M",
    color: {
      dark: "#000000",
      light: "#ffffff",
    },
  });
}

export async function generateUpiQrSvg(upiUri: string): Promise<string> {
  const rawSvg = await QRCode.toString(upiUri, {
    type: "svg",
    errorCorrectionLevel: "M",
    margin: 4,
    color: {
      dark: "#000000",
      light: "#ffffff",
    },
  });
  return rawSvg.replace(
    "<svg ",
    '<svg class="block w-full h-full" '
  );
}

export function timingSafeEqualHex(a: string, b: string): boolean {
  const cleanA = a.trim().toLowerCase();
  const cleanB = b.trim().toLowerCase();
  if (cleanA.length === 0 || cleanA.length !== cleanB.length) {
    return false;
  }
  const bufA = Buffer.from(cleanA, "utf8");
  const bufB = Buffer.from(cleanB, "utf8");
  if (bufA.length !== bufB.length) return false;
  return crypto.timingSafeEqual(bufA, bufB);
}

export type YoupiPaymentMethod = "UPI" | "MANUAL_UPI";

export type YoupiCreatePaymentResponse = {
  paymentId: string;
  orderId: string;
  amount: string;
  amountPaise: string | number;
  currency: string;
  status: string;
  queuePosition?: number;
  checkoutUrl: string;
  activeSessionDetected?: boolean;
};

export type YoupiPaymentDetailsResponse = {
  paymentId: string;
  orderId: string;
  amount: string;
  amountPaise: string | number;
  currency: string;
  status: string;
  method?: string;
  utr?: string;
  settlementState?: string;
  verificationLevel?: number;
  completedAt?: string | null;
  metadata?: Record<string, unknown>;
};

export type YoupiWebhookPayload = {
  event: string;
  deliveryId?: string;
  timestamp?: number | string;
  paymentId?: string;
  orderId: string;
  attemptId?: string;
  amount: string;
  amountPaise: number | string;
  currency?: string;
  method?: string;
  utr?: string;
  verificationTag?: string;
  verificationLevel?: number;
  completedAt?: string;
  settlementState?: string;
  metadata?: Record<string, unknown>;
};

export function getYoupiEnvConfig() {
  const apiUrl = (process.env.YOUPI_API_URL ?? "").trim().replace(/\/+$/, "");
  const merchantId = (process.env.YOUPI_MERCHANT_ID ?? "").trim();
  const merchantApiKey = (process.env.YOUPI_MERCHANT_API_KEY ?? "").trim();
  const webhookSecret = (process.env.YOUPI_WEBHOOK_SECRET ?? "").trim();
  const methodRaw = (process.env.YOUPI_PAYMENT_METHOD ?? "UPI").trim().toUpperCase();
  const paymentMethod: YoupiPaymentMethod =
    methodRaw === "MANUAL_UPI" ? "MANUAL_UPI" : "UPI";
  const autoActivateOnObserved =
    process.env.YOUPI_AUTO_ACTIVATE_ON_OBSERVED === "true";

  return {
    apiUrl,
    merchantId,
    merchantApiKey,
    webhookSecret,
    paymentMethod,
    autoActivateOnObserved,
    configured: Boolean(apiUrl && merchantId && merchantApiKey && webhookSecret),
  };
}

export function isYoupiConfigured(): boolean {
  return getYoupiEnvConfig().configured;
}

export function formatPaiseToRupees(paise: number): string {
  return (Math.max(0, Math.round(paise)) / 100).toFixed(2);
}

export async function createYoupiPaymentSession(params: {
  orderId: string;
  amountInPaise: number;
  currency?: string;
  description?: string;
  returnUrl: string;
  customer?: {
    name?: string;
    email?: string;
    phoneNumber?: string;
  };
  metadata?: Record<string, unknown>;
  idempotencyKey?: string;
}): Promise<YoupiCreatePaymentResponse> {
  const cfg = getYoupiEnvConfig();
  if (!cfg.apiUrl || !cfg.merchantId || !cfg.merchantApiKey) {
    throw new Error(
      "YouPI-PG is not configured. Set YOUPI_API_URL, YOUPI_MERCHANT_ID, YOUPI_MERCHANT_API_KEY, and YOUPI_WEBHOOK_SECRET in .env.local."
    );
  }

  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    "X-Merchant-Id": cfg.merchantId,
    "X-Merchant-Key": cfg.merchantApiKey,
  };
  if (params.idempotencyKey) {
    headers["Idempotency-Key"] = params.idempotencyKey;
  }

  const body = {
    orderId: params.orderId,
    amount: formatPaiseToRupees(params.amountInPaise),
    currency: params.currency ?? "INR",
    method: cfg.paymentMethod,
    description: params.description,
    returnUrl: params.returnUrl,
    customer: params.customer,
    metadata: params.metadata ?? {},
  };

  const res = await fetch(`${cfg.apiUrl}/api/v1/payments`, {
    method: "POST",
    headers,
    body: JSON.stringify(body),
    cache: "no-store",
    signal: AbortSignal.timeout(12000),
  });

  if (!res.ok) {
    const errText = await res.text().catch(() => "");
    throw new Error(
      `YouPI-PG checkout creation failed (HTTP ${res.status}): ${errText.slice(0, 260)}`
    );
  }

  const json = (await res.json()) as YoupiCreatePaymentResponse;
  if (!json.paymentId || !json.checkoutUrl) {
    throw new Error("YouPI-PG returned an incomplete checkout session.");
  }
  return json;
}

export async function getYoupiPaymentStatus(
  paymentId: string
): Promise<YoupiPaymentDetailsResponse | null> {
  const cfg = getYoupiEnvConfig();
  if (!cfg.apiUrl || !cfg.merchantApiKey) {
    return null;
  }

  const res = await fetch(
    `${cfg.apiUrl}/api/v1/payments/${encodeURIComponent(paymentId)}`,
    {
      method: "GET",
      headers: {
        "X-Merchant-Id": cfg.merchantId,
        "X-Merchant-Key": cfg.merchantApiKey,
      },
      cache: "no-store",
      signal: AbortSignal.timeout(8000),
    }
  );

  if (!res.ok) return null;
  return (await res.json()) as YoupiPaymentDetailsResponse;
}

function stripSha256Prefix(value: string): string {
  const trimmed = value.trim();
  return trimmed.toLowerCase().startsWith("sha256=")
    ? trimmed.slice(7).trim()
    : trimmed;
}

/**
 * Verifies YouPI-PG webhook authenticity following WebhookEngine + @youpi/merchant-sdk:
 * - X-Gateway-Signature: sha256=HMAC-SHA256(webhookSecret, rawBody)
 * - Optional X-Gateway-Signature-V2: sha256=HMAC-SHA256(webhookSecret, "${timestamp}.${rawBody}")
 * - Optional X-Gateway-Timestamp freshness window (2h covers gateway backoff retries)
 * - Optional X-Gateway-Delivery-Id matching parsed payload deliveryId
 */
export function verifyYoupiWebhookSignature(options: {
  rawBody: string;
  signatureHeader: string | null;
  signatureV2Header?: string | null;
  timestampHeader?: string | null;
  deliveryIdHeader?: string | null;
  webhookSecret: string;
  toleranceMs?: number;
  nowMs?: number;
}): {
  valid: boolean;
  reason?: string;
  payload?: YoupiWebhookPayload;
} {
  const {
    rawBody,
    signatureHeader,
    signatureV2Header = null,
    timestampHeader = null,
    deliveryIdHeader = null,
    webhookSecret,
    toleranceMs = 2 * 60 * 60 * 1000,
    nowMs = Date.now(),
  } = options;

  if (!rawBody || !signatureHeader || !webhookSecret) {
    return { valid: false, reason: "Missing raw body, signature header, or secret." };
  }

  const trimmedSig = signatureHeader.trim();
  if (!trimmedSig.toLowerCase().startsWith("sha256=")) {
    return { valid: false, reason: "Expected X-Gateway-Signature format sha256=<hex>." };
  }
  const actualHex = stripSha256Prefix(trimmedSig);

  if (timestampHeader !== null && timestampHeader !== "") {
    const tsNum = Number(timestampHeader);
    if (!Number.isFinite(tsNum) || Math.abs(nowMs - tsNum) > toleranceMs) {
      return { valid: false, reason: "Webhook timestamp outside allowed freshness window." };
    }
  }

  const expectedV1 = crypto
    .createHmac("sha256", webhookSecret)
    .update(rawBody, "utf8")
    .digest("hex");

  const expectedTimestamped =
    timestampHeader !== null && timestampHeader !== ""
      ? crypto
          .createHmac("sha256", webhookSecret)
          .update(`${timestampHeader}.${rawBody}`, "utf8")
          .digest("hex")
      : null;

  const v1MatchesRaw = timingSafeEqualHex(expectedV1, actualHex);
  const v1MatchesTs =
    expectedTimestamped !== null &&
    timingSafeEqualHex(expectedTimestamped, actualHex);

  if (!v1MatchesRaw && !v1MatchesTs) {
    return { valid: false, reason: "Webhook V1 HMAC signature mismatch." };
  }

  if (signatureV2Header && signatureV2Header.trim()) {
    if (!timestampHeader || !expectedTimestamped) {
      return { valid: false, reason: "X-Gateway-Signature-V2 requires X-Gateway-Timestamp." };
    }
    const v2Hex = stripSha256Prefix(signatureV2Header);
    if (!timingSafeEqualHex(expectedTimestamped, v2Hex)) {
      return { valid: false, reason: "Webhook V2 HMAC signature mismatch." };
    }
  }

  let parsed: YoupiWebhookPayload;
  try {
    parsed = JSON.parse(rawBody) as YoupiWebhookPayload;
  } catch {
    return { valid: false, reason: "Invalid JSON payload." };
  }

  if (parsed.timestamp !== undefined && parsed.timestamp !== null) {
    const bodyTs = Number(parsed.timestamp);
    if (!Number.isFinite(bodyTs) || Math.abs(nowMs - bodyTs) > toleranceMs) {
      return { valid: false, reason: "Signed payload timestamp outside tolerance window." };
    }
    if (
      timestampHeader !== null &&
      timestampHeader !== "" &&
      String(timestampHeader).trim() !== String(parsed.timestamp).trim()
    ) {
      return { valid: false, reason: "Header timestamp does not match signed payload." };
    }
  }

  if (
    deliveryIdHeader &&
    parsed.deliveryId &&
    String(deliveryIdHeader).trim() !== String(parsed.deliveryId).trim()
  ) {
    return { valid: false, reason: "Delivery ID header mismatch." };
  }

  return { valid: true, payload: parsed };
}
