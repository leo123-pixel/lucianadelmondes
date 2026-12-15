import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { LinkAppointment } from "@/lib/booking/link";
import type { FreeDay } from "@/lib/booking/slots";
import type { CargaHorarios } from "./horario-step";
import { Reagendar } from "./reagendar";

const submitReschedule = vi.fn();
vi.mock("@/lib/booking/actions", () => ({
  submitReschedule: (...args: unknown[]) => submitReschedule(...args),
}));

const WHATSAPP = "https://wa.me/5567991272015";
const TOMADO = "Este horário acabou de ser reservado. Escolha outro, por favor.";
const VENCIDO = "Este link não vale mais. Fale com a clínica pelo WhatsApp.";

// Sexta 10 de janeiro de 2031, 13:00 UTC, é 09:00 em Campo Grande.
const ATUAL: LinkAppointment = {
  typeSlug: "adaptacao",
  typeName: "Adaptação",
  modality: "teleconsulta",
  startsAt: "2031-01-10T13:00:00.000Z",
};

// Terça 14 e quarta 15 de janeiro de 2031; 12:30 UTC é 08:30 em Campo Grande.
const DIAS: FreeDay[] = [
  { date: "2031-01-14", times: ["2031-01-14T12:30:00.000Z", "2031-01-14T18:30:00.000Z"] },
  { date: "2031-01-15", times: ["2031-01-15T13:00:00.000Z", "2031-01-15T15:00:00.000Z"] },
];

const fetchMock = vi.fn();
beforeEach(() => {
  submitReschedule.mockReset();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

function montar(carga: CargaHorarios = { status: "pronto", days: DIAS }) {
  return render(
    <Reagendar token="tok.assinado" appointment={ATUAL} carga={carga} whatsappHref={WHATSAPP} />,
  );
}

const dias = () =>
  within(screen.getByRole("group", { name: "Dias com horário livre" })).getAllByRole("button");
const horarios = () =>
  within(screen.getByRole("group", { name: /^Horários de / })).getAllByRole("button");
const confirmar = () => screen.getByRole("button", { name: "Confirmar novo horário" });

describe("reschedule", () => {
  it("shows the current appointment and the free times of the same type", () => {
    montar();
    const atual = screen.getByRole("region", { name: "Seu agendamento" });
    expect(atual).toHaveTextContent("Adaptação");
    expect(atual).toHaveTextContent("Teleconsulta");
    expect(atual).toHaveTextContent("sexta-feira, 10 de janeiro, às 09:00");
    expect(screen.getByRole("heading", { level: 2, name: "Novo dia e horário" })).toBeVisible();
    expect(dias().map((b) => b.textContent)).toEqual(["TER 14", "QUA 15"]);
    expect(horarios().map((b) => b.textContent)).toEqual(["08:30", "14:30"]);
    expect(confirmar()).toBeVisible();
    // Nada do paciente na tela (BK-06, AC 9).
    expect(document.body).not.toHaveTextContent(/@|whatsapp:/i);
  });

  it("without a chosen time asks for one and sends nothing", async () => {
    const user = userEvent.setup();
    montar();
    await user.click(confirmar());
    expect(screen.getByRole("alert")).toHaveTextContent("Escolha um horário para continuar.");
    expect(submitReschedule).not.toHaveBeenCalled();
  });

  it("sends the token and the chosen time and shows horario alterado with the new date", async () => {
    const user = userEvent.setup();
    submitReschedule.mockResolvedValue({
      status: "rescheduled",
      startsAt: "2031-01-15T15:00:00.000Z",
      emailSent: true,
    });
    montar();
    await user.click(screen.getByRole("button", { name: "qua 15, quarta-feira, 15 de janeiro" }));
    await user.click(screen.getByRole("button", { name: "11:00" }));
    await user.click(confirmar());

    expect(submitReschedule).toHaveBeenCalledTimes(1);
    const enviado = submitReschedule.mock.calls[0]?.[1] as FormData;
    expect(enviado.get("token")).toBe("tok.assinado");
    expect(enviado.get("inicio")).toBe("2031-01-15T15:00:00.000Z");

    const titulo = await screen.findByRole("heading", { level: 2, name: "Horário alterado" });
    await waitFor(() => expect(titulo).toHaveFocus());
    const resumo = screen.getByText("quarta-feira, 15 de janeiro, às 11:00");
    expect(resumo).toBeVisible();
    expect(screen.queryByText("sexta-feira, 10 de janeiro, às 09:00")).not.toBeInTheDocument();
    expect(screen.queryByText(/Não conseguimos enviar o e-mail/)).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Confirmar novo horário" }),
    ).not.toBeInTheDocument();
  });

  it("a taken time keeps the old one and shows the warning with the new times", async () => {
    const user = userEvent.setup();
    submitReschedule.mockResolvedValue({
      status: "taken",
      message: TOMADO,
      days: [{ date: "2031-01-15", times: ["2031-01-15T13:00:00.000Z"] }],
    });
    montar();
    await user.click(screen.getByRole("button", { name: "08:30" }));
    await user.click(confirmar());

    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(TOMADO));
    expect(dias().map((b) => b.textContent)).toEqual(["QUA 15"]);
    expect(horarios().map((b) => b.textContent)).toEqual(["09:00"]);
    expect(horarios()[0]).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("region", { name: "Seu agendamento" })).toHaveTextContent(
      "sexta-feira, 10 de janeiro, às 09:00",
    );
    expect(confirmar()).toBeVisible();
  });

  it("a link that stopped working shows the message and no action", async () => {
    const user = userEvent.setup();
    submitReschedule.mockResolvedValue({ status: "expired", message: VENCIDO });
    montar();
    await user.click(screen.getByRole("button", { name: "08:30" }));
    await user.click(confirmar());

    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(VENCIDO));
    expect(screen.queryByRole("group", { name: "Dias com horário livre" })).not.toBeInTheDocument();
    expect(
      screen.queryByRole("button", { name: "Confirmar novo horário" }),
    ).not.toBeInTheDocument();
  });

  it("a failed read retries the times of the same type", async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValue({ ok: true, json: async () => ({ days: DIAS }) });
    montar({ status: "erro" });
    expect(
      screen.queryByRole("button", { name: "Confirmar novo horário" }),
    ).not.toBeInTheDocument();
    await user.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(fetchMock).toHaveBeenCalledWith("/api/horarios?tipo=adaptacao", { cache: "no-store" });
    await waitFor(() => expect(dias()).toHaveLength(2));
    expect(confirmar()).toBeVisible();
  });
});

describe("booking reagendar", () => {
  it("shows the WhatsApp sentence when the e-mail was not sent", async () => {
    const user = userEvent.setup();
    submitReschedule.mockResolvedValue({
      status: "rescheduled",
      startsAt: "2031-01-15T15:00:00.000Z",
      emailSent: false,
    });
    montar();
    await user.click(screen.getByRole("button", { name: "qua 15, quarta-feira, 15 de janeiro" }));
    await user.click(screen.getByRole("button", { name: "11:00" }));
    await user.click(confirmar());

    const titulo = await screen.findByRole("heading", { level: 2, name: "Horário alterado" });
    expect(titulo).toBeVisible();
    expect(screen.getByText("quarta-feira, 15 de janeiro, às 11:00")).toBeVisible();
    const frase = screen.getByText(
      "Não conseguimos enviar o e-mail agora. A clínica confirma pelo WhatsApp.",
    );
    expect(frase).toBeVisible();
    // A frase vem depois do título "Horário alterado".
    expect(titulo.compareDocumentPosition(frase) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
  });
});
