import type { MetadataRoute } from "next";
import { estaPublicado } from "@/lib/blog/listar";

/** Páginas públicas fixas do sitemap, na ordem da spec (SE-02, AC 1). */
export const PAGINAS_FIXAS = [
  "/",
  "/a-clinica",
  "/servicos",
  "/servicos/avaliacao-auditiva",
  "/servicos/adaptacao-de-aparelho-auditivo",
  "/servicos/manutencao-e-acompanhamento",
  "/servicos/tampoes-personalizados",
  "/aparelhos-auditivos",
  "/aparelhos-auditivos/apps-e-acessorios",
  "/duvidas",
  "/contato",
  "/privacidade",
  "/blog",
  "/agendar",
] as const;

/** Caminhos que nunca entram no sitemap (SE-02, AC 2; AU-04, AC 6). */
const PRIVADOS = [
  /^\/lp(\/|$)/,
  /^\/agendamento(\/|$)/,
  /^\/design-system(\/|$)/,
  /^\/admin(\/|$)/,
];

export type ModeloDoSitemap = { slug: string; ativo?: boolean };
export type ArtigoDoSitemap = { slug: string; status?: string; published_at: string | null };

const SLUG = /^[a-z0-9]+(-[a-z0-9]+)*$/;

/**
 * As entradas de `/sitemap.xml`: as páginas fixas, cada modelo ativo e cada artigo publicado
 * com a hora chegada, em endereços absolutos. O banco já filtra; o código repete a regra
 * (L-013) e deixa fora landings, agendamento e design-system.
 */
export function entradasDoSitemap(
  base: string,
  modelos: ModeloDoSitemap[],
  artigos: ArtigoDoSitemap[],
  agora: Date = new Date(),
): MetadataRoute.Sitemap {
  const origem = base.replace(/\/+$/, "");
  const url = (caminho: string) => `${origem}${caminho}`;
  const entradas: MetadataRoute.Sitemap = PAGINAS_FIXAS.map((caminho) => ({ url: url(caminho) }));
  for (const m of modelos) {
    if (m.ativo === false || !SLUG.test(m.slug)) continue;
    entradas.push({ url: url(`/aparelhos-auditivos/${m.slug}`) });
  }
  for (const a of artigos) {
    if (!SLUG.test(a.slug) || !estaPublicado(a, agora)) continue;
    entradas.push({ url: url(`/blog/${a.slug}`), lastModified: a.published_at });
  }
  return entradas.filter((e) => !PRIVADOS.some((p) => p.test(new URL(e.url).pathname)));
}

/**
 * `/robots.txt` (SE-02, AC 3; LN-02, AC 3): libera a leitura e bloqueia `/api/` e o painel
 * (`/admin/`, AU-04, AC 6). O sitemap só é apontado no domínio oficial; fora dele, as páginas
 * saem com `noindex`, e o buscador precisa poder lê-las para ver isso (AD-051).
 */
export function regrasDeRobots(base: string, oficial: boolean): MetadataRoute.Robots {
  const rules = { userAgent: "*", allow: "/", disallow: ["/api/", "/admin/"] };
  if (!oficial) return { rules };
  return { rules, sitemap: `${base.replace(/\/+$/, "")}/sitemap.xml` };
}
