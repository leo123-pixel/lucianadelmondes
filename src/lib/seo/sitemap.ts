import type { MetadataRoute } from "next";
import { type ArtigoDoSitemap, entradasDoSitemap, type ModeloDoSitemap } from "./indexacao";
import { urlDoSite } from "./metadados";

type Fontes = {
  modelos: () => Promise<ModeloDoSitemap[]>;
  artigos: () => Promise<ArtigoDoSitemap[]>;
  base?: string;
  agora?: Date;
};

/** Uma leitura do banco; se falhar, a lista vazia (Edge Cases: banco fora do ar). */
async function ouVazio<T>(nome: string, ler: () => Promise<T[]>): Promise<T[]> {
  try {
    return await ler();
  } catch (error) {
    console.warn(`sitemap: ${nome} fora porque o banco falhou`, error);
    return [];
  }
}

/** As entradas do sitemap com as leituras do banco; com o banco fora, só as páginas fixas. */
export async function lerSitemap({
  modelos,
  artigos,
  base = urlDoSite(),
  agora = new Date(),
}: Fontes): Promise<MetadataRoute.Sitemap> {
  const [m, a] = await Promise.all([ouVazio("modelos", modelos), ouVazio("artigos", artigos)]);
  return entradasDoSitemap(base, m, a, agora);
}
