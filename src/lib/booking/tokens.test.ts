// @vitest-environment node
import { createHash } from "node:crypto";
import { describe, expect, it } from "vitest";
import { createBookingToken, hashBookingToken, verifyBookingToken } from "./tokens";

const SECRET = "segredo-de-teste-com-pelo-menos-32-caracteres";
const OTHER = "outro-segredo-de-teste-com-pelo-menos-32-caracteres";

describe("booking tokens", () => {
  it("verifies a valid token and gives the sha256 of the whole token", () => {
    const { token, hash } = createBookingToken(SECRET);
    expect(token).toMatch(/^[A-Za-z0-9_-]{32}\.[A-Za-z0-9_-]{43}$/);
    expect(hash).toBe(createHash("sha256").update(token).digest("hex"));
    expect(hashBookingToken(token)).toBe(hash);
    expect(verifyBookingToken(token, SECRET)).toBe(hash);
  });

  it("refuses a changed signature a cut token and the wrong secret", () => {
    const { token } = createBookingToken(SECRET);
    const [value, signature] = token.split(".");
    const flipped = (signature[0] === "A" ? "B" : "A") + signature.slice(1);
    expect(verifyBookingToken(`${value}.${flipped}`, SECRET)).toBeNull();
    // Valor trocado com a assinatura antiga.
    const otherValue = (value[0] === "A" ? "B" : "A") + value.slice(1);
    expect(verifyBookingToken(`${otherValue}.${signature}`, SECRET)).toBeNull();
    expect(verifyBookingToken(token.slice(0, -1), SECRET)).toBeNull();
    expect(verifyBookingToken(value, SECRET)).toBeNull();
    expect(verifyBookingToken(`${token}.x`, SECRET)).toBeNull();
    expect(verifyBookingToken("", SECRET)).toBeNull();
    expect(verifyBookingToken(token, OTHER)).toBeNull();
  });

  it("never makes the same token twice", () => {
    const tokens = new Set(Array.from({ length: 200 }, () => createBookingToken(SECRET).token));
    expect(tokens.size).toBe(200);
  });
});
