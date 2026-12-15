import { SITE } from "@/content/site";
import type { Artigo } from "./artigo";

/** O Google corta o `headline` de Article em 110 caracteres. */
const HEADLINE_MAX = 110;
/** Sem resumo, a descrição usa o começo do texto (Edge Cases do spec). */
const DESCRICAO_MAX = 155;

function texto(html: string): string {
  return html
    .replace(/<[^>]*>/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

/**
 * JSON-LD `BlogPosting` do artigo (BL-08, RT-06). `siteUrl` é `NEXT_PUBLIC_SITE_URL`;
 * `image` só entra quando o artigo tem capa.
 */
export function blogPosting(artigo: Artigo, siteUrl: string): object {
  const base = siteUrl.replace(/\/$/, "");
  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: Array.from(artigo.titulo).slice(0, HEADLINE_MAX).join(""),
    description:
      artigo.seoDescription ?? artigo.resumo ?? texto(artigo.html).slice(0, DESCRICAO_MAX),
    datePublished: artigo.publicadoEm,
    dateModified: artigo.atualizadoEm,
    author: { "@type": "Person", name: artigo.autora, jobTitle: SITE.responsible_title },
    publisher: { "@type": "Organization", name: SITE.clinic_name, url: base },
    mainEntityOfPage: `${base}/blog/${artigo.slug}`,
    ...(artigo.categoria ? { articleSection: artigo.categoria.nome } : {}),
    inLanguage: "pt-BR",
    ...(artigo.capa ? { image: artigo.capa.src } : {}),
  };
}

/**
 * O texto do `<script type="application/ld+json">`: JSON com `<`, `>` e `&` escapados como
 * `<`, `>` e `&`, para que nenhum valor feche a tag.
 */
export function jsonLd(obj: object): string {
  return JSON.stringify(obj)
    .replace(/</g, "\\u003c")
    .replace(/>/g, "\\u003e")
    .replace(/&/g, "\\u0026");
}
