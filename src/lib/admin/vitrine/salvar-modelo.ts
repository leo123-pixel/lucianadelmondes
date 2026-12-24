import {
  type DadosModelo,
  type ErrosModelo,
  lerModelo,
  NOME_REPETIDO,
  type ValoresModelo,
  validarModelo,
} from "./modelo";

export const FALHA_AO_SALVAR = "Não foi possível salvar. Tente de novo.";

/** O que o formulário mostra: o que foi digitado, os erros e a falha geral. */
export type EstadoModelo = {
  /** Muda a cada resposta do servidor: os campos são desenhados de novo com os valores. */
  rodada: number;
  /** A do modelo que a tela abriu; vazia, o modelo é novo. */
  versao: string;
  valores: ValoresModelo;
  erros: ErrosModelo | null;
  falha: string | null;
};

export const estadoInicial = (valores: ValoresModelo, versao = ""): EstadoModelo => ({
  rodada: 0,
  versao,
  valores,
  erros: null,
  falha: null,
});

export const MODELO_MUDOU =
  "Este modelo mudou enquanto você editava. Recarregue a página para ver a versão atual.";

export type ResultadoDoBanco = "criado" | "repetido" | "salvo" | "mudou" | "nome-repetido";

export type DepsSalvarModelo = {
  /** `save_model`: campos e apps numa transação. Sem `versao`, cria. */
  gravar(
    id: string,
    versao: string | null,
    dados: DadosModelo,
    apps: string[],
  ): Promise<ResultadoDoBanco>;
  ler(id: string): Promise<ValoresModelo | null>;
  novoId(): string;
};

/** Se o que está gravado é o que este envio quer gravar. */
function igual(gravado: ValoresModelo | null, enviado: ValoresModelo): boolean {
  if (!gravado) return false;
  const chave = (v: ValoresModelo) => {
    const conferido = validarModelo(v, { novo: false });
    return conferido.ok && JSON.stringify([conferido.dados, [...new Set(v.apps)].sort()]);
  };
  return chave(gravado) === chave(enviado);
}

/** Trata o envio do formulário: o modelo salvo, ou o que a tela mostra (VL-02, AC 2 a 9). */
export async function salvarModelo(
  dados: FormData,
  rodada: number,
  deps: DepsSalvarModelo,
): Promise<{ salvo: string; aviso: "criado" | "salvo" } | EstadoModelo> {
  const valores = lerModelo(dados);
  const enviada = dados.get("versao");
  const versao = typeof enviada === "string" && enviada ? enviada : null;
  const conferido = validarModelo(valores, { novo: versao === null });
  const estado = { rodada: rodada + 1, versao: versao ?? "", valores, erros: null, falha: null };
  if (!conferido.ok) return { ...estado, erros: conferido.erros };

  try {
    let id = valores.id;
    let resultado = await deps.gravar(id, versao, conferido.dados, valores.apps);
    // O mesmo formulário de novo: clique duplo leva ao modelo já criado. Com outro conteúdo
    // (a pessoa voltou e cadastrou o próximo), é outro modelo.
    if (resultado === "repetido" && !igual(await deps.ler(id), valores)) {
      id = deps.novoId();
      resultado = await deps.gravar(id, versao, conferido.dados, valores.apps);
    }
    if (resultado === "mudou") return { ...estado, falha: MODELO_MUDOU };
    if (resultado === "nome-repetido")
      return { ...estado, erros: { nome: { mensagem: NOME_REPETIDO } } };
    return { salvo: id, aviso: resultado === "salvo" ? "salvo" : "criado" };
  } catch (error) {
    console.error("vitrine: modelo não gravado", error);
    return { ...estado, falha: FALHA_AO_SALVAR };
  }
}
