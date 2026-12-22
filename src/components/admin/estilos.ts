/** Classes que se repetem nas telas do painel. */
export const FOCO =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent-text)";

/** Botão claro da linha do topo da captura 12: pílula branca com contorno fino. */
export const BOTAO_CLARO = `inline-flex min-h-[46px] cursor-pointer items-center justify-center rounded-pill border border-(--color-border) bg-(--color-surface-raised) px-[18px] font-ui text-ui font-medium text-(--color-text) uppercase no-underline transition-colors duration-200 hover:border-(--color-accent-text) ${FOCO}`;

const BASE_DO_LINK = `inline-flex min-h-11 min-w-11 items-center font-ui text-[1.125rem] text-accent underline-offset-4 ${FOCO}`;

export const LINK = `${BASE_DO_LINK} underline`;

/** Numa coluna só de links, como na captura 14: o sublinhado aparece ao passar o mouse. */
export const LINK_NA_TABELA = `${BASE_DO_LINK} no-underline hover:underline`;

export const TEXTO = "m-0 font-ui text-[1.125rem] leading-relaxed text-(--color-text)";

export const TITULO = "m-0 text-[2rem] leading-tight font-normal";
