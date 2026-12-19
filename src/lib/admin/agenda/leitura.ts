import { createClient } from "@/lib/supabase/server";
import type { Atendimento } from "./apresentacao";
import { type Filtros, intervaloDoPeriodo, paginacao, POR_PAGINA } from "./periodo";
import { lerRegras, type RegrasGravadas } from "./regras";

const CAMPOS =
  "id, starts_at, status, modality, source, patients(name, whatsapp), appointment_types(name), hearing_aid_models(name)";

type Linha = {
  id: string;
  starts_at: string;
  status: Atendimento["status"];
  modality: Atendimento["modalidade"];
  source: string | null;
  patients: { name: string; whatsapp: string } | null;
  appointment_types: { name: string } | null;
  hearing_aid_models: { name: string } | null;
};

const paraAtendimento = (linha: Linha): Atendimento => ({
  id: linha.id,
  startsAt: linha.starts_at,
  nome: linha.patients?.name ?? "",
  whatsapp: linha.patients?.whatsapp ?? "",
  tipo: linha.appointment_types?.name ?? "",
  modalidade: linha.modality,
  status: linha.status,
  modelo: linha.hearing_aid_models?.name ?? null,
  origem: linha.source,
});

export type DadosDaAgenda = {
  linhas: Atendimento[];
  temAnteriores: boolean;
  temProximos: boolean;
  /** O atendimento do `id` da URL; `null` quando não existe; `undefined` sem `id`. */
  atendimento: Atendimento | null | undefined;
  regras: RegrasGravadas | null;
};

/**
 * O que a página `/admin/agenda` mostra (AL-01), lido com a sessão da equipe (RLS): a página
 * de 50 do período e do status escolhidos, o atendimento escolhido e as regras do cartão.
 */
export async function lerAgenda(filtros: Filtros, agora: Date): Promise<DadosDaAgenda> {
  const supabase = await createClient();
  const { desde, ate, ordem } = intervaloDoPeriodo(filtros.periodo, agora);
  const inicio = (filtros.pagina - 1) * POR_PAGINA;

  let consulta = supabase.from("appointments").select(CAMPOS, { count: "exact" });
  if (desde) consulta = consulta.gte("starts_at", desde.toISOString());
  if (ate) consulta = consulta.lt("starts_at", ate.toISOString());
  if (filtros.status) consulta = consulta.eq("status", filtros.status);
  const lista = await consulta
    .order("starts_at", { ascending: ordem === "asc" })
    .order("id")
    .range(inicio, inicio + POR_PAGINA - 1)
    .overrideTypes<Linha[], { merge: false }>();
  if (lista.error) throw lista.error;

  let atendimento: Atendimento | null | undefined;
  if (filtros.id) {
    const achado = await supabase
      .from("appointments")
      .select(CAMPOS)
      .eq("id", filtros.id)
      .maybeSingle()
      .overrideTypes<Linha | null, { merge: false }>();
    if (achado.error) throw achado.error;
    atendimento = achado.data ? paraAtendimento(achado.data) : null;
  }

  const regras = await lerRegras(supabase).catch((error: unknown) => {
    console.error("agenda: regras não lidas", error);
    return null;
  });

  const paginas = paginacao(lista.count ?? 0, filtros.pagina);
  return {
    linhas: lista.data.map(paraAtendimento),
    temAnteriores: paginas.temAnteriores,
    temProximos: paginas.temProximos,
    atendimento,
    regras,
  };
}
