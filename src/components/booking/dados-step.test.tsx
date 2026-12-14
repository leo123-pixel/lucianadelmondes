import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it } from "vitest";
import type { BookingFieldErrors, PatientInput } from "@/lib/booking/validate";
import { DadosStep } from "./dados-step";

const VAZIO: PatientInput = { name: "", whatsapp: "", email: "", consent: false };

function Controlado({
  inicial = VAZIO,
  erros,
}: {
  inicial?: PatientInput;
  erros?: BookingFieldErrors;
}) {
  const [valores, setValores] = useState(inicial);
  return (
    <form aria-label="dados">
      <DadosStep valores={valores} onMudar={setValores} erros={erros} />
    </form>
  );
}

describe("patient data step", () => {
  it("asks name whatsapp email and consent linking privacidade", () => {
    render(<Controlado />);
    expect(screen.getByRole("heading", { level: 2, name: "Seus dados" })).toBeInTheDocument();
    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveAttribute("name", "name");
    expect(screen.getByRole("textbox", { name: "WhatsApp" })).toHaveAttribute("type", "tel");
    expect(screen.getByRole("textbox", { name: "E-mail" })).toHaveAttribute("type", "email");
    const aceite = screen.getByRole("checkbox", { name: "Li e aceito a Política de privacidade" });
    expect(aceite).not.toBeChecked();
    expect(screen.getByRole("link", { name: "Política de privacidade" })).toHaveAttribute(
      "href",
      "/privacidade",
    );
  });

  it("keeps the honeypot out of reach", () => {
    render(<Controlado />);
    const armadilha = document.querySelector('input[name="website"]');
    expect(armadilha).toHaveAttribute("tabindex", "-1");
    expect(armadilha?.closest('[aria-hidden="true"]')).not.toBeNull();
  });

  it("shows each error next to its field", () => {
    render(
      <Controlado
        erros={{
          name: "Informe seu nome.",
          email: "Informe um e-mail válido, para receber a confirmação.",
          consent: "Para agendar, aceite a política de privacidade.",
        }}
      />,
    );
    const nome = screen.getByRole("textbox", { name: "Nome" });
    expect(nome).toHaveAttribute("aria-invalid", "true");
    expect(nome).toHaveAccessibleDescription("Atenção: Informe seu nome.");
    expect(screen.getByRole("textbox", { name: "E-mail" })).toHaveAccessibleDescription(
      "Atenção: Informe um e-mail válido, para receber a confirmação.",
    );
    expect(screen.getByRole("checkbox")).toHaveAccessibleDescription(
      "Atenção: Para agendar, aceite a política de privacidade.",
    );
    expect(screen.getByRole("textbox", { name: "WhatsApp" })).not.toHaveAttribute("aria-invalid");
  });

  it("keeps the typed values and sends them in the form", async () => {
    const user = userEvent.setup();
    render(
      <Controlado
        inicial={{ name: "Maria", whatsapp: "67999991234", email: "maria@exemplo", consent: true }}
      />,
    );
    expect(screen.getByRole("textbox", { name: "Nome" })).toHaveValue("Maria");
    expect(screen.getByRole("checkbox")).toBeChecked();
    await user.type(screen.getByRole("textbox", { name: "E-mail" }), ".com");
    const dados = new FormData(screen.getByRole("form", { name: "dados" }) as HTMLFormElement);
    expect(dados.get("name")).toBe("Maria");
    expect(dados.get("whatsapp")).toBe("67999991234");
    expect(dados.get("email")).toBe("maria@exemplo.com");
    expect(dados.get("consent")).toBe("on");
  });
});
