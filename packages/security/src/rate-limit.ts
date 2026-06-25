interface RateLimitResult {
  allowed: boolean;
  remaining: number;
  resetAt: number;
}

interface RateLimiterConfig {
  windowMs: number;
  maxRequests: number;
}

// In-process rate limiter using a sliding window. State is not shared across
// multiple API instances. For horizontal scaling, replace the `hits` Map with
// a Redis-backed store (e.g. ioredis INCR + EXPIRE on a namespaced key).
export class RateLimiter {
  private readonly windowMs: number;
  private readonly maxRequests: number;
  private readonly hits: Map<string, { count: number; resetTime: number }> = new Map();

  constructor(config: RateLimiterConfig) {
    this.windowMs = config.windowMs;
    this.maxRequests = config.maxRequests;
  }

  check(key: string): RateLimitResult {
    const now = Date.now();
    const entry = this.hits.get(key);

    if (!entry || now > entry.resetTime) {
      this.hits.set(key, { count: 1, resetTime: now + this.windowMs });
      return {
        allowed: true,
        remaining: this.maxRequests - 1,
        resetAt: now + this.windowMs,
      };
    }

    if (entry.count >= this.maxRequests) {
      return {
        allowed: false,
        remaining: 0,
        resetAt: entry.resetTime,
      };
    }

    entry.count++;
    return {
      allowed: true,
      remaining: this.maxRequests - entry.count,
      resetAt: entry.resetTime,
    };
  }

  reset(key: string): void {
    this.hits.delete(key);
  }

  middleware(): (key: string) => RateLimitResult {
    return (key: string): RateLimitResult => this.check(key);
  }
}