import { ARQUIVO_RECUSADO, validarDescricao } from "./regras-da-foto";
import { FALHA_AO_SALVAR } from "./salvar-modelo";
import type { ErroDeCampo } from "./termos";

export const MAXIMO_DE_FOTOS = 8;
export const FALHA_NO_ENVIO = "Não foi possível enviar a foto. Tente de novo.";
export const FOTOS_DEMAIS = `Use até ${MAXIMO_DE_FOTOS} fotos por modelo.`;

/** Onde ficam os arquivos que o painel enviou, em `storage_path`; o resto é do site. */
const DO_PAINEL = "media/vitrine/";

/** O que "Enviar foto" mostra. O arquivo não volta: o navegador pede de novo. */
export type EstadoFoto = {
  rodada: number;
  /** O `id` da próxima foto: o mesmo envio não cria duas. */
  id: string;
  descricao: string;
  erros: { arquivo?: ErroDeCampo; descricao?: ErroDeCampo } | null;
  falha: string | null;
};

export const estadoDaFoto = (id: string): EstadoFoto => ({
  rodada: 0,
  id,
  descricao: "",
  erros: null,
  falha: null,
});

export type DepsEnviarFoto = {
  /** O WebP publicado, ou `null` quando o arquivo não é uma foto aceita. */
  preparar(arquivo: Blob): Promise<Buffer | null>;
  gravadas(): Promise<{ id: string; descricao: string; ordem: number }[]>;
  gravarArquivo(caminho: string, webp: Buffer): Promise<void>;
  gravarLinha(foto: {
    id: string;
    caminho: string;
    descricao: string;
    ordem: number;
  }): Promise<"gravada" | "repetida" | "cheio">;
  apagarLinha(id: string): Promise<void>;
  apagarArquivo(caminho: string): Promise<void>;
  novoId(): string;
};

/** O que "Salvar descrição" mostra junto da foto. */
export type EstadoDescricao = {
  rodada: number;
  descricao: string;
  erro: ErroDeCampo | null;
};

/** Grava a descrição de uma foto (VL-03, AC 4 e 10). O texto é o código do aviso. */
export async function salvarDescricao(
  dados: FormData,
  rodada: number,
  /** `gravar` responde `false` quando a foto já não existe. */
  deps: { gravar(descricao: string): Promise<boolean> },
): Promise<EstadoDescricao | "descrita" | "falha"> {
  const descricao = texto(dados, "descricao");
  const estado = { rodada: rodada + 1, descricao };
  const erro = validarDescricao(descricao);
  if (erro) return { ...estado, erro };
  try {
    // Outra janela removeu a foto: a página abre de novo, sem ela, com o aviso da falha.
    return (await deps.gravar(descricao.trim())) ? "descrita" : "falha";
  } catch (error) {
    console.error("vitrine: descrição não gravada", error);
    return { ...estado, erro: { mensagem: FALHA_AO_SALVAR } };
  }
}

/** O banco recusou: é a única foto de um modelo que está no site. */
export const UNICA = "unica";

/** O código do aviso depois de "Remover foto". */
export type ResultadoRemover = "removida" | "unica" | "falha";

/**
 * Tira a foto do modelo e depois apaga o arquivo, só quando foi o painel que o enviou
 * (VL-03, AC 8 e 9). Se o arquivo não apaga, a foto já saiu: a falha fica no registro.
 */
export async function removerFoto(deps: {
  /** O `storage_path` da foto apagada, `null` se ela já não existia, ou `UNICA`. */
  apagarLinha(): Promise<string | null>;
  apagarArquivo(caminho: string): Promise<void>;
}): Promise<ResultadoRemover> {
  let caminho: string | null;
  try {
    caminho = await deps.apagarLinha();
  } catch (error) {
    console.error("vitrine: foto não removida", error);
    return "falha";
  }
  if (caminho === UNICA) return UNICA;
  if (caminho?.startsWith(DO_PAINEL))
    await deps.apagarArquivo(caminho).catch((error) => {
      console.error("vitrine: arquivo sem uso ficou no Storage", error);
    });
  return "removida";
}

const texto = (dados: FormData, nome: string) => {
  const valor = dados.get(nome);
  return typeof valor === "string" ? valor : "";
};

/**
 * Grava o arquivo e depois a foto no modelo (VL-03, AC 2 a 6 e 11). Se a segunda parte
 * falha, desfaz a primeira. `null` quer dizer gravada.
 */
export async function enviarFoto(
  modelo: string,
  dados: FormData,
  rodada: number,
  deps: DepsEnviarFoto,
): Promise<EstadoFoto | null> {
  const digitada = texto(dados, "descricao");
  const descricao = digitada.trim();
  const estado: EstadoFoto = {
    rodada: rodada + 1,
    id: texto(dados, "id"),
    descricao: digitada,
    erros: null,
    falha: null,
  };

  const arquivo = dados.get("arquivo");
  const webp = arquivo instanceof Blob ? await deps.preparar(arquivo) : null;
  const semDescricao = validarDescricao(digitada);
  if (!webp || semDescricao)
    return {
      ...estado,
      erros: {
        ...(webp ? {} : { arquivo: { mensagem: ARQUIVO_RECUSADO } }),
        ...(semDescricao ? { descricao: semDescricao } : {}),
      },
    };

  try {
    const gravadas = await deps.gravadas();
    const mesma = gravadas.find((f) => f.id === estado.id);
    if (mesma?.descricao === descricao) return null;
    if (gravadas.length >= MAXIMO_DE_FOTOS) return { ...estado, falha: FOTOS_DEMAIS };
    // O formulário já usado, com outra foto: outro `id`, para não trocar o arquivo da primeira.
    const id = mesma ? deps.novoId() : estado.id;
    const caminho = `${DO_PAINEL}${modelo}/${id}.webp`;
    const ordem = Math.max(0, ...gravadas.map((f) => f.ordem)) + 1;

    await deps.gravarArquivo(caminho, webp);
    try {
      const resultado = await deps.gravarLinha({ id, caminho, descricao, ordem });
      if (resultado !== "cheio") return null;
    } catch (error) {
      // O banco pode ter gravado sem responder: a foto sai do modelo antes do arquivo.
      await deps.apagarLinha(id);
      await deps.apagarArquivo(caminho);
      throw error;
    }
    await deps.apagarArquivo(caminho).catch((error) => {
      console.error("vitrine: arquivo sem uso ficou no Storage", error);
    });
    return { ...estado, falha: FOTOS_DEMAIS };
  } catch (error) {
    console.error("vitrine: foto não gravada", error);
    return { ...estado, falha: FALHA_NO_ENVIO };
  }
}
