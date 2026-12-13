import { afterEach, describe, expect, it, vi } from "vitest";
import { checkRateLimit, clientIp } from "./rate-limit";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("rate limit", () => {
  it("turns the database answer into allowed or blocked", async () => {
    const rpc = vi.fn(async () => false);
    expect(await checkRateLimit("lead:1.2.3.4", { windowSeconds: 3600, max: 5 }, rpc)).toEqual({
      allowed: true,
    });
    expect(rpc).toHaveBeenCalledWith({
      p_key: "lead:1.2.3.4",
      p_window_seconds: 3600,
      p_max_hits: 5,
    });
    expect(
      await checkRateLimit("lead:1.2.3.4", { windowSeconds: 3600, max: 5 }, async () => true),
    ).toEqual({ allowed: false });
  });

  it("blocks nobody and logs a warning when the database fails", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});
    const result = await checkRateLimit(
      "lead:1.2.3.4",
      { windowSeconds: 3600, max: 5 },
      async () => {
        throw new Error("connection refused");
      },
    );
    expect(result).toEqual({ allowed: true });
    expect(warn).toHaveBeenCalledOnce();
  });

  it("uses the first ip of x-forwarded-for, then x-real-ip", () => {
    expect(
      clientIp(new Headers({ "x-forwarded-for": " 200.1.2.3 , 10.0.0.1", "x-real-ip": "9.9.9.9" })),
    ).toBe("200.1.2.3");
    expect(clientIp(new Headers({ "x-real-ip": "9.9.9.9" }))).toBe("9.9.9.9");
    expect(clientIp(new Headers({ "x-forwarded-for": "", "x-real-ip": "9.9.9.9" }))).toBe(
      "9.9.9.9",
    );
    expect(clientIp(new Headers())).toBe("desconhecido");
  });
});
