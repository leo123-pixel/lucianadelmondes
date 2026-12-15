export type Fonte = { texto: string; url: string | null };

/** Só endereços `http` e `https` viram link; qualquer outro fica só como texto. */
function urlSegura(valor: unknown): string | null {
  if (typeof valor !== "string") return null;
  try {
    const url = new URL(valor);
    return url.protocol === "http:" || url.protocol === "https:" ? valor : null;
  } catch {
    return null;
  }
}

/**
 * As fontes do artigo (`posts.sources`): cada item é um texto ou `{ text, url }`. Itens
 * vazios ou de outro formato saem; um JSON que não é lista dá lista vazia.
 */
export function lerFontes(json: unknown): Fonte[] {
  if (!Array.isArray(json)) return [];
  return json.flatMap((item): Fonte[] => {
    if (typeof item === "string") {
      const texto = item.trim();
      return texto ? [{ texto, url: null }] : [];
    }
    if (item === null || typeof item !== "object" || Array.isArray(item)) return [];
    const { text, url } = item as { text?: unknown; url?: unknown };
    if (typeof text !== "string" || !text.trim()) return [];
    return [{ texto: text.trim(), url: urlSegura(url) }];
  });
}
