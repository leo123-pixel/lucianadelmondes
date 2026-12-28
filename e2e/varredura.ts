import { findForbiddenTerms } from "../src/lib/compliance/forbidden-terms";
import { textosDoHead } from "../src/lib/compliance/html";

/** Os termos proibidos que o Google e as redes leriam nesta rota, um por linha. */
export function termosDoHead(rota: string, html: string): string[] {
  return textosDoHead(html).flatMap(({ onde, texto }) =>
    findForbiddenTerms(texto).map(({ term }) => `${rota}: "${term}" em ${onde}`),
  );
}

/** As rotas fixas do sitemap que a varredura não percorre. */
export function rotasForaDaVarredura(doSitemap: readonly string[], percorridas: string[]) {
  return doSitemap.filter((rota) => !percorridas.includes(rota));
}
