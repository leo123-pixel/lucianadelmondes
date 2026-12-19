import { createHmac, timingSafeEqual } from "node:crypto";

/**
 * Prazo da sessão do painel (AU-05): o cookie `admin_sessao` guarda o início (login) e a
 * última atividade, assinados com HMAC-SHA256. A sessão vence com 2 horas sem atividade ou
 * 12 horas depois do login. O Supabase Auth guarda a sessão em si; este cookie só decide o
 * prazo, porque os prazos de sessão do Supabase hospedado dependem do plano.
 *
 * A chave é derivada de `BOOKING_TOKEN_SECRET` com o rótulo `admin-sessao` (sem variável
 * nova); um token do agendamento nunca vale como sessão, e vice-versa. Sem `server-only`:
 * o e2e assina um cookie vencido com o segredo do `.env.local`.
 */
export const COOKIE_SESSAO = "admin_sessao";
export const INATIVIDADE_MS = 2 * 60 * 60_000;
export const DURACAO_MAXIMA_MS = 12 * 60 * 60_000;

export type Sessao = { inicio: number; ultimo: number };
export type EstadoSessao = "ok" | "inativa" | "longa" | "invalida";
export type LeituraSessao = { estado: EstadoSessao; renovada?: string };

/** A chave do cookie: HMAC do rótulo com o segredo do servidor. */
export function chaveDaSessao(segredo: string): Buffer {
  return createHmac("sha256", segredo).update("admin-sessao").digest();
}

function segredoDoAmbiente(): string {
  const segredo = process.env.BOOKING_TOKEN_SECRET;
  if (!segredo) throw new Error("BOOKING_TOKEN_SECRET ausente");
  return segredo;
}

const assinar = (corpo: string, segredo: string) =>
  createHmac("sha256", chaveDaSessao(segredo)).update(corpo).digest("base64url");

/** O valor do cookie para uma sessão dada (`base64url(JSON).assinatura`). */
export function assinarSessao(sessao: Sessao, segredo: string = segredoDoAmbiente()): string {
  const corpo = Buffer.from(JSON.stringify(sessao)).toString("base64url");
  return `${corpo}.${assinar(corpo, segredo)}`;
}

/** Sessão nova, no login: início e última atividade agora. */
export function criarSessao(agora: Date, segredo: string = segredoDoAmbiente()): string {
  const t = agora.getTime();
  return assinarSessao({ inicio: t, ultimo: t }, segredo);
}

function decodificar(valor: string, segredo: string): Sessao | null {
  const partes = valor.split(".");
  if (partes.length !== 2) return null;
  const [corpo, assinatura] = partes as [string, string];
  const esperada = Buffer.from(assinar(corpo, segredo));
  const dada = Buffer.from(assinatura);
  if (esperada.length !== dada.length || !timingSafeEqual(esperada, dada)) return null;
  try {
    const dados: unknown = JSON.parse(Buffer.from(corpo, "base64url").toString("utf8"));
    if (typeof dados !== "object" || dados === null) return null;
    const { inicio, ultimo } = dados as Record<string, unknown>;
    if (!Number.isFinite(inicio) || !Number.isFinite(ultimo)) return null;
    return { inicio: inicio as number, ultimo: ultimo as number };
  } catch {
    return null;
  }
}

/**
 * Lê o cookie: assinatura errada ou valor ilegível é `invalida`; 2 horas sem atividade é
 * `inativa`; 12 horas desde o login é `longa`. Dentro dos prazos, `renovada` traz o cookie
 * com a última atividade agora e o mesmo início.
 */
export function lerSessao(
  valor: string | undefined,
  agora: Date,
  segredo: string = segredoDoAmbiente(),
): LeituraSessao {
  if (!valor) return { estado: "invalida" };
  const sessao = decodificar(valor, segredo);
  if (!sessao) return { estado: "invalida" };
  const t = agora.getTime();
  if (t - sessao.inicio >= DURACAO_MAXIMA_MS) return { estado: "longa" };
  if (t - sessao.ultimo >= INATIVIDADE_MS) return { estado: "inativa" };
  return { estado: "ok", renovada: assinarSessao({ inicio: sessao.inicio, ultimo: t }, segredo) };
}

/** Opções do cookie: só HTTP, `lax`, no caminho do painel, seguro em produção, 12 horas. */
export function opcoesDoCookie() {
  return {
    httpOnly: true,
    sameSite: "lax" as const,
    path: "/admin",
    secure: process.env.NODE_ENV === "production",
    maxAge: DURACAO_MAXIMA_MS / 1000,
  };
}
