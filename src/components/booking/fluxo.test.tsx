import { render, screen, waitFor, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { FreeDay } from "@/lib/booking/slots";
import { Fluxo, type FluxoTipo } from "./fluxo";

const submitBooking = vi.fn();
vi.mock("@/lib/booking/actions", () => ({
  submitBooking: (...args: unknown[]) => submitBooking(...args),
}));

const TIPOS: FluxoTipo[] = [
  {
    slug: "avaliacao-auditiva",
    name: "Avaliação auditiva",
    description: "Conversa, exames e resultado explicado",
    durationMinutes: 40,
    allowsPresential: true,
    allowsTeleconsult: true,
  },
  {
    slug: "adaptacao",
    name: "Adaptação de aparelho",
    description: "Seleção, ajuste e orientação de uso",
    durationMinutes: 60,
    allowsPresential: true,
    allowsTeleconsult: false,
  },
];

const ENDERECO = "Rua da Paz, 468, Jardim dos Estados, Campo Grande/MS";
const WHATSAPP = "https://wa.me/5567991272015";

// 13:00 UTC é 09:00 em Campo Grande.
const DIAS: FreeDay[] = [
  { date: "2031-01-14", times: ["2031-01-14T13:00:00.000Z", "2031-01-14T14:00:00.000Z"] },
  { date: "2031-01-15", times: ["2031-01-15T13:00:00.000Z"] },
];
const NOVOS: FreeDay[] = [{ date: "2031-01-16", times: ["2031-01-16T15:00:00.000Z"] }];

const fetchMock = vi.fn();

function resposta(status: number, corpo: unknown) {
  return { ok: status < 400, status, json: async () => corpo };
}

beforeEach(() => {
  fetchMock.mockReset();
  fetchMock.mockResolvedValue(resposta(200, { days: DIAS }));
  vi.stubGlobal("fetch", fetchMock);
  submitBooking.mockReset();
});
afterEach(() => vi.unstubAllGlobals());

function montar(props: Partial<Parameters<typeof Fluxo>[0]> = {}) {
  return render(
    <Fluxo
      tipos={TIPOS}
      endereco={ENDERECO}
      whatsappHref={WHATSAPP}
      utm={{ utm_source: "google" }}
      modelo="trust"
      {...props}
    />,
  );
}

const atual = () =>
  within(screen.getByRole("list", { name: "Passos do agendamento" }))
    .getAllByRole("listitem")
    .findIndex((li) => li.getAttribute("aria-current") === "step") + 1;

const continuar = () => screen.getByRole("button", { name: "Continuar" });

/** Do passo 1 ao 4 na avaliação presencial, às 09:00 do dia 14. */
async function ateDados(user: ReturnType<typeof userEvent.setup>) {
  await user.click(screen.getByRole("radio", { name: /Avaliação auditiva/ }));
  await user.click(continuar());
  await user.click(screen.getByRole("radio", { name: /Presencial/ }));
  await user.click(continuar());
  await user.click(await screen.findByRole("button", { name: "09:00" }));
  await user.click(continuar());
}

async function preencher(user: ReturnType<typeof userEvent.setup>) {
  await user.type(screen.getByRole("textbox", { name: "Nome" }), "Maria");
  await user.type(screen.getByRole("textbox", { name: "WhatsApp" }), "67999991234");
  await user.type(screen.getByRole("textbox", { name: "E-mail" }), "maria@example.com");
  await user.click(screen.getByRole("checkbox"));
}

describe("booking flow", () => {
  it("keeps step 1 and asks for a type", async () => {
    const user = userEvent.setup();
    montar();
    await user.click(continuar());
    expect(atual()).toBe(1);
    expect(
      screen.getByRole("heading", { level: 2, name: "Qual atendimento?" }),
    ).toBeInTheDocument();
    expect(screen.getByRole("alert")).toHaveTextContent("Escolha um atendimento para continuar.");
    expect(fetchMock).not.toHaveBeenCalled();
  });

  it("opens with the tipo param chosen and ignores an unknown one", () => {
    const { unmount } = montar({ tipoInicial: "adaptacao" });
    expect(screen.getByRole("radio", { name: /Adaptação de aparelho/ })).toBeChecked();
    unmount();
    montar({ tipoInicial: "nao-existe" });
    for (const radio of screen.getAllByRole("radio")) expect(radio).not.toBeChecked();
  });

  it("moves focus to the step title and marks the current step", async () => {
    const user = userEvent.setup();
    montar();
    // Ao abrir a página, o foco não sai do lugar.
    expect(document.body).toHaveFocus();
    await user.click(screen.getByRole("radio", { name: /Avaliação auditiva/ }));
    await user.click(continuar());
    expect(
      screen.getByRole("heading", { level: 2, name: "Como prefere ser atendido?" }),
    ).toHaveFocus();
    expect(atual()).toBe(2);
    await user.click(screen.getByRole("radio", { name: /Teleconsulta/ }));
    await user.click(continuar());
    expect(screen.getByRole("heading", { level: 2, name: "Dia e horário" })).toHaveFocus();
    expect(atual()).toBe(3);
    await user.click(screen.getByRole("button", { name: "Voltar" }));
    expect(
      screen.getByRole("heading", { level: 2, name: "Como prefere ser atendido?" }),
    ).toHaveFocus();
    expect(atual()).toBe(2);
  });

  it("presential only type skips to step 3 with step 2 done", async () => {
    const user = userEvent.setup();
    montar();
    await user.click(screen.getByRole("radio", { name: /Adaptação de aparelho/ }));
    await user.click(continuar());
    expect(atual()).toBe(3);
    const passos = within(screen.getByRole("list", { name: "Passos do agendamento" })).getAllByRole(
      "listitem",
    );
    expect(passos[1]).toHaveTextContent("Modalidade (feito)");
    expect(fetchMock).toHaveBeenCalledWith("/api/horarios?tipo=adaptacao", { cache: "no-store" });
    // Voltar pula o passo 2 de novo.
    await user.click(screen.getByRole("button", { name: "Voltar" }));
    expect(atual()).toBe(1);
  });

  it("voltar keeps earlier choices", async () => {
    const user = userEvent.setup();
    montar();
    await ateDados(user);
    expect(atual()).toBe(4);
    await user.type(screen.getByRole("textbox", { name: "Nome" }), "Maria");

    await user.click(screen.getByRole("button", { name: "Voltar" }));
    expect(atual()).toBe(3);
    expect(screen.getByRole("button", { name: "09:00" })).toHaveAttribute("aria-pressed", "true");
    await user.click(screen.getByRole("button", { name: "Voltar" }));
    expect(atual()).toBe(2);
    expect(screen.getByRole("radio", { name: /Presencial/ })).toBeChecked();
    await user.click(screen.getByRole("button", { name: "Voltar" }));
    expect(atual()).toBe(1);
    expect(screen.getByRole("radio", { name: /Avaliação auditiva/ })).toBeChecked();

    // Para a frente de novo, tudo ainda está lá.
    await user.click(continuar());
    await user.click(continuar());
    expect(screen.getByRole("button", { name: "09:00" })).toHaveAttribute("aria-pressed", "true");
    await user.click(continuar());
    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveValue("Maria");
    // Os horários do mesmo tipo não são buscados de novo.
    expect(fetchMock).toHaveBeenCalledTimes(1);
  });

  it("another type clears modality and time", async () => {
    const user = userEvent.setup();
    montar();
    await ateDados(user);
    for (let i = 0; i < 3; i++) await user.click(screen.getByRole("button", { name: "Voltar" }));
    expect(atual()).toBe(1);
    await user.click(screen.getByRole("radio", { name: /Adaptação de aparelho/ }));
    await user.click(screen.getByRole("radio", { name: /Avaliação auditiva/ }));
    await user.click(continuar());
    expect(atual()).toBe(2);
    for (const radio of screen.getAllByRole("radio")) expect(radio).not.toBeChecked();
    await user.click(screen.getByRole("radio", { name: /Presencial/ }));
    await user.click(continuar());
    await screen.findByRole("button", { name: "09:00" });
    // Nenhum horário escolhido: só o primeiro dia aparece marcado.
    expect(screen.queryAllByRole("button", { pressed: true }).map((b) => b.textContent)).toEqual([
      "TER 14",
    ]);
    await user.click(continuar());
    expect(atual()).toBe(3);
    expect(screen.getByText("Escolha um horário para continuar.")).toBeInTheDocument();
  });

  it("shows the load error and tentar de novo fetches again", async () => {
    const user = userEvent.setup();
    fetchMock.mockResolvedValueOnce(resposta(503, { error: "x" }));
    montar();
    await user.click(screen.getByRole("radio", { name: /Adaptação de aparelho/ }));
    await user.click(continuar());
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não conseguimos carregar os horários agora. Tente de novo ou fale com a clínica pelo WhatsApp.",
    );
    expect(screen.getByRole("link", { name: "Falar no WhatsApp" })).toHaveAttribute(
      "href",
      WHATSAPP,
    );
    expect(screen.queryByRole("button", { name: "09:00" })).toBeNull();
    await user.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(await screen.findByRole("button", { name: "09:00" })).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("sends the booking and shows the confirmation", async () => {
    const user = userEvent.setup();
    submitBooking.mockResolvedValueOnce({
      status: "booked",
      summary: {
        modality: "presencial",
        startsAt: "2031-01-14T13:00:00.000Z",
        email: "maria@example.com",
        emailSent: true,
      },
    });
    montar();
    await ateDados(user);
    await preencher(user);
    await user.click(screen.getByRole("button", { name: "Confirmar agendamento" }));
    expect(
      await screen.findByRole("heading", { level: 2, name: "Agendamento confirmado" }),
    ).toHaveFocus();
    expect(atual()).toBe(5);
    expect(screen.getByText(/terça-feira, 14 de janeiro, às 09:00/)).toBeInTheDocument();
    expect(screen.getByText(ENDERECO)).toBeInTheDocument();
    expect(
      screen.getByText(
        "Enviamos a confirmação para maria@example.com, com os links para reagendar ou cancelar.",
      ),
    ).toBeVisible();

    const formData = submitBooking.mock.calls[0]?.[1] as FormData;
    expect(Object.fromEntries(formData)).toEqual({
      tipo: "avaliacao-auditiva",
      modalidade: "presencial",
      inicio: "2031-01-14T13:00:00.000Z",
      modelo: "trust",
      source: "agendar",
      utm_source: "google",
      name: "Maria",
      whatsapp: "67999991234",
      email: "maria@example.com",
      consent: "on",
      website: "",
    });
  });

  it("taken time returns to step 3 with the new times and keeps the data", async () => {
    const user = userEvent.setup();
    submitBooking.mockResolvedValueOnce({
      status: "taken",
      message: "Este horário acabou de ser reservado. Escolha outro, por favor.",
      days: NOVOS,
    });
    montar();
    await ateDados(user);
    await preencher(user);
    await user.click(screen.getByRole("button", { name: "Confirmar agendamento" }));
    await waitFor(() => expect(atual()).toBe(3));
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Este horário acabou de ser reservado. Escolha outro, por favor.",
    );
    expect(
      screen.getByRole("button", { name: "qui 16, quinta-feira, 16 de janeiro" }),
    ).toBeInTheDocument();
    expect(screen.queryByRole("button", { name: "09:00" })).toBeNull();
    await user.click(screen.getByRole("button", { name: "11:00" }));
    await user.click(continuar());
    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveValue("Maria");
    expect(screen.getByRole("textbox", { name: "E-mail" })).toHaveValue("maria@example.com");
    expect(screen.getByRole("checkbox")).toBeChecked();
  });

  it("an error or invalid answer keeps the data on step 4", async () => {
    const user = userEvent.setup();
    submitBooking
      .mockResolvedValueOnce({
        status: "invalid",
        errors: { email: "Informe um e-mail válido, para receber a confirmação." },
      })
      .mockResolvedValueOnce({
        status: "error",
        message:
          "Não conseguimos concluir agora. Tente de novo ou fale com a clínica pelo WhatsApp.",
      });
    montar();
    await ateDados(user);
    await preencher(user);
    await user.click(screen.getByRole("button", { name: "Confirmar agendamento" }));
    expect(await screen.findByRole("textbox", { name: "E-mail" })).toHaveAccessibleDescription(
      "Atenção: Informe um e-mail válido, para receber a confirmação.",
    );
    await user.click(screen.getByRole("button", { name: "Confirmar agendamento" }));
    expect(
      await screen.findByText(
        "Não conseguimos concluir agora. Tente de novo ou fale com a clínica pelo WhatsApp.",
      ),
    ).toBeInTheDocument();
    expect(atual()).toBe(4);
    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveValue("Maria");
    expect(screen.getByRole("textbox", { name: "WhatsApp" })).toHaveValue("67999991234");
    expect(screen.getByRole("textbox", { name: "E-mail" })).toHaveValue("maria@example.com");
    expect(screen.getByRole("checkbox")).toBeChecked();
  });
});

describe("booking flow e-mail", () => {
  it("step 5 shows the WhatsApp sentence when the e-mail was not sent", async () => {
    const user = userEvent.setup();
    submitBooking.mockResolvedValueOnce({
      status: "booked",
      summary: {
        modality: "presencial",
        startsAt: "2031-01-14T13:00:00.000Z",
        email: "maria@example.com",
        emailSent: false,
      },
    });
    montar();
    await ateDados(user);
    await preencher(user);
    await user.click(screen.getByRole("button", { name: "Confirmar agendamento" }));
    expect(
      await screen.findByRole("heading", { level: 2, name: "Agendamento confirmado" }),
    ).toBeVisible();
    expect(atual()).toBe(5);
    expect(
      screen.getByText(
        "Não conseguimos enviar o e-mail agora. A clínica confirma o seu horário pelo WhatsApp.",
      ),
    ).toBeVisible();
    expect(screen.queryByText(/Enviamos a confirmação/)).not.toBeInTheDocument();
  });
});

/** Os eventos de conversão registrados (o dataLayer guarda cada `track()`). */
const conversoes = () =>
  (window.dataLayer ?? []).filter((x) => "event" in x && typeof x.event === "string");

const AGENDADO = {
  status: "booked",
  summary: {
    modality: "presencial",
    startsAt: "2031-01-14T13:00:00.000Z",
    email: "maria@example.com",
    emailSent: true,
  },
};

describe("fluxo", () => {
  beforeEach(() => {
    delete window.dataLayer;
    window.history.replaceState(
      null,
      "",
      "/agendar?tipo=avaliacao-auditiva&modelo=trust&utm_source=google",
    );
  });
  afterEach(() => {
    delete window.dataLayer;
    window.history.replaceState(null, "", "/");
  });

  it("a booking tracks booking_completed and form_submitted with the path type model and utms", async () => {
    const user = userEvent.setup();
    submitBooking.mockResolvedValueOnce(AGENDADO);
    montar();
    await ateDados(user);
    await preencher(user);
    // Antes do envio, nada.
    expect(conversoes()).toEqual([]);
    await user.click(screen.getByRole("button", { name: "Confirmar agendamento" }));
    await screen.findByRole("heading", { level: 2, name: "Agendamento confirmado" });

    const comum = {
      path: "/agendar",
      tipo: "avaliacao-auditiva",
      model: "trust",
      utm_source: "google",
    };
    // Uma vez cada, sem nome, WhatsApp nem e-mail.
    expect(conversoes()).toEqual([
      { event: "booking_completed", ...comum },
      { event: "form_submitted", form: "agendamento", ...comum },
    ]);
    expect(JSON.stringify(conversoes())).not.toMatch(/Maria|67999991234|maria@example\.com/);
  });

  it("a failed booking tracks nothing", async () => {
    const user = userEvent.setup();
    submitBooking
      .mockResolvedValueOnce({ status: "invalid", errors: { email: "Informe um e-mail válido." } })
      .mockResolvedValueOnce({ status: "error", message: "Não conseguimos concluir agora." })
      .mockResolvedValueOnce({ status: "rate_limited", message: "Muitas tentativas." })
      .mockResolvedValueOnce({ status: "taken", message: "Este horário acabou.", days: NOVOS });
    montar();
    await ateDados(user);
    await preencher(user);
    const confirmar = () => screen.getByRole("button", { name: "Confirmar agendamento" });
    await user.click(confirmar());
    await screen.findByText(/Informe um e-mail válido/);
    await user.click(confirmar());
    await screen.findByText("Não conseguimos concluir agora.");
    await user.click(confirmar());
    await screen.findByText("Muitas tentativas.");
    await user.click(confirmar());
    await waitFor(() => expect(atual()).toBe(3));
    expect(submitBooking).toHaveBeenCalledTimes(4);
    expect(conversoes()).toEqual([]);
  });
});
