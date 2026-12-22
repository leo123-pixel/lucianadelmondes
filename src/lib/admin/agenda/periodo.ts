import { addDays, CLINIC_TZ, formatTime, localDate, localToUtc } from "@/lib/booking/timezone";
import { ehStatus, type StatusAgendamento } from "./status";

export const PERIODOS = [
  { valor: "a-partir-de-hoje", rotulo: "A partir de hoje" },
  { valor: "hoje", rotulo: "Hoje" },
  { valor: "7-dias", rotulo: "Próximos 7 dias" },
  { valor: "30-dias", rotulo: "Próximos 30 dias" },
  { valor: "passados", rotulo: "Passados" },
] as const;

export type Periodo = (typeof PERIODOS)[number]["valor"];

export type Filtros = {
  periodo: Periodo;
  status: StatusAgendamento | null;
  pagina: number;
  /** Só os futuros fora do horário de atendimento ("Ver na lista", AL-03 AC 7). */
  fora: boolean;
};

export type ParametrosDaUrl = Record<string, string | string[] | undefined>;

export const ENDERECO_AGENDA = "/admin/agenda";

/** O primeiro valor de um parâmetro da URL, ou vazio. */
export const parametro = (params: ParametrosDaUrl, nome: string): string => {
  const valor = params[nome];
  return (Array.isArray(valor) ? valor[0] : valor) ?? "";
};

/** Os filtros da URL; valor ausente ou desconhecido vira o padrão. */
export function lerFiltros(params: ParametrosDaUrl): Filtros {
  const periodo = PERIODOS.find((p) => p.valor === parametro(params, "periodo"))?.valor;
  const status = parametro(params, "status");
  const pagina = parametro(params, "pagina");
  return {
    periodo: periodo ?? "a-partir-de-hoje",
    status: ehStatus(status) ? status : null,
    pagina: /^[1-9]\d{0,5}$/.test(pagina) ? Number(pagina) : 1,
    fora: parametro(params, "fora") === "1",
  };
}

/** O endereço da Agenda com estes filtros, sem os que estão no padrão. */
export function enderecoDaAgenda(
  filtros: Partial<Filtros>,
  extra: Record<string, string> = {},
): string {
  const busca = new URLSearchParams();
  if (filtros.fora) busca.set("fora", "1");
  if (filtros.periodo && filtros.periodo !== "a-partir-de-hoje")
    busca.set("periodo", filtros.periodo);
  if (filtros.status) busca.set("status", filtros.status);
  if (filtros.pagina && filtros.pagina > 1) busca.set("pagina", String(filtros.pagina));
  for (const [nome, valor] of Object.entries(extra)) busca.set(nome, valor);
  const texto = busca.toString();
  return texto ? `${ENDERECO_AGENDA}?${texto}` : ENDERECO_AGENDA;
}

export type Intervalo = {
  de: Date | null;
  ate: Date | null;
  ordem: "crescente" | "decrescente";
};

/**
 * O intervalo `[de, ate)` do período, em dias de Campo Grande (AL-01, AC 1 e 3). "Próximos
 * 7 dias" conta hoje. "Passados" acaba hoje às 00:00: nada aparece nele e em "Hoje".
 */
export function intervalo(periodo: Periodo, agora: Date): Intervalo {
  const hoje = localDate(agora);
  const meiaNoite = (dias: number) => localToUtc(addDays(hoje, dias), "00:00");
  switch (periodo) {
    case "hoje":
      return { de: meiaNoite(0), ate: meiaNoite(1), ordem: "crescente" };
    case "7-dias":
      return { de: meiaNoite(0), ate: meiaNoite(7), ordem: "crescente" };
    case "30-dias":
      return { de: meiaNoite(0), ate: meiaNoite(30), ordem: "crescente" };
    case "passados":
      return { de: null, ate: meiaNoite(0), ordem: "decrescente" };
    default:
      return { de: meiaNoite(0), ate: null, ordem: "crescente" };
  }
}

const semana = new Intl.DateTimeFormat("pt-BR", {
  timeZone: CLINIC_TZ,
  weekday: "short",
});

/** "14/10", a data de Campo Grande do instante. */
export function formatarData(instante: string | Date): string {
  const [, mes, dia] = localDate(new Date(instante)).split("-");
  return `${dia}/${mes}`;
}

/** "14/10/2025", a data de Campo Grande do instante. */
export const formatarDataComAno = (instante: string | Date): string =>
  localDate(new Date(instante)).split("-").reverse().join("/");

/** "Ter 14/10 · 10:00", como na captura. */
export function formatarQuando(instante: string | Date): string {
  const nome = semana.format(new Date(instante)).replace(".", "");
  return `${nome.charAt(0).toUpperCase()}${nome.slice(1)} ${formatarData(instante)} · ${formatTime(instante)}`;
}
