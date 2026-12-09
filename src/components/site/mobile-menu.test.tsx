import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it } from "vitest";
import { MobileMenu } from "./mobile-menu";

const ITEMS = [
  { href: "/a-clinica", label: "A clínica" },
  { href: "/servicos", label: "Serviços" },
  { href: "/contato", label: "Contato" },
];
const CTA = { href: "/agendar", label: "Agendar avaliação" };

describe("mobile menu", () => {
  it("traps focus and closes on Escape", async () => {
    const user = userEvent.setup();
    render(
      <>
        <a href="/antes">antes</a>
        <MobileMenu items={ITEMS} cta={CTA} />
        <a href="/depois">depois</a>
      </>,
    );

    const toggle = screen.getByLabelText("Abrir menu");
    expect(screen.queryByRole("dialog")).toBeNull();

    await user.click(toggle);
    const dialog = screen.getByRole("dialog", { name: "Menu" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(toggle).toHaveAttribute("aria-expanded", "true");
    expect(toggle).toHaveAccessibleName("Fechar menu");
    expect(screen.getByRole("link", { name: "A clínica" })).toHaveFocus();

    // Tab percorre só o menu: dos links ao CTA e de volta ao botão, nunca a página atrás.
    await user.tab();
    expect(screen.getByRole("link", { name: "Serviços" })).toHaveFocus();
    await user.tab();
    await user.tab();
    expect(screen.getByRole("link", { name: "Agendar avaliação" })).toHaveFocus();
    await user.tab();
    expect(toggle).toHaveFocus();
    await user.tab({ shift: true });
    expect(screen.getByRole("link", { name: "Agendar avaliação" })).toHaveFocus();
    await user.tab();
    await user.tab({ shift: true });
    expect(screen.getByRole("link", { name: "Agendar avaliação" })).toHaveFocus();
    expect(screen.getByRole("link", { name: "depois" })).not.toHaveFocus();

    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(toggle).toHaveAttribute("aria-expanded", "false");
    expect(toggle).toHaveAccessibleName("Abrir menu");
    expect(toggle).toHaveFocus();
  });
});
