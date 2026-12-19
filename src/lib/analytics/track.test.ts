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
// Só os envios: fora as chamadas de preparo (`set` e `init`).
const chamadasFbq = () =>
  (window.fbq?.queue ?? []).filter((c) => c[0] !== "init" && c[0] !== "set");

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
    // Ao Meta só o evento, sem parâmetros (Settled mid-build: dado de saúde).
    expect(chamadasFbq()).toEqual([
      ["track", "Contact"],
      ["track", "Contact"],
      ["track", "Schedule"],
      ["track", "Lead"],
      ["trackCustom", "FormSubmitted"],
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

  it("sends meta only the event without the type model or utms", () => {
    codigos();
    salvarConsentimento({ estatistica: true, marketing: true });
    const params = {
      path: "/agendar",
      tipo: "adaptacao",
      model: "beltone-serene",
      utm_source: "meta",
      utm_campaign: "lancamento",
    };
    track("booking_completed", params);
    track("form_submitted", { form: "agendamento", ...params });
    track("hearing_aid_lead", {
      path: "/aparelhos-auditivos/beltone-serene",
      model: "beltone-serene",
    });
    // O Meta recebe o evento e nada mais: nem tipo, nem modelo, nem UTMs.
    expect(chamadasFbq()).toEqual([
      ["track", "Schedule"],
      ["trackCustom", "FormSubmitted"],
      ["track", "Lead"],
    ]);
    expect(JSON.stringify(chamadasFbq())).not.toMatch(/adaptacao|beltone|utm|lancamento|agendar/);
    // O GA4 segue com todos os parâmetros.
    expect(
      eventosGtag().filter((c) => (c[2] as { send_to?: string }).send_to === "G-TESTE00000"),
    ).toEqual([
      ["event", "booking_completed", { ...params, send_to: "G-TESTE00000" }],
      ["event", "form_submitted", { form: "agendamento", ...params, send_to: "G-TESTE00000" }],
      [
        "event",
        "hearing_aid_lead",
        {
          path: "/aparelhos-auditivos/beltone-serene",
          model: "beltone-serene",
          send_to: "G-TESTE00000",
        },
      ],
    ]);
  });

  it("keeps numeric utm values and still drops an email or phone in other keys", () => {
    codigos();
    salvarConsentimento({ estatistica: true, marketing: false });
    track("booking_completed", {
      path: "/agendar",
      // O {campaignid} do Google Ads: 10 a 11 dígitos, não é telefone.
      utm_campaign: "21034567890",
      utm_id: "1234567890",
      // Em outras chaves, valor que parece e-mail ou telefone continua fora.
      origem: "maria@exemplo.com",
      ref: "67999990000",
      contato: "(67) 99999-0000",
    });
    expect(eventosGtag()).toEqual([
      [
        "event",
        "booking_completed",
        {
          path: "/agendar",
          utm_campaign: "21034567890",
          utm_id: "1234567890",
          send_to: "G-TESTE00000",
        },
      ],
    ]);
    expect(window.dataLayer?.[0]).toEqual({
      event: "booking_completed",
      path: "/agendar",
      utm_campaign: "21034567890",
      utm_id: "1234567890",
    });
  });
});
