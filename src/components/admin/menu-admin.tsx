"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { type KeyboardEvent, type ReactNode, useEffect, useRef, useState } from "react";
import { Logo } from "@/components/site/logo";
import { cx } from "@/lib/cx";

/** Itens da Etapa 1 (AD-043, 5): só o que existe. */
export const ITENS_DO_PAINEL = [
  { href: "/admin/agenda", rotulo: "Agenda", icone: "agenda" },
  { href: "/admin/vitrine", rotulo: "Vitrine", icone: "vitrine" },
  { href: "/admin/leads", rotulo: "Leads", icone: "leads" },
] as const;

type Icone = (typeof ITENS_DO_PAINEL)[number]["icone"];

const TRACOS = {
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.5,
  strokeLinecap: "round",
  strokeLinejoin: "round",
} as const;

/** Ícones de linha, como os da captura 11. */
function IconeDoItem({ icone }: { icone: Icone }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true" className="shrink-0">
      {icone === "agenda" && (
        <g {...TRACOS}>
          <rect x="3" y="4.5" width="18" height="16.5" rx="2" />
          <path d="M3 9.5h18M8 2.5v4M16 2.5v4" />
        </g>
      )}
      {icone === "vitrine" && (
        <g {...TRACOS}>
          <path d="M6 8.5a6.5 6.5 0 1 1 13 0c0 6-6 6-6 10a3.5 3.5 0 1 1-7 0" />
          <path d="M15 8.5a2.5 2.5 0 0 0-5 0v1a2 2 0 1 1 0 4" />
        </g>
      )}
      {icone === "leads" && (
        <g {...TRACOS}>
          <circle cx="9" cy="7.5" r="3.75" />
          <path d="M2.5 21v-1.5A5.5 5.5 0 0 1 8 14h2a5.5 5.5 0 0 1 5.5 5.5V21" />
          <path d="M16 3.6a3.75 3.75 0 0 1 0 7.8M18.5 14.2a5.5 5.5 0 0 1 3 4.9V21" />
        </g>
      )}
    </svg>
  );
}

const ehAtual = (caminho: string, href: string) =>
  caminho === href || caminho.startsWith(`${href}/`);

const FOCO =
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent-text)";

