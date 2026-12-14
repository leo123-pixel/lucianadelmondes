// @vitest-environment node
import { describe, expect, it, vi } from "vitest";
import { linkTokenStatus } from "./link-exists";
import { createBookingToken } from "./tokens";

const SECRET = "s".repeat(40);

describe("link exists", () => {
  it("a bad signature is unknown to the site without asking the database", async () => {
    const lookup = vi.fn();
    const { token } = createBookingToken(SECRET);
    expect(await linkTokenStatus(token, "o".repeat(40), lookup)).toBe("inexistente");
    expect(await linkTokenStatus("qualquer-coisa", SECRET, lookup)).toBe("inexistente");
    expect(lookup).not.toHaveBeenCalled();
  });

  it("a signed token asks the database by its hash", async () => {
    const { token, hash } = createBookingToken(SECRET);
    const lookup = vi.fn(async (h: string) => h === hash);
    expect(await linkTokenStatus(token, SECRET, lookup)).toBe("existe");
    expect(lookup).toHaveBeenCalledWith(hash);
    expect(await linkTokenStatus(createBookingToken(SECRET).token, SECRET, lookup)).toBe(
      "inexistente",
    );
  });

  it("a database failure leaves the decision to the page", async () => {
    const { token } = createBookingToken(SECRET);
    const lookup = vi.fn(async () => {
      throw new Error("fora do ar");
    });
    expect(await linkTokenStatus(token, SECRET, lookup)).toBe("desconhecido");
  });
});
