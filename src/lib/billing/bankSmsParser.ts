export type ParsedBankCreditAlert = {
  amountRupees: string;
  amountPaise: number;
  utr: string | null;
  rawText: string;
};

/**
 * Parses Indian bank credit SMS / email notifications (HDFC, SBI, ICICI, Axis, Kotak, Paytm, GPay, PhonePe)
 * to extract exact credited amount in paise and 12-digit / alphanumeric UTR reference.
 * Rejects debit alerts and strips balance clauses ("Avl Bal", "Balance") before extraction.
 */
export function parseBankCreditAlert(rawInput: string): ParsedBankCreditAlert | null {
  if (!rawInput || typeof rawInput !== "string") return null;
  const text = rawInput.trim().slice(0, 4096);
  if (!text) return null;

  // Collapse whitespace so scanning is linear time
  const normalized = text.replace(/\s+/g, " ");

  // Must indicate an incoming credit
  const creditPattern =
    /\b(?:credited|received|deposit(?:ed)?|payment\s+received|money\s+received|upi\/cr|upi\s+credit|credit\s+alert|has\s+a\s+credit|credit\s+(?:of|by|for)|transferred\s+to\s+(?:your\s+)?(?:a\/c|account|wallet)|added\s+to\s+(?:your\s+)?(?:account|wallet))\b/i;
  if (!creditPattern.test(normalized)) {
    return null;
  }

  // Reject debit notifications that come before any credit keyword
  const debitIdx = normalized.search(
    /\b(?:debited|withdrawn|deducted|spent|paid rs|sent rs|paid inr|sent inr)\b/i
  );
  const creditIdx = normalized.search(
    /\b(?:credited|received|deposit(?:ed)?|has\s+a\s+credit|credit\s+(?:of|by|for)|credit\s+alert|upi\s+credit)\b/i
  );
  if (debitIdx !== -1 && (creditIdx === -1 || debitIdx < creditIdx)) {
    return null;
  }

  // Strip available balance clauses so account balance is never mistaken for order amount
  const balancePattern =
    /(?:(?:avl|avail|available|tot|total|ledger|clear|curr|current)(?:\s+(?:bal|balance|limit))?|bal|balance)\b[\s:=-]*(?:(?:rs\.?|inr|₹)\s*)?\b\d[\d,]{0,15}(?:\.\d{1,2})?/gi;
  const sanitized = normalized.replace(balancePattern, " ").trim();

  let amountClean: string | null = null;

  const directCreditMatch =
    sanitized.match(
      /(?:credited\s*(?:with|by|for)?|received|deposit(?:ed)?)\s*[:=-]?\s*(?:(?:rs\b\.?|inr\b)|₹)?[\s:=-]*([\d,]+(?:\.\d{1,2})?)/i
    ) ||
    sanitized.match(
      /(?:(?:rs\b\.?|inr\b)|₹)[\s:=-]*([\d,]+(?:\.\d{1,2})?)\s*(?:(?:has\s+been|is)\s+)?(?:credited|received|deposited)/i
    );
  if (directCreditMatch?.[1]) {
    amountClean = directCreditMatch[1].replace(/,/g, "");
  }

  if (!amountClean) {
    const prefixMatch = sanitized.match(
      /(?:(?:rs\b\.?|inr\b)|₹)[\s:=-]*([\d,]+(?:\.\d{1,2})?)/i
    );
    if (prefixMatch?.[1]) {
      amountClean = prefixMatch[1].replace(/,/g, "");
    }
  }

  if (!amountClean) {
    const suffixMatch = sanitized.match(
      /(?:^|[^\w.])([\d,]+(?:\.\d{1,2})?)[\s:=-]*(?:(?:rs\b\.?|inr\b)|₹)/i
    );
    if (suffixMatch?.[1]) {
      amountClean = suffixMatch[1].replace(/,/g, "");
    }
  }

  if (!amountClean || !/^\d+(\.\d{1,2})?$/.test(amountClean)) {
    return null;
  }

  const parts = amountClean.split(".");
  const rupees = Number(parts[0] ?? 0);
  const paiseFraction = Number((parts[1] ?? "").padEnd(2, "0").slice(0, 2));
  const amountPaise = rupees * 100 + paiseFraction;
  if (!Number.isFinite(amountPaise) || amountPaise <= 0) {
    return null;
  }

  // Extract 12-digit UTR / UPI RRN reference
  let utr: string | null = null;
  const utrPatterns = [
    /(?:upi\s*ref(?:erence)?\s*(?:no\.?|num)?|utr(?:\s*no\.?)?|rrn(?:\s*no\.?)?|txn\s*(?:id|ref|#)?|transaction\s*id|ref(?:no)?\.?)[\s:=-]+([a-zA-Z0-9\-_]{6,35})/i,
    /(?:upi\/(?:[0-9]+\/|cr\/)([a-zA-Z0-9\-_]{6,35}))/i,
    /\b([0-9]{12})\b/,
  ];
  for (const pat of utrPatterns) {
    const m = normalized.match(pat);
    if (m?.[1]) {
      utr = m[1].trim().toUpperCase();
      break;
    }
  }

  return {
    amountRupees: (amountPaise / 100).toFixed(2),
    amountPaise,
    utr,
    rawText: text,
  };
}
