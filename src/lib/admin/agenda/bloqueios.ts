import { addDays, formatTime, localDate, localToUtc } from "@/lib/booking/timezone";

/** O formulário de novo bloqueio como a pessoa o deixou. */
export type ValoresBloqueio = {
  /** Escolhido quando o formulário abre: o segundo envio não grava outro bloqueio. */
  id: string;
  tipo: "dias" | "horas";
  dataInicial: string;
  dataFinal: string;
  data: string;
  inicio: string;
  fim: string;
  motivo: string;
};

export type ErrosBloqueio = Partial<Record<"dataInicial" | "data" | "fim" | "motivo", string>>;

export type Bloqueio = {
  id: string;
  inicio: string;
  fim: string;
  motivo: string | null;
};

export const MOTIVO_MAXIMO = 200;

export const MENSAGENS_BLOQUEIO = {
  salvo: "Bloqueio salvo.",
  apagado: "Bloqueio apagado.",
  data: "Informe a data.",
  horas: "Informe o início e o fim.",
  fimAntes: "O fim precisa ser depois do início.",
  passado: "O bloqueio precisa terminar no futuro.",
  falha: "Não foi possível salvar. Tente de novo.",
  motivo: `Use até ${MOTIVO_MAXIMO} caracteres.`,
} as const;

const texto = (dados: FormData, nome: string) => {
  const valor = dados.get(nome);
  return typeof valor === "string" ? valor.trim() : "";
};

export function lerBloqueio(dados: FormData): ValoresBloqueio {
  return {
    id: texto(dados, "id"),
    tipo: texto(dados, "tipo") === "horas" ? "horas" : "dias",
    dataInicial: texto(dados, "data-inicial"),
    dataFinal: texto(dados, "data-final"),
    data: texto(dados, "data"),
    inicio: texto(dados, "inicio"),
    fim: texto(dados, "fim"),
    motivo: texto(dados, "motivo"),
  };
}

/** Uma data que existe: 31 de fevereiro não vira 3 de março. */
const dataValida = (data: string) => /^\d{4}-\d{2}-\d{2}$/.test(data) && addDays(data, 0) === data;
const horaValida = (hora: string) => /^([01]\d|2[0-3]):[0-5]\d$/.test(hora);

/**
 * O período em instantes: dia inteiro vai de 00:00 da data inicial às 24:00 da final; horas,
 * do início ao fim da data, tudo em Campo Grande (AL-04, AC 2, 3 e 9 a 11). Sem data final,
 * o bloqueio é de um dia só.
 */
export function validarBloqueio(
  valores: ValoresBloqueio,
  agora: Date,
): { ok: true; bloqueio: Bloqueio } | { ok: false; erros: ErrosBloqueio } {
  const erros: ErrosBloqueio = {};
  let inicio: Date | null = null;
  let fim: Date | null = null;

  if (valores.tipo === "dias") {
    const final = valores.dataFinal || valores.dataInicial;
    if (!dataValida(valores.dataInicial)) erros.dataInicial = MENSAGENS_BLOQUEIO.data;
    else if (!dataValida(final)) erros.fim = MENSAGENS_BLOQUEIO.data;
    else {
      inicio = localToUtc(valores.dataInicial, "00:00");
      fim = localToUtc(addDays(final, 1), "00:00");
    }
  } else if (!dataValida(valores.data)) {
    erros.data = MENSAGENS_BLOQUEIO.data;
  } else if (!horaValida(valores.inicio) || !horaValida(valores.fim)) {
    erros.fim = MENSAGENS_BLOQUEIO.horas;
  } else {
    inicio = localToUtc(valores.data, valores.inicio);
    fim = localToUtc(valores.data, valores.fim);
  }

  if (inicio && fim) {
    if (fim <= inicio) erros.fim = MENSAGENS_BLOQUEIO.fimAntes;
    else if (fim <= agora) erros.fim = MENSAGENS_BLOQUEIO.passado;
  }
  if ([...valores.motivo].length > MOTIVO_MAXIMO) erros.motivo = MENSAGENS_BLOQUEIO.motivo;

  if (!inicio || !fim || Object.keys(erros).length > 0) return { ok: false, erros };
  return {
    ok: true,
    bloqueio: {
      id: valores.id,
      inicio: inicio.toISOString(),
      fim: fim.toISOString(),
      motivo: valores.motivo || null,
    },
  };
}

const dataLonga = (data: string) => data.split("-").reverse().join("/");

