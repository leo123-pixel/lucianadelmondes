import { PRIVACIDADE_ATUALIZADA_EM } from "@/content/privacidade";
import { type LeadFieldErrors, validateLead } from "./validate";

export const LEAD_COPY = {
  success: "Recebemos seu contato. A Plenitude vai falar com você pelo WhatsApp.",
  rateLimited: "Muitas tentativas. Tente de novo mais tarde ou fale conosco pelo WhatsApp.",
  error: "Não conseguimos enviar agora. Tente de novo ou fale conosco pelo WhatsApp.",
} as const;

/** O que o visitante digitou, como veio do formulário. */
export type LeadFormValues = { name: string; whatsapp: string; modelId: string; consent: boolean };

/** Estado da tela depois de um envio. Fora o sucesso, o que foi digitado volta para o formulário. */
export type LeadState =
  | { status: "idle" }
  | { status: "success"; message: string }
  | { status: "invalid"; errors: LeadFieldErrors; values: LeadFormValues }
  | { status: "rate_limited"; message: string; values: LeadFormValues }
  | { status: "error"; message: string; values: LeadFormValues };

export type LeadInput = {
  values: LeadFormValues;
  /** O campo-armadilha veio preenchido. */
  isBot: boolean;
  source: string;
  pagePath: string | null;
  utm: Record<string, string>;
  ip: string;
};

export type LeadRow = {
  name: string;
  whatsapp: string;
  model_id: string | null;
  source: string;
  page_path: string | null;
  utm: Record<string, string>;
  consent_at: string;
  consent_version: string;
  status: "novo";
};

export type LeadRepository = {
  /** Já existe lead desse WhatsApp com esse modelo (ou sem modelo, se `null`) desde `since`? */
  existsSince(whatsapp: string, modelId: string | null, since: Date): Promise<boolean>;
  /** Grava; `false` quando o banco achou um lead igual em 24 h e não gravou. */
  insert(row: LeadRow): Promise<boolean>;
  /** Nome do modelo pelo id, para o aviso à clínica. */
  modelName(id: string): Promise<string | null>;
};

/** O que o E6 recebe para avisar a clínica de um lead gravado (NT-05 AC 4). */
export type LeadEvent = {
  name: string;
  whatsapp: string;
  modelName: string | null;
  source: string;
  pagePath: string | null;
  utm: Record<string, string>;
  /** Quando o lead foi gravado (ISO, UTC); é o `consent_at` da linha. */
  createdAt: string;
};

export type LeadDeps = {
  repo: LeadRepository;
  rateLimit: (
    key: string,
    options: { windowSeconds: number; max: number },
  ) => Promise<{
    allowed: boolean;
  }>;
  now?: () => Date;
  /** Aviso à clínica (E6), só depois de o lead ser gravado. Uma falha não muda a resposta. */
  onCreated?: (event: LeadEvent) => Promise<void>;
};

const RATE_LIMIT = { windowSeconds: 60 * 60, max: 5 };
const DUPLICATE_WINDOW_MS = 24 * 60 * 60 * 1000;
const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

const success = (): LeadState => ({ status: "success", message: LEAD_COPY.success });

/**
 * Cria o lead do formulário (AP-04), nesta ordem: honeypot (mesma confirmação, nada
 * salvo), validação com o aceite, rate limit `lead:<ip>` (5 por hora), duplicidade
 * (mesmo WhatsApp e modelo em 24 h: mesma confirmação, nada salvo), insert e, só com o
 * lead gravado, o aviso à clínica.
 */
export async function createLead(input: LeadInput, deps: LeadDeps): Promise<LeadState> {
  const { values } = input;
  if (input.isBot) return success();

  const validation = validateLead(values);
  if (!validation.ok) return { status: "invalid", errors: validation.errors, values };

  const limit = await deps.rateLimit(`lead:${input.ip}`, RATE_LIMIT);
  if (!limit.allowed) return { status: "rate_limited", message: LEAD_COPY.rateLimited, values };

  const now = (deps.now ?? (() => new Date()))();
  const modelId = UUID.test(values.modelId.trim()) ? values.modelId.trim().toLowerCase() : null;
  const { name, whatsapp } = validation.data;

  try {
    const since = new Date(now.getTime() - DUPLICATE_WINDOW_MS);
    if (await deps.repo.existsSince(whatsapp, modelId, since)) return success();
    const inserted = await deps.repo.insert({
      name,
      whatsapp,
      model_id: modelId,
      source: input.source,
      page_path: input.pagePath,
      utm: input.utm,
      consent_at: now.toISOString(),
      consent_version: PRIVACIDADE_ATUALIZADA_EM.iso,
      status: "novo",
    });
    if (!inserted) return success();
  } catch (error) {
    console.error("lead: não foi possível salvar", error);
    return { status: "error", message: LEAD_COPY.error, values };
  }

  if (deps.onCreated) {
    try {
      const modelName = modelId
        ? await deps.repo.modelName(modelId).catch((error) => {
            console.warn("lead: nome do modelo não lido", error);
            return null;
          })
        : null;
      await deps.onCreated({
        name,
        whatsapp,
        modelName,
        source: input.source,
        pagePath: input.pagePath,
        utm: input.utm,
        createdAt: now.toISOString(),
      });
    } catch (error) {
      console.error("lead: aviso após gravar falhou", error);
    }
  }
  return success();
}
