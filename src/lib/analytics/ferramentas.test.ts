import { render } from "@testing-library/react";
import { createElement } from "react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { Medicao } from "@/components/site/medicao";
import { salvarConsentimento } from "@/lib/consent/consentimento";
import {
  _reiniciarFerramentas,
  carregarFerramentas,
  enviarEvento,
  enviarVisita,
  type Ids,
} from "./ferramentas";

let pathname = "/";
let busca = "";
vi.mock("next/navigation", () => ({
  usePathname: () => pathname,
  useSearchParams: () => new URLSearchParams(busca),
}));

const IDS: Ids = {
  ga4: "G-TESTE00000",
  meta: "000000000000000",
  ads: "AW-000000000",
  rotulosAds: { booking_completed: "rotulo-agendamento" },
};
const TODAS = { estatistica: true, marketing: true };
const NENHUMA = { estatistica: false, marketing: false };

/** URLs dos scripts das ferramentas na página. */
const scripts = () =>
  [...document.querySelectorAll("script[src]")].map((s) => s.getAttribute("src") ?? "");
const doGoogle = () => scripts().filter((s) => s.startsWith("https://www.googletagmanager.com/"));
const doMeta = () => scripts().filter((s) => s.startsWith("https://connect.facebook.net/"));

/** As chamadas do gtag (cada uma vai ao dataLayer como `arguments`). */
const chamadasGtag = () =>
  (window.dataLayer ?? [])
    .filter((x) => !("event" in x && typeof x.event === "string"))
    .map((x) => Array.from(x as unknown as ArrayLike<unknown>));
const chamadasFbq = () => window.fbq?.queue ?? [];

beforeEach(() => {
  _reiniciarFerramentas();
  delete window.dataLayer;
  window.localStorage.clear();
  pathname = "/";
  busca = "";
});

afterEach(() => {
  vi.unstubAllEnvs();
});

