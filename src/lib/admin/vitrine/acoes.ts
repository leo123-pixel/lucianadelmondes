"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ehUuid, prazoDoBanco } from "../banco";
import { exigirAdminDaVitrine } from "./acesso";
import { enderecoDaEdicao, VITRINE } from "./enderecos";
import { lerModeloGravado } from "./leitura";
import { type DepsMostrar, mostrarModelo, ocultarModelo } from "./mostrar";
import { type EstadoModelo, type ResultadoDoBanco, salvarModelo } from "./salvar-modelo";

const RECUSADA_PELO_BANCO = "23514"; // check_violation dos triggers das fotos (0031)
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

/** Muda se o modelo aparece no site e volta à edição com o resultado. */
async function mudarNoSite(dados: FormData, mudar: typeof mostrarModelo) {
  await exigirAdminDaVitrine();
  const supabase = await createClient();
  const enviado = dados.get("id");
  const id = typeof enviado === "string" && ehUuid(enviado) ? enviado : null;
  if (!id) redirect(VITRINE);
  const deps: DepsMostrar = {
    async ativar(alvo, ativo) {
      const { error } = await supabase
        .from("hearing_aid_models")
        .update({ is_active: ativo })
        .eq("id", alvo)
        .abortSignal(prazoDoBanco());
      if (error?.code === RECUSADA_PELO_BANCO) return false;
      if (error) throw error;
      return true;
    },
  };
  const aviso = await mudar(id, deps);
  revalidatePath(VITRINE, "layout");
  redirect(enderecoDaEdicao(id, { aviso }));
}

/** "Mostrar no site" (VL-02, AC 12 e 13). */
export async function mostrarAction(dados: FormData) {
  await mudarNoSite(dados, mostrarModelo);
}

/** "Ocultar do site" (VL-02, AC 14). */
export async function ocultarAction(dados: FormData) {
  await mudarNoSite(dados, ocultarModelo);
}
