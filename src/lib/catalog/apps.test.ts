import { describe, expect, it } from "vitest";
import { type AppRow, listActiveAppsWithModels } from "./apps";
import { CatalogUnavailable } from "./models";

const model = (slug: string, sort_order: number, is_active = true) => ({
  hearing_aid_models: { slug, name: `Beltone ${slug}`, is_active, sort_order },
});

function appRow(over: Partial<AppRow> & { slug: string }): AppRow {
  return {
    id: `id-${over.slug}`,
    kind: "app",
    name: over.slug,
    description: `Descrição ${over.slug}`,
    image_path: null,
    image_alt: null,
    is_active: true,
    sort_order: 0,
    model_apps: [],
    ...over,
  };
}

describe("catalog apps", () => {
  it("lists active items in order, each with its active compatible models", async () => {
    const rows = [
      appRow({ slug: "hearplus", sort_order: 3, model_apps: [model("boost", 8)] }),
      appRow({ slug: "antigo", sort_order: 1, is_active: false, model_apps: [model("rely", 6)] }),
      appRow({
        slug: "hearmax",
        sort_order: 1,
        model_apps: [model("serene", 3), model("descontinuado", 2, false), model("envision", 1)],
      }),
      appRow({ slug: "acessorios", kind: "accessory", sort_order: 4, model_apps: null }),
    ];
    const items = await listActiveAppsWithModels(async () => rows);
    // O item inativo some; o modelo inativo some da lista do HearMax.
    expect(items.map((i) => [i.slug, i.kind, i.models.map((m) => m.slug)])).toEqual([
      ["hearmax", "app", ["envision", "serene"]],
      ["hearplus", "app", ["boost"]],
      ["acessorios", "accessory", []],
    ]);
    expect(items[0]?.models[0]).toEqual({ slug: "envision", name: "Beltone envision" });
  });

  it("shows an image only when it has alt text", async () => {
    const items = await listActiveAppsWithModels(async () => [
      appRow({ slug: "com", image_path: "beltone/apps/hearmax.webp", image_alt: "Tela do app" }),
      appRow({ slug: "sem", image_path: "beltone/apps/x.webp", image_alt: null }),
    ]);
    expect(items.map((i) => i.image)).toEqual([
      { src: "/beltone/apps/hearmax.webp", alt: "Tela do app" },
      null,
    ]);
  });

  it("throws CatalogUnavailable when the database fails", async () => {
    await expect(
      listActiveAppsWithModels(async () => {
        throw new Error("timeout");
      }),
    ).rejects.toBeInstanceOf(CatalogUnavailable);
  });
});
