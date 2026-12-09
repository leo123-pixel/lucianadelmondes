/**
 * Eventos de conversão (RF-07). Hoje só vão para window.dataLayer; a E13 liga GA4,
 * Meta Pixel e Google Ads depois do consentimento, sem mudar quem chama track().
 */
export type AnalyticsEvent =
  "whatsapp_click" | "phone_click" | "booking_completed" | "hearing_aid_lead" | "form_submitted";

export type AnalyticsParams = Record<string, string | number | boolean | undefined>;

declare global {
  interface Window {
    dataLayer?: Array<Record<string, unknown>>;
  }
}

export function track(event: AnalyticsEvent, params: AnalyticsParams = {}) {
  if (typeof window === "undefined") return;
  window.dataLayer ??= [];
  window.dataLayer.push({ event, ...params });
}
