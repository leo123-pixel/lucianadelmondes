import { localDate, localToUtc, localWeekday } from "@/lib/booking/timezone";

/** De segunda a domingo, com o número de `availability_rules.weekday` (0 = domingo). */
export const DIAS = [
  { dia: 1, nome: "Segunda", artigo: "segunda", curto: "Seg" },
  { dia: 2, nome: "Terça", artigo: "terça", curto: "Ter" },
  { dia: 3, nome: "Quarta", artigo: "quarta", curto: "Qua" },
  { dia: 4, nome: "Quinta", artigo: "quinta", curto: "Qui" },
  { dia: 5, nome: "Sexta", artigo: "sexta", curto: "Sex" },
  { dia: 6, nome: "Sábado", artigo: "sábado", curto: "Sáb" },
  { dia: 0, nome: "Domingo", artigo: "domingo", curto: "Dom" },
] as const;

export const PASSOS = [15, 20, 30, 45, 60] as const;

/** Horas "HH:MM" de Campo Grande. */
export type Faixa = { inicio: string; fim: string };
export type FaixaDoDia = Faixa & { dia: number };

/** As regras gravadas, como o painel as usa. */
export type Regras = {
  faixas: FaixaDoDia[];
  antecedencia: number;
  prazo: number;
  passo: number;
};

/** O formulário como a pessoa o deixou: tudo texto, faixas por dia. */
export type Valores = {
  faixas: Record<number, Faixa[]>;
  antecedencia: string;
  prazo: string;
  passo: string;
};

export type Erros = {
  /** Por faixa: `erros.faixas["2-0"]` é a primeira faixa de terça. */
  faixas: Record<string, string>;
  dias: Record<number, string>;
  antecedencia?: string;
  prazo?: string;
  passo?: string;
};

export const MENSAGENS_DISPONIBILIDADE = {
  salva: "Disponibilidade salva.",
  incompleta: "Informe o início e o fim.",
  fimAntes: "O fim precisa ser depois do início.",
  horas: "Use um número de 0 a 168.",
  passo: "Escolha um dos intervalos da lista.",
  sobreposta: (dia: string) => `As faixas de ${dia} se sobrepõem.`,
} as const;

export const chaveDaFaixa = (dia: number, indice: number) => `${dia}-${indice}`;

export function valoresDasRegras(regras: Regras): Valores {
  const faixas: Valores["faixas"] = {};
  for (const { dia } of DIAS) {
    faixas[dia] = regras.faixas
      .filter((f) => f.dia === dia)
      .map(({ inicio, fim }) => ({ inicio, fim }))
      .sort((a, b) => a.inicio.localeCompare(b.inicio));
  }
  return {
    faixas,
    antecedencia: String(regras.antecedencia),
    prazo: String(regras.prazo),
    passo: String(regras.passo),
  };
}

const texto = (valor: FormDataEntryValue | null | undefined) =>
  typeof valor === "string" ? valor.trim() : "";

/** Cada faixa vem em dois campos repetidos por dia, `inicio-2` e `fim-2`, na mesma ordem. */
export function lerDisponibilidade(dados: FormData): Valores {
  const faixas: Valores["faixas"] = {};
  for (const { dia } of DIAS) {
    const fins = dados.getAll(`fim-${dia}`);
    faixas[dia] = dados
      .getAll(`inicio-${dia}`)
      .map((inicio, i) => ({ inicio: texto(inicio), fim: texto(fins[i]) }));
  }
  return {
    faixas,
    antecedencia: texto(dados.get("antecedencia")),
    prazo: texto(dados.get("prazo")),
    passo: texto(dados.get("passo")),
  };
}

/** "Adicionar faixa" (`adicionar-2`) e "Remover" (`remover-2-0`); outra intenção não muda nada. */
export function alterarFaixas(valores: Valores, intencao: string): Valores {
  const partes = /^(adicionar|remover)-([0-6])(?:-(\d+))?$/.exec(intencao);
  if (!partes) return valores;
  const dia = Number(partes[2]);
  const atuais = valores.faixas[dia] ?? [];
  const novas =
    partes[1] === "adicionar"
      ? [...atuais, { inicio: "", fim: "" }]
      : atuais.filter((_, i) => i !== Number(partes[3]));
  return { ...valores, faixas: { ...valores.faixas, [dia]: novas } };
}

const HORA = /^([01]\d|2[0-3]):[0-5]\d$/;
const horasValidas = (valor: string) => /^\d{1,3}$/.test(valor) && Number(valor) <= 168;

/** Confere tudo de uma vez (AL-03, AC 8 a 11). Faixas que só se encostam valem. */
export function validar(
  valores: Valores,
): { ok: true; regras: Regras } | { ok: false; erros: Erros } {
  const erros: Erros = { faixas: {}, dias: {} };
  const faixas: FaixaDoDia[] = [];

  for (const { dia, artigo } of DIAS) {
    const doDia = valores.faixas[dia] ?? [];
    let todasValidas = true;
    doDia.forEach(({ inicio, fim }, i) => {
      if (!HORA.test(inicio) || !HORA.test(fim))
        erros.faixas[chaveDaFaixa(dia, i)] = MENSAGENS_DISPONIBILIDADE.incompleta;
      else if (fim <= inicio)
        erros.faixas[chaveDaFaixa(dia, i)] = MENSAGENS_DISPONIBILIDADE.fimAntes;
      else return;
      todasValidas = false;
    });
    if (!todasValidas) continue;
    const ordenadas = [...doDia].sort((a, b) => a.inicio.localeCompare(b.inicio));
    if (ordenadas.some((f, i) => i > 0 && f.inicio < ordenadas[i - 1].fim))
      erros.dias[dia] = MENSAGENS_DISPONIBILIDADE.sobreposta(artigo);
    faixas.push(...ordenadas.map((f) => ({ dia, ...f })));
  }

  if (!horasValidas(valores.antecedencia)) erros.antecedencia = MENSAGENS_DISPONIBILIDADE.horas;
  if (!horasValidas(valores.prazo)) erros.prazo = MENSAGENS_DISPONIBILIDADE.horas;
  if (!PASSOS.some((p) => String(p) === valores.passo))
    erros.passo = MENSAGENS_DISPONIBILIDADE.passo;

  if (
    Object.keys(erros.faixas).length > 0 ||
    Object.keys(erros.dias).length > 0 ||
    erros.antecedencia ||
    erros.prazo ||
    erros.passo
  )
    return { ok: false, erros };
  return {
    ok: true,
    regras: {
      faixas,
      antecedencia: Number(valores.antecedencia),
      prazo: Number(valores.prazo),
      passo: Number(valores.passo),
    },
  };
}