/** "24/12/2026, dia inteiro", "24/12/2026 a 26/12/2026" ou "24/12/2026, 14:00 às 15:00". */
export function descreverPeriodo(inicio: string, fim: string): string {
  const de = new Date(inicio);
  const ate = new Date(fim);
  const primeiro = localDate(de);
  // O fim às 24:00 é a meia-noite do dia seguinte: o último dia é o anterior.
  const ultimo = localDate(new Date(ate.getTime() - 1));
  if (formatTime(de) === "00:00" && formatTime(ate) === "00:00")
    return primeiro === ultimo
      ? `${dataLonga(primeiro)}, dia inteiro`
      : `${dataLonga(primeiro)} a ${dataLonga(ultimo)}`;
  return primeiro === ultimo
    ? `${dataLonga(primeiro)}, ${formatTime(de)} às ${formatTime(ate)}`
    : `${dataLonga(primeiro)}, ${formatTime(de)} a ${dataLonga(ultimo)}, ${formatTime(ate)}`;
}

/** Os que ainda não terminaram, em ordem de início (AL-04, AC 6). */
export function naoTerminados(bloqueios: Bloqueio[], agora: Date): Bloqueio[] {
  return bloqueios
    .filter((b) => new Date(b.fim) > agora)
    .sort((a, b) => new Date(a.inicio).getTime() - new Date(b.inicio).getTime());
}

export type EstadoBloqueio = {
  /** Muda a cada resposta do servidor: os campos são desenhados de novo com os valores. */
  versao: number;
  valores: ValoresBloqueio;
  erros: ErrosBloqueio | null;
  falha: string | null;
};

export const bloqueioEmBranco = (id: string): EstadoBloqueio => ({
  versao: 0,
  valores: {
    id,
    tipo: "dias",
    dataInicial: "",
    dataFinal: "",
    data: "",
    inicio: "",
    fim: "",
    motivo: "",
  },
  erros: null,
  falha: null,
});

export type DepsBloqueio = {
  /** `false` quando já existe um bloqueio com esse id. */
  inserir(bloqueio: Bloqueio): Promise<boolean>;
  ler(id: string): Promise<Bloqueio | null>;
  novoId(): string;
  agora(): Date;
};

const igual = (a: Bloqueio, b: Bloqueio) =>
  new Date(a.inicio).getTime() === new Date(b.inicio).getTime() &&
  new Date(a.fim).getTime() === new Date(b.fim).getTime() &&
  a.motivo === b.motivo;

/**
 * Grava o bloqueio uma vez só: o id vem do formulário, então o segundo envio do mesmo
 * formulário encontra o bloqueio já gravado. Quem volta no navegador e muda as datas leva um
 * id novo, para o bloqueio novo não se perder.
 */
export async function salvarBloqueio(
  valores: ValoresBloqueio,
  versaoAnterior: number,
  deps: DepsBloqueio,
): Promise<{ salvo: string } | EstadoBloqueio> {
  const estado = { versao: versaoAnterior + 1, valores, erros: null, falha: null };
  const conferido = validarBloqueio(valores, deps.agora());
  if (!conferido.ok) return { ...estado, erros: conferido.erros };
  const { bloqueio } = conferido;
  try {
    if (await deps.inserir(bloqueio)) return { salvo: bloqueio.id };
    const gravado = await deps.ler(bloqueio.id);
    if (gravado && igual(gravado, bloqueio)) return { salvo: bloqueio.id };
    const outro = { ...bloqueio, id: deps.novoId() };
    if (await deps.inserir(outro)) return { salvo: outro.id };
    throw new Error("id de bloqueio repetido");
  } catch (error) {
    console.error("agenda: bloqueio não gravado", error);
    return { ...estado, falha: MENSAGENS_BLOQUEIO.falha };
  }
}

/** "Este período tem <n> agendamentos..." (AL-04, AC 5). */
export const avisoMarcadosNoPeriodo = (n: number) =>
  n === 1
    ? "Este período tem 1 agendamento. Ele continua marcado:"
    : `Este período tem ${n} agendamentos. Eles continuam marcados:`;

/** "Apagar bloqueio" (AL-04, AC 8). O que já não existe conta como apagado. */
export async function apagarBloqueio(
  id: string,
  deps: { apagar(id: string): Promise<void> },
): Promise<"apagado" | "falha"> {
  try {
    await deps.apagar(id);
    return "apagado";
  } catch (error) {
    console.error("agenda: bloqueio não apagado", error);
    return "falha";
  }
}
