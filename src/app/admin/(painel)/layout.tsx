import type { Metadata } from "next";
import { CartaoDisponibilidade } from "@/components/admin/agenda/cartao-disponibilidade";
import { MenuAdmin } from "@/components/admin/menu-admin";
import { sairAction } from "@/lib/admin/acoes";
import { lerRegras } from "@/lib/admin/agenda/leitura";
import { exigirEquipe } from "@/lib/admin/equipe";

// A moldura lê a sessão a cada requisição e pode esperar por ela (sem casca estática).
export const instant = false;

/** O painel nunca entra no Google (AU-04, AC 2): a marca `robots` acompanha o cabeçalho. */
export const metadata: Metadata = {
  title: { default: "Painel | Plenitude Centro Auditivo", template: "%s | Painel | Plenitude" },
  robots: { index: false, follow: false },
};

/**
 * Moldura do painel (AU-06): "Pular para o conteúdo", o menu lateral da captura 11 e a
 * área da página. `exigirEquipe()` confere a sessão, o prazo e o perfil (AU-04, AU-05).
 */
export default async function PainelLayout({ children }: LayoutProps<"/admin">) {
  const equipe = await exigirEquipe();
  // O layout não sabe a página: o cartão vai pronto e o menu o mostra só na Agenda (E8).
  const regras = await lerRegras().catch((error) => {
    console.error("painel: disponibilidade não carregou", error);
    return null;
  });
  return (
    <div className="min-h-dvh lg:flex">
      <a
        href="#conteudo"
        className="sr-only z-50 rounded-pill bg-ouro px-5 font-ui text-[1.125rem] text-grafite focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:inline-flex focus:min-h-11 focus:items-center focus:outline-2 focus:outline-offset-2 focus:outline-off-white"
      >
        Pular para o conteúdo
      </a>
      <MenuAdmin
        nome={equipe.nome}
        acaoSair={sairAction}
        disponibilidade={<CartaoDisponibilidade regras={regras} />}
      />
      <main
        id="conteudo"
        tabIndex={-1}
        data-surface="light"
        className="min-h-dvh min-w-0 flex-1 px-gutter py-10 outline-none lg:px-[43px] lg:py-12"
      >
        {children}
      </main>
    </div>
  );
}
