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

/** Marcas que não quebram a linha: a pessoa lê "grá<b>tis</b>" como uma palavra só. */
const NA_LINHA =
  /<\/?(?:a|abbr|b|em|i|mark|small|span|strong|sub|sup|u)(?=[\s>/])(?:"[^"]*"|'[^']*'|[^>"'])*>/gi;

/**
 * O texto para a busca de termos: no lugar de cada marca da linha fica um caractere
 * invisível, que `findForbiddenTerms` lê como junção e como separação.
 */
const textoDosTermos = (html) =>
  semEntidades(corpo(html).replace(NA_LINHA, "\u200B").replace(MARCA, " "));

/** O que a pessoa lê fora do texto: descrições, títulos, rótulos, campos e botões. */
function textosDosAtributos(html) {
  return (corpo(html).match(MARCA) ?? []).flatMap((marca) => {
    const { alt, title, "aria-label": rotulo, placeholder, type, value } = atributos(marca);
    const botao = /^<input\b/i.test(marca) && /^(submit|button|reset)$/i.test(type ?? "");
    return [alt, title, rotulo, placeholder, botao ? value : ""].filter(Boolean);
  });
}

const semRepetir = (lista) => [...new Set(lista)];

/** Cada termo proibido ou "Dra.", visível, em atributo ou no que o Google lê. */
export function termosProibidos(html) {
  const textos = [
    { onde: "texto", texto: textoDosTermos(html) },
    ...textosDosAtributos(html).map((texto) => ({ onde: "descrição, campo ou botão", texto })),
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
