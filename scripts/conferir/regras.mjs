// Regras da conferência do site publicado (E14, LN-03): leem a resposta de uma página e
// devolvem os problemas, em português. Sem rede, para os testes.
import { findForbiddenTerms } from "../../src/lib/compliance/forbidden-terms.ts";
import { atributos, semEntidades, textosDoHead } from "../../src/lib/compliance/html.ts";

export const IDENTIFICACAO =
  "Plenitude Centro Auditivo · CNPJ 66.299.768/0001-16 · Luciana Delmondes, Fonoaudióloga";

const MARCA = /<\/?[a-z](?:"[^"]*"|'[^']*'|[^>"'])*>/gi;

/** O corpo sem o que nunca aparece: scripts, estilos, moldes e comentários. */
const corpo = (html) =>
  html
    .replace(/<head\b[\s\S]*?<\/head>/i, "")
    .replace(/<(script|style|template|noscript)\b[\s\S]*?<\/\1>/gi, " ")
    .replace(/<!--[\s\S]*?-->|<!doctype[^>]*>/gi, "");

/** O texto que a pessoa lê, numa linha só. */
export function textoVisivel(html) {
  return semEntidades(corpo(html).replace(MARCA, " ")).replace(/\s+/g, " ").trim();
}

/** O que só o leitor de tela lê: textos alternativos, títulos e rótulos. */
function textosDosAtributos(html) {
  return (corpo(html).match(MARCA) ?? []).flatMap((marca) => {
    const { alt, title, "aria-label": rotulo } = atributos(marca);
    return [alt, title, rotulo].filter(Boolean);
  });
}

const semRepetir = (lista) => [...new Set(lista)];

/** Cada termo proibido ou "Dra.", visível, em atributo ou no que o Google lê. */
export function termosProibidos(html) {
  const textos = [
    { onde: "texto", texto: textoVisivel(html) },
    ...textosDosAtributos(html).map((texto) => ({ onde: "texto alternativo", texto })),
    ...textosDoHead(html),
  ];
  return semRepetir(
    textos.flatMap(({ onde, texto }) =>
      findForbiddenTerms(texto).map(({ term }) => `termo proibido "${term}" em ${onde}`),
    ),
  );
}

/** Os marcadores "[...]" que esperam conteúdo da clínica. */
export function marcadores(html) {
  const textos = [textoVisivel(html), ...textosDosAtributos(html)].join("\n");
  return semRepetir(
    (textos.match(/\[[^[\]\n]{3,300}\]/g) ?? []).filter((m) => /\p{L}{2}/u.test(m)),
  ).map((m) => `marcador ${m}`);
}

export function semIdentificacao(html) {
  return textoVisivel(html).includes(IDENTIFICACAO) ? [] : ["sem a identificação da clínica"];
}

/** `noindex` no HTML ou no cabeçalho `X-Robots-Tag`. */
export function temNoindex(html, cabecalho) {
  const metas = (html.match(/<meta\b(?:"[^"]*"|'[^']*'|[^>"'])*>/gi) ?? [])
    .map(atributos)
    .filter((m) => m.name?.toLowerCase() === "robots")
    .map((m) => m.content ?? "");
  return [...metas, cabecalho ?? ""].some((valor) => /\bnoindex\b/i.test(valor));
}

/** A página está aberta ou fechada ao Google como deveria. */
export function problemasDeIndexacao(html, cabecalho, deveIndexar) {
  const fechada = temNoindex(html, cabecalho);
  if (deveIndexar && fechada) return ["fechada ao Google (noindex)"];
  if (!deveIndexar && !fechada) return ["aberta ao Google, sem noindex"];
  return [];
}

/** O `/robots.txt` conforme o endereço: sitemap só no oficial, nunca bloqueado por inteiro. */
export function problemasDoRobots(texto, base, oficial) {
  const linhas = texto.split("\n").map((l) => l.trim().toLowerCase());
  const sitemap = linhas.filter((l) => l.startsWith("sitemap:"));
  const problemas = [];
  if (linhas.includes("disallow: /")) problemas.push("bloqueia o site inteiro");
  if (oficial && !sitemap.includes(`sitemap: ${base}/sitemap.xml`))
    problemas.push("não aponta o sitemap deste endereço");
  if (!oficial && sitemap.length) problemas.push("aponta um sitemap fora do domínio oficial");
  return problemas;
}

/** Os caminhos do sitemap e os endereços que não são deste site. */
export function lerSitemap(xml, base) {
  const caminhos = [];
  const problemas = [];
  for (const [, loc] of xml.matchAll(/<loc>\s*([^<]+?)\s*<\/loc>/gi)) {
    const url = URL.parse(semEntidades(loc));
    if (url?.origin === base) caminhos.push(url.pathname);
    else problemas.push(`endereço de outro site: ${loc}`);
  }
  if (!caminhos.length) problemas.push("sem nenhuma página deste site");
  return { caminhos: semRepetir(caminhos), problemas };
}
