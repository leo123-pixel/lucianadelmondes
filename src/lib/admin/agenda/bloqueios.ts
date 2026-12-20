import { addDays, formatDayChip, formatTime, localDate, localToUtc } from "@/lib/booking/timezone";
import type { StatusAgendamento } from "./periodo";

/** Frases do spec (AL-04 e edge cases). As da data e do início não estão no spec: propostas. */
export const BLOQUEIO_MESSAGES = {
  salvo: "Bloqueio salvo.",
  apagado: "Bloqueio apagado.",
  fim: "O fim precisa ser depois do início.",
  inicio: "Informe o horário de início.",
  futuro: "O bloqueio precisa terminar no futuro.",
  motivo: "Use até 200 caracteres.",
  data: "Informe uma data válida.",
  erro: "Não foi possível salvar. Tente de novo.",
} as const;

export const MOTIVO_MAX = 200;

export type TipoBloqueio = "dia-inteiro" | "horas";

export type FormBloqueio = {
  id: string;
  tipo: TipoBloqueio;
  dataInicial: string;
  dataFinal: string;
  data: string;
  inicio: string;
  fim: string;
  motivo: string;
};

export type ErrosBloqueio = Partial<Record<"data" | "inicio" | "fim" | "motivo", string>>;

export type AgendamentoListado = { dia: string; hora: string; nome: string };

export type EstadoBloqueio = {
  status: "idle" | "invalid" | "saved" | "deleted" | "error";
  message?: string;
  form?: FormBloqueio;
  erros?: ErrosBloqueio;
  /** "Este período tem <n> agendamentos. Eles continuam marcados:" (AL-04 AC 5; singular com 1, AD-047). */
  aviso?: string;
  agendamentos?: AgendamentoListado[];
};

export type BloqueioNovo = { id: string; startsAt: Date; endsAt: Date; reason: string | null };

export type AgendamentoNoBloqueio = {
  startsAt: string;
  endsAt: string;
  status: StatusAgendamento;
  name: string;
};

export type BloqueiosDeps = {
  /** Insere com o id do formulário; "duplicado" quando o id já existe (envio duplo). */
  inserir(bloqueio: BloqueioNovo): Promise<"ok" | "duplicado">;
  /** Agendamentos que tocam o período, com o nome do paciente. */
  agendamentosNoPeriodo(desde: Date, ate: Date): Promise<AgendamentoNoBloqueio[]>;
  apagar(id: string): Promise<void>;
  agora: () => Date;
};

const DATA = /^\d{4}-\d{2}-\d{2}$/;
const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

function texto(data: FormData, nome: string): string {
  const valor = data.get(nome);
  return typeof valor === "string" ? valor.trim() : "";
}

function dataValida(valor: string): boolean {
  if (!DATA.test(valor)) return false;
  const [y, m, d] = valor.split("-").map(Number);
  const dia = new Date(Date.UTC(y, m - 1, d));
  return dia.getUTCFullYear() === y && dia.getUTCMonth() === m - 1 && dia.getUTCDate() === d;
}

export function lerBloqueio(data: FormData): FormBloqueio {
  const id = texto(data, "id");
  const dataInicial = texto(data, "data-inicial");
  return {
    id: UUID.test(id) ? id : crypto.randomUUID(),
    tipo: texto(data, "tipo") === "horas" ? "horas" : "dia-inteiro",
    dataInicial,
    // Sem data final, o bloqueio é de um dia só.
    dataFinal: texto(data, "data-final") || dataInicial,
    data: texto(data, "data"),
    inicio: texto(data, "inicio"),
    fim: texto(data, "fim"),
    motivo: texto(data, "motivo"),
  };
}

/** O período em UTC: dia inteiro vai de 00:00 da data inicial às 24:00 da final em Campo Grande. */
function periodo(form: FormBloqueio): { desde: Date; ate: Date } | ErrosBloqueio {
  if (form.tipo === "dia-inteiro") {
    if (!dataValida(form.dataInicial) || !dataValida(form.dataFinal)) {
      return { data: BLOQUEIO_MESSAGES.data };
    }
    return {
      desde: localToUtc(form.dataInicial, "00:00"),
      ate: localToUtc(addDays(form.dataFinal, 1), "00:00"),
    };
  }
  if (!dataValida(form.data)) return { data: BLOQUEIO_MESSAGES.data };
  // Sem início válido, o erro fica no "Início"; sem fim válido, no "Fim".
  const erros: ErrosBloqueio = {};
  if (!HORA.test(form.inicio)) erros.inicio = BLOQUEIO_MESSAGES.inicio;
  if (!HORA.test(form.fim)) erros.fim = BLOQUEIO_MESSAGES.fim;
  if (Object.keys(erros).length > 0) return erros;
  return { desde: localToUtc(form.data, form.inicio), ate: localToUtc(form.data, form.fim) };
}

/**
 * Salva um bloqueio (AL-04). O `id` vem do formulário: um segundo envio igual encontra o id
 * gravado e não grava de novo. Agendamentos não cancelados no período ficam marcados e são
 * listados.
 */
