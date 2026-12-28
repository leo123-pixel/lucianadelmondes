import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Agenda from "@/app/admin/(painel)/agenda/page";
import Leads from "@/app/admin/(painel)/leads/page";
import Vitrine from "@/app/admin/(painel)/vitrine/page";
import { MenuAdmin } from "./menu-admin";

let pathname = "/admin/agenda";
vi.mock("next/navigation", () => ({ usePathname: () => pathname }));
vi.mock("server-only", () => ({}));
vi.mock("@/lib/supabase/server", () => ({ createClient: vi.fn() }));
// As seções leem o banco (E8, E9); aqui só o título de cada uma importa.
vi.mock("@/lib/admin/equipe", () => ({
  exigirEquipe: async () => ({ userId: "u1", nome: "Luciana", papel: "admin" }),
}));
vi.mock("@/lib/admin/leads/leitura", () => ({
  listarLeads: async () => ({ linhas: [], total: 0, pagina: 1 }),
  contarNovosDaSemana: async () => 0,
}));
vi.mock("@/lib/admin/vitrine/leitura", () => ({ listarModelos: async () => [] }));
vi.mock("@/lib/admin/agenda/acoes", () => ({ mudarStatusAction: vi.fn() }));
vi.mock("@/lib/admin/agenda/leitura", () => ({
  POR_PAGINA: 50,
  listarAgendamentos: async () => ({ linhas: [], total: 0, pagina: 1 }),
}));

const menuLateral = () => screen.getByRole("navigation", { name: "Painel" });

