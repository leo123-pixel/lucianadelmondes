// @vitest-environment jsdom
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { salvarConsentimento } from "@/lib/consent/consentimento";
import { _reiniciarFerramentas } from "./ferramentas";
import { track } from "./track";

const chamadasGtag = () =>
  (window.dataLayer ?? [])
    .filter((x) => !("event" in x && typeof x.event === "string"))
    .map((x) => Array.from(x as unknown as ArrayLike<unknown>));
const eventosGtag = () => chamadasGtag().filter((c) => c[0] === "event");
const chamadasFbq = () => (window.fbq?.queue ?? []).filter((c) => c[0] !== "init");

function codigos() {
  vi.stubEnv("NEXT_PUBLIC_GA4_ID", "G-TESTE00000");
  vi.stubEnv("NEXT_PUBLIC_META_PIXEL_ID", "000000000000000");
  vi.stubEnv("NEXT_PUBLIC_GOOGLE_ADS_ID", "AW-000000000");
  vi.stubEnv("NEXT_PUBLIC_GOOGLE_ADS_LABEL_BOOKING_COMPLETED", "rotuloAgenda");
}

beforeEach(() => {
  _reiniciarFerramentas();
  window.localStorage.clear();
});

afterEach(() => {
  delete window.dataLayer;
  vi.unstubAllEnvs();
});

describe("track", () => {
  it("pushes the event and its params to the dataLayer", () => {
    track("whatsapp_click", { path: "/aparelhos-auditivos/serene" });
    expect(window.dataLayer).toEqual([
      { event: "whatsapp_click", path: "/aparelhos-auditivos/serene" },
    ]);

    // Não apaga o que outra ferramenta já gravou.
    track("phone_click");
    expect(window.dataLayer).toEqual([
      { event: "whatsapp_click", path: "/aparelhos-auditivos/serene" },
      { event: "phone_click" },
    ]);
  });

  it("sends the event to ga4 with the same name and parameters when statistics is accepted", () => {
    codigos();
    // Sem aceite: só o dataLayer.
    track("booking_completed", { path: "/agendar", tipo: "avaliacao-auditiva" });
    expect(window.gtag).toBeUndefined();

    salvarConsentimento({ estatistica: true, marketing: false });
    track("booking_completed", {
      path: "/agendar",
      tipo: "avaliacao-auditiva",
      model: "beltone-serene",
      utm_source: "meta",
    });
    expect(eventosGtag()).toEqual([
      [
        "event",
        "booking_completed",
        {
          path: "/agendar",
          tipo: "avaliacao-auditiva",
          model: "beltone-serene",
          utm_source: "meta",
          send_to: "G-TESTE00000",
        },
      ],
    ]);
    // Marketing recusado: nada ao Meta.
    expect(window.fbq).toBeUndefined();
  });

  it("maps the events to meta contact schedule lead and formsubmitted", () => {
    codigos();
    salvarConsentimento({ estatistica: false, marketing: true });
    track("whatsapp_click", { path: "/" });
    track("phone_click", { path: "/", line: "mobile" });
    track("booking_completed", { path: "/agendar" });
    track("hearing_aid_lead", { path: "/aparelhos-auditivos/serene", model: "serene" });
    track("form_submitted", { form: "aparelho", path: "/aparelhos-auditivos/serene" });
    expect(chamadasFbq()).toEqual([
      ["track", "Contact", { path: "/" }],
      ["track", "Contact", { path: "/", line: "mobile" }],
      ["track", "Schedule", { path: "/agendar" }],
      ["track", "Lead", { path: "/aparelhos-auditivos/serene", model: "serene" }],
      ["trackCustom", "FormSubmitted", { form: "aparelho", path: "/aparelhos-auditivos/serene" }],
    ]);
    // Estatística recusada: nada ao GA4.
    expect(
      eventosGtag().filter((c) => (c[2] as { send_to?: string }).send_to === "G-TESTE00000"),
    ).toEqual([]);
  });

  it("sends a google ads conversion only when the event has a label", () => {
    codigos();
    salvarConsentimento({ estatistica: false, marketing: true });
    track("whatsapp_click", { path: "/" });
    track("booking_completed", { path: "/agendar" });
    track("hearing_aid_lead", { path: "/" });
    expect(eventosGtag()).toEqual([
      ["event", "conversion", { send_to: "AW-000000000/rotuloAgenda" }],
    ]);
  });

  it("strips name phone email and whatsapp from the parameters", () => {
    codigos();
    salvarConsentimento({ estatistica: true, marketing: true });
    track("form_submitted", {
      form: "agendamento",
      path: "/agendar",
      name: "Maria Silva",
      nome: "Maria Silva",
      phone: "(67) 99999-0000",
      telefone: "67999990000",
      email: "maria@exemplo.com",
      whatsapp: "5567999990000",
      patient_email: "maria@exemplo.com",
      // Valores que parecem e-mail ou telefone também ficam fora, qualquer que seja a chave.
      utm_content: "maria@exemplo.com",
      utm_term: "+55 67 99999-0000",
      utm_source: "meta",
    });
    const enviados = [
      ...eventosGtag().map((c) => c[2]),
      ...chamadasFbq().map((c) => c[2]),
      ...(window.dataLayer ?? []).filter((x) => "event" in x && typeof x.event === "string"),
    ];
    expect(enviados.length).toBeGreaterThanOrEqual(3);
    const tudo = JSON.stringify(enviados);
    for (const proibido of ["Maria", "maria@exemplo.com", "99999", "5567999990000"]) {
      expect(tudo).not.toContain(proibido);
    }
    expect(eventosGtag()[0]).toEqual([
      "event",
      "form_submitted",
      { form: "agendamento", path: "/agendar", utm_source: "meta", send_to: "G-TESTE00000" },
    ]);
  });
});
