import { describe, expect, it } from "vitest";
import { HONEYPOT_FIELD, isBot } from "./honeypot";

function form(fields: Record<string, string | Blob>): FormData {
  const data = new FormData();
  for (const [key, value] of Object.entries(fields)) data.append(key, value);
  return data;
}

describe("honeypot", () => {
  it("lets an empty or missing trap field pass", () => {
    expect(isBot(form({ [HONEYPOT_FIELD]: "" }))).toBe(false);
    expect(isBot(form({ [HONEYPOT_FIELD]: "   " }))).toBe(false);
    expect(isBot(form({ name: "Maria" }))).toBe(false);
  });

  it("marks a filled trap field as a bot", () => {
    expect(isBot(form({ [HONEYPOT_FIELD]: "https://spam.example" }))).toBe(true);
    expect(isBot(form({ [HONEYPOT_FIELD]: new Blob(["x"]) }))).toBe(true);
  });
});
