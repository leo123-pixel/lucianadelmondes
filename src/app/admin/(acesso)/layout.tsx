import type { Metadata } from "next";
import { Logo } from "@/components/site/logo";

/** O painel nunca entra no Google (AU-04, AC 2): a marca `robots` acompanha o cabeçalho. */
export const metadata: Metadata = {
  title: "Painel | Plenitude Centro Auditivo",
  robots: { index: false, follow: false },
};

/**
 * Telas de acesso do painel (login, recuperar e redefinir a senha): fundo grafite, logo
 * oficial, sem o menu do site nem o WhatsApp flutuante.
 */
export default function AcessoLayout({ children }: LayoutProps<"/admin">) {
  return (
    <div data-surface="dark" className="flex min-h-dvh flex-col px-gutter py-10 md:py-16">
      <header className="mx-auto flex w-full max-w-[28rem] justify-center">
        <Logo link={false} />
      </header>
      <main id="conteudo" className="mx-auto mt-10 w-full max-w-[28rem] md:mt-14">
        {children}
      </main>
    </div>
  );
}
