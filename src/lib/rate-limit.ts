/**
 * In-memory sliding window rate limiter.
 * 
 * Usage:
 *   const limiter = rateLimit({ windowMs: 60_000, max: 5 });
 *   const result = limiter.check(identifier);
 *   if (!result.allowed) return new Response(..., { status: 429, headers: { "Retry-After": String(result.retryAfter) } });
 */

interface RateLimitConfig {
  windowMs: number; // Window size in milliseconds
  max: number;      // Max requests per window
}

interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  retryAfter: number; // Seconds until next allowed request (0 if allowed)
}

interface WindowEntry {
  timestamps: number[];
}

const stores = new Map<string, Map<string, WindowEntry>>();

export function rateLimit(config: RateLimitConfig) {
  const { windowMs, max } = config;
  const storeKey = `${windowMs}-${max}`;

  if (!stores.has(storeKey)) {
    stores.set(storeKey, new Map());
  }

  const store = stores.get(storeKey)!;

  // Periodically clean up old entries (every 60s)
  const cleanupInterval = 60_000;
  let lastCleanup = Date.now();

  function cleanup() {
    const now = Date.now();
    if (now - lastCleanup < cleanupInterval) return;
    lastCleanup = now;

    for (const [key, entry] of store) {
      entry.timestamps = entry.timestamps.filter((t) => now - t < windowMs);
      if (entry.timestamps.length === 0) {
        store.delete(key);
      }
    }
  }

  return {
    check(identifier: string): RateLimitResult {
      cleanup();

      const now = Date.now();
      let entry = store.get(identifier);

      if (!entry) {
        entry = { timestamps: [] };
        store.set(identifier, entry);
      }

      // Remove timestamps outside the window
      entry.timestamps = entry.timestamps.filter((t) => now - t < windowMs);

      if (entry.timestamps.length >= max) {
        // Rate limited
        const oldestInWindow = entry.timestamps[0];
        const retryAfterMs = oldestInWindow + windowMs - now;
        return {
          allowed: false,
          remaining: 0,
          retryAfter: Math.ceil(retryAfterMs / 1000),
        };
      }

      // Allow and record
      entry.timestamps.push(now);
      return {
        allowed: true,
        remaining: max - entry.timestamps.length,
        retryAfter: 0,
      };
    },
  };
}

// Pre-configured limiters for different routes
export const uploadLimiter = rateLimit({ windowMs: 60_000, max: 5 });     // 5/min
export const publishLimiter = rateLimit({ windowMs: 60_000, max: 10 });    // 10/min
export const scheduleLimiter = rateLimit({ windowMs: 60_000, max: 20 });   // 20/min