function Itens({ caminho, aoEscolher }: { caminho: string; aoEscolher?: () => void }) {
  return (
    <ul className="m-0 grid list-none gap-1.5 p-0">
      {ITENS_DO_PAINEL.map((item) => {
        const atual = ehAtual(caminho, item.href);
        return (
          <li key={item.href}>
            <Link
              href={item.href}
              aria-current={atual ? "page" : undefined}
              onClick={aoEscolher}
              data-atual={atual ? "" : undefined}
              className={cx(
                "flex min-h-12 items-center gap-[15px] rounded-[10px] px-[17px] font-ui text-[1.125rem] tracking-[0.04em] no-underline transition-colors duration-200",
                atual
                  ? "bg-[color-mix(in_srgb,var(--color-ouro)_14%,var(--color-grafite))] text-accent"
                  : "text-cinza-nevoa hover:text-off-white",
                FOCO,
              )}
            >
              <IconeDoItem icone={item.icone} />
              {item.rotulo}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

type AcaoSair = (formData: FormData) => void | Promise<void>;

/** Inicial e nome da pessoa e "Sair" (AU-06, AC 3): um formulário comum, sem JavaScript. */
function Pessoa({ nome, acaoSair }: { nome: string; acaoSair: AcaoSair }) {
  const inicial = nome.trim().charAt(0).toUpperCase();
  return (
    <div
      className="mx-[18px] flex items-center gap-3 border-t border-[color-mix(in_srgb,var(--color-cinza-nevoa)_12%,transparent)] pt-4 pb-6 pl-3"
      data-pessoa=""
    >
      <span
        aria-hidden="true"
        className="flex size-10 shrink-0 items-center justify-center rounded-full bg-grafite-medio font-body text-[1.375rem] leading-none text-accent"
        data-inicial=""
      >
        {inicial}
      </span>
      <div className="flex min-w-0 flex-col items-start">
        <span className="max-w-full truncate font-ui text-[1.125rem] text-cinza-nevoa">{nome}</span>
        <form action={acaoSair}>
          <button
            type="submit"
            className={cx(
              "inline-flex min-h-11 cursor-pointer items-center rounded-[10px] px-4 font-ui text-[1.125rem] text-cinza-nevoa hover:text-off-white",
              FOCO,
            )}
          >
            Sair
          </button>
        </form>
      </div>
    </div>
  );
}

/**
 * Logo oficial (variante do cabeçalho, na altura de 44 px para caber ao lado de "PAINEL").
 * `celular`: abaixo de 375 px, "PAINEL" fica só para o leitor de tela, para o botão caber.
 */
function Marca({ celular = false }: { celular?: boolean }) {
  return (
    <div className="flex items-center gap-3">
      <Logo link={false} className="[&_img]:h-[44px]" />
      <span
        className={cx(
          "font-display text-[1.125rem] tracking-[0.08em] text-off-white uppercase",
          celular && "max-[374px]:sr-only",
        )}
      >
        Painel
      </span>
    </div>
  );
}

const FOCAVEIS = 'a[href], button:not([disabled]), [tabindex]:not([tabindex="-1"])';

/**
 * Menu lateral do painel (AU-06): o desenho da captura 11 (grafite, logo oficial com
 * "PAINEL", itens com ícone, o item atual em ouro sobre fundo marcado, a pessoa e "Sair"
 * embaixo), só com Agenda, Vitrine e Leads. Abaixo de 1024 px, o botão "Menu" abre o mesmo
 * conteúdo por cima da página; fecha com "Fechar", Esc ou ao escolher um item, e o foco
 * volta ao botão. `disponibilidade` é o cartão da agenda (E8), pronto do servidor: aparece
 * só na Agenda e nas páginas abaixo dela.
 */
export function MenuAdmin({
  nome,
  acaoSair,
  disponibilidade,
}: {
  nome: string;
  acaoSair: AcaoSair;
  disponibilidade?: ReactNode;
}) {
  const caminho = usePathname() ?? "";
  const cartao = ehAtual(caminho, "/admin/agenda") ? disponibilidade : null;
  const [aberto, setAberto] = useState(false);
  const botaoRef = useRef<HTMLButtonElement>(null);
  const celularRef = useRef<HTMLDivElement>(null);
  const painelRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!aberto) return;
    painelRef.current?.querySelector<HTMLElement>("a[href]")?.focus();
    const raiz = document.documentElement;
    raiz.style.overflow = "hidden";
    return () => {
      raiz.style.overflow = "";
    };
  }, [aberto]);

  function fechar() {
    setAberto(false);
    botaoRef.current?.focus();
  }

  function aoTeclar(evento: KeyboardEvent<HTMLDivElement>) {
    if (!aberto) return;
    if (evento.key === "Escape") {
      evento.preventDefault();
      fechar();
      return;
    }
    if (evento.key !== "Tab" || !celularRef.current) return;
    // O foco fica entre o botão e o menu aberto, nunca na página atrás.
    const focaveis = [...celularRef.current.querySelectorAll<HTMLElement>(FOCAVEIS)].filter(
      (el) => !el.closest("[hidden]"),
    );
    const primeiro = focaveis[0];
    const ultimo = focaveis[focaveis.length - 1];
    if (!primeiro || !ultimo) return;
    if (evento.shiftKey && document.activeElement === primeiro) {
      evento.preventDefault();
      ultimo.focus();
    } else if (!evento.shiftKey && document.activeElement === ultimo) {
      evento.preventDefault();
      primeiro.focus();
    }
  }

  return (
    <>
      <aside
        data-surface="dark"
        data-menu-lateral=""
        className="hidden lg:sticky lg:top-0 lg:flex lg:h-dvh lg:w-[15.5625rem] lg:shrink-0 lg:flex-col lg:overflow-y-auto"
      >
        <div className="px-7 pt-7">
          <Marca />
        </div>
        <nav aria-label="Painel" className="mt-7 px-[18px]">
          <Itens caminho={caminho} />
        </nav>
        {cartao && <div className="mt-8 px-[18px]">{cartao}</div>}
        <div className="mt-auto pt-8">
          <Pessoa nome={nome} acaoSair={acaoSair} />
        </div>
      </aside>

      <div
        ref={celularRef}
        onKeyDown={aoTeclar}
        data-surface="dark"
        data-menu-celular=""
        className="sticky top-0 z-40 lg:hidden"
      >
        <div className="flex min-h-16 items-center justify-between gap-4 border-b border-[color-mix(in_srgb,var(--color-cinza-nevoa)_12%,transparent)] px-gutter py-2.5">
          <Marca celular />
          <button
            ref={botaoRef}
            type="button"
            aria-expanded={aberto}
            aria-controls="menu-do-painel"
            onClick={() => (aberto ? fechar() : setAberto(true))}
            className={cx(
              "inline-flex min-h-11 cursor-pointer items-center gap-2 rounded-pill border border-ouro/50 px-4 font-ui text-[1.125rem] text-accent",
              FOCO,
            )}
          >
            <svg width="18" height="18" viewBox="0 0 20 20" aria-hidden="true">
              {aberto ? (
                <path d="M4 4l12 12M16 4L4 16" stroke="currentColor" strokeWidth="1.5" />
              ) : (
                <path d="M3 6h14M3 10h14M3 14h14" stroke="currentColor" strokeWidth="1.5" />
              )}
            </svg>
            {aberto ? "Fechar" : "Menu"}
          </button>
        </div>
        <div
          ref={painelRef}
          id="menu-do-painel"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
          hidden={!aberto}
          className="absolute inset-x-0 top-full flex h-[calc(100dvh-4rem)] flex-col overflow-y-auto bg-grafite pt-6"
        >
          <nav aria-label="Painel, celular" className="px-[18px]">
            <Itens caminho={caminho} aoEscolher={fechar} />
          </nav>
          {cartao && (
            // Um link do cartão também fecha o menu, como os itens.
            <div
              className="mt-8 px-[18px]"
              onClick={(evento) => {
                if ((evento.target as HTMLElement).closest("a")) fechar();
              }}
            >
              {cartao}
            </div>
          )}
          <div className="mt-auto pt-8">
            <Pessoa nome={nome} acaoSair={acaoSair} />
          </div>
        </div>
      </div>
    </>
  );
}