describe("MenuAdmin", () => {
  beforeEach(() => {
    pathname = "/admin/agenda";
  });

  it("shows only agenda vitrine and leads and marks the current one", () => {
    pathname = "/admin/vitrine";
    render(<MenuAdmin nome="Luciana" acaoSair={vi.fn()} />);

    const links = within(menuLateral()).getAllByRole("link");
    expect(links.map((l) => [l.textContent, l.getAttribute("href")])).toEqual([
      ["Agenda", "/admin/agenda"],
      ["Vitrine", "/admin/vitrine"],
      ["Leads", "/admin/leads"],
    ]);
    const atual = within(menuLateral()).getByRole("link", { name: "Vitrine" });
    expect(atual).toHaveAttribute("aria-current", "page");
    expect(within(menuLateral()).getByRole("link", { name: "Agenda" })).not.toHaveAttribute(
      "aria-current",
    );
    expect(within(menuLateral()).getByRole("link", { name: "Leads" })).not.toHaveAttribute(
      "aria-current",
    );
    // Nada de Início, Blog, Depoimentos, Pacientes nem Configurações (AD-043, 5).
    for (const fora of ["Início", "Blog", "Depoimentos", "Pacientes", "Configurações"]) {
      expect(screen.queryByRole("link", { name: fora })).toBeNull();
    }
    // A logo oficial e "PAINEL" no topo.
    expect(screen.getAllByAltText("Plenitude Centro Auditivo").length).toBeGreaterThan(0);
    expect(screen.getAllByText("Painel").length).toBeGreaterThan(0);
  });

  it("shows the initial the name and sair", async () => {
    const user = userEvent.setup();
    const acaoSair = vi.fn();
    const { container } = render(<MenuAdmin nome="luciana Delmondes" acaoSair={acaoSair} />);

    const lateral = container.querySelector("[data-menu-lateral]") as HTMLElement;
    const pessoa = lateral.querySelector("[data-pessoa]") as HTMLElement;
    expect(within(pessoa).getByText("luciana Delmondes")).toBeInTheDocument();
    expect(pessoa.querySelector("[data-inicial]")).toHaveTextContent(/^L$/);
    const sair = within(pessoa).getByRole("button", { name: "Sair" });
    // "Sair" é um formulário comum: funciona sem JavaScript.
    expect(sair.closest("form")).not.toBeNull();
    expect(sair).toHaveAttribute("type", "submit");
    // O bloco da pessoa vem depois dos itens, embaixo do menu.
    const nav = within(lateral).getByRole("navigation", { name: "Painel" });
    expect(nav.compareDocumentPosition(pessoa) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();

    await user.click(sair);
    expect(acaoSair).toHaveBeenCalledTimes(1);
  });

  it("below 1024 px opens and closes the menu and returns the focus", async () => {
    const user = userEvent.setup();
    render(
      <>
        <MenuAdmin nome="Luciana" acaoSair={vi.fn()} />
        <a href="/depois">depois</a>
      </>,
    );

    const botao = screen.getByRole("button", { name: "Menu" });
    expect(botao).toHaveAttribute("aria-expanded", "false");
    expect(screen.queryByRole("dialog")).toBeNull();

    // Abre por cima da página; "Fechar" fecha e o foco volta ao botão.
    await user.click(botao);
    let menu = screen.getByRole("dialog", { name: "Menu" });
    expect(menu).toHaveAttribute("aria-modal", "true");
    expect(botao).toHaveAttribute("aria-expanded", "true");
    expect(botao).toHaveAccessibleName("Fechar");
    expect(
      within(menu)
        .getAllByRole("link")
        .map((l) => l.textContent),
    ).toEqual(["Agenda", "Vitrine", "Leads"]);
    expect(within(menu).getByRole("button", { name: "Sair" })).toBeInTheDocument();
    expect(within(menu).getByRole("link", { name: "Agenda" })).toHaveFocus();
    await user.click(botao);
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(botao).toHaveAccessibleName("Menu");
    expect(botao).toHaveFocus();

    // Esc fecha e o foco volta ao botão.
    await user.click(botao);
    expect(screen.getByRole("dialog", { name: "Menu" })).toBeInTheDocument();
    await user.keyboard("{Escape}");
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(botao).toHaveFocus();

    // O foco fica no menu aberto: do último alvo volta ao botão, nunca à página atrás.
    await user.click(botao);
    menu = screen.getByRole("dialog", { name: "Menu" });
    within(menu).getByRole("button", { name: "Sair" }).focus();
    await user.tab();
    expect(botao).toHaveFocus();
    expect(screen.getByRole("link", { name: "depois" })).not.toHaveFocus();

    // Escolher um item fecha e devolve o foco ao botão.
    await user.click(within(menu).getByRole("link", { name: "Leads" }));
    expect(screen.queryByRole("dialog")).toBeNull();
    expect(botao).toHaveFocus();
  });
});

describe("o cartão da disponibilidade", () => {
  const mostrar = (caminho: string) => {
    pathname = caminho;
    return render(
      <MenuAdmin
        nome="Luciana Delmondes"
        acaoSair={vi.fn()}
        disponibilidade={<a href="#regras">Editar regras</a>}
      />,
    );
  };

  it("shows in both menus only on the agenda and the pages under it", () => {
    for (const [caminho, vezes] of [
      ["/admin/agenda", 2],
      ["/admin/agenda/bloqueios", 2],
      ["/admin/leads", 0],
    ] as const) {
      const { unmount } = mostrar(caminho);
      expect(screen.queryAllByText("Editar regras"), caminho).toHaveLength(vezes);
      unmount();
    }
  });

  it("closes the mobile menu when its link is chosen", async () => {
    mostrar("/admin/agenda");
    await userEvent.click(screen.getByRole("button", { name: "Menu" }));
    const dialogo = screen.getByRole("dialog", { name: "Menu" });
    await userEvent.click(within(dialogo).getByText("Editar regras"));
    expect(screen.getByRole("button", { name: "Menu" })).toHaveAttribute("aria-expanded", "false");
  });
});

describe("secoes admin", () => {
  it("each section has its h1", async () => {
    for (const [pagina, titulo] of [
      [await Agenda({ searchParams: Promise.resolve({}) }), "Agenda"],
      [await Vitrine(), "Vitrine"],
      [await Leads({ searchParams: Promise.resolve({}) }), "Leads"],
    ] as const) {
      const { unmount } = render(pagina);
      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(titulo);
      unmount();
    }
  });
});
