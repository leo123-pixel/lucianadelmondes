import "server-only";
import { enderecoDaFoto } from "@/lib/catalog/fotos";
import { createClient } from "@/lib/supabase/server";
import { type ClienteDoPainel, prazoDoBanco } from "../banco";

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
