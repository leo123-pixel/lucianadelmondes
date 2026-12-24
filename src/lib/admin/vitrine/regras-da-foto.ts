import { type ErroDeCampo, erroDeTermo } from "./termos";

/** As regras da foto que a tela também usa, sem o `sharp` (VL-03, AC 3 a 5). */
export const TAMANHO_MAXIMO = 4 * 1024 * 1024;
export const TIPOS_ACEITOS = ["image/jpeg", "image/png", "image/webp"];
export const ARQUIVO_RECUSADO = "Envie uma foto JPG, PNG ou WebP de até 4 MB.";
export const SEM_DESCRICAO = "Descreva a foto para quem não pode ver.";

export const LIMITE_DA_DESCRICAO = 160;

/** O erro da descrição, ou `null`. */
export function validarDescricao(descricao: string): ErroDeCampo | null {
  const texto = descricao.trim();
  if (!texto) return { mensagem: SEM_DESCRICAO };
  if (texto.length > LIMITE_DA_DESCRICAO)
    return {
      mensagem: `Use até ${LIMITE_DA_DESCRICAO} caracteres. Agora são ${texto.length}.`,
    };
  return erroDeTermo(texto);
}
