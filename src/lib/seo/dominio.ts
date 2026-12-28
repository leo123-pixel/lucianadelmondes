type Ambiente = Record<string, string | undefined>;

/** O endereço do lançamento (RT-02). Só nele o site se abre ao Google (AD-051). */
export const DOMINIO_OFICIAL = "https://www.plenitudecentroauditivo.com.br";

/** A produção é a Vercel com `VERCEL_ENV=production`; sem a variável, fora da produção. */
export function ehProducao(env: Ambiente = process.env): boolean {
  return env.VERCEL_ENV === "production";
}

/** `NEXT_PUBLIC_SITE_URL` sem a barra final. */
export function urlDoSite(env: Ambiente = process.env): string {
  return (env.NEXT_PUBLIC_SITE_URL ?? "").replace(/\/+$/, "");
}

/**
 * O domínio que conta como oficial. Nos testes, `DOMINIO_OFICIAL_DE_TESTE` aponta para o
 * servidor local; qualquer endereço que não seja `localhost` é ignorado, para a variável
 * nunca abrir ao Google um endereço provisório.
 */
export function dominioOficial(env: Ambiente = process.env): string {
  const teste = (env.DOMINIO_OFICIAL_DE_TESTE ?? "").replace(/\/+$/, "");
  return /^http:\/\/localhost(:\d+)?$/.test(teste) ? teste : DOMINIO_OFICIAL;
}

/** O site está no ar no domínio oficial: produção e endereço com `https` e `www`. */
export function noDominioOficial(env: Ambiente = process.env): boolean {
  return ehProducao(env) && urlDoSite(env) === dominioOficial(env);
}
