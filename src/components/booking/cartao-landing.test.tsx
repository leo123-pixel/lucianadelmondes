import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { FreeDay } from "@/lib/booking/slots";
import { CartaoLanding } from "./cartao-landing";
import type { CargaHorarios } from "./horario-step";

const submitBooking = vi.fn();
vi.mock("@/lib/booking/actions", () => ({
  submitBooking: (...args: unknown[]) => submitBooking(...args),
}));

const ENDERECO = "Rua da Paz, 468, Jardim dos Estados, Campo Grande/MS";
const WHATSAPP = "https://wa.me/5567991272015";
const TOMADO = "Este horário acabou de ser reservado. Escolha outro, por favor.";

// Terça 14 a segunda 20 de janeiro de 2031; 12:30 UTC é 08:30 em Campo Grande.
const DIAS: FreeDay[] = [
  {
    date: "2031-01-14",
    times: ["2031-01-14T12:30:00.000Z", "2031-01-14T14:00:00.000Z", "2031-01-14T18:30:00.000Z"],
  },
  { date: "2031-01-15", times: ["2031-01-15T13:00:00.000Z"] },
  { date: "2031-01-16", times: ["2031-01-16T13:00:00.000Z", "2031-01-16T15:00:00.000Z"] },
  { date: "2031-01-17", times: ["2031-01-17T13:00:00.000Z"] },
  { date: "2031-01-20", times: ["2031-01-20T13:00:00.000Z"] },
];

const fetchMock = vi.fn();
beforeEach(() => {
  submitBooking.mockReset();
  fetchMock.mockReset();
  vi.stubGlobal("fetch", fetchMock);
});
afterEach(() => vi.unstubAllGlobals());

function montar(carga: CargaHorarios = { status: "pronto", days: DIAS }) {
  return render(
    <CartaoLanding
      carga={carga}
      tipoNome="Avaliação auditiva"
      duracao={40}
      endereco={ENDERECO}
      whatsappHref={WHATSAPP}
      utm={{ utm_source: "google", utm_campaign: "avaliacao" }}
    />,
  );
}

const dias = () =>
  within(screen.getByRole("group", { name: "Dias com horário livre" })).getAllByRole("button");
const horarios = () =>
  within(screen.getByRole("group", { name: /^Horários de / })).getAllByRole("button");

async function preencher(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByRole("textbox", { name: "Nome" }), "Maria");
  await user.type(screen.getByRole("textbox", { name: "WhatsApp" }), "67999991234");
  await user.type(screen.getByRole("textbox", { name: "E-mail" }), "maria@example.com");
  await user.click(screen.getByRole("checkbox", { name: "Li e aceito a Política de privacidade" }));
}

