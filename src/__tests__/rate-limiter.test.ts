import { describe, it, expect } from "vitest";
import { checkRateLimit } from "@/lib/rate-limiter";

describe("checkRateLimit", () => {
  it("should allow requests within the limit", () => {
    const key = `test-allow-${Date.now()}`;
    const config = { maxRequests: 5, windowSeconds: 60 };

    for (let i = 0; i < 5; i++) {
      const result = checkRateLimit(key, config);
      expect(result.allowed).toBe(true);
      expect(result.remaining).toBe(4 - i);
    }
  });

  it("should block requests over the limit", () => {
    const key = `test-block-${Date.now()}`;
    const config = { maxRequests: 3, windowSeconds: 60 };

    // Use up all requests
    checkRateLimit(key, config);
    checkRateLimit(key, config);
    checkRateLimit(key, config);

    // 4th should be blocked
    const result = checkRateLimit(key, config);
    expect(result.allowed).toBe(false);
    expect(result.remaining).toBe(0);
  });

  it("should track different keys independently", () => {
    const key1 = `test-key1-${Date.now()}`;
    const key2 = `test-key2-${Date.now()}`;
    const config = { maxRequests: 1, windowSeconds: 60 };

    const r1 = checkRateLimit(key1, config);
    const r2 = checkRateLimit(key2, config);

    expect(r1.allowed).toBe(true);
    expect(r2.allowed).toBe(true);

    // Both are used up
    expect(checkRateLimit(key1, config).allowed).toBe(false);
    expect(checkRateLimit(key2, config).allowed).toBe(false);
  });

  it("should return a resetAt timestamp in the future", () => {
    const key = `test-reset-${Date.now()}`;
    const config = { maxRequests: 5, windowSeconds: 30 };

    const result = checkRateLimit(key, config);
    expect(result.resetAt).toBeGreaterThan(Date.now());
  });
});
