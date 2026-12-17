import { fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it } from "vitest";
import { salvarConsentimento } from "@/lib/consent/consentimento";
import { AvisoCookies } from "./aviso-cookies";
import { PreferenciasCookies } from "./preferencias-cookies";

afterEach(() => {
  window.localStorage.clear();
});

describe("PreferenciasCookies", () => {
  it("opens the notice on choose with the saved choice", () => {
    salvarConsentimento({ estatistica: true, marketing: false });
    render(
      <>
        <main id="conteudo" />
        <footer>
          <PreferenciasCookies />
        </footer>
        <AvisoCookies />
      </>,
    );
    // Com a escolha guardada, o aviso está fechado.
    expect(screen.queryByRole("region", { name: "Aviso de cookies" })).toBeNull();

    fireEvent.click(screen.getByRole("button", { name: "Preferências de cookies" }));
    const aviso = screen.getByRole("region", { name: "Aviso de cookies" });
    const estatistica = within(aviso).getByRole("checkbox", { name: /^Estatística/ });
    expect(estatistica).toBeChecked();
    expect(within(aviso).getByRole("checkbox", { name: /^Marketing/ })).not.toBeChecked();
    // Já em "Escolher", com o foco na primeira caixa para seguir no teclado.
    expect(within(aviso).getByRole("button", { name: "Salvar escolha" })).toBeInTheDocument();
    expect(document.activeElement).toBe(estatistica);

    // Mudar e salvar troca a escolha guardada.
    fireEvent.click(within(aviso).getByRole("checkbox", { name: /^Marketing/ }));
    fireEvent.click(within(aviso).getByRole("button", { name: "Salvar escolha" }));
    expect(JSON.parse(window.localStorage.getItem("plenitude.cookies") ?? "{}")).toMatchObject({
      estatistica: true,
      marketing: true,
    });
    expect(screen.queryByRole("region", { name: "Aviso de cookies" })).toBeNull();
  });
});
