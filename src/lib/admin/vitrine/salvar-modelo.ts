import { type ErrosModelo, lerModelo, type ValoresModelo, validarModelo } from "./modelo";

export const FALHA_AO_SALVAR = "Não foi possível salvar. Tente de novo.";

/** O que o formulário mostra: o que foi digitado, os erros e a falha geral. */
export type EstadoModelo = {
  /** Muda a cada resposta do servidor: os campos são desenhados de novo com os valores. */
  rodada: number;
  valores: ValoresModelo;
  erros: ErrosModelo | null;
  falha: string | null;
};

export const estadoInicial = (valores: ValoresModelo): EstadoModelo => ({
  rodada: 0,
  valores,
  erros: null,
  falha: null,
});

/** Confere o envio do formulário. A gravação entra na T9. */
export async function salvarModelo(dados: FormData, rodada: number): Promise<EstadoModelo> {
  const valores = lerModelo(dados);
  const novo = !dados.get("versao");
  const conferido = validarModelo(valores, { novo });
  const estado = { rodada: rodada + 1, valores, erros: null, falha: null };
  if (!conferido.ok) return { ...estado, erros: conferido.erros };
  return { ...estado, falha: FALHA_AO_SALVAR };
}
