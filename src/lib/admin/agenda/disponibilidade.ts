import { formatTime, localDate, localWeekday } from "@/lib/booking/timezone";
import type { StatusAgendamento } from "./periodo";

/** Frases do spec (AL-03 e edge cases). A do intervalo não está no spec: proposta. */
export const DISPONIBILIDADE_MESSAGES = {
  salva: "Disponibilidade salva.",
  fim: "O fim precisa ser depois do início.",
  numero: "Use um número de 0 a 168.",
  intervalo: "Escolha 15, 20, 30, 45 ou 60 minutos.",
  erro: "Não foi possível salvar. Tente de novo.",
} as const;

export const INTERVALOS = [15, 20, 30, 45, 60] as const;

/** Dias de segunda a domingo, como na página; `weekday` 0 é domingo (0012). */
export const DIAS: readonly { weekday: number; nome: string }[] = [
  { weekday: 1, nome: "segunda" },
  { weekday: 2, nome: "terça" },
  { weekday: 3, nome: "quarta" },
  { weekday: 4, nome: "quinta" },
  { weekday: 5, nome: "sexta" },
  { weekday: 6, nome: "sábado" },
  { weekday: 0, nome: "domingo" },
];

export type FaixaForm = { inicio: string; fim: string };

export type FormDisponibilidade = {
  /** Faixas de cada dia, de 0 (domingo) a 6, na ordem do formulário. */
  dias: Record<number, FaixaForm[]>;
  antecedencia: string;
  reagendar: string;
  intervalo: string;
};

export type ErrosDisponibilidade = {
  /** Chave "<weekday>-<índice>". */
  faixas?: Record<string, string>;
  dias?: Record<number, string>;
  antecedencia?: string;
  reagendar?: string;
  intervalo?: string;
};

export type EstadoDisponibilidade = {
  status: "idle" | "editando" | "invalid" | "saved" | "error";
  form: FormDisponibilidade;
  message?: string;
  erros?: ErrosDisponibilidade;
  /** Agendamentos futuros que ficaram fora das novas faixas (AL-03 AC 7). */
  foraDoHorario?: number;
  aviso?: string;
};

/** Faixa no formato de `save_availability` (migration 0029). */
export type FaixaSalva = { weekday: number; start_time: string; end_time: string };

export type AgendamentoHorario = {
  startsAt: string;
  endsAt: string;
  status: StatusAgendamento;
};

export type DisponibilidadeDeps = {
  /** Chama `save_availability`; rejeita quando o banco falha ou recusa. */
  salvar(
    faixas: FaixaSalva[],
    antecedencia: number,
    reagendar: number,
    intervalo: number,
  ): Promise<void>;
  /** Agendamentos não cancelados que começam a partir de agora. */
  agendamentosFuturos(agora: Date): Promise<AgendamentoHorario[]>;
  agora: () => Date;
};

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const CAMPO_FAIXA = /^faixa-([0-6])-(\d+)-(inicio|fim)$/;

function texto(data: FormData, nome: string): string {
  const valor = data.get(nome);
  return typeof valor === "string" ? valor.trim() : "";
}

/** Lê as faixas `faixa-<weekday>-<i>-inicio|fim` na ordem do índice. */
export function lerFormulario(data: FormData): FormDisponibilidade {
  const porDia: Record<number, Map<number, FaixaForm>> = {};
  for (const [nome, valor] of data.entries()) {
    const m = CAMPO_FAIXA.exec(nome);
    if (!m || typeof valor !== "string") continue;
    const dia = (porDia[Number(m[1])] ??= new Map());
    const faixa = dia.get(Number(m[2])) ?? { inicio: "", fim: "" };
    faixa[m[3] as "inicio" | "fim"] = valor.trim();
    dia.set(Number(m[2]), faixa);
  }
  const dias: Record<number, FaixaForm[]> = {};
  for (let weekday = 0; weekday <= 6; weekday++) {
    const dia = porDia[weekday];
    dias[weekday] = dia ? [...dia.entries()].sort((a, b) => a[0] - b[0]).map(([, f]) => f) : [];
  }
  return {
    dias,
    antecedencia: texto(data, "antecedencia"),
    reagendar: texto(data, "reagendar"),
    intervalo: texto(data, "intervalo"),
  };
}

function horas(valor: string): number | null {
  if (!/^\d+$/.test(valor)) return null;
  const n = Number(valor);
  return n >= 0 && n <= 168 ? n : null;
}

