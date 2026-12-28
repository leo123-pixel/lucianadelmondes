import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import type { LeadState } from "@/lib/leads/create-lead";
import { LEAD_MESSAGES, validateLead } from "@/lib/leads/validate";
import { LeadForm } from "./lead-form";

const submitLead = vi.fn<(prev: LeadState, formData: FormData) => Promise<LeadState>>();
vi.mock("@/lib/leads/actions", () => ({
  submitLead: (prev: LeadState, formData: FormData) => submitLead(prev, formData),
}));

const SERENE = "6f1c2d3e-4b5a-4c6d-8e7f-001122334455";
const modelos = [
  {
    id: "1a1c2d3e-4b5a-4c6d-8e7f-001122334455",
    name: "Beltone Envision",
    slug: "beltone-envision",
  },
  { id: SERENE, name: "Beltone Serene", slug: "beltone-serene" },
];

beforeEach(() => {
  submitLead.mockReset();
});

describe("lead form", () => {
  it("asks only for name whatsapp model and consent", () => {
    const { container } = render(
      <LeadForm modelos={modelos} source="vitrine" pagePath="/aparelhos-auditivos" />,
    );
    // O que o visitante vê e preenche: os quatro campos e o botão.
    expect(screen.getByRole("textbox", { name: "Nome" })).toBeVisible();
    expect(screen.getByRole("textbox", { name: "WhatsApp" })).toHaveAttribute("type", "tel");
    expect(screen.getByRole("combobox", { name: "Aparelho de interesse" })).toBeVisible();
    expect(
      screen.getByRole("checkbox", { name: "Li e aceito a política de privacidade" }),
    ).not.toBeChecked();
    expect(screen.getByRole("link", { name: "política de privacidade" })).toHaveAttribute(
      "href",
      "/privacidade",
    );
    expect(screen.getAllByRole("textbox")).toHaveLength(2);
    expect(screen.getAllByRole("checkbox")).toHaveLength(1);
    expect(screen.getAllByRole("combobox")).toHaveLength(1);
    // Os outros campos do formulário são ocultos ou a armadilha, fora da leitura de tela.
    const named = [...container.querySelectorAll<HTMLInputElement>("[name]")].map((el) => el.name);
    expect(named).toEqual([
      "name",
      "whatsapp",
      "model_id",
      "consent",
      "website",
      "source",
      "page_path",
    ]);
    const trap = container.querySelector('[name="website"]');
    expect(trap?.closest("[aria-hidden='true']")).not.toBeNull();
    expect(trap).toHaveAttribute("tabindex", "-1");
  });

  it("comes filled with the page model", () => {
    render(
      <LeadForm
        modelos={modelos}
        modeloId={SERENE}
        source="vitrine_modelo"
        pagePath="/aparelhos-auditivos/beltone-serene"
      />,
    );
    const select = screen.getByRole("combobox", { name: "Aparelho de interesse" });
    expect(select).toHaveValue(SERENE);
    expect(select).toHaveDisplayValue("Beltone Serene");
  });

  it("without a page model starts on ainda nao sei with every model to choose", () => {
    render(<LeadForm modelos={modelos} source="lp_aparelhos" pagePath="/lp/aparelhos-auditivos" />);
    const select = screen.getByRole("combobox", { name: "Aparelho de interesse" });
    expect(select).toHaveDisplayValue("Ainda não sei");
    expect([...select.querySelectorAll("option")].map((o) => o.textContent)).toEqual([
      "Ainda não sei",
      "Beltone Envision",
      "Beltone Serene",
    ]);
  });

  it("sends the hidden source path and utm fields", async () => {
    submitLead.mockResolvedValue({
      status: "success",
      message: "Recebemos seu contato. A Plenitude vai falar com você pelo WhatsApp.",
    });
    render(
      <LeadForm
        modelos={modelos}
        modeloId={SERENE}
        source="vitrine_modelo"
        pagePath="/aparelhos-auditivos/beltone-serene"
        utm={{ utm_source: "google", utm_campaign: "aparelhos" }}
      />,
    );
    fireEvent.change(screen.getByRole("textbox", { name: "Nome" }), { target: { value: "Maria" } });
    fireEvent.click(screen.getByRole("button", { name: /Quero conhecer este aparelho/ }));
    await waitFor(() => expect(submitLead).toHaveBeenCalledOnce());
    const data = submitLead.mock.calls[0]![1];
    expect(Object.fromEntries(data)).toEqual({
      name: "Maria",
      whatsapp: "",
      model_id: SERENE,
      website: "",
      source: "vitrine_modelo",
      page_path: "/aparelhos-auditivos/beltone-serene",
      utm_source: "google",
      utm_campaign: "aparelhos",
    });
    expect(
      await screen.findByText(
        "Recebemos seu contato. A Plenitude vai falar com você pelo WhatsApp.",
      ),
    ).toHaveAttribute("role", "status");
    expect(screen.queryByRole("textbox")).toBeNull();
  });

  it("shows the field errors and keeps what was typed", async () => {
    submitLead.mockResolvedValue({
      status: "invalid",
      errors: { consent: "Para enviar, aceite a política de privacidade." },
      values: { name: "Maria", whatsapp: "67999991234", modelId: SERENE, consent: false },
    });
    render(<LeadForm modelos={modelos} source="vitrine" pagePath="/aparelhos-auditivos" />);
    fireEvent.click(screen.getByRole("button", { name: /Quero conhecer este aparelho/ }));
    // O formulário remonta com o que voltou: busca o campo de novo a cada tentativa.
    await waitFor(() =>
      expect(
        screen.getByRole("checkbox", { name: /política de privacidade/ }),
      ).toHaveAccessibleDescription("Atenção: Para enviar, aceite a política de privacidade."),
    );
    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveValue("Maria");
    expect(screen.getByRole("textbox", { name: "WhatsApp" })).toHaveValue("67999991234");
    expect(screen.getByRole("combobox", { name: "Aparelho de interesse" })).toHaveValue(SERENE);
  });

  it("shows the name and whatsapp errors next to each field and keeps what was typed", async () => {
    // O estado vem da validação de verdade: o formulário mostra o que ela devolve.
    submitLead.mockImplementation(async (_prev, formData) => {
      const name = String(formData.get("name") ?? "");
      const whatsapp = String(formData.get("whatsapp") ?? "");
      const result = validateLead({ name, whatsapp, consent: true });
      if (result.ok) throw new Error("a validação deveria recusar");
      return {
        status: "invalid",
        errors: result.errors,
        values: { name, whatsapp, modelId: "", consent: true },
      };
    });
    render(<LeadForm modelos={modelos} source="vitrine" pagePath="/aparelhos-auditivos" />);
    fireEvent.change(screen.getByRole("textbox", { name: "Nome" }), { target: { value: "M" } });
    fireEvent.change(screen.getByRole("textbox", { name: "WhatsApp" }), {
      target: { value: "(20) 99999-1234" },
    });
    fireEvent.click(screen.getByRole("button", { name: /Quero conhecer este aparelho/ }));
    await waitFor(() =>
      expect(screen.getByRole("textbox", { name: "Nome" })).toHaveAccessibleDescription(
        `Atenção: ${LEAD_MESSAGES.name}`,
      ),
    );
    const whatsapp = screen.getByRole("textbox", { name: "WhatsApp" });
    expect(whatsapp).toHaveAccessibleDescription(`Atenção: ${LEAD_MESSAGES.whatsapp}`);
    expect(whatsapp).toHaveAttribute("aria-invalid", "true");
    expect(whatsapp).toHaveValue("(20) 99999-1234");
    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveValue("M");
    expect(screen.queryByRole("status")).toBeNull();
  });

  it("shows the send error and keeps what was typed", async () => {
    submitLead.mockResolvedValue({
      status: "error",
      message: "Não conseguimos enviar agora. Tente de novo ou fale conosco pelo WhatsApp.",
      values: { name: "Maria", whatsapp: "67999991234", modelId: "", consent: true },
    });
    render(<LeadForm modelos={modelos} source="vitrine" pagePath="/aparelhos-auditivos" />);
    fireEvent.click(screen.getByRole("button", { name: /Quero conhecer este aparelho/ }));
    expect(await screen.findByRole("alert")).toHaveTextContent(
      "Não conseguimos enviar agora. Tente de novo ou fale conosco pelo WhatsApp.",
    );
    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveValue("Maria");
    expect(screen.getByRole("checkbox", { name: /política de privacidade/ })).toBeChecked();
  });
});

