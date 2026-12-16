import type { Metadata } from "next";

/** Nome do site nas marcas Open Graph. */
export const NOME_DO_SITE = "Plenitude Centro Auditivo";

/** Imagem padrão de compartilhamento (SE-01, AC 4): 1200 × 630, gerada por script. */
export const IMAGEM_PADRAO = {
  caminho: "/og/plenitude.png",
  largura: 1200,
  altura: 630,
  alt: "Logo da Plenitude Centro Auditivo sobre o grafite e a frase “Ouça a vida em plenitude.”",
} as const;

type Ambiente = Record<string, string | undefined>;

/** A produção é a Vercel com `VERCEL_ENV=production`; sem a variável, fora da produção. */
export function ehProducao(env: Ambiente = process.env): boolean {
  return env.VERCEL_ENV === "production";
}

/** `NEXT_PUBLIC_SITE_URL` sem a barra final. */
export function urlDoSite(env: Ambiente = process.env): string {
  return (env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/+$/, "");
}

/** Endereço absoluto de um caminho do site, sem a parte `?…` nem `#…`. */
export function enderecoAbsoluto(caminho: string, env: Ambiente = process.env): string {
  const limpo = caminho.split(/[?#]/)[0] || "/";
  const comBarra = limpo.startsWith("/") ? limpo : `/${limpo}`;
  return `${urlDoSite(env)}${comBarra === "/" ? "/" : comBarra}`;
}

/** `robots` do ambiente: fora da produção, nada se indexa. */
export function robotsDoAmbiente(indexar = true, env: Ambiente = process.env) {
  const sim = indexar && ehProducao(env);
  return { index: sim, follow: sim };
}

export type OpcoesDeMetadados = {
  /** Caminho da página, ex.: `/a-clinica`. */
  caminho: string;
  titulo: string;
  descricao?: string;
  /** `false` nas landings, no agendamento, no design-system e no 404 (SE-02, AC 5). */
  indexar?: boolean;
  /** Imagem própria (a capa de um artigo); sem ela, a imagem padrão. */
  imagem?: { url: string; largura?: number; altura?: number; alt?: string };
};

/**
 * O `Metadata` de uma página pública (SE-01, SE-02): título, descrição, canônico absoluto,
 * Open Graph, Twitter e `robots` conforme o ambiente.
 */
export function metadadosDaPagina(
  { caminho, titulo, descricao, indexar = true, imagem }: OpcoesDeMetadados,
  env: Ambiente = process.env,
): Metadata {
  const url = enderecoAbsoluto(caminho, env);
  const img = imagem
    ? {
        url: /^https?:\/\//.test(imagem.url) ? imagem.url : enderecoAbsoluto(imagem.url, env),
        ...(imagem.largura ? { width: imagem.largura } : {}),
        ...(imagem.altura ? { height: imagem.altura } : {}),
        alt: imagem.alt ?? titulo,
      }
    : {
        url: enderecoAbsoluto(IMAGEM_PADRAO.caminho, env),
        width: IMAGEM_PADRAO.largura,
        height: IMAGEM_PADRAO.altura,
        alt: IMAGEM_PADRAO.alt,
      };
  return {
    title: titulo,
    ...(descricao ? { description: descricao } : {}),
    alternates: { canonical: url },
    openGraph: {
      title: titulo,
      ...(descricao ? { description: descricao } : {}),
      url,
      type: "website",
      locale: "pt_BR",
      siteName: NOME_DO_SITE,
      images: [img],
    },
    twitter: {
      card: "summary_large_image",
      title: titulo,
      ...(descricao ? { description: descricao } : {}),
      images: [img.url],
    },
    robots: robotsDoAmbiente(indexar, env),
  };
}
