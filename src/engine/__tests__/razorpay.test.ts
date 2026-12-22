import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import {
  verifyRazorpayPaymentSignature,
  verifyRazorpayWebhookSignature,
} from "@/lib/razorpay";

describe("Razorpay server signature verification", () => {
  it("verifies valid payment HMAC-SHA256 signature and rejects tampered signatures", () => {
    const secret = "test_rzp_secret_123";
    const orderId = "order_ABC123";
    const paymentId = "pay_XYZ789";
    const validSig = crypto
      .createHmac("sha256", secret)
      .update(`${orderId}|${paymentId}`)
      .digest("hex");

    expect(
      verifyRazorpayPaymentSignature({
        orderId,
        paymentId,
        signature: validSig,
        keySecret: secret,
      })
    ).toBe(true);

    expect(
      verifyRazorpayPaymentSignature({
        orderId,
        paymentId,
        signature: validSig.replace(/^./, validSig[0] === "a" ? "b" : "a"),
        keySecret: secret,
      })
    ).toBe(false);

    expect(
      verifyRazorpayPaymentSignature({
        orderId: "",
        paymentId,
        signature: validSig,
        keySecret: secret,
      })
    ).toBe(false);
  });

  it("verifies webhook signature against raw body", () => {
    const webhookSecret = "whsec_demo_999";
    const rawBody = JSON.stringify({ event: "payment.captured", payload: {} });
    const sig = crypto
      .createHmac("sha256", webhookSecret)
      .update(rawBody)
      .digest("hex");

    expect(
      verifyRazorpayWebhookSignature({
        rawBody,
        signatureHeader: sig,
        webhookSecret,
      })
    ).toBe(true);

    expect(
      verifyRazorpayWebhookSignature({
        rawBody: rawBody + " ",
        signatureHeader: sig,
        webhookSecret,
      })
    ).toBe(false);
  });
});
