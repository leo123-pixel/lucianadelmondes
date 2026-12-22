"use server";

import { exigirAdminDaVitrine } from "./acesso";
import { type EstadoModelo, salvarModelo } from "./salvar-modelo";

/** "Salvar modelo" (VL-02). */
export async function salvarModeloAction(
  anterior: EstadoModelo,
  dados: FormData,
): Promise<EstadoModelo> {
  await exigirAdminDaVitrine();
  return salvarModelo(dados, anterior.rodada);
}