describe("lead form", () => {
  const conversoes = () =>
    (window.dataLayer ?? []).filter((x) => "event" in x && typeof x.event === "string");

  beforeEach(() => {
    delete window.dataLayer;
    window.history.replaceState(
      null,
      "",
      "/aparelhos-auditivos?utm_source=meta&utm_campaign=aparelhos",
    );
  });
  afterEach(() => {
    delete window.dataLayer;
    window.history.replaceState(null, "", "/");
  });

  it("a lead tracks hearing_aid_lead and form_submitted with the path model and utms", async () => {
    submitLead.mockResolvedValue({
      status: "success",
      message: "Recebemos seu contato. A Plenitude vai falar com você pelo WhatsApp.",
    });
    render(
      <LeadForm
        modelos={modelos}
        source="vitrine"
        pagePath="/aparelhos-auditivos"
        utm={{ utm_source: "meta", utm_campaign: "aparelhos" }}
      />,
    );
    fireEvent.change(screen.getByRole("textbox", { name: "Nome" }), {
      target: { value: "Maria" },
    });
    fireEvent.change(screen.getByRole("textbox", { name: "WhatsApp" }), {
      target: { value: "67999991234" },
    });
    // A pessoa escolhe o aparelho na lista.
    fireEvent.change(screen.getByRole("combobox", { name: "Aparelho de interesse" }), {
      target: { value: SERENE },
    });
    expect(conversoes()).toEqual([]);
    fireEvent.click(screen.getByRole("button", { name: /Quero conhecer este aparelho/ }));
    await screen.findByRole("status");

    const comum = {
      path: "/aparelhos-auditivos",
      // Sempre o slug, o mesmo valor do agendamento (F7).
      model: "beltone-serene",
      utm_source: "meta",
      utm_campaign: "aparelhos",
    };
    await waitFor(() =>
      expect(conversoes()).toEqual([
        { event: "hearing_aid_lead", ...comum },
        { event: "form_submitted", form: "aparelho", ...comum },
      ]),
    );
    expect(JSON.stringify(conversoes())).not.toMatch(/Maria|67999991234/);
  });

  it("a failed lead tracks nothing", async () => {
    submitLead
      .mockResolvedValueOnce({
        status: "invalid",
        errors: { consent: "Para enviar, aceite a política de privacidade." },
        values: { name: "Maria", whatsapp: "67999991234", modelId: SERENE, consent: false },
      })
      .mockResolvedValueOnce({
        status: "error",
        message: "Não conseguimos enviar agora.",
        values: { name: "Maria", whatsapp: "67999991234", modelId: SERENE, consent: true },
      })
      .mockResolvedValueOnce({
        status: "rate_limited",
        message: "Muitos envios.",
        values: { name: "Maria", whatsapp: "67999991234", modelId: SERENE, consent: true },
      });
    render(<LeadForm modelos={modelos} source="vitrine" pagePath="/aparelhos-auditivos" />);
    fireEvent.click(screen.getByRole("button", { name: /Quero conhecer este aparelho/ }));
    await waitFor(() => expect(submitLead).toHaveBeenCalledTimes(1));
    // A resposta chegou quando o erro aparece; antes disso, o clique seguinte se perde.
    await screen.findByText("Para enviar, aceite a política de privacidade.");
    fireEvent.click(screen.getByRole("button", { name: /Quero conhecer este aparelho/ }));
    expect(await screen.findByText("Não conseguimos enviar agora.")).toBeInTheDocument();
    fireEvent.click(screen.getByRole("button", { name: /Quero conhecer este aparelho/ }));
    expect(await screen.findByText("Muitos envios.")).toBeInTheDocument();
    expect(submitLead).toHaveBeenCalledTimes(3);
    expect(conversoes()).toEqual([]);
  });
});
