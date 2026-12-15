import { render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import type { LinkAppointment } from "@/lib/booking/link";
import { Cancelar } from "./cancelar";

const submitCancel = vi.fn();
vi.mock("@/lib/booking/actions", () => ({
  submitCancel: (...args: unknown[]) => submitCancel(...args),
}));

const PRAZO =
  "Faltam menos de 24 horas para o seu horário. Para mudar ou cancelar, fale com a clínica pelo WhatsApp.";
const FALHA = "Não conseguimos concluir agora. Tente de novo ou fale com a clínica pelo WhatsApp.";

// Sexta 10 de janeiro de 2031, 13:00 UTC, é 09:00 em Campo Grande.
const ATUAL: LinkAppointment = {
  typeSlug: "avaliacao-auditiva",
  typeName: "Avaliação auditiva",
  modality: "presencial",
  startsAt: "2031-01-10T13:00:00.000Z",
};

beforeEach(() => submitCancel.mockReset());

const montar = () => render(<Cancelar token="tok.assinado" appointment={ATUAL} />);
const cancelar = () => screen.getByRole("button", { name: "Cancelar agendamento" });
const sim = () => screen.getByRole("button", { name: "Sim, cancelar" });

describe("cancel", () => {
  it("shows the appointment and the cancel button", () => {
    montar();
    const atual = screen.getByRole("region", { name: "Seu agendamento" });
    expect(atual).toHaveTextContent("Avaliação auditiva");
    expect(atual).toHaveTextContent("Presencial");
    expect(atual).toHaveTextContent("sexta-feira, 10 de janeiro, às 09:00");
    expect(cancelar()).toBeVisible();
    expect(screen.queryByRole("button", { name: "Sim, cancelar" })).not.toBeInTheDocument();
  });

  it("asks for confirmation before sending anything", async () => {
    const user = userEvent.setup();
    montar();
    await user.click(cancelar());
    expect(submitCancel).not.toHaveBeenCalled();
    expect(screen.getByText("Quer mesmo cancelar este agendamento?")).toHaveFocus();
    expect(sim()).toBeVisible();

    // "Manter agendamento" volta sem enviar.
    await user.click(screen.getByRole("button", { name: "Manter agendamento" }));
    expect(submitCancel).not.toHaveBeenCalled();
    expect(cancelar()).toBeVisible();
  });

  it("sim cancelar sends the token and shows agendamento cancelado with the agendar link", async () => {
    const user = userEvent.setup();
    submitCancel.mockResolvedValue({ status: "cancelled", emailSent: true });
    montar();
    await user.click(cancelar());
    await user.click(sim());

    expect(submitCancel).toHaveBeenCalledTimes(1);
    expect((submitCancel.mock.calls[0]?.[1] as FormData).get("token")).toBe("tok.assinado");
    const titulo = await screen.findByRole("heading", { level: 2, name: "Agendamento cancelado" });
    await waitFor(() => expect(titulo).toHaveFocus());
    expect(screen.getByRole("link", { name: "Agendar outro horário" })).toHaveAttribute(
      "href",
      "/agendar",
    );
    expect(screen.queryByRole("button", { name: /cancelar/i })).not.toBeInTheDocument();
    expect(screen.queryByText(/Não conseguimos enviar o e-mail/)).not.toBeInTheDocument();
  });

  it("a refused cancel shows the message and no action", async () => {
    const user = userEvent.setup();
    submitCancel.mockResolvedValue({ status: "deadline", message: PRAZO });
    montar();
    await user.click(cancelar());
    await user.click(sim());

    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(PRAZO));
    expect(screen.queryByRole("button")).not.toBeInTheDocument();
    expect(screen.getByRole("region", { name: "Seu agendamento" })).toBeVisible();
  });

  it("a failure keeps the confirmation to try again", async () => {
    const user = userEvent.setup();
    submitCancel.mockResolvedValue({ status: "error", message: FALHA });
    montar();
    await user.click(cancelar());
    await user.click(sim());

    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(FALHA));
    expect(sim()).toBeEnabled();
    expect(
      screen.queryByRole("heading", { name: "Agendamento cancelado" }),
    ).not.toBeInTheDocument();
  });
});

describe("booking cancelar", () => {
  it("shows the WhatsApp sentence when the e-mail was not sent", async () => {
    const user = userEvent.setup();
    submitCancel.mockResolvedValue({ status: "cancelled", emailSent: false });
    montar();
    await user.click(cancelar());
    await user.click(sim());

    const titulo = await screen.findByRole("heading", { level: 2, name: "Agendamento cancelado" });
    expect(titulo).toBeVisible();
    const frase = screen.getByText(
      "Não conseguimos enviar o e-mail agora. A clínica confirma pelo WhatsApp.",
    );
    expect(frase).toBeVisible();
    // A frase vem logo abaixo de "Agendamento cancelado".
    expect(titulo.compareDocumentPosition(frase) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
    expect(screen.getByRole("link", { name: "Agendar outro horário" })).toHaveAttribute(
      "href",
      "/agendar",
    );
  });
});
