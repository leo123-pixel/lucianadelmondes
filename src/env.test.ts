// @vitest-environment node
import { readFileSync } from "node:fs";
import path from "node:path";
import { describe, expect, it } from "vitest";
import { parseEnv, serverSchema } from "./env";

const valid = {
  NEXT_PUBLIC_SITE_URL: "http://localhost:3000",
  NEXT_PUBLIC_SUPABASE_URL: "http://127.0.0.1:54321",
  NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY: "publishable-key",
  SUPABASE_SERVICE_ROLE_KEY: "service-role-key",
  BOOKING_TOKEN_SECRET: "segredo-de-teste-com-pelo-menos-32-caracteres",
};

describe("env", () => {
  it("fails naming the missing variable", () => {
    expect(() => parseEnv(serverSchema, valid)).not.toThrow();

    for (const name of Object.keys(valid)) {
      for (const missing of [undefined, ""]) {
        const source = { ...valid, [name]: missing };
        expect(() => parseEnv(serverSchema, source)).toThrow(name);
        const others = Object.keys(valid).filter((other) => other !== name);
        try {
          parseEnv(serverSchema, source);
        } catch (error) {
          for (const other of others) expect((error as Error).message).not.toContain(other);
        }
      }
    }
  });

  it("asks for a booking token secret of at least 32 characters", () => {
    expect(() =>
      parseEnv(serverSchema, { ...valid, BOOKING_TOKEN_SECRET: "curto-demais" }),
    ).toThrow("BOOKING_TOKEN_SECRET");
  });

  it("takes MAILPIT_URL as optional and refuses one that is not a URL", () => {
    expect(parseEnv(serverSchema, valid).MAILPIT_URL).toBeUndefined();
    expect(parseEnv(serverSchema, { ...valid, MAILPIT_URL: "" }).MAILPIT_URL).toBeUndefined();
    expect(
      parseEnv(serverSchema, { ...valid, MAILPIT_URL: "http://127.0.0.1:54324" }).MAILPIT_URL,
    ).toBe("http://127.0.0.1:54324");
    expect(() => parseEnv(serverSchema, { ...valid, MAILPIT_URL: "mailpit local" })).toThrow(
      "MAILPIT_URL",
    );
  });

  it("example lists every schema variable without values", () => {
    const lines = readFileSync(path.resolve(__dirname, "../.env.example"), "utf8").split("\n");
    const entries = lines
      .map((line, index) => ({ line, index }))
      .filter(({ line }) => /^[A-Z0-9_]+=/.test(line));

    const names = entries.map(({ line }) => line.split("=")[0]);
    expect(names.sort()).toEqual(Object.keys(serverSchema.shape).sort());

    for (const { line, index } of entries) {
      expect(line.slice(line.indexOf("=") + 1)).toBe("");
      expect(lines[index - 1]).toMatch(/^#\s*\S/);
    }
  });
});
