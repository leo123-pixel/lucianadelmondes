import type { MetadataRoute } from "next";
import { connection } from "next/server";
import { criarRepositorio } from "@/lib/blog/repository";
import { listActiveModels } from "@/lib/catalog/models";
import { lerSitemap } from "@/lib/seo/sitemap";

/** `/sitemap.xml` (SE-02), lido a cada requisição: um modelo ou artigo novo entra logo. */
export default async function sitemap(): Promise<MetadataRoute.Sitemap> {
  await connection();
  return lerSitemap({
    modelos: async () => (await listActiveModels()).map((m) => ({ slug: m.slug, ativo: true })),
    artigos: async () => {
      const { linhas } = await criarRepositorio().listar({
        categoria: null,
        q: null,
        offset: 0,
        limit: 1000,
      });
      return linhas;
    },
  });
}
