import sanitizeHtml from "sanitize-html";

/**
 * Lista de permitidos do texto do artigo. O E10 já limpa ao gravar; aqui a limpeza se
 * repete na exibição (defesa em profundidade). Tudo o que não está na lista sai, inclusive
 * `script`, `style`, `iframe`, atributos `on*` e links `javascript:`.
 */
const OPCOES: sanitizeHtml.IOptions = {
  allowedTags: [
    "h2",
    "h3",
    "h4",
    "p",
    "ul",
    "ol",
    "li",
    "a",
    "strong",
    "em",
    "blockquote",
    "figure",
    "figcaption",
    "img",
    "br",
    "hr",
  ],
  allowedAttributes: {
    a: ["href"],
    img: ["src", "alt", "width", "height"],
  },
  allowedSchemes: ["http", "https"],
  allowedSchemesByTag: {
    a: ["http", "https", "mailto", "tel"],
    img: ["http", "https"],
  },
};

/** O HTML do artigo só com as tags e os atributos permitidos; `null` vira texto vazio. */
export function limparHtml(html: string | null): string {
  if (!html) return "";
  return sanitizeHtml(html, OPCOES);
}
