/**
 * Regras puras da varredura pelo sitemap (QA-02) e do smoke test de lançamento (QA-03).
 * Não leem rede nem banco: recebem a resposta de `/sitemap.xml` e devolvem os caminhos.
 */

export type RespostaDoSitemap = {
  /** Status HTTP da resposta de `/sitemap.xml`. */
  status: number;
  /** Corpo da resposta. */
  xml: string;
  /** Host do site (`localhost:3100`, `www.exemplo.com.br`); URL de outro host é erro. */
  host: string;
};

const ENTIDADES: Record<string, string> = {
  "&amp;": "&",
  "&lt;": "<",
  "&gt;": ">",
  "&quot;": '"',
  "&apos;": "'",
};

/**
 * Os caminhos únicos de `/sitemap.xml`, na ordem em que aparecem (QA-02, AC 1). Falha quando
 * a resposta não é 200, quando não há nenhuma URL (AC 4) ou quando uma URL é de outro host,
 * com o nome dela (AC 5).
 */
export function lerSitemap({ status, xml, host }: RespostaDoSitemap): string[] {
  if (status !== 200) throw new Error(`/sitemap.xml respondeu ${status}, não 200`);
  const urls = [...xml.matchAll(/<loc>\s*([^<]*?)\s*<\/loc>/g)].map((m) =>
    m[1]!.replace(/&(amp|lt|gt|quot|apos);/g, (e) => ENTIDADES[e]!),
  );
  if (urls.length === 0) throw new Error("/sitemap.xml não trouxe nenhuma URL");
  const caminhos: string[] = [];
  for (const endereco of urls) {
    const url = new URL(endereco);
    if (url.host !== host) {
      throw new Error(`/sitemap.xml traz uma URL de outro host: ${endereco} (esperado ${host})`);
    }
    const caminho = `${url.pathname}${url.search}`;
    if (!caminhos.includes(caminho)) caminhos.push(caminho);
  }
  return caminhos;
}

const MODELO = /^\/aparelhos-auditivos\/(?!apps-e-acessorios$)[^/?#]+$/;
const ARTIGO = /^\/blog\/[^/?#]+$/;

/**
 * O primeiro modelo e o primeiro artigo listados no sitemap (QA-03, AC 3). Sem um deles,
 * falha e diz qual falta (Edge Cases).
 */
export function primeiroModeloEArtigo(caminhos: string[]): { modelo: string; artigo: string } {
  const modelo = caminhos.find((c) => MODELO.test(c));
  const artigo = caminhos.find((c) => ARTIGO.test(c));
  if (!modelo) throw new Error("o sitemap não tem nenhum modelo (/aparelhos-auditivos/<modelo>)");
  if (!artigo) throw new Error("o sitemap não tem nenhum artigo (/blog/<artigo>)");
  return { modelo, artigo };
}

/** Base e caminho sem barra dupla, mesmo com a base terminando em barra (Edge Cases). */
export function juntarUrl(base: string, caminho: string): string {
  const semBarra = base.replace(/\/+$/, "");
  return `${semBarra}/${caminho.replace(/^\/+/, "")}`;
}

/** Endereço do smoke test: `SMOKE_URL` quando definida, senão o dos e2e (QA-03, AC 1). */
export function baseDoSmoke(
  env: Record<string, string | undefined>,
  baseURL: string | undefined,
): string {
  const smoke = env.SMOKE_URL?.trim();
  if (smoke) return smoke;
  if (!baseURL) throw new Error("sem SMOKE_URL e sem o endereço dos e2e");
  return baseURL;
}

/** Mensagem de falha de uma página do smoke, com a página e o status; `null` com 200 (AC 7). */
export function falhaDoSmoke(caminho: string, status: number | undefined): string | null {
  if (status === 200) return null;
  return `${caminho} respondeu ${status ?? "sem resposta"}, não 200`;
}
