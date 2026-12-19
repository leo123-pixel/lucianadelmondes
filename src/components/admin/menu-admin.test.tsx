import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Agenda from "@/app/admin/(painel)/agenda/page";
import Leads from "@/app/admin/(painel)/leads/page";
import Vitrine from "@/app/admin/(painel)/vitrine/page";
import { MenuAdmin } from "./menu-admin";

let pathname = "/admin/agenda";
vi.mock("next/navigation", () => ({ usePathname: () => pathname }));
// A Agenda (E8) lê o banco e liga as Server Actions: aqui, só o título importa.
vi.mock("next/server", () => ({ connection: async () => undefined }));
vi.mock("@/lib/admin/agenda/acoes", () => ({ alterarStatusAction: vi.fn() }));
vi.mock("@/lib/admin/agenda/leitura", () => ({
  lerAgenda: async () => ({
    linhas: [],
    temAnteriores: false,
    temProximos: false,
    atendimento: undefined,
    regras: null,
  }),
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

  it("shows the disponibilidade card only on agenda pages", async () => {
    const user = userEvent.setup();
    const regras = {
      faixas: [1, 2, 3, 4, 5].flatMap((weekday) => [
        { weekday, start_time: "08:00", end_time: "12:00" },
        { weekday, start_time: "13:30", end_time: "18:00" },
      ]),
      antecedencia: 12,
      reagendar: 24,
      intervalo: 30,
    };
    const cartao = (container: HTMLElement) =>
      container.querySelector("[data-menu-lateral] [data-resumo-disponibilidade]");

    for (const caminho of ["/admin/agenda", "/admin/agenda/disponibilidade"]) {
      pathname = caminho;
      const { container, unmount } = render(
        <MenuAdmin nome="Luciana" acaoSair={vi.fn()} disponibilidade={regras} />,
      );
      const card = cartao(container) as HTMLElement;
      expect(card, caminho).not.toBeNull();
      expect(within(card).getByRole("heading", { name: "Disponibilidade" })).toBeInTheDocument();
      expect(card).toHaveTextContent("Seg a sex · 08:00 às 18:00");
      expect(card).toHaveTextContent("Antecedência mínima 12 h");
      expect(within(card).getByRole("link", { name: /Editar regras/ })).toHaveAttribute(
        "href",
        "/admin/agenda/disponibilidade",
      );
      // O cartão vem depois dos itens do menu.
      const nav = within(container).getByRole("navigation", { name: "Painel" });
      expect(nav.compareDocumentPosition(card) & Node.DOCUMENT_POSITION_FOLLOWING).toBeTruthy();
      unmount();
    }

    for (const caminho of ["/admin/vitrine", "/admin/leads", "/admin/agendamentos"]) {
      pathname = caminho;
      const { container, unmount } = render(
        <MenuAdmin nome="Luciana" acaoSair={vi.fn()} disponibilidade={regras} />,
      );
      expect(cartao(container), caminho).toBeNull();
      expect(screen.queryByText("Disponibilidade")).toBeNull();
      unmount();
    }

    // Sem as regras lidas, a Agenda segue sem o cartão.
    pathname = "/admin/agenda";
    const semRegras = render(<MenuAdmin nome="Luciana" acaoSair={vi.fn()} />);
    expect(cartao(semRegras.container)).toBeNull();
    semRegras.unmount();

    // O menu do celular segue só com os três itens.
    render(<MenuAdmin nome="Luciana" acaoSair={vi.fn()} disponibilidade={regras} />);
    await user.click(screen.getByRole("button", { name: "Menu" }));
    expect(
      within(screen.getByRole("dialog", { name: "Menu" }))
        .getAllByRole("link")
        .map((l) => l.textContent),
    ).toEqual(["Agenda", "Vitrine", "Leads"]);
  });
});

describe("secoes admin", () => {
  it("each section has its h1", async () => {
    // A Agenda é um Server Component assíncrono (E8): renderiza o que ele devolve.
    const agenda = await Agenda({ params: Promise.resolve({}), searchParams: Promise.resolve({}) });
    for (const [pagina, titulo] of [
      [agenda, "Agenda"],
      [<Vitrine key="v" />, "Vitrine"],
      [<Leads key="l" />, "Leads"],
    ] as const) {
      const { unmount } = render(pagina);
      expect(screen.getByRole("heading", { level: 1 })).toHaveTextContent(titulo);
      unmount();
    }
  });
});
