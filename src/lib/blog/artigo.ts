import { lerFontes, type Fonte } from "./fontes";
import { limparHtml } from "./html";
import { minutosDeLeitura } from "./leitura";
import { estaPublicado, paraResumo, type PostResumo } from "./listar";
import { escolherRelacionados } from "./relacionados";
import { criarRepositorio, type BlogRepository } from "./repository";

/** A página do artigo: o resumo do cartão e o que só a página mostra. */
export type Artigo = Omit<PostResumo, "minutos"> & {
  id: string;
  /** O texto já limpo pela lista de permitidos. */
  html: string;
  autora: string;
  minutos: number;
  fontes: Fonte[];
  /** Só os modelos ativos ligados ao artigo. */
  modelos: { slug: string; nome: string }[];
  relacionados: PostResumo[];
  seoTitle: string | null;
  seoDescription: string | null;
  atualizadoEm: string;
};

/**
 * Monta a página de `/blog/<slug>`. Devolve `null` para rascunho, agendado, data futura ou
 * slug inexistente (404), mesmo que o banco devolva o post (L-013); falha do banco é
 * `indisponivel`.
 */
export async function buscarArtigo(
  slug: string,
  repo?: BlogRepository,
  now: Date = new Date(),
): Promise<Artigo | null | "indisponivel"> {
  try {
    const r = repo ?? criarRepositorio();
    const post = await r.porSlug(slug);
    if (!post || !estaPublicado(post, now)) return null;

    const candidatos = await r.candidatosRelacionados({
      id: post.id,
      category_id: post.category_id,
    });
    const relacionados = escolherRelacionados(
      { id: post.id, categoriaId: post.category_id },
      candidatos.filter((p) => estaPublicado(p, now)),
    ).map(paraResumo);

    const html = limparHtml(post.content_html);
    return {
      ...paraResumo(post),
      id: post.id,
      html,
      autora: post.author_name,
      minutos: minutosDeLeitura(post.reading_minutes, html),
      fontes: lerFontes(post.sources),
      modelos: post.modelos.filter((m) => m.ativo).map(({ slug, nome }) => ({ slug, nome })),
      relacionados,
      seoTitle: post.seo_title,
      seoDescription: post.seo_description,
      atualizadoEm: post.updated_at,
    };
  } catch (error) {
    console.warn("blog: artigo indisponível porque o banco falhou", error);
    return "indisponivel";
  }
}
