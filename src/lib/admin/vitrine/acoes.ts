"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ehUuid, prazoDoBanco } from "../banco";
import { exigirAdminDaVitrine } from "./acesso";
import { enderecoDaEdicao, VITRINE } from "./enderecos";
import { lerModeloGravado } from "./leitura";
import { type EstadoModelo, type ResultadoDoBanco, salvarModelo } from "./salvar-modelo";

const NOME_JA_EXISTE = "23505"; // unique_violation do endereço (`slug`)

/** "Salvar modelo" (VL-02): modelo novo ou edição. */
export async function salvarModeloAction(
  anterior: EstadoModelo,
  dados: FormData,
): Promise<EstadoModelo> {
  await exigirAdminDaVitrine();
  const supabase = await createClient();
  const enviado = dados.get("id");
  if (typeof enviado !== "string" || !ehUuid(enviado)) dados.set("id", randomUUID());

  const resultado = await salvarModelo(dados, anterior.rodada, {
    async gravar(id, versao, modelo, apps) {
      const { data, error } = await supabase
        .rpc("save_model", {
          p_id: id,
          // Os tipos gerados não dizem que o argumento aceita nulo.
          p_version: versao as string,
          p_data: modelo,
          p_apps: apps,
        })
        .abortSignal(prazoDoBanco());
      if (error?.code === NOME_JA_EXISTE) return "nome-repetido";
      if (error) throw error;
      return data as ResultadoDoBanco;
    },
    ler: async (id) => (await lerModeloGravado(id, supabase))?.valores ?? null,
    novoId: randomUUID,
  });
  if (!("salvo" in resultado)) return resultado;
  revalidatePath(VITRINE, "layout");
  redirect(enderecoDaEdicao(resultado.salvo, { aviso: resultado.aviso }));
}
