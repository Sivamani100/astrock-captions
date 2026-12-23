export function isValidRiffWave(bytes: Uint8Array): boolean {
  if (bytes.byteLength < 44) return false;
  const header = String.fromCharCode(
    bytes[0] ?? 0,
    bytes[1] ?? 0,
    bytes[2] ?? 0,
    bytes[3] ?? 0
  );
  const wave = String.fromCharCode(
    bytes[8] ?? 0,
    bytes[9] ?? 0,
    bytes[10] ?? 0,
    bytes[11] ?? 0
  );
  return header === "RIFF" && wave === "WAVE";
}

export function sanitizeSubtitleLine(text: string): string {
  // Neutralize SRT/VTT cue delimiter injection and control characters cleanly
  return text
    .replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F\u007F]/g, "")
    .replace(/-->/g, "->");
}

export function getClientIp(request: Request): string {
  const fwd = request.headers.get("x-forwarded-for");
  if (fwd) {
    const first = fwd.split(",")[0]?.trim();
    if (first) return first;
  }
  return request.headers.get("x-real-ip")?.trim() || "127.0.0.1";
}

type Bucket = {
  count: number;
  resetAt: number;
};

const rateBuckets = new Map<string, Bucket>();

export function checkRateLimit(options: {
  key: string;
  maxRequests: number;
  windowMs: number;
}): { allowed: boolean; remaining: number; retryAfterSeconds: number } {
  const now = Date.now();
  const existing = rateBuckets.get(options.key);

  if (!existing || now >= existing.resetAt) {
    rateBuckets.set(options.key, {
      count: 1,
      resetAt: now + options.windowMs,
    });
    return {
      allowed: true,
      remaining: Math.max(0, options.maxRequests - 1),
      retryAfterSeconds: Math.ceil(options.windowMs / 1000),
    };
  }

  if (existing.count >= options.maxRequests) {
    return {
      allowed: false,
      remaining: 0,
      retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
    };
  }

  existing.count += 1;
  return {
    allowed: true,
    remaining: Math.max(0, options.maxRequests - existing.count),
    retryAfterSeconds: Math.max(1, Math.ceil((existing.resetAt - now) / 1000)),
  };
}

let dailySpendState = {
  dayKey: new Date().toISOString().slice(0, 10),
  totalSeconds: 0,
};

export function checkAndConsumeDailyBudget(
  secondsToAdd: number,
  dailyLimitSeconds = Number.parseInt(
    process.env.DAILY_STT_LIMIT_SECONDS ?? "86400",
    10
  )
): { allowed: boolean; usedSeconds: number; limitSeconds: number } {
  const today = new Date().toISOString().slice(0, 10);
  if (dailySpendState.dayKey !== today) {
    dailySpendState = { dayKey: today, totalSeconds: 0 };
  }
  const safeLimit =
    Number.isFinite(dailyLimitSeconds) && dailyLimitSeconds > 0
      ? dailyLimitSeconds
      : 86400;

  if (dailySpendState.totalSeconds + secondsToAdd > safeLimit) {
    return {
      allowed: false,
      usedSeconds: dailySpendState.totalSeconds,
      limitSeconds: safeLimit,
    };
  }

  dailySpendState.totalSeconds += Math.max(0, secondsToAdd);
  return {
    allowed: true,
    usedSeconds: dailySpendState.totalSeconds,
    limitSeconds: safeLimit,
  };
}

export function __resetSecurityCountersForTests(): void {
  rateBuckets.clear();
  dailySpendState = {
    dayKey: new Date().toISOString().slice(0, 10),
    totalSeconds: 0,
  };
}
