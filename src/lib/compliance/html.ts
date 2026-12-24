/**
 * Lê, do HTML de uma página, o que o Google e as redes leem e a pessoa não vê: título,
 * descrição, textos de compartilhamento e dados estruturados. Só texto, sem navegador, para
 * servir à varredura do CI e à conferência do site publicado.
 */

const ENTIDADES: Record<string, string> = {
  amp: "&",
  lt: "<",
  gt: ">",
  quot: '"',
  apos: "'",
  nbsp: "\u00A0",
  shy: "\u00AD",
};

/** Troca `&amp;`, `&#x27;` e as outras entidades que o React escreve pelo caractere. */
export function semEntidades(texto: string): string {
  return texto.replace(/&(?:#x([0-9a-f]+)|#(\d+)|([a-z]+));/gi, (tudo, hex, dec, nome) => {
    if (nome) return ENTIDADES[nome.toLowerCase()] ?? tudo;
    const codigo = parseInt(hex ?? dec, hex ? 16 : 10);
    return codigo > 0 && codigo <= 0x10ffff ? String.fromCodePoint(codigo) : tudo;
  });
}

/** Os atributos de uma marca, com o nome em minúsculas e o valor sem entidades. */
export function atributos(marca: string): Record<string, string> {
  const achados: Record<string, string> = {};
  for (const [, nome, aspas, simples, solto] of marca.matchAll(
    /\s([a-z][a-z0-9:_-]*)(?:\s*=\s*(?:"([^"]*)"|'([^']*)'|([^\s"'>]+)))?/gi,
  )) {
    achados[nome.toLowerCase()] = semEntidades(aspas ?? simples ?? solto ?? "");
  }
  return achados;
}

/** Todos os textos de um JSON, em qualquer profundidade. */
function textosDoJson(valor: unknown): string[] {
  if (typeof valor === "string") return [valor];
  if (Array.isArray(valor)) return valor.flatMap(textosDoJson);
  if (valor && typeof valor === "object") return Object.values(valor).flatMap(textosDoJson);
  return [];
}

export type TextoDoHead = { onde: string; texto: string };

/** Título, `meta` com texto e cada texto dos dados estruturados, com o lugar de cada um. */
export function textosDoHead(html: string): TextoDoHead[] {
  const textos: TextoDoHead[] = [];
  // O título de um desenho SVG não é o da página.
  const semSvg = html.replace(/<svg\b[\s\S]*?<\/svg>/gi, "");
  for (const [, texto] of semSvg.matchAll(/<title\b[^>]*>([\s\S]*?)<\/title>/gi)) {
    textos.push({ onde: "título", texto: semEntidades(texto) });
  }
  for (const [marca] of semSvg.matchAll(/<meta\b(?:"[^"]*"|'[^']*'|[^>"'])*>/gi)) {
    const { name, property, content } = atributos(marca);
    if (content) textos.push({ onde: `meta ${name ?? property ?? ""}`.trim(), texto: content });
  }
  for (const [, abertura, corpo] of semSvg.matchAll(/<script\b([^>]*)>([\s\S]*?)<\/script>/gi)) {
    if (atributos(abertura).type !== "application/ld+json") continue;
    let dados: unknown;
    try {
      dados = JSON.parse(corpo);
    } catch {
      dados = corpo;
    }
    for (const texto of textosDoJson(dados)) textos.push({ onde: "dados estruturados", texto });
  }
  return textos;
}
