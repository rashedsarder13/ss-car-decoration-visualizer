import { describe, expect, it, beforeEach } from "vitest";
import {
  checkLoginRateLimit,
  resetLoginRateLimits,
} from "@/lib/auth/rate-limit";

describe("login rate limit", () => {
  beforeEach(() => {
    resetLoginRateLimits();
  });

  it("allows the first attempts and blocks after the limit", () => {
    for (let i = 0; i < 8; i += 1) {
      expect(checkLoginRateLimit("user@example.com").allowed).toBe(true);
    }
    const blocked = checkLoginRateLimit("user@example.com");
    expect(blocked.allowed).toBe(false);
    expect(blocked.retryAfterSec).toBeGreaterThan(0);
  });
});
