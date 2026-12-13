import type { CatalogModel } from "./models";

/** Os 4 filtros da vitrine, na ordem dos chips da captura, com o valor de `?filtro=`. */
export const FILTROS = [
  { value: "discretos", label: "Discretos" },
  { value: "recarregaveis", label: "Recarregáveis" },
  { value: "conectam-ao-celular", label: "Conectam ao celular" },
  { value: "perdas-profundas", label: "Perdas profundas" },
] as const;

export type Filtro = (typeof FILTROS)[number]["value"];

const MATCHES: Record<Filtro, (m: CatalogModel) => boolean> = {
  discretos: (m) => m.isDiscreet,
  recarregaveis: (m) => m.rechargeable,
  "conectam-ao-celular": (m) =>
    m.connectivity.includes("app") || m.connectivity.includes("bluetooth"),
  "perdas-profundas": (m) => m.hearingLossDegrees.includes("profunda"),
};

/** Lê `?filtro=`. Ausente, repetido ou desconhecido vira `null`: a vitrine mostra todos. */
export function parseFiltro(value: string | string[] | undefined): Filtro | null {
  if (typeof value !== "string") return null;
  return Object.hasOwn(MATCHES, value) ? (value as Filtro) : null;
}

/** Os modelos que entram no filtro, na ordem em que chegaram; sem filtro, todos. */
export function applyFiltro(models: CatalogModel[], filtro: Filtro | null): CatalogModel[] {
  if (!filtro) return models;
  return models.filter(MATCHES[filtro]);
}