/** As faixas de um dia em ordem, com as que se encostam ou se cruzam numa só. */
function juntar(faixas: Faixa[]): Faixa[] {
  const juntas: Faixa[] = [];
  for (const f of [...faixas].sort((a, b) => a.inicio.localeCompare(b.inicio))) {
    const ultima = juntas[juntas.length - 1];
    if (ultima && f.inicio <= ultima.fim) {
      if (f.fim > ultima.fim) ultima.fim = f.fim;
    } else juntas.push({ inicio: f.inicio, fim: f.fim });
  }
  return juntas;
}

/**
 * As linhas do cartão "Disponibilidade" (AL-03, AC 1). Dias seguidos com as mesmas faixas
 * ficam numa linha; o espaço entre duas faixas é o intervalo.
 */
export function resumo(regras: Regras): string[] {
  const grupos: {
    dias: string[];
    faixas: Faixa[];
    chave: string;
    ultimo: number;
  }[] = [];
  DIAS.forEach(({ dia, curto }, posicao) => {
    const faixas = juntar(regras.faixas.filter((f) => f.dia === dia));
    if (faixas.length === 0) return;
    const chave = JSON.stringify(faixas);
    const anterior = grupos[grupos.length - 1];
    if (anterior && anterior.chave === chave && anterior.ultimo === posicao - 1) {
      anterior.dias.push(curto);
      anterior.ultimo = posicao;
    } else grupos.push({ dias: [curto], faixas, chave, ultimo: posicao });
  });

  const linhas = grupos.flatMap(({ dias, faixas }) => {
    const ultimo = dias[dias.length - 1].toLowerCase();
    const nome =
      dias.length === 1 ? dias[0] : `${dias[0]} ${dias.length === 2 ? "e" : "a"} ${ultimo}`;
    return [
      `${nome} · ${faixas[0].inicio} às ${faixas[faixas.length - 1].fim}`,
      ...faixas.slice(1).map((f, i) => `Intervalo ${faixas[i].fim} às ${f.inicio}`),
    ];
  });
  return [
    ...(linhas.length > 0 ? linhas : ["Sem horários. O site não oferece agendamento."]),
    `Antecedência mínima ${regras.antecedencia} h`,
    `Reagendar até ${regras.prazo} h antes`,
  ];
}

/** Os que não cabem inteiros numa faixa do dia deles (AL-03, AC 7). */
export function foraDasFaixas<T extends { inicio: string; fim: string }>(
  agendamentos: T[],
  faixas: FaixaDoDia[],
): T[] {
  return agendamentos.filter((a) => {
    const data = localDate(new Date(a.inicio));
    const inicio = new Date(a.inicio).getTime();
    const fim = new Date(a.fim).getTime();
    return !juntar(faixas.filter((f) => f.dia === localWeekday(data))).some(
      (f) =>
        localToUtc(data, f.inicio).getTime() <= inicio && fim <= localToUtc(data, f.fim).getTime(),
    );
  });
}

export const FALHA_AO_SALVAR = "Não foi possível salvar. Tente de novo.";

/** O que o formulário mostra: o que foi digitado, os erros e a falha geral. */
export type EstadoDisponibilidade = {
  /** Muda a cada resposta do servidor: os campos são desenhados de novo com os valores. */
  versao: number;
  valores: Valores;
  erros: Erros | null;
  falha: string | null;
};

export const estadoInicial = (regras: Regras): EstadoDisponibilidade => ({
  versao: 0,
  valores: valoresDasRegras(regras),
  erros: null,
  falha: null,
});

/**
 * Trata o envio do formulário. "Adicionar faixa" e "Remover" chegam aqui só sem JavaScript.
 * `null` quer dizer gravado.
 */
export async function salvarDisponibilidade(
  dados: FormData,
  versaoAnterior: number,
  deps: { gravar(regras: Regras): Promise<void> },
): Promise<EstadoDisponibilidade | null> {
  const intencao = texto(dados.get("intencao"));
  const valores = alterarFaixas(lerDisponibilidade(dados), intencao);
  const estado = { versao: versaoAnterior + 1, valores, erros: null, falha: null };
  if (intencao) return estado;

  const conferido = validar(valores);
  if (!conferido.ok) return { ...estado, erros: conferido.erros };
  try {
    await deps.gravar(conferido.regras);
    return null;
  } catch (error) {
    console.error("agenda: disponibilidade não gravada", error);
    return { ...estado, falha: FALHA_AO_SALVAR };
  }
}

/** O aviso dos agendamentos que ficaram fora do horário salvo (AL-03, AC 7). */
export const avisoForaDoHorario = (n: number) =>
  n === 1
    ? "1 agendamento futuro ficou fora do novo horário. Ele continua marcado."
    : `${n} agendamentos futuros ficaram fora do novo horário. Eles continuam marcados.`;