export async function salvarBloqueio(data: FormData, deps: BloqueiosDeps): Promise<EstadoBloqueio> {
  const form = lerBloqueio(data);
  const erros: ErrosBloqueio = {};

  const p = periodo(form);
  if (!("desde" in p)) Object.assign(erros, p);
  else if (p.ate.getTime() <= p.desde.getTime()) erros.fim = BLOQUEIO_MESSAGES.fim;
  else if (p.ate.getTime() <= deps.agora().getTime()) erros.fim = BLOQUEIO_MESSAGES.futuro;

  if ([...form.motivo].length > MOTIVO_MAX) erros.motivo = BLOQUEIO_MESSAGES.motivo;

  if (Object.keys(erros).length > 0 || !("desde" in p)) {
    return { status: "invalid", form, erros };
  }

  let agendamentos: AgendamentoNoBloqueio[];
  try {
    await deps.inserir({
      id: form.id,
      startsAt: p.desde,
      endsAt: p.ate,
      reason: form.motivo || null,
    });
    agendamentos = await deps.agendamentosNoPeriodo(p.desde, p.ate);
  } catch (error) {
    console.error("agenda: bloqueio não salvo", error);
    return { status: "error", form, message: BLOQUEIO_MESSAGES.erro };
  }

  const tocam = agendamentos
    .filter(
      (ag) =>
        ag.status !== "cancelado" &&
        new Date(ag.startsAt).getTime() < p.ate.getTime() &&
        new Date(ag.endsAt).getTime() > p.desde.getTime(),
    )
    .sort((a, b) => new Date(a.startsAt).getTime() - new Date(b.startsAt).getTime());

  const estado: EstadoBloqueio = { status: "saved", message: BLOQUEIO_MESSAGES.salvo };
  if (tocam.length > 0) {
    // Singular com 1 (AD-047).
    estado.aviso =
      tocam.length === 1
        ? "Este período tem 1 agendamento. Ele continua marcado:"
        : `Este período tem ${tocam.length} agendamentos. Eles continuam marcados:`;
    estado.agendamentos = tocam.map((ag) => ({
      dia: formatDayChip(localDate(new Date(ag.startsAt))).label,
      hora: formatTime(ag.startsAt),
      nome: ag.name,
    }));
  }
  return estado;
}

export async function apagarBloqueio(
  id: string,
  deps: Pick<BloqueiosDeps, "apagar">,
): Promise<EstadoBloqueio> {
  try {
    await deps.apagar(id);
  } catch (error) {
    console.error("agenda: bloqueio não apagado", error);
    return { status: "error", message: BLOQUEIO_MESSAGES.erro };
  }
  return { status: "deleted", message: BLOQUEIO_MESSAGES.apagado };
}

/** Um bloqueio gravado, como a lista mostra. */
export type BloqueioGravado = {
  id: string;
  startsAt: string;
  endsAt: string;
  reason: string | null;
};

/**
 * O período de um bloqueio em palavras, no relógio de Campo Grande: "quinta-feira, 14 de
 * janeiro (dia inteiro)", "quinta-feira, 14 de janeiro a sábado, 16 de janeiro" ou
 * "quinta-feira, 14 de janeiro, das 14:00 às 15:00".
 */
export function periodoDoBloqueio(startsAt: string, endsAt: string): string {
  const inicio = new Date(startsAt);
  const fim = new Date(endsAt);
  const diaInicial = localDate(inicio);
  const rotulo = (data: string) => formatDayChip(data).label;
  if (formatTime(inicio) === "00:00" && formatTime(fim) === "00:00") {
    const diaFinal = addDays(localDate(fim), -1);
    return diaFinal === diaInicial
      ? `${rotulo(diaInicial)} (dia inteiro)`
      : `${rotulo(diaInicial)} a ${rotulo(diaFinal)}`;
  }
  const diaFinal = localDate(fim);
  if (diaFinal === diaInicial) {
    return `${rotulo(diaInicial)}, das ${formatTime(inicio)} às ${formatTime(fim)}`;
  }
  return `${rotulo(diaInicial)} às ${formatTime(inicio)} a ${rotulo(diaFinal)} às ${formatTime(fim)}`;
}

/** A pergunta antes de apagar (AL-04 AC 7). */
export function perguntaApagar(bloqueio: BloqueioGravado): string {
  return `Apagar o bloqueio de ${periodoDoBloqueio(bloqueio.startsAt, bloqueio.endsAt)}? Os horários voltam a aparecer no site.`;
}

export type EstadoLista =
  | { status: "idle" }
  | { status: "confirmar"; id: string }
  | { status: "deleted"; message: string }
  | { status: "error"; message: string };

/**
 * "Apagar", "Apagar bloqueio" e "Voltar" da lista (AL-04 AC 7 e 8), num formulário enviado
 * ao servidor: "Apagar" (`acao=pedir`) só devolve a confirmação; "Voltar" a fecha; só
 * "Apagar bloqueio" (`acao=apagar`) apaga.
 */
export async function apagarDoFormulario(
  data: FormData,
  deps: Pick<BloqueiosDeps, "apagar">,
): Promise<EstadoLista> {
  const id = texto(data, "id");
  const acao = texto(data, "acao");
  if (!UUID.test(id) || acao === "voltar") return { status: "idle" };
  if (acao === "pedir") return { status: "confirmar", id };
  if (acao !== "apagar") return { status: "idle" };
  const estado = await apagarBloqueio(id, deps);
  return estado.status === "deleted"
    ? { status: "deleted", message: BLOQUEIO_MESSAGES.apagado }
    : { status: "error", message: BLOQUEIO_MESSAGES.erro };
}
