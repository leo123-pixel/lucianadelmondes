import { describe, expect, it, vi } from "vitest";
import { modelSlugStatus } from "./model-exists";

describe("model slug status", () => {
  it("is ativo only when the catalog has the active slug", async () => {
    const lookup = vi.fn(async (slug: string) => slug === "beltone-serene");
    expect(await modelSlugStatus("beltone-serene", lookup)).toBe("ativo");
    expect(await modelSlugStatus("beltone-inativo", lookup)).toBe("inexistente");
  });

  it("answers inexistente without asking the catalog for a malformed slug", async () => {
    const lookup = vi.fn(async () => true);
    for (const slug of ["", "Beltone", "a--b", "-a", "a b", "a%20b"]) {
      expect(await modelSlugStatus(slug, lookup)).toBe("inexistente");
    }
    expect(lookup).not.toHaveBeenCalled();
  });

  it("is desconhecido when the catalog does not answer, so the page decides", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});
    const lookup = vi.fn(async () => {
      throw new Error("fora do ar");
    });
    expect(await modelSlugStatus("beltone-serene", lookup)).toBe("desconhecido");
  });
});
