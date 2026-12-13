import { render, screen } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { CheckboxField, SelectField, TextField } from "./field";

describe("field", () => {
  it("text field has its label and no error state when valid", () => {
    render(<TextField label="Nome" name="name" autoComplete="name" />);
    const input = screen.getByRole("textbox", { name: "Nome" });
    expect(input).toHaveAttribute("name", "name");
    expect(input).not.toHaveAttribute("aria-invalid");
    expect(input).not.toHaveAttribute("aria-describedby");
    expect(screen.queryByRole("alert")).toBeNull();
  });

  it("text field announces the error and links it to the input", () => {
    render(<TextField label="WhatsApp" name="whatsapp" type="tel" error="Informe o WhatsApp." />);
    const input = screen.getByRole("textbox", { name: "WhatsApp" });
    expect(input).toHaveAttribute("aria-invalid", "true");
    const alert = screen.getByRole("alert");
    expect(alert).toHaveTextContent("Atenção: Informe o WhatsApp.");
    expect(input).toHaveAttribute("aria-describedby", alert.id);
    expect(input).toHaveAccessibleDescription("Atenção: Informe o WhatsApp.");
  });

  it("select field labels its options and links the error", () => {
    render(
      <SelectField
        label="Aparelho de interesse"
        name="model_id"
        defaultValue="b"
        options={[
          { value: "a", label: "Beltone Envision" },
          { value: "b", label: "Beltone Serene" },
        ]}
        error="Escolha um aparelho."
      />,
    );
    const select = screen.getByRole("combobox", { name: "Aparelho de interesse" });
    expect(select).toHaveValue("b");
    expect(select).toHaveAttribute("aria-invalid", "true");
    expect(select).toHaveAccessibleDescription("Atenção: Escolha um aparelho.");
  });

  it("checkbox field labels the box, keeps a link in the label and links the error", () => {
    render(
      <CheckboxField
        name="consent"
        label={
          <>
            Li e aceito a <a href="/privacidade">política de privacidade</a>
          </>
        }
        error="Para enviar, aceite a política de privacidade."
      />,
    );
    const box = screen.getByRole("checkbox", { name: "Li e aceito a política de privacidade" });
    expect(box).toHaveAttribute("aria-invalid", "true");
    expect(box).toHaveAccessibleDescription(
      "Atenção: Para enviar, aceite a política de privacidade.",
    );
    expect(screen.getByRole("link", { name: "política de privacidade" })).toHaveAttribute(
      "href",
      "/privacidade",
    );
  });
});
