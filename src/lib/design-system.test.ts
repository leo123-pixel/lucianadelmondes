import { describe, expect, it } from "vitest";
import { isDesignSystemEnabled } from "./design-system";

describe("design-system flag", () => {
  it("is off in production unless the flag is set", () => {
    expect(isDesignSystemEnabled({ NODE_ENV: "production" })).toBe(false);
    expect(isDesignSystemEnabled({ NODE_ENV: "production", ENABLE_DESIGN_SYSTEM: "" })).toBe(false);
    expect(isDesignSystemEnabled({ NODE_ENV: "production", ENABLE_DESIGN_SYSTEM: "0" })).toBe(
      false,
    );
    expect(isDesignSystemEnabled({ NODE_ENV: "production", ENABLE_DESIGN_SYSTEM: "1" })).toBe(true);
    expect(isDesignSystemEnabled({ NODE_ENV: "production", ENABLE_DESIGN_SYSTEM: "true" })).toBe(
      true,
    );
  });

  it("is on in development unless the flag turns it off", () => {
    expect(isDesignSystemEnabled({ NODE_ENV: "development" })).toBe(true);
    expect(isDesignSystemEnabled({ NODE_ENV: "development", ENABLE_DESIGN_SYSTEM: "0" })).toBe(
      false,
    );
  });
});