describe("landing card", () => {
  it("shows the title the evaluation length and the next four days with the first day's times", () => {
    montar();
    expect(
      screen.getByRole("heading", { level: 2, name: "Escolha um horário" }),
    ).toBeInTheDocument();
    expect(screen.getByText("Avaliação · 40 min")).toBeInTheDocument();
    expect(dias().map((b) => b.textContent)).toEqual(["TER 14", "QUA 15", "QUI 16", "SEX 17"]);
    expect(horarios().map((b) => b.textContent)).toEqual(["08:30", "10:00", "14:30"]);
    expect(screen.getByRole("link", { name: /Ver outros dias/ })).toHaveAttribute(
      "href",
      "/agendar?tipo=avaliacao-auditiva",
    );
    for (const nome of ["Nome", "WhatsApp", "E-mail"]) {
      expect(screen.getByRole("textbox", { name: nome })).toBeInTheDocument();
    }
    expect(screen.getByRole("button", { name: "Confirmar agendamento" })).toBeInTheDocument();
  });

  it("picking a day shows that day's times", async () => {
    const user = userEvent.setup();
    montar();
    await user.click(screen.getByRole("button", { name: "qui 16, quinta-feira, 16 de janeiro" }));
    expect(
      screen.getByRole("group", { name: "Horários de quinta-feira, 16 de janeiro" }),
    ).toBeInTheDocument();
    expect(horarios().map((b) => b.textContent)).toEqual(["09:00", "11:00"]);
  });

  it("without free times shows the whatsapp message and no form", () => {
    montar({ status: "pronto", days: [] });
    expect(
      screen.getByText(
        "No momento não há horários livres para este atendimento. Fale com a clínica pelo WhatsApp.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Falar no WhatsApp" })).toHaveAttribute(
      "href",
      WHATSAPP,
    );
    expect(screen.queryByRole("textbox")).toBeNull();
    expect(screen.queryByRole("checkbox")).toBeNull();
    expect(screen.queryByRole("button", { name: "Confirmar agendamento" })).toBeNull();
    expect(document.querySelector("form")).toBeNull();
  });

  it("a load error offers tentar de novo and no form", async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValueOnce({ ok: true, status: 200, json: async () => ({ days: DIAS }) });
    montar({ status: "erro" });
    expect(document.querySelector("form")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(fetchMock).toHaveBeenCalledWith("/api/horarios?tipo=avaliacao-auditiva", {
      cache: "no-store",
    });
    expect(await screen.findByRole("button", { name: "08:30" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Nome" })).toBeInTheDocument();
  });

  it("asks for a time before sending", async () => {
    const user = userEvent.setup();
    montar();
    await preencher(user);
    await user.click(screen.getByRole("button", { name: "Confirmar agendamento" }));
    expect(screen.getByRole("alert")).toHaveTextContent("Escolha um horário para continuar.");
    expect(submitBooking).not.toHaveBeenCalled();
  });

  it("books a presential evaluation with source landing-avaliacao and shows the confirmation", async () => {
    const user = userEvent.setup();
    submitBooking.mockResolvedValueOnce({
      status: "booked",
      summary: {
        modality: "presencial",
        startsAt: "2031-01-14T14:00:00.000Z",
        email: "maria@example.com",
        emailSent: true,
      },
    });
    montar();
    await user.click(screen.getByRole("button", { name: "10:00" }));
    expect(screen.getByRole("button", { name: "10:00" })).toHaveAttribute("aria-pressed", "true");
    await preencher(user);
    await user.click(screen.getByRole("button", { name: "Confirmar agendamento" }));

    expect(
      await screen.findByRole("heading", { level: 2, name: "Agendamento confirmado" }),
    ).toHaveFocus();
    expect(screen.getByText(/terça-feira, 14 de janeiro, às 10:00/)).toBeInTheDocument();
    expect(screen.getByText(ENDERECO)).toBeInTheDocument();
    expect(
      screen.getByText(
        "Enviamos a confirmação para maria@example.com, com os links para reagendar ou cancelar.",
      ),
    ).toBeVisible();
    expect(screen.queryByRole("textbox")).toBeNull();
    const formData = submitBooking.mock.calls[0]?.[1] as FormData;
    expect(Object.fromEntries(formData)).toEqual({
      tipo: "avaliacao-auditiva",
      modalidade: "presencial",
      inicio: "2031-01-14T14:00:00.000Z",
      source: "landing-avaliacao",
      utm_source: "google",
      utm_campaign: "avaliacao",
      name: "Maria",
      whatsapp: "67999991234",
      email: "maria@example.com",
      consent: "on",
      website: "",
    });
  });

  it("a taken time shows the new times and keeps the data", async () => {
    const user = userEvent.setup();
    submitBooking.mockResolvedValueOnce({
      status: "taken",
      message: TOMADO,
      days: [{ date: "2031-01-15", times: ["2031-01-15T19:00:00.000Z"] }],
    });
    montar();
    await user.click(screen.getByRole("button", { name: "10:00" }));
    await preencher(user);
    await user.click(screen.getByRole("button", { name: "Confirmar agendamento" }));
    await waitFor(() => expect(screen.getByRole("alert")).toHaveTextContent(TOMADO));
    expect(dias().map((b) => b.textContent)).toEqual(["QUA 15"]);
    expect(horarios().map((b) => b.textContent)).toEqual(["15:00"]);
    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveValue("Maria");
    expect(screen.getByRole("textbox", { name: "E-mail" })).toHaveValue("maria@example.com");
    expect(screen.getByRole("checkbox")).toBeChecked();
  });
});

describe("landing card e-mail", () => {
  it("the confirmation shows the WhatsApp sentence when the e-mail was not sent", async () => {
    const user = userEvent.setup();
    submitBooking.mockResolvedValueOnce({
      status: "booked",
      summary: {
        modality: "presencial",
        startsAt: "2031-01-14T14:00:00.000Z",
        email: "maria@example.com",
        emailSent: false,
      },
    });
    montar();
    await user.click(screen.getByRole("button", { name: "10:00" }));
    await preencher(user);
    await user.click(screen.getByRole("button", { name: "Confirmar agendamento" }));
    expect(
      await screen.findByRole("heading", { level: 2, name: "Agendamento confirmado" }),
    ).toBeVisible();
    expect(
      screen.getByText(
        "Não conseguimos enviar o e-mail agora. A clínica confirma o seu horário pelo WhatsApp.",
      ),
    ).toBeVisible();
    expect(screen.queryByText(/Enviamos a confirmação/)).not.toBeInTheDocument();
  });
});

describe("cartao landing", () => {
  const conversoes = () =>
    (window.dataLayer ?? []).filter((x) => "event" in x && typeof x.event === "string");

  beforeEach(() => {
    delete window.dataLayer;
    window.history.replaceState(
      null,
      "",
      "/lp/avaliacao-auditiva?utm_source=google&utm_campaign=avaliacao",
    );
  });
  afterEach(() => {
    delete window.dataLayer;
    window.history.replaceState(null, "", "/");
  });

  it("a booking tracks booking_completed and form_submitted", async () => {
    const user = userEvent.setup();
    submitBooking
      .mockResolvedValueOnce({ status: "error", message: "Não conseguimos concluir agora." })
      .mockResolvedValueOnce({
        status: "booked",
        summary: {
          modality: "presencial",
          startsAt: "2031-01-14T14:00:00.000Z",
          email: "maria@example.com",
          emailSent: true,
        },
      });
    montar();
    await user.click(screen.getByRole("button", { name: "10:00" }));
    await preencher(user);
    // Um envio que falha não registra nada.
    await user.click(screen.getByRole("button", { name: "Confirmar agendamento" }));
    await screen.findByText("Não conseguimos concluir agora.");
    expect(conversoes()).toEqual([]);

    await user.click(screen.getByRole("button", { name: "Confirmar agendamento" }));
    await screen.findByRole("heading", { level: 2, name: "Agendamento confirmado" });
    const comum = {
      path: "/lp/avaliacao-auditiva",
      tipo: "avaliacao-auditiva",
      utm_source: "google",
      utm_campaign: "avaliacao",
    };
    expect(conversoes()).toEqual([
      { event: "booking_completed", ...comum },
      { event: "form_submitted", form: "agendamento", ...comum },
    ]);
    expect(JSON.stringify(conversoes())).not.toMatch(/Maria|67999991234|maria@example\.com/);
  });
});
