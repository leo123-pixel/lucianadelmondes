import { afterEach, describe, expect, it, vi } from "vitest";
import { MODELOS_PLACEHOLDER } from "@/content/modelos-placeholder";
import { getFeaturedModels } from "./featured";

afterEach(() => {
  vi.restoreAllMocks();
});

const PLACEHOLDER_NAMES = ["Beltone Envision", "Beltone Serene", "Beltone Rely"];

describe("featured models", () => {
  it("falls back to the three placeholders", async () => {
    vi.spyOn(console, "warn").mockImplementation(() => {});

    // Catálogo fora do ar.
    const offline = await getFeaturedModels(async () => {
      throw new Error("relation hearing_aid_models does not exist");
    });
    expect(offline.map((m) => m.nome)).toEqual(PLACEHOLDER_NAMES);

    // Catálogo sem nenhum modelo em destaque.
    const empty = await getFeaturedModels(async () => []);
    expect(empty.map((m) => m.nome)).toEqual(PLACEHOLDER_NAMES);
    expect(empty).toEqual(MODELOS_PLACEHOLDER);
  });

  it("returns up to three featured models from the catalogue", async () => {
    const rows = ["a", "b", "c", "d"].map((s, i) => ({
      slug: `modelo-${s}`,
      name: `Modelo ${s.toUpperCase()}`,
      label: i === 0 ? "Discreto" : null,
      summary: `Resumo ${s}`,
    }));
    const models = await getFeaturedModels(async () => rows);
    expect(models).toEqual([
      { slug: "modelo-a", nome: "Modelo A", rotulo: "Discreto", resumo: "Resumo a" },
      { slug: "modelo-b", nome: "Modelo B", resumo: "Resumo b" },
      { slug: "modelo-c", nome: "Modelo C", resumo: "Resumo c" },
    ]);
  });
});
