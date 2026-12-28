import "server-only";
import { createClient } from "@/lib/supabase/server";
import {
  type ClienteDoPainel,
  FORA_DO_ALCANCE,
  POR_PAGINA,
  prazoDoBanco,
  ultimaPagina,
} from "../banco";
import { inicioDaSemana, origemDoLead, type StatusLead } from "./lead";

/*
 * Leituras dos leads com a sessão da pessoa (RLS). Erro do banco lança; a página mostra que
 * não carregou.
 */

export type Lead = {
  id: string;
  nome: string;
  whatsapp: string;
  modelo: string | null;
  origem: string;
  /** Instante em que o pedido chegou. */
  quando: string;
  status: StatusLead;
};

export type ListaDeLeads = { linhas: Lead[]; total: number; pagina: number };

/** Os leads do mais novo ao mais antigo, 50 por página; além da última, a última. */
export async function listarLeads(
  pagina: number,
  cliente?: ClienteDoPainel,
): Promise<ListaDeLeads> {
  const supabase = cliente ?? (await createClient());
  const primeiro = (pagina - 1) * POR_PAGINA;
  const { data, error, count } = await supabase
    .from("leads")
    .select("id, name, whatsapp, source, utm, status, created_at, hearing_aid_models(name)", {
      count: "exact",
    })
    .order("created_at", { ascending: false })
    .order("id")
    .range(primeiro, primeiro + POR_PAGINA - 1)
    .abortSignal(prazoDoBanco());
  // Além da última, o banco responde com um erro ou, num total múltiplo de 50, com uma lista
  // vazia. O erro não traz o total: a primeira página diz qual é a última.
  if (error?.code === FORA_DO_ALCANCE && pagina > 1) {
    const inicio = await listarLeads(1, supabase);
    const ultima = Math.min(ultimaPagina(inicio.total), pagina - 1);
    return ultima === 1 ? inicio : listarLeads(ultima, supabase);
  }
  if (error) throw error;
  const total = count ?? data.length;
  if (data.length === 0 && pagina > ultimaPagina(total))
    return listarLeads(ultimaPagina(total), supabase);
  return {
    linhas: data.map((l) => ({
      id: l.id,
      nome: l.name,
      whatsapp: l.whatsapp,
      modelo: l.hearing_aid_models?.name ?? null,
      origem: origemDoLead(l.source, l.utm),
      quando: l.created_at,
      status: l.status,
    })),
    total,
    pagina,
  };
}

/** Quantos leads chegaram desde segunda-feira, com qualquer status (VL-04, AC 4). */
export async function contarNovosDaSemana(agora: Date, cliente?: ClienteDoPainel): Promise<number> {
  const supabase = cliente ?? (await createClient());
  const { count, error } = await supabase
    .from("leads")
    .select("id", { count: "exact", head: true })
    .gte("created_at", inicioDaSemana(agora).toISOString())
    .abortSignal(prazoDoBanco());
  if (error) throw error;
  return count ?? 0;
}
