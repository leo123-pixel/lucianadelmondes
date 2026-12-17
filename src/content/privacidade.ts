/**
 * Data da última revisão da política de privacidade (PG-12 AC4). Atualize a cada mudança:
 * a página mostra a data e cada lead grava `iso` como a versão do aceite (AP-04, AC 3).
 */
export const PRIVACIDADE_ATUALIZADA_EM = { iso: "2026-12-10", texto: "10 de dezembro de 2026" };

/**
 * Frases das categorias de cookies: as mesmas na política (seção Cookies) e no aviso de
 * cookies (CK-01, AC 2). Mudar aqui muda as duas.
 */
export const COOKIES_CATEGORIAS = {
  necessarios:
    "lembram a sua escolha sobre cookies e o tamanho de letra que você preferir. Não dependem de aceite.",
  estatistica: "Google Analytics, para contar visitas e páginas vistas. Só depois do seu aceite.",
  marketing: "Meta Pixel e Google Ads, para medir os anúncios. Só depois do seu aceite.",
} as const;
