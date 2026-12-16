import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { connection } from "next/server";
import { cache } from "react";
import { AparelhosCitados } from "@/components/blog/aparelhos-citados";
import { BarraLeitura } from "@/components/blog/barra-leitura";
import { CabecalhoArtigo } from "@/components/blog/cabecalho-artigo";
import { ChamadaArtigo } from "@/components/blog/chamada-artigo";
import { CompartilharArtigo } from "@/components/blog/compartilhar-artigo";
import { ContinueLendo } from "@/components/blog/continue-lendo";
import { CorpoArtigo } from "@/components/blog/corpo-artigo";
import { FontesArtigo } from "@/components/blog/fontes-artigo";
import { WhatsAppLink } from "@/components/site/whatsapp-link";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { DEFAULT_WHATSAPP_MESSAGE } from "@/content/whatsapp";
import { getPublicEnv } from "@/env";
import { type Artigo, buscarArtigo } from "@/lib/blog/artigo";
import { blogPosting, jsonLd } from "@/lib/blog/schema";
import { metadadosDaPagina } from "@/lib/seo/metadados";

// O artigo é lido na requisição: o agendado aparece na hora marcada, sem revalidação.
export const instant = false;

type Params = Promise<{ slug: string }>;

/** Uma leitura por requisição, para a metadata e a página. */
const carregar = cache(async (slug: string) => {
  await connection();
  return buscarArtigo(slug);
});

/** Endereço do site sem a barra final (`NEXT_PUBLIC_SITE_URL`). */
function siteUrl() {
  return getPublicEnv().NEXT_PUBLIC_SITE_URL.replace(/\/$/, "");
}

export async function generateMetadata({ params }: { params: Params }): Promise<Metadata> {
  const artigo = await carregar((await params).slug);
  if (artigo === null || artigo === "indisponivel") {
    return { title: "Blog | Plenitude Centro Auditivo" };
  }
  // A descrição segue a do schema: `seo_description`, o resumo ou o começo do texto.
  const { description } = blogPosting(artigo, siteUrl()) as { description: string };
  // Artigo com capa compartilha a capa; sem capa, a imagem padrão (SE-01, AC 5).
  return metadadosDaPagina({
    caminho: `/blog/${artigo.slug}`,
    titulo: artigo.seoTitle ?? `${artigo.titulo} | Plenitude Centro Auditivo`,
    descricao: description,
    ...(artigo.capa
      ? { imagem: { url: artigo.capa.src, alt: artigo.capa.alt ?? artigo.titulo } }
      : {}),
  });
}

/** Banco fora do ar (BP-04, AC 14): a mensagem, a listagem e o WhatsApp. */
function Indisponivel() {
  return (
    <Section surface="light" aria-labelledby="artigo-indisponivel">
      <div data-estado="indisponivel" className="flex flex-col items-start gap-6">
        <h1 id="artigo-indisponivel" className="m-0 font-body text-lead normal-case">
          Não conseguimos carregar este artigo agora.
        </h1>
        <div className="flex flex-wrap gap-4">
          <Button href="/blog">Ver todos os artigos</Button>
          <WhatsAppLink message={DEFAULT_WHATSAPP_MESSAGE} variant="outline">
            Falar no WhatsApp
          </WhatsAppLink>
        </div>
      </div>
    </Section>
  );
}

function Leitura({ artigo, url }: { artigo: Artigo; url: string }) {
  return (
    <div data-surface="light" className="flow-root px-gutter pt-6 lg:pt-0">
      <div className="mx-auto grid max-w-[69.5rem] gap-6 lg:-mt-14 lg:grid-cols-[2.75rem_minmax(0,1fr)] lg:gap-[2.875rem]">
        {/* Os botões de compartilhar: abaixo do cabeçalho no celular, na lateral no desktop. */}
        <div className="lg:pt-[7.5rem]">
          <CompartilharArtigo
            titulo={artigo.titulo}
            url={url}
            className="lg:sticky lg:top-28 lg:flex-col lg:items-start"
          />
        </div>
        <div
          data-cartao-artigo=""
          className="relative rounded-[1.5rem] bg-raised px-6 pt-10 pb-12 shadow-[0_40px_80px_-40px_rgb(31_31_31/0.28)] md:px-12 lg:px-[9.375rem] lg:pt-[4.5rem] lg:pb-[4.75rem]"
        >
          <div className="mx-auto flex max-w-[45rem] flex-col gap-10">
            <CorpoArtigo html={artigo.html} />
            <ChamadaArtigo />
            <AparelhosCitados modelos={artigo.modelos} />
            <FontesArtigo fontes={artigo.fontes} />
          </div>
        </div>
      </div>
    </div>
  );
}

/** Página do artigo (BP-04 a BP-07), na ordem da captura `artigo.png`. */
export default async function ArtigoPage({ params }: { params: Params }) {
  const artigo = await carregar((await params).slug);
  if (artigo === "indisponivel") return <Indisponivel />;
  if (artigo === null) notFound();

  const site = siteUrl();
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(blogPosting(artigo, site)) }}
      />
      <BarraLeitura />
      <div data-surface="dark" className="relative">
        {/* Fio vertical da captura, atrás do cabeçalho: decorativo. */}
        <span
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 left-[61%] w-px bg-cinza-nevoa/10 max-lg:hidden"
        />
        <CabecalhoArtigo artigo={artigo} />
      </div>
      <Leitura artigo={artigo} url={`${site}/blog/${artigo.slug}`} />
      <ContinueLendo artigos={artigo.relacionados} />
    </>
  );
}
