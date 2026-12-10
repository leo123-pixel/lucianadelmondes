import type { ReactNode } from "react";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { FioDourado } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";
import { SITE } from "@/content/site";
import { whatsappHref, whatsappMessageFor } from "@/content/whatsapp";

type ServicoHeroProps = {
  /** Caminho da página: dá o último nível do breadcrumb e a mensagem do WhatsApp. */
  path: string;
  titulo: string;
  /** Abertura em itálico na cor de destaque, como "Antes de tratar, entender." */
  destaque: string;
  children: ReactNode;
  /** Legenda do quadro da foto que ainda não existe. */
  foto: string;
};

/**
 * Topo das páginas de serviço (captura servico-avaliacao-auditiva): breadcrumb, título,
 * texto, agendar e WhatsApp com a mensagem da página, e o quadro da foto com o arco ouro.
 */
export function ServicoHero({ path, titulo, destaque, children, foto }: ServicoHeroProps) {
  return (
    <Section
      surface="dark"
      spacing="none"
      aria-labelledby="servico-titulo"
      className="overflow-hidden pt-10 pb-section-sm md:pt-14 md:pb-14"
    >
      <div className="grid items-center gap-10 lg:grid-cols-[minmax(0,1fr)_34rem] lg:gap-[4.5rem]">
        <div className="flex flex-col items-start gap-7">
          <Breadcrumb
            levels={[
              { label: "Início", href: "/" },
              { label: "Serviços", href: "/servicos" },
              { label: titulo, href: path },
            ]}
          />
          <h1 id="servico-titulo" className="m-0 text-h1 max-sm:text-[2.5rem]">
            {titulo}
          </h1>
          <FioDourado size="longo" className="w-[16rem]" />
          <p className="m-0 max-w-[39rem] text-lead text-muted">
            <em className="text-accent">{destaque}</em> {children}
          </p>
          <div className="flex w-full flex-wrap gap-3.5">
            <Button href="/agendar" className="w-full sm:w-auto">
              <span className="sm:hidden">Agende sua avaliação</span>
              <span className="hidden sm:inline">Agende sua avaliação auditiva</span>
            </Button>
            <Button
              href={whatsappHref(SITE.whatsapp, whatsappMessageFor(path))}
              variant="outline"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto"
              data-servico-whatsapp=""
            >
              Tirar dúvidas no WhatsApp
            </Button>
          </div>
        </div>
        <div
          aria-hidden="true"
          data-servico-foto=""
          className="relative flex aspect-[560/560] w-full items-end border border-ouro/30 bg-radial-[80%_70%_at_40%_30%] from-grafite-medio to-grafite p-6"
        >
          <span className="pointer-events-none absolute top-[50%] left-[50%] hidden aspect-square w-[78%] rounded-full border border-ouro/80 lg:block" />
          <span className="relative max-w-[70%] font-ui text-[0.6875rem] tracking-[0.14em] text-cinza-nevoa uppercase">
            {foto}
          </span>
        </div>
      </div>
    </Section>
  );
}
