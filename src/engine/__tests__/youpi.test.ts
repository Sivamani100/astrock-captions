import crypto from "node:crypto";
import { describe, expect, it } from "vitest";
import { resolvePlanCheckout } from "@/config/plans";
import { parseBankCreditAlert } from "@/lib/billing/bankSmsParser";
import {
  decodeMimeEmailText,
  isTrustedBankEmailSender,
} from "@/lib/billing/gmailImapPoller";
import {
  buildUpiPayUri,
  formatPaiseToRupees,
  generateUpiQrDataUrl,
  generateUpiQrSvg,
  isValidVpa,
  verifyYoupiWebhookSignature,
} from "@/lib/youpi";

describe("YouPI-PG checkout catalog & webhook HMAC verification", () => {
  it("resolves exact INR paise prices for all plans and top-ups", () => {
    expect(resolvePlanCheckout("feel-it", "once")?.amountPaise).toBe(100);
    expect(resolvePlanCheckout("week-pass", "weekly")?.amountPaise).toBe(6900);
    expect(resolvePlanCheckout("editor", "monthly")?.amountPaise).toBe(29900);
    expect(resolvePlanCheckout("editor", "yearly")?.amountPaise).toBe(299000);
    expect(resolvePlanCheckout("editor", "one_time")?.amountPaise).toBe(29900);
    expect(resolvePlanCheckout("editor-pro", "monthly")?.amountPaise).toBe(46900);
    expect(resolvePlanCheckout("editor-max", "monthly")?.amountPaise).toBe(96900);
    expect(resolvePlanCheckout("topup-autotrim-120", "once")?.amountPaise).toBe(4900);
    expect(formatPaiseToRupees(29900)).toBe("299.00");
    expect(formatPaiseToRupees(100)).toBe("1.00");
  });

  it("verifies valid YouPI-PG V1 and V2 webhook signatures with sha256= prefix", () => {
    const secret = "whsec_youpi_test_secret_123";
    const ts = Date.now();
    const deliveryId = "del_abc_123";
    const rawBody = JSON.stringify({
      event: "RECONCILED",
      deliveryId,
      timestamp: ts,
      paymentId: "pay_uuid_1",
      orderId: "KC-EDITOR-ABC123",
      amount: "299.00",
      amountPaise: 29900,
      currency: "INR",
      method: "UPI",
      utr: "412345678901",
      settlementState: "RECONCILED",
    });

    const sig1 =
      "sha256=" +
      crypto.createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");
    const sig2 =
      "sha256=" +
      crypto
        .createHmac("sha256", secret)
        .update(`${ts}.${rawBody}`, "utf8")
        .digest("hex");

    const ok = verifyYoupiWebhookSignature({
      rawBody,
      signatureHeader: sig1,
      signatureV2Header: sig2,
      timestampHeader: String(ts),
      deliveryIdHeader: deliveryId,
      webhookSecret: secret,
      nowMs: ts + 5000,
    });

    expect(ok.valid).toBe(true);
    expect(ok.payload?.orderId).toBe("KC-EDITOR-ABC123");
    expect(ok.payload?.amountPaise).toBe(29900);
  });

  it("rejects tampered signatures, stale timestamps, and deliveryId mismatches", () => {
    const secret = "whsec_youpi_test_secret_123";
    const ts = Date.now();
    const rawBody = JSON.stringify({
      event: "OBSERVED_SUCCESS",
      deliveryId: "del_1",
      timestamp: ts,
      orderId: "KC-FEEL-IT-1",
      amount: "15.00",
      amountPaise: 1500,
    });
    const validSig1 =
      "sha256=" +
      crypto.createHmac("sha256", secret).update(rawBody, "utf8").digest("hex");

    // Tampered V1 signature
    expect(
      verifyYoupiWebhookSignature({
        rawBody,
        signatureHeader: "sha256=" + "0".repeat(64),
        webhookSecret: secret,
      }).valid
    ).toBe(false);

    // Missing sha256= prefix
    expect(
      verifyYoupiWebhookSignature({
        rawBody,
        signatureHeader: validSig1.replace("sha256=", ""),
        webhookSecret: secret,
      }).valid
    ).toBe(false);

    // Expired timestamp (> 2h)
    expect(
      verifyYoupiWebhookSignature({
        rawBody,
        signatureHeader: validSig1,
        timestampHeader: String(ts),
        webhookSecret: secret,
        nowMs: ts + 3 * 60 * 60 * 1000,
      }).valid
    ).toBe(false);

    // Delivery ID mismatch
    expect(
      verifyYoupiWebhookSignature({
        rawBody,
        signatureHeader: validSig1,
        timestampHeader: String(ts),
        deliveryIdHeader: "del_wrong",
        webhookSecret: secret,
        nowMs: ts + 1000,
      }).valid
    ).toBe(false);
  });

  it("validates NPCI UPI VPA, builds exact upi://pay URIs, and renders SVG QR", async () => {
    expect(isValidVpa("arkiolabs@okicici")).toBe(true);
    expect(isValidVpa("9876543210@ybl")).toBe(true);
    expect(isValidVpa("invalid-vpa")).toBe(false);

    const uri = buildUpiPayUri({
      payeeVpa: "arkiolabs@okicici",
      payeeName: "Arkio Labs",
      amountInPaise: 100,
      orderId: "KC-FEEL-IT-1234",
      note: "KapnCut Feel It",
    });

    expect(uri.startsWith("upi://pay?")).toBe(true);
    expect(uri).toContain("pa=arkiolabs@okicici");
    expect(uri).toContain("am=1.00");
    expect(uri).toContain("cu=INR");
    expect(uri).not.toContain("tr=");
    expect(uri).not.toContain("+");

    const dataUrl = await generateUpiQrDataUrl(uri);
    expect(dataUrl.startsWith("data:image/png;base64,")).toBe(true);

    const svg = await generateUpiQrSvg(uri);
    expect(svg).toContain("<svg");
    expect(svg).toContain("</svg>");
  });

  it("parses Indian bank credit SMS alerts accurately while rejecting debits and ignoring balance", () => {
    const hdfcCredit = parseBankCreditAlert(
      "Amt Sent? No: Rs 15.00 credited to HDFC Bank A/c xx1234 via UPI/435812345678 from SIVA. Avl Bal Rs 54,320.00"
    );
    expect(hdfcCredit).not.toBeNull();
    expect(hdfcCredit?.amountPaise).toBe(1500);
    expect(hdfcCredit?.utr).toBe("435812345678");

    const sbiCredit = parseBankCreditAlert(
      "Your A/c XXXXX6789 is credited with INR 299.00 on 23-12-26 by UPI Ref No 600122334455. Clear Bal Rs 12000.50"
    );
    expect(sbiCredit).not.toBeNull();
    expect(sbiCredit?.amountPaise).toBe(29900);
    expect(sbiCredit?.utr).toBe("600122334455");

    const sbiOneRupee = parseBankCreditAlert(
      "Dear UPI user A/C X4274 credited by Rs 1.0 on date 23Dec26 by ePay Refno 635812345678. Avl Bal Rs 5000.00 -SBI"
    );
    expect(sbiOneRupee).not.toBeNull();
    expect(sbiOneRupee?.amountPaise).toBe(100);
    expect(sbiOneRupee?.utr).toBe("635812345678");

    const phonePeOneRupee = parseBankCreditAlert(
      "Received Rs.1 from SIVA on PhonePe. Ref: T26122311089988"
    );
    expect(phonePeOneRupee).not.toBeNull();
    expect(phonePeOneRupee?.amountPaise).toBe(100);
    expect(phonePeOneRupee?.utr).toBe("T26122311089988");

    const debitSms = parseBankCreditAlert(
      "Rs 469.00 debited from A/c xx4321 via UPI Ref No 998877665544. Avl Bal Rs 1000.00"
    );
    expect(debitSms).toBeNull();
  });

  it("validates official bank email domains and decodes quoted-printable MIME bodies", () => {
    expect(isTrustedBankEmailSender("SBI Alerts <cbsalerts.sbi@sbi.co.in>")).toBe(true);
    expect(isTrustedBankEmailSender("PhonePe <noreply@phonepe.com>")).toBe(true);
    expect(isTrustedBankEmailSender("attacker@gmail.com")).toBe(false);

    const decoded = decodeMimeEmailText(
      "<p>Dear Customer, INR 1.00=20credited to A/c=0Aby UPI Ref No 635898765432.</p>"
    );
    expect(decoded).toContain("INR 1.00 credited");
    const parsed = parseBankCreditAlert(decoded);
    expect(parsed?.amountPaise).toBe(100);
    expect(parsed?.utr).toBe("635898765432");
  });
});
