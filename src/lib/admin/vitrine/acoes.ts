"use server";

import { randomUUID } from "node:crypto";
import { revalidatePath } from "next/cache";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import { ehUuid, prazoDoBanco } from "../banco";
import { exigirAdminDaVitrine } from "./acesso";
import { enderecoDaEdicao, enderecoDasFotos, VITRINE } from "./enderecos";
import { prepararFoto } from "./foto";
import {
  type EstadoDescricao,
  type EstadoFoto,
  enviarFoto,
  removerFoto,
  salvarDescricao,
  UNICA,
} from "./fotos";
import { lerModeloGravado } from "./leitura";
import { type DepsMostrar, mostrarModelo, ocultarModelo } from "./mostrar";
import { type EstadoModelo, type ResultadoDoBanco, salvarModelo } from "./salvar-modelo";

const RECUSADA_PELO_BANCO = "23514"; // check_violation dos triggers das fotos (0031)
const JA_EXISTE = "23505"; // unique_violation: o endereço (`slug`) ou o `id` da foto
const BUCKET = "media";

type Cliente = Awaited<ReturnType<typeof createClient>>;

/** O `id` de um campo do formulário, ou `null` quando não é um. */
const idDe = (dados: FormData, nome: string) => {
  const valor = dados.get(nome);
  return typeof valor === "string" && ehUuid(valor) ? valor : null;
};

/** Um valor novo a cada gravação: a página abre o formulário de novo com o que foi salvo. */
const novaVez = () => Date.now().toString(36);

/** Apaga um arquivo enviado pelo painel; `caminho` é o `storage_path`. */
async function apagarArquivo(supabase: Cliente, caminho: string) {
  const { error } = await supabase.storage.from(BUCKET).remove([caminho.slice(BUCKET.length + 1)]);
  if (error) throw error;
}

/** "Salvar modelo" (VL-02): modelo novo ou edição. */
export async function salvarModeloAction(
  anterior: EstadoModelo,
  dados: FormData,
): Promise<EstadoModelo> {
  await exigirAdminDaVitrine();
  const supabase = await createClient();
  if (!idDe(dados, "id")) dados.set("id", randomUUID());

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
      if (error?.code === JA_EXISTE) return "nome-repetido";
      if (error) throw error;
      return data as ResultadoDoBanco;
    },
    ler: async (id) => (await lerModeloGravado(id, supabase))?.valores ?? null,
    novoId: randomUUID,
  });
  if (!("salvo" in resultado)) return resultado;
  revalidatePath(VITRINE, "layout");
  redirect(enderecoDaEdicao(resultado.salvo, { aviso: resultado.aviso, vez: novaVez() }));
}

/** Muda se o modelo aparece no site e volta à edição com o resultado. */
async function mudarNoSite(dados: FormData, mudar: typeof mostrarModelo) {
  await exigirAdminDaVitrine();
  const supabase = await createClient();
  const id = idDe(dados, "id");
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
  redirect(enderecoDaEdicao(id, { aviso, vez: novaVez() }));
}

/** "Mostrar no site" (VL-02, AC 12 e 13). */
export async function mostrarAction(dados: FormData) {
  await mudarNoSite(dados, mostrarModelo);
}

/** "Ocultar do site" (VL-02, AC 14). */
export async function ocultarAction(dados: FormData) {
  await mudarNoSite(dados, ocultarModelo);
}

/** "Enviar foto" (VL-03, AC 2 a 6 e 11). */
export async function enviarFotoAction(anterior: EstadoFoto, dados: FormData): Promise<EstadoFoto> {
  await exigirAdminDaVitrine();
  const supabase = await createClient();
  const modelo = idDe(dados, "modelo");
  if (!modelo) redirect(VITRINE);
  if (!idDe(dados, "id")) dados.set("id", randomUUID());

  const resultado = await enviarFoto(modelo, dados, anterior.rodada, {
    preparar: prepararFoto,
    async gravadas() {
      const { data, error } = await supabase
        .from("hearing_aid_media")
        .select("id, alt, sort_order")
        .eq("model_id", modelo)
        .abortSignal(prazoDoBanco());
      if (error) throw error;
      return data.map((f) => ({ id: f.id, descricao: f.alt, ordem: f.sort_order }));
    },
    async gravarArquivo(caminho, webp) {
      const { error } = await supabase.storage
        .from(BUCKET)
        .upload(caminho.slice(BUCKET.length + 1), webp, {
          contentType: "image/webp",
          cacheControl: "31536000",
          upsert: true,
        });
      if (error) throw error;
    },
    async gravarLinha(foto) {
      const { error } = await supabase
        .from("hearing_aid_media")
        .insert({
          id: foto.id,
          model_id: modelo,
          storage_path: foto.caminho,
          alt: foto.descricao,
          sort_order: foto.ordem,
        })
        .abortSignal(prazoDoBanco());
      if (error?.code === JA_EXISTE) return "repetida";
      if (error?.code === RECUSADA_PELO_BANCO) return "cheio";
      if (error) throw error;
      return "gravada";
    },
    async apagarLinha(id) {
      const { error } = await supabase
        .from("hearing_aid_media")
        .delete()
        .eq("id", id)
        .abortSignal(prazoDoBanco());
      if (error) throw error;
    },
    apagarArquivo: (caminho) => apagarArquivo(supabase, caminho),
    novoId: randomUUID,
  });
  if (resultado) return resultado;
  revalidatePath(VITRINE, "layout");
  redirect(enderecoDasFotos(modelo, { fotos: "enviada" }));
}

/** "Salvar descrição" (VL-03, AC 4 e 10). */
export async function salvarDescricaoAction(
  anterior: EstadoDescricao,
  dados: FormData,
): Promise<EstadoDescricao> {
  await exigirAdminDaVitrine();
  const supabase = await createClient();
  const modelo = idDe(dados, "modelo");
  const foto = idDe(dados, "foto");
  if (!modelo || !foto) redirect(VITRINE);

  const resultado = await salvarDescricao(dados, anterior.rodada, {
    async gravar(descricao) {
      const { data, error } = await supabase
        .from("hearing_aid_media")
        .update({ alt: descricao })
        .eq("id", foto)
        .select("id")
        .abortSignal(prazoDoBanco());
      if (error) throw error;
      return data.length > 0;
    },
  });
  if (typeof resultado !== "string") return resultado;
  revalidatePath(VITRINE, "layout");
  redirect(enderecoDasFotos(modelo, { fotos: resultado, salva: `${foto}.${novaVez()}` }));
}

/** "Remover foto", depois da confirmação (VL-03, AC 8 e 9). */
export async function removerFotoAction(dados: FormData) {
  await exigirAdminDaVitrine();
  const supabase = await createClient();
  const modelo = idDe(dados, "modelo");
  const foto = idDe(dados, "foto");
  if (!modelo || !foto) redirect(VITRINE);

  const resultado = await removerFoto({
    async apagarLinha() {
      const { data, error } = await supabase
        .from("hearing_aid_media")
        .delete()
        .eq("id", foto)
        .select("storage_path")
        .abortSignal(prazoDoBanco())
        .maybeSingle();
      if (error?.code === RECUSADA_PELO_BANCO) return UNICA;
      if (error) throw error;
      return data?.storage_path ?? null;
    },
    apagarArquivo: (caminho) => apagarArquivo(supabase, caminho),
  });
  revalidatePath(VITRINE, "layout");
  redirect(enderecoDasFotos(modelo, { fotos: resultado }));
}
