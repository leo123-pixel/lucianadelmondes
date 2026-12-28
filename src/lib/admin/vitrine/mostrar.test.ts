import { describe, expect, it, vi } from "vitest";
import { mostrarModelo, ocultarModelo } from "./mostrar";

describe("mostrarModelo", () => {
  it("activates a model with a photo", async () => {
    const ativar = vi.fn(async () => true);
    expect(await mostrarModelo("m1", { ativar })).toBe("visivel");
    expect(ativar).toHaveBeenCalledExactlyOnceWith("m1", true);
  });

  it("refuses a model without photo", async () => {
    expect(await mostrarModelo("m1", { ativar: async () => false })).toBe("sem-foto");
  });

  it("says that it failed when the database is out", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const ativar = async () => {
      throw new Error("banco fora");
    };
    expect(await mostrarModelo("m1", { ativar })).toBe("falha");
  });
});

describe("ocultarModelo", () => {
  it("hides the model", async () => {
    const ativar = vi.fn(async () => true);
    expect(await ocultarModelo("m1", { ativar })).toBe("oculto");
    expect(ativar).toHaveBeenCalledExactlyOnceWith("m1", false);
  });
});
