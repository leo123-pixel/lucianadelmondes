import { afterEach, describe, expect, it, vi } from "vitest";
import { SITE } from "@/content/site";
import { getPublicSettings } from "./settings";

afterEach(() => {
  vi.restoreAllMocks();
});

describe("settings", () => {
  it("falls back to site content when the database fails", async () => {
    const warn = vi.spyOn(console, "warn").mockImplementation(() => {});

    // Banco fora: a leitura lança.
    await expect(
      getPublicSettings(async () => {
        throw new Error("connect ECONNREFUSED 127.0.0.1:54321");
      }),
    ).resolves.toEqual(SITE);
    expect(warn).toHaveBeenCalledTimes(1);

    // View ainda vazia.
    await expect(getPublicSettings(async () => null)).resolves.toEqual(SITE);

    // Com o banco respondendo, o valor do banco vale e o resto vem do site.
    const fromDb = await getPublicSettings(async () => ({
      phone_landline: "(67) 3000-0000",
      show_crfa: true,
      crfa: "5-00000",
    }));
    expect(fromDb).toEqual({
      ...SITE,
      phone_landline: "(67) 3000-0000",
      show_crfa: true,
      crfa: "5-00000",
    });
  });
});
