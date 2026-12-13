import type { CatalogModel } from "./models";

const MAX = 3;

/**
 * "Outros aparelhos" da página do modelo (AP-03, AC 9): até 3 ativos, nunca o da
 * página, destaques primeiro; dentro de cada grupo, a ordem do catálogo.
 */
export function otherModels(models: CatalogModel[], slug: string): CatalogModel[] {
  const others = models.filter((m) => m.slug !== slug);
  const featured = others.filter((m) => m.isFeatured);
  const rest = others.filter((m) => !m.isFeatured);
  return [...featured, ...rest].slice(0, MAX);
}

/** Modelos da landing (AP-06, AC 2): os destaques, até 3; sem destaque, os 3 primeiros. */
export function landingModels(models: CatalogModel[]): CatalogModel[] {
  const featured = models.filter((m) => m.isFeatured);
  return (featured.length > 0 ? featured : models).slice(0, MAX);
}
