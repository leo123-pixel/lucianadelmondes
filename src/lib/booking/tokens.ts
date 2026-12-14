import { createHash, createHmac, randomBytes, timingSafeEqual } from "node:crypto";

/**
 * Tokens dos links de reagendar e cancelar (BK-06). O token é um valor aleatório e a sua
 * assinatura HMAC-SHA256 com o segredo do servidor; o banco guarda só o SHA-256 do token
 * inteiro. Sem o segredo não se forja um token, e o banco vazado não dá um link válido.
 *
 * Sem `server-only`: o e2e cria tokens válidos com o mesmo segredo do `.env.local`.
 */
const RANDOM_BYTES = 24;

const sign = (value: string, secret: string) =>
  createHmac("sha256", secret).update(value).digest("base64url");

/** O hash que vai para `booking_tokens.token_hash`. */
export function hashBookingToken(token: string): string {
  return createHash("sha256").update(token).digest("hex");
}

/** Um token novo e o hash dele. */
export function createBookingToken(secret: string): { token: string; hash: string } {
  const value = randomBytes(RANDOM_BYTES).toString("base64url");
  const token = `${value}.${sign(value, secret)}`;
  return { token, hash: hashBookingToken(token) };
}

/** O hash do token quando a assinatura confere; `null` quando não confere ou o formato é outro. */
export function verifyBookingToken(token: string, secret: string): string | null {
  const parts = token.split(".");
  if (parts.length !== 2) return null;
  const [value, signature] = parts;
  if (!/^[A-Za-z0-9_-]{32}$/.test(value) || !/^[A-Za-z0-9_-]{43}$/.test(signature)) return null;
  const expected = Buffer.from(sign(value, secret));
  const given = Buffer.from(signature);
  if (expected.length !== given.length || !timingSafeEqual(expected, given)) return null;
  return hashBookingToken(token);
}
