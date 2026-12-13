import { describe, expect, it } from "vitest";
import { CatalogUnavailable, getActiveModel, listActiveModels } from "./models";
import { modelRow } from "./test-fixtures";

describe("catalog models", () => {
  it("lists active models by sort order then name", async () => {
    const rows = [
      modelRow({ slug: "zeta", name: "Zeta", sort_order: 2 }),
      modelRow({ slug: "inativo", name: "Inativo", sort_order: 0, is_active: false }),
      modelRow({ slug: "beta", name: "Beta", sort_order: 2 }),
      modelRow({ slug: "omega", name: "Ômega", sort_order: 1 }),
      modelRow({ slug: "alfa", name: "Alfa", sort_order: 3 }),
    ];
    const models = await listActiveModels(async () => rows);
    // Ordem por sort_order; no empate (2), por nome: Beta antes de Zeta. O inativo some.
    expect(models.map((m) => m.slug)).toEqual(["omega", "beta", "zeta", "alfa"]);
  });

  it("orders photos and turns storage paths into site paths", async () => {
    const [model] = await listActiveModels(async () => [
      modelRow({
        slug: "serene",
        hearing_aid_media: [
          { storage_path: "beltone/modelos/serene/02.webp", alt: "Segunda", sort_order: 2 },
          { storage_path: "beltone/modelos/serene/01.webp", alt: "Primeira", sort_order: 1 },
          { storage_path: "https://cdn.example/03.webp", alt: "Terceira", sort_order: 3 },
        ],
      }),
    ]);
    expect(model?.photos).toEqual([
      { src: "/beltone/modelos/serene/01.webp", alt: "Primeira" },
      { src: "/beltone/modelos/serene/02.webp", alt: "Segunda" },
      { src: "https://cdn.example/03.webp", alt: "Terceira" },
    ]);
  });

  it("throws CatalogUnavailable when the database fails", async () => {
    const failing = async () => {
      throw new Error("connection refused");
    };
    await expect(listActiveModels(failing)).rejects.toBeInstanceOf(CatalogUnavailable);
    await expect(getActiveModel("beltone-serene", failing)).rejects.toBeInstanceOf(
      CatalogUnavailable,
    );
  });

  it("finds an active model by slug and never an inactive one", async () => {
    const rows = [
      modelRow({ slug: "beltone-serene", name: "Beltone Serene" }),
      modelRow({ slug: "beltone-velho", is_active: false }),
    ];
    expect((await getActiveModel("beltone-serene", async () => rows))?.name).toBe("Beltone Serene");
    expect(await getActiveModel("beltone-velho", async () => rows)).toBeNull();
    expect(await getActiveModel("nao-existe", async () => rows)).toBeNull();
  });
});
