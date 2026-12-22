export type ParametrosDaUrl = Record<string, string | string[] | undefined>;

/** O primeiro valor de um parâmetro da URL, ou vazio. */
export const parametro = (params: ParametrosDaUrl, nome: string): string => {
  const valor = params[nome];
  return (Array.isArray(valor) ? valor[0] : valor) ?? "";
};

/** A página da lista: um número a partir de 1; qualquer outro valor é a primeira. */
export const paginaDaUrl = (params: ParametrosDaUrl): number => {
  const pagina = parametro(params, "pagina");
  return /^[1-9]\d{0,5}$/.test(pagina) ? Number(pagina) : 1;
};
