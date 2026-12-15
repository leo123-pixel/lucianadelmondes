import { foraDoAlcance, planoDaPagina, POR_PAGINA, totalDePaginas } from "./paginacao";
import type { ParametrosBlog } from "./params";
import {
  criarRepositorio,
  urlDaCapa,
  type BlogRepository,
  type Categoria,
  type PostLinha,
} from "./repository";

/** Artigo como os cartões e o destaque o mostram. */
export type PostResumo = {
  slug: string;
  titulo: string;
  /** Frase da capa tipográfica: `cover_title` ou, sem ele, o título (Q46). */
  tituloCapa: string;
  resumo: string | null;
  categoria: { nome: string; slug: string } | null;
  minutos: number | null;
  publicadoEm: string;
  capa: { src: string; alt: string } | null;
};

export type Listagem =
  | {
      estado: "ok";
      destaque: PostResumo | null;
      artigos: PostResumo[];
      pagina: number;
      paginas: number;
      categorias: Categoria[];
      categoriaAtual: Categoria | null;
      q: string | null;
    }
  | { estado: "fora" }
  | { estado: "indisponivel" };

/**
 * Publicado e com a hora chegada. O banco já filtra (RLS e a função); o código repete a
 * regra para que rascunho, agendado ou data futura nunca apareçam (L-013).
 */
export function estaPublicado(
  p: { status?: string; published_at: string | null },
  now: Date,
): p is { status?: string; published_at: string } {
  return (
    (p.status === undefined || p.status === "published") &&
    p.published_at !== null &&
    Date.parse(p.published_at) <= now.getTime()
  );
}

export function paraResumo(p: PostLinha): PostResumo {
  return {
    slug: p.slug,
    titulo: p.title,
    tituloCapa: p.cover_title ?? p.title,
    resumo: p.excerpt,
    categoria:
      p.category_name && p.category_slug ? { nome: p.category_name, slug: p.category_slug } : null,
    minutos: p.reading_minutes,
    publicadoEm: p.published_at,
    capa: p.cover_path ? { src: urlDaCapa(p.cover_path), alt: p.cover_alt ?? "" } : null,
  };
}

/**
 * A listagem de `/blog`. Categoria desconhecida mostra todas; com categoria ou busca não
 * há destaque; página além da última é `fora` (404); falha do banco é `indisponivel`.
 */
export async function listarBlog(
  params: ParametrosBlog,
  repo?: BlogRepository,
  now: Date = new Date(),
): Promise<Listagem> {
  try {
    const r = repo ?? criarRepositorio();
    const categorias = await r.categorias();
    const categoriaAtual = categorias.find((c) => c.slug === params.categoria) ?? null;
    const filtrado = categoriaAtual !== null || params.q !== null;
    const plano = planoDaPagina({ filtrado, pagina: params.pagina });

    const { linhas, total } = await r.listar({
      categoria: categoriaAtual?.slug ?? null,
      q: params.q,
      offset: plano.offset,
      limit: plano.limit,
    });

    const paginas = totalDePaginas({ filtrado, total });
    if (foraDoAlcance(params.pagina, paginas)) return { estado: "fora" };

    const publicados = linhas.filter((p) => estaPublicado(p, now));
    // Com busca, a ordem é a da relevância que o banco deu; sem ela, do mais novo.
    if (params.q === null) {
      publicados.sort((a, b) => Date.parse(b.published_at) - Date.parse(a.published_at));
    }
    const resumos = publicados.map(paraResumo);
    const destaque = plano.comDestaque ? (resumos[0] ?? null) : null;
    const artigos = resumos.slice(destaque ? 1 : 0).slice(0, POR_PAGINA);

    return {
      estado: "ok",
      destaque,
      artigos,
      pagina: params.pagina,
      paginas,
      categorias,
      categoriaAtual,
      q: params.q,
    };
  } catch (error) {
    console.warn("blog: listagem indisponível porque o banco falhou", error);
    return { estado: "indisponivel" };
  }
}