describe("ferramentas", () => {
  it("loads no script of a refused category", () => {
    // Sem escolha e com tudo recusado: nada carrega, nada é chamado, nenhum cookie.
    carregarFerramentas(null, IDS);
    carregarFerramentas(NENHUMA, IDS);
    enviarVisita("/", NENHUMA, IDS);
    enviarEvento("booking_completed", { path: "/agendar" }, NENHUMA, IDS);
    expect(scripts()).toEqual([]);
    expect(window.gtag).toBeUndefined();
    expect(window.fbq).toBeUndefined();
    expect(document.cookie).toBe("");

    // Só Estatística: o GA4, sem Meta e sem Google Ads.
    carregarFerramentas({ estatistica: true, marketing: false }, IDS);
    expect(doGoogle()).toEqual(["https://www.googletagmanager.com/gtag/js?id=G-TESTE00000"]);
    expect(doMeta()).toEqual([]);
    expect(window.fbq).toBeUndefined();
    expect(chamadasGtag().filter((c) => c[0] === "config")).toEqual([
      ["config", "G-TESTE00000", { send_page_view: false }],
    ]);
    enviarEvento(
      "booking_completed",
      { path: "/agendar" },
      { estatistica: true, marketing: false },
      IDS,
    );
    expect(chamadasGtag().some((c) => c[1] === "conversion")).toBe(false);
  });

  it("loads the scripts of an accepted category and sends the page view", () => {
    carregarFerramentas(TODAS, IDS);
    // Um só gtag.js serve o GA4 e o Google Ads; o Meta pelo fbevents.js.
    expect(doGoogle()).toHaveLength(1);
    expect(doMeta()).toEqual(["https://connect.facebook.net/en_US/fbevents.js"]);
    expect(
      chamadasGtag()
        .filter((c) => c[0] === "config")
        .map((c) => c[1]),
    ).toEqual(["G-TESTE00000", "AW-000000000"]);
    expect(chamadasFbq()).toEqual([
      ["set", "autoConfig", false, "000000000000000"],
      ["init", "000000000000000"],
    ]);

    enviarVisita("/a-clinica", TODAS, IDS);
    expect(chamadasGtag()).toContainEqual([
      "event",
      "page_view",
      expect.objectContaining({ send_to: "G-TESTE00000", page_path: "/a-clinica" }),
    ]);
    expect(chamadasFbq()).toContainEqual(["track", "PageView"]);

    // Carregar de novo não duplica scripts.
    carregarFerramentas(TODAS, IDS);
    expect(doGoogle()).toHaveLength(1);
    expect(doMeta()).toHaveLength(1);
  });

  it("stops sending when the category is withdrawn", () => {
    carregarFerramentas(TODAS, IDS);
    enviarVisita("/", TODAS, IDS);
    const gtagAntes = chamadasGtag().length;
    const fbqAntes = chamadasFbq().length;

    // Retira Marketing: o Meta e o Ads param; o GA4 segue.
    carregarFerramentas({ estatistica: true, marketing: false }, IDS);
    enviarEvento(
      "booking_completed",
      { path: "/agendar" },
      { estatistica: true, marketing: false },
      IDS,
    );
    expect(chamadasFbq()).toHaveLength(fbqAntes);
    expect(chamadasGtag().some((c) => c[1] === "conversion")).toBe(false);
    expect(chamadasGtag().filter((c) => c[1] === "booking_completed")).toHaveLength(1);

    // Retira tudo: nada mais sai, e o GA4 fica desligado pela opção oficial.
    const gtagDepois = chamadasGtag().length;
    carregarFerramentas(NENHUMA, IDS);
    enviarVisita("/contato", NENHUMA, IDS);
    enviarEvento("whatsapp_click", { path: "/contato" }, NENHUMA, IDS);
    expect(chamadasGtag()).toHaveLength(gtagDepois);
    expect(chamadasFbq()).toHaveLength(fbqAntes);
    expect((window as unknown as Record<string, unknown>)["ga-disable-G-TESTE00000"]).toBe(true);
    expect(gtagDepois).toBeGreaterThan(gtagAntes);
  });

  it("loads no tool without its id", () => {
    expect(() => {
      carregarFerramentas(TODAS, {});
      enviarVisita("/", TODAS, {});
      enviarEvento("hearing_aid_lead", { path: "/" }, TODAS, {});
    }).not.toThrow();
    expect(scripts()).toEqual([]);
    expect(window.gtag).toBeUndefined();
    expect(window.fbq).toBeUndefined();

    // Só o Meta configurado: só ele carrega.
    carregarFerramentas(TODAS, { meta: "000000000000000" });
    expect(doGoogle()).toEqual([]);
    expect(doMeta()).toHaveLength(1);
  });

  it("sends a page view on each route", () => {
    vi.stubEnv("NEXT_PUBLIC_GA4_ID", "G-TESTE00000");
    vi.stubEnv("NEXT_PUBLIC_META_PIXEL_ID", "000000000000000");
    salvarConsentimento(TODAS);
    const visitas = () =>
      chamadasGtag()
        .filter((c) => c[1] === "page_view")
        .map((c) => (c[2] as { page_path: string }).page_path);

    const { rerender } = render(createElement(Medicao));
    expect(visitas()).toEqual(["/"]);
    pathname = "/a-clinica";
    rerender(createElement(Medicao));
    busca = "utm_source=meta";
    pathname = "/agendar";
    rerender(createElement(Medicao));
    expect(visitas()).toEqual(["/", "/a-clinica", "/agendar?utm_source=meta"]);
    expect(chamadasFbq().filter((c) => c[1] === "PageView")).toHaveLength(3);
  });

  it("sends the page view of the open page when a category is accepted", () => {
    vi.stubEnv("NEXT_PUBLIC_GA4_ID", "G-TESTE00000");
    vi.stubEnv("NEXT_PUBLIC_META_PIXEL_ID", "000000000000000");
    render(createElement(Medicao));
    // Sem escolha: nada.
    expect(scripts()).toEqual([]);
    // Aceita Estatística: o GA4 carrega e a visita sai, sem recarregar.
    salvarConsentimento({ estatistica: true, marketing: false });
    expect(doGoogle()).toHaveLength(1);
    expect(chamadasGtag().filter((c) => c[1] === "page_view")).toHaveLength(1);
    expect(doMeta()).toEqual([]);
    // Depois Marketing: o Meta carrega e recebe a visita; o GA4 não repete.
    salvarConsentimento(TODAS);
    expect(doMeta()).toHaveLength(1);
    expect(chamadasFbq().filter((c) => c[1] === "PageView")).toHaveLength(1);
    expect(chamadasGtag().filter((c) => c[1] === "page_view")).toHaveLength(1);
  });

  it("turns off the automatic sends of the tools before init", () => {
    // O estado do fbq no momento em que o fbevents.js entra na página: é quando ele lê.
    let noAnexo: { disablePushState?: boolean; fila: unknown[][] } | null = null;
    const anexar = document.head.appendChild.bind(document.head);
    const espiao = vi.spyOn(document.head, "appendChild").mockImplementation((no) => {
      if (no instanceof HTMLScriptElement && no.src.includes("connect.facebook.net"))
        noAnexo = { disablePushState: window.fbq?.disablePushState, fila: [...chamadasFbq()] };
      return anexar(no);
    });
    try {
      carregarFerramentas(TODAS, IDS);
    } finally {
      espiao.mockRestore();
    }
    // Meta: sem visita automática a cada pushState e sem configuração automática (que lê
    // os campos dos formulários), as duas antes do `init` e antes do script.
    expect(noAnexo).toEqual({
      disablePushState: true,
      fila: [
        ["set", "autoConfig", false, "000000000000000"],
        ["init", "000000000000000"],
      ],
    });
    // Google: nenhum `config` manda visita sozinho; a visita é só a manual, uma por rota.
    const configs = chamadasGtag().filter((c) => c[0] === "config");
    expect(configs).toEqual([
      ["config", "G-TESTE00000", { send_page_view: false }],
      ["config", "AW-000000000", { send_page_view: false }],
    ]);
    // Sem visita manual, nenhuma visita foi mandada por nenhuma das duas.
    expect(chamadasGtag().some((c) => c[1] === "page_view")).toBe(false);
    expect(chamadasFbq().some((c) => c[1] === "PageView")).toBe(false);
  });

  it("loads no tool on a personal booking link", () => {
    vi.stubEnv("NEXT_PUBLIC_GA4_ID", "G-TESTE00000");
    vi.stubEnv("NEXT_PUBLIC_META_PIXEL_ID", "000000000000000");
    vi.stubEnv("NEXT_PUBLIC_GOOGLE_ADS_ID", "AW-000000000");
    salvarConsentimento(TODAS);
    const token = "TOKEN-SECRETO-abc123";
    window.history.pushState({}, "", `/agendamento/${token}?x=1`);
    pathname = `/agendamento/${token}`;
    busca = "x=1";
    try {
      // Com tudo aceito, a rota do link pessoal não carrega nada nem manda visita.
      const { unmount } = render(createElement(Medicao));
      // Aceitar ali também não carrega nada.
      salvarConsentimento(TODAS);
      carregarFerramentas(TODAS, IDS);
      enviarVisita(`/agendamento/${token}?x=1`, TODAS, IDS);
      enviarEvento("whatsapp_click", { path: `/agendamento/${token}` }, TODAS, IDS);
      expect(scripts()).toEqual([]);
      expect(window.gtag).toBeUndefined();
      expect(window.fbq).toBeUndefined();
      expect(JSON.stringify(window.dataLayer ?? [])).not.toContain(token);
      unmount();
    } finally {
      window.history.pushState({}, "", "/");
    }

    // Fora dela, com a mesma escolha, as ferramentas carregam.
    carregarFerramentas(TODAS, IDS);
    expect(doGoogle()).toHaveLength(1);
    expect(doMeta()).toHaveLength(1);
  });

  it("loads no tool on the admin", () => {
    vi.stubEnv("NEXT_PUBLIC_GA4_ID", "G-TESTE00000");
    vi.stubEnv("NEXT_PUBLIC_META_PIXEL_ID", "000000000000000");
    vi.stubEnv("NEXT_PUBLIC_GOOGLE_ADS_ID", "AW-000000000");
    salvarConsentimento(TODAS);
    for (const caminho of ["/admin", "/admin/login", "/admin/agenda"]) {
      window.history.pushState({}, "", caminho);
      pathname = caminho;
      try {
        // Com tudo aceito, o painel não carrega ferramenta nem manda visita ou evento.
        const { unmount } = render(createElement(Medicao));
        carregarFerramentas(TODAS, IDS);
        enviarVisita(caminho, TODAS, IDS);
        enviarEvento("whatsapp_click", {}, TODAS, IDS);
        expect(scripts()).toEqual([]);
        expect(window.gtag).toBeUndefined();
        expect(window.fbq).toBeUndefined();
        expect(window.dataLayer ?? []).toEqual([]);
        unmount();
      } finally {
        window.history.pushState({}, "", "/");
      }
    }
  });

  it("ignores a script that fails to load", () => {
    carregarFerramentas(TODAS, IDS);
    for (const s of document.querySelectorAll("script[src]")) {
      expect(() => s.dispatchEvent(new Event("error"))).not.toThrow();
    }
    // A página segue: os envios continuam sem erro.
    expect(() => {
      enviarVisita("/", TODAS, IDS);
      enviarEvento("phone_click", { path: "/", line: "mobile" }, TODAS, IDS);
    }).not.toThrow();
  });
});
