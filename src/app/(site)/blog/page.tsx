import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { CabecalhoBlog } from "@/components/blog/cabecalho-blog";
import { CardArtigo } from "@/components/blog/card-artigo";
import { ChipsCategorias } from "@/components/blog/chips-categorias";
import { DestaqueArtigo } from "@/components/blog/destaque-artigo";
import { EstadoBlog } from "@/components/blog/estados-blog";
import { PaginacaoBlog } from "@/components/blog/paginacao-blog";
import { Section } from "@/components/ui/section";
import { listarBlog } from "@/lib/blog/listar";
import { lerParametros } from "@/lib/blog/params";
import { metadadosDaPagina } from "@/lib/seo/metadados";

// A listagem lê o banco na requisição e sai inteira no HTML: chips, busca e páginas
// funcionam sem JavaScript (BP-02 AC 16, BP-03 AC 10) e o 404 sai com o status certo.
export const instant = false;

export const metadata: Metadata = metadadosDaPagina({
  caminho: "/blog",
  titulo: "Blog | Plenitude Centro Auditivo",
  descricao:
    "Artigos sobre audição, perda auditiva, zumbido e aparelhos auditivos, da Plenitude Centro Auditivo, em Campo Grande (MS).",
});

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** `/blog` (BP-02, BP-03), na ordem da captura `blog.png`. */
export default async function Blog({ searchParams }: { searchParams: SearchParams }) {
  await connection();
  const params = lerParametros(await searchParams);
  const listagem = await listarBlog(params);
  if (listagem.estado === "fora") notFound();

  const ok = listagem.estado === "ok" ? listagem : null;
  const categoria = ok?.categoriaAtual?.slug ?? null;
  const filtrado = ok !== null && (ok.categoriaAtual !== null || ok.q !== null);
  const vazio = ok !== null && ok.destaque === null && ok.artigos.length === 0;

  return (
    <Section surface="light" spacing="none" className="pt-12 pb-section-sm md:pt-24 md:pb-30">
      <div className="flex flex-col gap-12 md:gap-[4.5rem]">
        <div className="flex flex-col gap-8 md:gap-9">
          <CabecalhoBlog q={ok?.q ?? params.q} categoria={categoria} />
          {ok && <ChipsCategorias categorias={ok.categorias} atual={ok.categoriaAtual} q={ok.q} />}
        </div>
        {!ok && <EstadoBlog tipo="indisponivel" />}
        {ok && vazio && <EstadoBlog tipo={filtrado ? "sem-resultado" : "vazio"} />}
        {ok?.destaque && <DestaqueArtigo artigo={ok.destaque} />}
        {ok && ok.artigos.length > 0 && (
          <div className="flex flex-col gap-12 md:gap-14 md:pt-6">
            <ul
              data-grade-blog=""
              className="m-0 grid list-none gap-[1.875rem] p-0 md:grid-cols-2 lg:grid-cols-3"
            >
              {ok.artigos.map((artigo, i) => (
                <li key={artigo.slug}>
                  <CardArtigo artigo={artigo} indice={i} />
                </li>
              ))}
            </ul>
            <PaginacaoBlog pagina={ok.pagina} paginas={ok.paginas} categoria={categoria} q={ok.q} />
          </div>
        )}
      </div>
    </Section>
  );
}