function validar(
  form: FormDisponibilidade,
):
  | { ok: true; faixas: FaixaSalva[]; antecedencia: number; reagendar: number; intervalo: number }
  | { ok: false; erros: ErrosDisponibilidade } {
  const erros: ErrosDisponibilidade = {};
  const faixas: FaixaSalva[] = [];

  for (const { weekday, nome } of DIAS) {
    const validas: FaixaSalva[] = [];
    form.dias[weekday].forEach((faixa, i) => {
      // Faixa toda em branco (acrescentada e não preenchida) é ignorada.
      if (faixa.inicio === "" && faixa.fim === "") return;
      if (!HORA.test(faixa.inicio) || !HORA.test(faixa.fim) || faixa.fim <= faixa.inicio) {
        (erros.faixas ??= {})[`${weekday}-${i}`] = DISPONIBILIDADE_MESSAGES.fim;
        return;
      }
      validas.push({ weekday, start_time: faixa.inicio, end_time: faixa.fim });
    });
    const ordenadas = [...validas].sort((a, b) => a.start_time.localeCompare(b.start_time));
    if (ordenadas.some((f, i) => i > 0 && f.start_time < ordenadas[i - 1].end_time)) {
      (erros.dias ??= {})[weekday] = `As faixas de ${nome} se sobrepõem.`;
    }
    faixas.push(...validas);
  }

  const antecedencia = horas(form.antecedencia);
  if (antecedencia === null) erros.antecedencia = DISPONIBILIDADE_MESSAGES.numero;
  const reagendar = horas(form.reagendar);
  if (reagendar === null) erros.reagendar = DISPONIBILIDADE_MESSAGES.numero;
  const intervalo = Number(form.intervalo);
  if (!/^\d+$/.test(form.intervalo) || !INTERVALOS.includes(intervalo as never)) {
    erros.intervalo = DISPONIBILIDADE_MESSAGES.intervalo;
  }

  if (Object.keys(erros).length > 0 || antecedencia === null || reagendar === null) {
    return { ok: false, erros };
  }
  return { ok: true, faixas, antecedencia, reagendar, intervalo };
}

/**
 * Agendamentos que começam a partir de agora, não cancelados, que não cabem inteiros numa
 * faixa do seu dia da semana em Campo Grande.
 */
export function foraDoHorario(
  agendamentos: AgendamentoHorario[],
  faixas: FaixaSalva[],
  agora: Date,
): number {
  return agendamentos.filter((ag) => {
    const inicio = new Date(ag.startsAt);
    const fim = new Date(ag.endsAt);
    if (ag.status === "cancelado" || inicio.getTime() < agora.getTime()) return false;
    const dia = localDate(inicio);
    if (localDate(fim) !== dia) return true;
    const weekday = localWeekday(dia);
    const de = formatTime(inicio);
    const ate = formatTime(fim);
    return !faixas.some((f) => f.weekday === weekday && f.start_time <= de && ate <= f.end_time);
  }).length;
}

/**
 * O envio do formulário de disponibilidade (AL-03). `acao` "adicionar:<weekday>" e
 * "remover:<weekday>:<índice>" devolvem o formulário com uma faixa a mais ou a menos, sem
 * gravar: funcionam sem JavaScript. "salvar" (o padrão) valida e grava tudo de uma vez.
 */
export async function salvarDisponibilidade(
  data: FormData,
  deps: DisponibilidadeDeps,
): Promise<EstadoDisponibilidade> {
  const form = lerFormulario(data);
  const acao = texto(data, "acao") || "salvar";

  const adicionar = /^adicionar:([0-6])$/.exec(acao);
  if (adicionar) {
    form.dias[Number(adicionar[1])].push({ inicio: "", fim: "" });
    return { status: "editando", form };
  }
  const remover = /^remover:([0-6]):(\d+)$/.exec(acao);
  if (remover) {
    form.dias[Number(remover[1])].splice(Number(remover[2]), 1);
    return { status: "editando", form };
  }

  const validacao = validar(form);
  if (!validacao.ok) return { status: "invalid", form, erros: validacao.erros };

  const { faixas, antecedencia, reagendar, intervalo } = validacao;
  try {
    await deps.salvar(faixas, antecedencia, reagendar, intervalo);
  } catch (error) {
    console.error("agenda: disponibilidade não salva", error);
    return { status: "error", form, message: DISPONIBILIDADE_MESSAGES.erro };
  }

  const estado: EstadoDisponibilidade = {
    status: "saved",
    form,
    message: DISPONIBILIDADE_MESSAGES.salva,
  };
  try {
    const agora = deps.agora();
    const fora = foraDoHorario(await deps.agendamentosFuturos(agora), faixas, agora);
    if (fora > 0) {
      estado.foraDoHorario = fora;
      // Singular com 1 (AD-047).
      estado.aviso =
        fora === 1
          ? "1 agendamento futuro ficou fora do novo horário. Ele continua marcado."
          : `${fora} agendamentos futuros ficaram fora do novo horário. Eles continuam marcados.`;
    }
  } catch (error) {
    // Já salvo: sem a contagem, a página só não mostra o aviso.
    console.error("agenda: agendamentos fora do horário não contados", error);
  }
  return estado;
}
