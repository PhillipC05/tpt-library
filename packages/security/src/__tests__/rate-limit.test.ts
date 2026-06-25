import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import { RateLimiter } from '../rate-limit.js';

describe('RateLimiter', () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it('allows requests under the limit', () => {
    const limiter = new RateLimiter({ windowMs: 1000, maxRequests: 3 });

    const r1 = limiter.check('user-1');
    expect(r1.allowed).toBe(true);
    expect(r1.remaining).toBe(2);

    const r2 = limiter.check('user-1');
    expect(r2.allowed).toBe(true);
    expect(r2.remaining).toBe(1);

    const r3 = limiter.check('user-1');
    expect(r3.allowed).toBe(true);
    expect(r3.remaining).toBe(0);
  });

  it('blocks requests over the limit', () => {
    const limiter = new RateLimiter({ windowMs: 1000, maxRequests: 2 });

    limiter.check('user-1');
    limiter.check('user-1');
    const blocked = limiter.check('user-1');

    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
  });

  it('sliding window resets after windowMs', () => {
    const limiter = new RateLimiter({ windowMs: 1000, maxRequests: 2 });

    limiter.check('user-1');
    limiter.check('user-1');
    const blocked = limiter.check('user-1');
    expect(blocked.allowed).toBe(false);

    vi.advanceTimersByTime(1001);

    const afterReset = limiter.check('user-1');
    expect(afterReset.allowed).toBe(true);
    expect(afterReset.remaining).toBe(1);
  });

  it('different keys are independent', () => {
    const limiter = new RateLimiter({ windowMs: 1000, maxRequests: 1 });

    const r1 = limiter.check('user-1');
    expect(r1.allowed).toBe(true);

    const r2 = limiter.check('user-2');
    expect(r2.allowed).toBe(true);

    const r3 = limiter.check('user-1');
    expect(r3.allowed).toBe(false);

    const r4 = limiter.check('user-2');
    expect(r4.allowed).toBe(false);
  });

  it('reset clears a specific key', () => {
    const limiter = new RateLimiter({ windowMs: 1000, maxRequests: 1 });

    limiter.check('user-1');
    const blocked = limiter.check('user-1');
    expect(blocked.allowed).toBe(false);

    limiter.reset('user-1');

    const afterReset = limiter.check('user-1');
    expect(afterReset.allowed).toBe(true);
  });

  it('middleware returns check function', () => {
    const limiter = new RateLimiter({ windowMs: 1000, maxRequests: 5 });
    const fn = limiter.middleware();

    expect(typeof fn).toBe('function');
    const result = fn('test-key');
    expect(result.allowed).toBe(true);
  });
});
