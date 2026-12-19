import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import { COOKIES_CATEGORIAS } from "@/content/privacidade";
import { salvarConsentimento } from "@/lib/consent/consentimento";
import { AvisoCookies } from "./aviso-cookies";

let pathname = "/";
vi.mock("next/navigation", () => ({ usePathname: () => pathname }));

afterEach(() => {
  vi.restoreAllMocks();
  window.localStorage.clear();
  pathname = "/";
});

function guardado() {
  return JSON.parse(window.localStorage.getItem("plenitude.cookies") ?? "null");
}

function pagina() {
  return render(
    <>
      <main id="conteudo">
        <h1>Conteúdo</h1>
      </main>
      <AvisoCookies />
    </>,
  );
}

describe("AvisoCookies", () => {
  it("shows the text the privacy link and the three buttons with the same style", () => {
    pagina();
    const aviso = screen.getByRole("region", { name: "Aviso de cookies" });
    expect(aviso).toHaveTextContent(/cookies/);
    expect(within(aviso).getByRole("link", { name: "Política de privacidade" })).toHaveAttribute(
      "href",
      "/privacidade",
    );
    const botoes = ["Aceitar todos", "Só os necessários", "Escolher"].map((nome) =>
      within(aviso).getByRole("button", { name: nome }),
    );
    // Mesmo destaque: mesma variante e as mesmas classes nos três.
    const [primeiro, ...outros] = botoes;
    for (const b of outros) {
      expect(b.getAttribute("data-variant")).toBe(primeiro!.getAttribute("data-variant"));
      expect(b.className).toBe(primeiro!.className);
    }
    // Não é um modal: a página continua acessível.
    expect(aviso).not.toHaveAttribute("aria-modal");
    expect(screen.queryByRole("dialog")).toBeNull();
  });

  it("choose shows statistics and marketing unchecked and the save button", () => {
    pagina();
    fireEvent.click(screen.getByRole("button", { name: "Escolher" }));
    const aviso = screen.getByRole("region", { name: "Aviso de cookies" });
    const estatistica = within(aviso).getByRole("checkbox", { name: /^Estatística/ });
    const marketing = within(aviso).getByRole("checkbox", { name: /^Marketing/ });
    expect(estatistica).not.toBeChecked();
    expect(marketing).not.toBeChecked();
    // A frase de cada categoria é a da política de privacidade.
    expect(aviso).toHaveTextContent(COOKIES_CATEGORIAS.estatistica);
    expect(aviso).toHaveTextContent(COOKIES_CATEGORIAS.marketing);
    expect(within(aviso).getByRole("button", { name: "Salvar escolha" })).toBeInTheDocument();
  });

  it("each button saves the choice closes the notice and moves focus to the content", () => {
    const casos: Array<
      [string, (() => void) | null, { estatistica: boolean; marketing: boolean }]
    > = [
      ["Aceitar todos", null, { estatistica: true, marketing: true }],
      ["Só os necessários", null, { estatistica: false, marketing: false }],
      [
        "Salvar escolha",
        () => {
          fireEvent.click(screen.getByRole("button", { name: "Escolher" }));
          fireEvent.click(screen.getByRole("checkbox", { name: /^Marketing/ }));
        },
        { estatistica: false, marketing: true },
      ],
    ];
    for (const [botao, antes, esperado] of casos) {
      window.localStorage.clear();
      const antesDoClique = Date.now();
      const { unmount } = pagina();
      antes?.();
      fireEvent.click(screen.getByRole("button", { name: botao }));

      const escolha = guardado();
      expect(escolha, botao).toMatchObject({ versao: 1, ...esperado });
      expect(new Date(escolha.data).getTime(), botao).toBeGreaterThanOrEqual(antesDoClique - 1000);
      expect(screen.queryByRole("region", { name: "Aviso de cookies" }), botao).toBeNull();
      expect(document.activeElement, botao).toBe(document.getElementById("conteudo"));
      unmount();
    }
  });

  it("does not show on the admin", () => {
    // Sem escolha guardada, o aviso apareceria em qualquer página do site; no painel, não.
    for (const caminho of ["/admin", "/admin/login", "/admin/agenda"]) {
      pathname = caminho;
      const { unmount } = pagina();
      expect(screen.queryByRole("region", { name: "Aviso de cookies" })).toBeNull();
      unmount();
    }
    pathname = "/";
    pagina();
    expect(screen.getByRole("region", { name: "Aviso de cookies" })).toBeInTheDocument();
  });

  it("stays closed while a choice is saved", () => {
    salvarConsentimento({ estatistica: false, marketing: false });
    pagina();
    expect(screen.queryByRole("region", { name: "Aviso de cookies" })).toBeNull();
    // Escolha vencida: volta.
    act(() => {
      salvarConsentimento({ estatistica: true, marketing: true }, new Date("2024-01-01T00:00:00Z"));
    });
    expect(screen.getByRole("region", { name: "Aviso de cookies" })).toBeInTheDocument();
  });

  it("with storage blocked the notice comes back on the next page", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => {
      throw new DOMException("bloqueado", "SecurityError");
    });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => {
      throw new DOMException("bloqueado", "SecurityError");
    });
    const { rerender } = pagina();
    const aviso = () => screen.queryByRole("region", { name: "Aviso de cookies" });
    fireEvent.click(within(aviso()!).getByRole("button", { name: "Aceitar todos" }));
    // Fecha na página aberta, mesmo sem guardar.
    expect(aviso()).toBeNull();
    // Nova página pelo menu, sem recarregar: sem escolha guardada, o aviso volta.
    pathname = "/a-clinica";
    rerender(
      <>
        <main id="conteudo">
          <h1>Conteúdo</h1>
        </main>
        <AvisoCookies />
      </>,
    );
    expect(aviso()).toBeInTheDocument();
  });

  it("with a saved choice a new page keeps the notice closed", () => {
    const { rerender } = pagina();
    fireEvent.click(
      within(screen.getByRole("region", { name: "Aviso de cookies" })).getByRole("button", {
        name: "Só os necessários",
      }),
    );
    pathname = "/a-clinica";
    rerender(
      <>
        <main id="conteudo">
          <h1>Conteúdo</h1>
        </main>
        <AvisoCookies />
      </>,
    );
    expect(screen.queryByRole("region", { name: "Aviso de cookies" })).toBeNull();
  });
});
