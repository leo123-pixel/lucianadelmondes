import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { Confirmacao } from "./confirmacao";

const ENDERECO = "Rua da Paz, 468, Jardim dos Estados, Campo Grande/MS";
// 14:00 UTC é 10:00 em Campo Grande, numa terça.
const INICIO = "2031-01-14T14:00:00.000Z";

describe("booking confirmation", () => {
  it("shows the presential booking with the clinic address", () => {
    render(
      <Confirmacao
        tipo="Avaliação auditiva"
        modality="presencial"
        startsAt={INICIO}
        email="maria@example.com"
        emailSent
        endereco={ENDERECO}
      />,
    );
    expect(
      screen.getByRole("heading", { level: 2, name: "Agendamento confirmado" }),
    ).toBeInTheDocument();
    const texto = document.querySelector("[data-agendamento]")?.textContent ?? "";
    expect(texto).toContain("Avaliação auditiva");
    expect(texto).toContain("Presencial");
    expect(texto).toContain("terça-feira, 14 de janeiro, às 10:00");
    expect(texto).toContain(ENDERECO);
    expect(
      screen.getByText(
        "Enviamos a confirmação para maria@example.com, com os links para reagendar ou cancelar.",
      ),
    ).toBeInTheDocument();
    expect(texto).not.toContain("link da chamada");
  });

  it("shows the teleconsultation with the call link line and no address", () => {
    render(
      <Confirmacao
        tipo="Retorno e acompanhamento"
        modality="teleconsulta"
        startsAt={INICIO}
        email="joao@example.com"
        emailSent
        endereco={ENDERECO}
      />,
    );
    const texto = document.querySelector("[data-agendamento]")?.textContent ?? "";
    expect(texto).toContain("Teleconsulta");
    expect(texto).not.toContain(ENDERECO);
    expect(texto).not.toContain("Endereço");
    expect(
      screen.getByText("Antes do horário, a clínica envia pelo WhatsApp o link da chamada."),
    ).toBeInTheDocument();
    expect(
      screen.getByText(
        "Enviamos a confirmação para joao@example.com, com os links para reagendar ou cancelar.",
      ),
    ).toBeInTheDocument();
  });
});

const ENVIADO =
  "Enviamos a confirmação para maria@example.com, com os links para reagendar ou cancelar.";
const SEM_EMAIL =
  "Não conseguimos enviar o e-mail agora. A clínica confirma o seu horário pelo WhatsApp.";

describe("booking confirmacao", () => {
  it("keeps the sentence when the e-mail was sent", () => {
    render(
      <Confirmacao
        tipo="Avaliação auditiva"
        modality="presencial"
        startsAt={INICIO}
        email="maria@example.com"
        emailSent
        endereco={ENDERECO}
      />,
    );
    expect(screen.getByText(ENVIADO)).toBeVisible();
    expect(screen.queryByText(SEM_EMAIL)).not.toBeInTheDocument();
  });

  it("shows the WhatsApp sentence when the e-mail was not sent", () => {
    for (const modality of ["presencial", "teleconsulta"] as const) {
      const { unmount } = render(
        <Confirmacao
          tipo="Avaliação auditiva"
          modality={modality}
          startsAt={INICIO}
          email="maria@example.com"
          emailSent={false}
          endereco={ENDERECO}
        />,
      );
      expect(screen.getByText(SEM_EMAIL)).toBeVisible();
      const texto = document.querySelector("[data-agendamento]")?.textContent ?? "";
      expect(texto).not.toContain("Enviamos a confirmação");
      expect(texto).not.toContain("maria@example.com");
      expect(
        screen.getByRole("heading", { level: 2, name: "Agendamento confirmado" }),
      ).toBeVisible();
      expect(texto).toContain("terça-feira, 14 de janeiro, às 10:00");
      unmount();
    }
  });
});
