import "server-only";
import { enderecoDaFoto } from "@/lib/catalog/fotos";
import { createClient } from "@/lib/supabase/server";
import { type ClienteDoPainel, ehUuid, prazoDoBanco } from "../banco";
import type { ValoresModelo } from "./modelo";

/*
 * Leituras da vitrine no painel, com a sessão da pessoa (RLS). Erro do banco lança; a página
 * mostra que não carregou.
 */

export type ModeloNaLista = {
  id: string;
  nome: string;
  rotulo: string | null;
  ativo: boolean;
  destaque: boolean;
  /** O endereço da primeira foto. */
  foto: string | null;
};

/** Todos os modelos, ativos e ocultos, na ordem do catálogo (VL-01, AC 2). */
export async function listarModelos(cliente?: ClienteDoPainel): Promise<ModeloNaLista[]> {
  const supabase = cliente ?? (await createClient());
  const { data, error } = await supabase
    .from("hearing_aid_models")
    .select(
      "id, name, label, is_active, is_featured, sort_order, hearing_aid_media(storage_path, sort_order)",
    )
    .abortSignal(prazoDoBanco());
  if (error) throw error;
  return data
    .sort((a, b) => a.sort_order - b.sort_order || a.name.localeCompare(b.name, "pt-BR"))
    .map((m) => {
      const [primeira] = m.hearing_aid_media.sort((a, b) => a.sort_order - b.sort_order);
      return {
        id: m.id,
        nome: m.name,
        rotulo: m.label,
        ativo: m.is_active,
        destaque: m.is_featured,
        foto: primeira ? enderecoDaFoto(primeira.storage_path) : null,
      };
    });
}

export type FotoGravada = {
  id: string;
  /** `storage_path`: em `media/` está o que o painel enviou; o resto é do site. */
  caminho: string;
  endereco: string;
  descricao: string;
};

export type ModeloGravado = {
  valores: ValoresModelo;
  /** `updated_at` como o banco escreveu: vai e volta sem arredondar. */
  versao: string;
  slug: string;
  ativo: boolean;
  fotos: FotoGravada[];
};

/** Um modelo com tudo o que a edição mostra, ou `null`. */
export async function lerModeloGravado(
  id: string,
  cliente?: ClienteDoPainel,
): Promise<ModeloGravado | null> {
  if (!ehUuid(id)) return null;
  const supabase = cliente ?? (await createClient());
  const { data: m, error } = await supabase
    .from("hearing_aid_models")
    .select("*, hearing_aid_media(id, storage_path, alt, sort_order), model_apps(app_accessory_id)")
    .eq("id", id)
    .abortSignal(prazoDoBanco())
    .maybeSingle();
  if (error) throw error;
  if (!m) return null;
  return {
    valores: {
      id: m.id,
      nome: m.name,
      rotulo: m.label ?? "",
      resumo: m.summary,
      descricao: m.description ?? "",
      indicacao: m.indicated_for ?? "",
      nivel: m.technology_level ?? "",
      recursos: m.features.join("\n"),
      cores: m.colors.join("\n"),
      graus: m.hearing_loss_degrees,
      estilos: m.styles,
      conexoes: m.connectivity,
      recarregavel: m.rechargeable,
      discreto: m.is_discreet,
      apps: m.model_apps.map((a) => a.app_accessory_id),
    },
    versao: m.updated_at,
    slug: m.slug,
    ativo: m.is_active,
    fotos: m.hearing_aid_media
      .sort((a, b) => a.sort_order - b.sort_order)
      .map((f) => ({
        id: f.id,
        caminho: f.storage_path,
        endereco: enderecoDaFoto(f.storage_path),
        descricao: f.alt,
      })),
  };
}

export type AppDaVitrine = { id: string; nome: string };

/** Todos os apps e acessórios, também os ocultos, para nenhum marcado sumir do modelo. */
export async function listarApps(cliente?: ClienteDoPainel): Promise<AppDaVitrine[]> {
  const supabase = cliente ?? (await createClient());
  const { data, error } = await supabase
    .from("apps_accessories")
    .select("id, name, is_active")
    .order("sort_order")
    .order("name")
    .abortSignal(prazoDoBanco());
  if (error) throw error;
  return data.map((a) => ({ id: a.id, nome: a.is_active ? a.name : `${a.name} (oculto)` }));
}
