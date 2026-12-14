import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import type { FreeDay } from "@/lib/booking/slots";
import { type CargaHorarios, HorarioStep } from "./horario-step";

const WHATSAPP = "https://wa.me/5567991272015?text=Ol%C3%A1";

// Terça 14 e quarta 15 de janeiro de 2031; 13:00 UTC é 09:00 em Campo Grande.
const DIAS: FreeDay[] = [
  { date: "2031-01-14", times: ["2031-01-14T13:00:00.000Z", "2031-01-14T14:00:00.000Z"] },
  { date: "2031-01-15", times: ["2031-01-15T18:30:00.000Z"] },
];

function Controlado({
  carga,
  onTentarDeNovo = () => {},
}: {
  carga: CargaHorarios;
  onTentarDeNovo?: () => void;
}) {
  const [dia, setDia] = useState<string | null>(null);
  const [horario, setHorario] = useState<string | null>(null);
  return (
    <>
      <HorarioStep
        carga={carga}
        dia={dia}
        horario={horario}
        onDia={setDia}
        onHorario={setHorario}
        onTentarDeNovo={onTentarDeNovo}
        whatsappHref={WHATSAPP}
      />
      <output data-testid="escolha">{horario ?? ""}</output>
    </>
  );
}

describe("time step", () => {
  it("shows the free days with weekday and day and the first day's times in campo grande", () => {
    render(<Controlado carga={{ status: "pronto", days: DIAS }} />);
    expect(screen.getByRole("heading", { level: 2, name: "Dia e horário" })).toBeInTheDocument();
    const dias = within(screen.getByRole("group", { name: "Dias com horário livre" })).getAllByRole(
      "button",
    );
    expect(dias.map((b) => b.textContent)).toEqual(["TER 14", "QUA 15"]);
    expect(dias[0]).toHaveAccessibleName("ter 14, terça-feira, 14 de janeiro");
    expect(dias[0]).toHaveAttribute("aria-pressed", "true");
    const horarios = within(
      screen.getByRole("group", { name: "Horários de terça-feira, 14 de janeiro" }),
    ).getAllByRole("button");
    expect(horarios.map((b) => b.textContent)).toEqual(["09:00", "10:00"]);
  });

  it("picking a day shows its times and picking a time selects that instant", async () => {
    const user = userEvent.setup();
    render(<Controlado carga={{ status: "pronto", days: DIAS }} />);
    await user.click(screen.getByRole("button", { name: "qua 15, quarta-feira, 15 de janeiro" }));
    const grupo = screen.getByRole("group", { name: "Horários de quarta-feira, 15 de janeiro" });
    const [hora] = within(grupo).getAllByRole("button");
    expect(hora).toHaveTextContent("14:30");
    await user.click(hora as HTMLElement);
    expect(hora).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByTestId("escolha")).toHaveTextContent("2031-01-15T18:30:00.000Z");
  });

  it("says there is no free time with the whatsapp link", () => {
    render(<Controlado carga={{ status: "pronto", days: [] }} />);
    expect(
      screen.getByText(
        "No momento não há horários livres para este atendimento. Fale com a clínica pelo WhatsApp.",
      ),
    ).toBeInTheDocument();
    expect(screen.getByRole("link", { name: "Falar no WhatsApp" })).toHaveAttribute(
      "href",
      WHATSAPP,
    );
    expect(screen.queryByRole("group")).toBeNull();
  });

  it("shows the load error with tentar de novo and the whatsapp link", async () => {
    const user = userEvent.setup();
    const onTentarDeNovo = vi.fn();
    render(<Controlado carga={{ status: "erro" }} onTentarDeNovo={onTentarDeNovo} />);
    expect(screen.getByRole("alert")).toHaveTextContent(
      "Não conseguimos carregar os horários agora. Tente de novo ou fale com a clínica pelo WhatsApp.",
    );
    expect(screen.getByRole("link", { name: "Falar no WhatsApp" })).toHaveAttribute(
      "href",
      WHATSAPP,
    );
    await user.click(screen.getByRole("button", { name: "Tentar de novo" }));
    expect(onTentarDeNovo).toHaveBeenCalledOnce();
    expect(screen.queryByText(/não há horários livres/)).toBeNull();
  });

  it("shows only the first days when asked", () => {
    render(
      <HorarioStep
        carga={{ status: "pronto", days: DIAS }}
        dia={null}
        horario={null}
        onDia={() => {}}
        onHorario={() => {}}
        onTentarDeNovo={() => {}}
        whatsappHref={WHATSAPP}
        maxDias={1}
        aviso="Este horário acabou de ser reservado. Escolha outro, por favor."
      />,
    );
    expect(
      within(screen.getByRole("group", { name: "Dias com horário livre" })).getAllByRole("button"),
    ).toHaveLength(1);
    expect(screen.getByRole("alert")).toHaveTextContent("Este horário acabou de ser reservado.");
  });
});
