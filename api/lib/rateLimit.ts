import type { VercelRequest } from '@vercel/node';

// Fixed-window, per-IP rate limiter kept in the function instance's memory.
// It's best-effort: Vercel can run several instances and recycles them, so a
// determined client can get more than the limit. It still stops loops, casual
// abuse and accidental floods without adding a database. For a hard cap, add a
// Vercel Firewall rate-limit rule and a spend limit on the Groq account.

interface Window {
  count: number;
  resetAt: number;
}

const windows = new Map<string, Window>();

export function clientIp(request: VercelRequest): string {
  const forwarded = request.headers['x-forwarded-for'];
  const value = Array.isArray(forwarded) ? forwarded[0] : forwarded;
  return (
    value?.split(',')[0].trim() || request.socket?.remoteAddress || 'unknown'
  );
}

export function rateLimit(
  key: string,
  limit: number,
  windowMs: number
): { allowed: boolean; retryAfterSeconds: number } {
  const now = Date.now();

  // Drop expired windows so the map can't grow without bound
  if (windows.size > 5000) {
    for (const [k, w] of windows) if (w.resetAt <= now) windows.delete(k);
  }

  const current = windows.get(key);
  if (!current || current.resetAt <= now) {
    windows.set(key, { count: 1, resetAt: now + windowMs });
    return { allowed: true, retryAfterSeconds: 0 };
  }

  current.count += 1;
  return {
    allowed: current.count <= limit,
    retryAfterSeconds: Math.ceil((current.resetAt - now) / 1000),
  };
}
