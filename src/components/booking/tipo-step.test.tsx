import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { type TipoOpcao, TipoStep } from "./tipo-step";

const TIPOS: TipoOpcao[] = [
  {
    slug: "avaliacao-auditiva",
    name: "Avaliação auditiva",
    description: "Conversa, exames e resultado explicado",
    durationMinutes: 40,
  },
  {
    slug: "adaptacao",
    name: "Adaptação de aparelho",
    description: "Seleção, ajuste e orientação de uso",
    durationMinutes: 60,
  },
  {
    slug: "retorno-e-ajuste",
    name: "Retorno e acompanhamento",
    description: "Para quem já é paciente",
    durationMinutes: 30,
  },
];

function Controlado({
  inicial = null,
  onContinuar,
}: {
  inicial?: string | null;
  onContinuar: () => void;
}) {
  const [escolhido, setEscolhido] = useState<string | null>(inicial);
  return (
    <TipoStep
      tipos={TIPOS}
      escolhido={escolhido}
      onEscolher={setEscolhido}
      onContinuar={onContinuar}
    />
  );
}

describe("type step", () => {
  it("lists the types in order with name description and duration", () => {
    render(<Controlado onContinuar={() => {}} />);
    expect(
      screen.getByRole("heading", { level: 2, name: "Qual atendimento?" }),
    ).toBeInTheDocument();
    const grupo = screen.getByRole("radiogroup", { name: "Qual atendimento?" });
    const opcoes = screen.getAllByRole("radio");
    expect(grupo).toContainElement(opcoes[0] ?? null);
    expect(opcoes.map((o) => o.getAttribute("value"))).toEqual([
      "avaliacao-auditiva",
      "adaptacao",
      "retorno-e-ajuste",
    ]);
    const primeiro = opcoes[0]?.closest("label");
    expect(primeiro).toHaveTextContent("Avaliação auditiva");
    expect(primeiro).toHaveTextContent("Conversa, exames e resultado explicado");
    expect(primeiro).toHaveTextContent("40 min");
    expect(opcoes[1]?.closest("label")).toHaveTextContent("60 min");
  });

  it("picks a type by keyboard and continues", async () => {
    const user = userEvent.setup();
    const onContinuar = vi.fn();
    render(<Controlado onContinuar={onContinuar} />);
    await user.tab();
    expect(screen.getAllByRole("radio")[0]).toHaveFocus();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("radio", { name: /Adaptação de aparelho/ })).toBeChecked();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("radio", { name: /Retorno e acompanhamento/ })).toBeChecked();
    await user.tab();
    expect(screen.getByRole("button", { name: "Continuar" })).toHaveFocus();
    await user.keyboard("{Enter}");
    expect(onContinuar).toHaveBeenCalledOnce();
  });

  it("asks for a type when continuing without one", async () => {
    const user = userEvent.setup();
    const onContinuar = vi.fn();
    render(<Controlado onContinuar={onContinuar} />);
    await user.click(screen.getByRole("button", { name: "Continuar" }));
    expect(onContinuar).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent("Escolha um atendimento para continuar.");
    await user.click(screen.getByRole("radio", { name: /Avaliação auditiva/ }));
    expect(screen.queryByRole("alert")).toBeNull();
    await user.click(screen.getByRole("button", { name: "Continuar" }));
    expect(onContinuar).toHaveBeenCalledOnce();
  });

  it("opens with the given type chosen", () => {
    render(<Controlado inicial="retorno-e-ajuste" onContinuar={() => {}} />);
    expect(screen.getByRole("radio", { name: /Retorno e acompanhamento/ })).toBeChecked();
  });
});
