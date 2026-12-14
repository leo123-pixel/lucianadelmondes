import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import type { Modality } from "@/lib/booking/book";
import { ModalidadeStep } from "./modalidade-step";

const ENDERECO = "Rua da Paz, 468, Jardim dos Estados, Campo Grande/MS";

function Controlado({
  onVoltar = () => {},
  onContinuar = () => {},
}: {
  onVoltar?: () => void;
  onContinuar?: () => void;
}) {
  const [escolhida, setEscolhida] = useState<Modality | null>(null);
  return (
    <ModalidadeStep
      endereco={ENDERECO}
      escolhida={escolhida}
      onEscolher={setEscolhida}
      onVoltar={onVoltar}
      onContinuar={onContinuar}
    />
  );
}

describe("modality step", () => {
  it("offers presencial with the address and teleconsulta by video", () => {
    render(<Controlado />);
    expect(
      screen.getByRole("heading", { level: 2, name: "Como prefere ser atendido?" }),
    ).toBeInTheDocument();
    expect(
      screen.getByRole("radiogroup", { name: "Como prefere ser atendido?" }),
    ).toBeInTheDocument();
    const [presencial, tele] = screen.getAllByRole("radio");
    expect(presencial).toHaveAttribute("value", "presencial");
    expect(presencial?.closest("label")).toHaveTextContent(`Presencial${ENDERECO}`);
    expect(tele).toHaveAttribute("value", "teleconsulta");
    expect(tele?.closest("label")).toHaveTextContent("TeleconsultaPor vídeo, de onde você estiver");
  });

  it("picks a modality by keyboard and continues", async () => {
    const user = userEvent.setup();
    const onContinuar = vi.fn();
    render(<Controlado onContinuar={onContinuar} />);
    await user.tab();
    await user.keyboard("{ArrowDown}");
    expect(screen.getByRole("radio", { name: /Teleconsulta/ })).toBeChecked();
    await user.click(screen.getByRole("button", { name: "Continuar" }));
    expect(onContinuar).toHaveBeenCalledOnce();
  });

  it("asks for a modality when continuing without one", async () => {
    const user = userEvent.setup();
    const onContinuar = vi.fn();
    render(<Controlado onContinuar={onContinuar} />);
    await user.click(screen.getByRole("button", { name: "Continuar" }));
    expect(onContinuar).not.toHaveBeenCalled();
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Escolha como prefere ser atendido para continuar.",
    );
  });

  it("voltar goes back", async () => {
    const user = userEvent.setup();
    const onVoltar = vi.fn();
    render(<Controlado onVoltar={onVoltar} />);
    await user.click(screen.getByRole("button", { name: "Voltar" }));
    expect(onVoltar).toHaveBeenCalledOnce();
  });
});
