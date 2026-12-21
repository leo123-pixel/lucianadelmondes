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

    // Só modelos inativos ou fora do destaque: também os placeholders.
    const semDestaque = await getFeaturedModels(async () => [
      { slug: "x", name: "X", label: null, summary: "", is_active: false, is_featured: true },
      { slug: "y", name: "Y", label: null, summary: "", is_active: true, is_featured: false },
    ]);
    expect(semDestaque).toEqual(MODELOS_PLACEHOLDER);
  });

  it("returns up to three featured models from the catalogue", async () => {
    const rows = ["a", "b", "c", "d"].map((s, i) => ({
      slug: `modelo-${s}`,
      name: `Modelo ${s.toUpperCase()}`,
      label: i === 0 ? "Discreto" : null,
      summary: `Resumo ${s}`,
      is_active: true,
      is_featured: true,
    }));
    // Um inativo e um fora do destaque, à frente, não entram.
    const fora = [
      { ...rows[0], slug: "inativo", name: "Inativo", is_active: false },
      { ...rows[0], slug: "comum", name: "Comum", is_featured: false },
    ];
    const models = await getFeaturedModels(async () => [...fora, ...rows]);
    expect(models).toEqual([
      { slug: "modelo-a", nome: "Modelo A", rotulo: "Discreto", resumo: "Resumo a" },
      { slug: "modelo-b", nome: "Modelo B", resumo: "Resumo b" },
      { slug: "modelo-c", nome: "Modelo C", resumo: "Resumo c" },
    ]);
  });

  it("gives each card the first photo by order", async () => {
    const models = await getFeaturedModels(async () => [
      {
        slug: "beltone-serene",
        name: "Beltone Serene",
        label: null,
        summary: "Resumo",
        is_active: true,
        is_featured: true,
        hearing_aid_media: [
          { storage_path: "beltone/modelos/beltone-serene/02.webp", alt: "Segunda", sort_order: 2 },
          {
            storage_path: "/beltone/modelos/beltone-serene/01.webp",
            alt: "Primeira",
            sort_order: 1,
          },
        ],
      },
      {
        slug: "sem-foto",
        name: "Sem foto",
        label: null,
        summary: "Resumo",
        is_active: true,
        is_featured: true,
        hearing_aid_media: [],
      },
    ]);
    expect(models[0].foto).toEqual({
      src: "/beltone/modelos/beltone-serene/01.webp",
      alt: "Primeira",
    });
    expect(models[1]).not.toHaveProperty("foto");
  });
});
