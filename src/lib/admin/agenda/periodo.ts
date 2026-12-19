import { addDays, localDate, localToUtc } from "@/lib/booking/timezone";
import type { Database } from "@/lib/supabase/types";

/**
 * Filtros da lista da Agenda (AL-01), lidos da URL: funcionam sem JavaScript e com o botão
 * voltar. Os dias são os de Campo Grande (AD-004), nunca os do fuso do servidor.
 */
export type Periodo = "futuros" | "hoje" | "7" | "30" | "passados";
export type StatusAgendamento = Database["public"]["Enums"]["appointment_status"];

export const PERIODOS: readonly Periodo[] = ["futuros", "hoje", "7", "30", "passados"];
export const STATUS: readonly StatusAgendamento[] = [
  "pendente",
  "confirmado",
  "realizado",
  "faltou",
  "cancelado",
];
export const POR_PAGINA = 50;

export type Filtros = {
  periodo: Periodo;
  status: StatusAgendamento | null;
  pagina: number;
  id: string | null;
};

type Params = Record<string, string | string[] | undefined>;

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function primeiro(valor: string | string[] | undefined): string | undefined {
  return Array.isArray(valor) ? valor[0] : valor;
}

/** Valores desconhecidos caem no padrão: de hoje em diante, todos os status, página 1. */
export function lerFiltros(params: Params): Filtros {
  const periodo = primeiro(params.periodo);
  const status = primeiro(params.status);
  const pagina = primeiro(params.pagina);
  const id = primeiro(params.id);
  const numero = pagina !== undefined && /^\d+$/.test(pagina) ? Number(pagina) : 1;
  return {
    periodo: PERIODOS.includes(periodo as Periodo) ? (periodo as Periodo) : "futuros",
    status: STATUS.includes(status as StatusAgendamento) ? (status as StatusAgendamento) : null,
    pagina: numero >= 1 ? numero : 1,
    id: id !== undefined && UUID.test(id) ? id : null,
  };
}

export type Intervalo = { desde?: Date; ate?: Date; ordem: "asc" | "desc" };

/** Início em `desde` (inclusive) e fim em `ate` (exclusive), a partir de hoje 00:00. */
export function intervaloDoPeriodo(periodo: Periodo, agora: Date): Intervalo {
  const hoje = localDate(agora);
  const meiaNoite = (dias: number) => localToUtc(addDays(hoje, dias), "00:00");
  switch (periodo) {
    case "hoje":
      return { desde: meiaNoite(0), ate: meiaNoite(1), ordem: "asc" };
    case "7":
      return { desde: meiaNoite(0), ate: meiaNoite(7), ordem: "asc" };
    case "30":
      return { desde: meiaNoite(0), ate: meiaNoite(30), ordem: "asc" };
    case "passados":
      return { ate: meiaNoite(0), ordem: "desc" };
    default:
      return { desde: meiaNoite(0), ordem: "asc" };
  }
}

export type Paginacao = {
  offset: number;
  limit: number;
  temAnteriores: boolean;
  temProximos: boolean;
};

export function paginacao(total: number, pagina: number, porPagina = POR_PAGINA): Paginacao {
  const offset = (pagina - 1) * porPagina;
  return {
    offset,
    limit: porPagina,
    temAnteriores: pagina > 1,
    temProximos: offset + porPagina < total,
  };
}
