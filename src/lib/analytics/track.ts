/**
 * Eventos de conversão (RF-07). Vão para `window.dataLayer` e, com o aceite da categoria,
 * às ferramentas (E13): GA4, Meta Pixel e Google Ads. Quem chama `track()` não muda.
 * Nome, telefone, e-mail e WhatsApp nunca saem daqui (CV-01, AC 8).
 */
import {
  type EventoDeConversao,
  enviarEvento,
  type Parametros,
  parametrosSeguros,
} from "./ferramentas";

export type AnalyticsEvent = EventoDeConversao;
export type AnalyticsParams = Parametros;

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
  }
}

export function track(event: AnalyticsEvent, params: AnalyticsParams = {}) {
  if (typeof window === "undefined") return;
  window.dataLayer ??= [];
  window.dataLayer.push({ event, ...parametrosSeguros(params) });
  try {
    enviarEvento(event, params);
  } catch {
    // Uma ferramenta com problema não quebra a página.
  }
}
