import type { ReactNode } from "react";
import { Button } from "@/components/ui/button";

/** Moldura das páginas do link: o título e o conteúdo, na largura de `/agendar`. */
export function MolduraLink({ titulo, children }: { titulo: string; children: ReactNode }) {
  return (
    <div data-surface="dark" className="px-gutter pt-12 pb-section-sm md:pt-16">
      <div className="mx-auto flex w-full max-w-[44rem] flex-col gap-10">
        <div className="flex flex-col items-start gap-5">
          <p className="m-0 font-ui text-eyebrow tracking-[0.34em] text-(--color-eyebrow) uppercase">
            Agendamento online
          </p>
          {/* "AGENDAMENTO" não quebra: o mínimo menor cabe em 320 px com a fonte maior. */}
          <h1 className="m-0 text-[clamp(1.75rem,8vw,3.625rem)] leading-[1.08]">{titulo}</h1>
        </div>
        {children}
      </div>
    </div>
  );
}

/** Uma mensagem sem ação, com o WhatsApp da clínica (BK-06, AC 5 a 7). */
export function AvisoLink({ mensagem, whatsappHref }: { mensagem: string; whatsappHref: string }) {
  return (
    <div className="flex flex-col items-start gap-6" data-link-aviso="">
      <p className="m-0 font-ui text-[1.125rem] text-(--color-text)">{mensagem}</p>
      <Button href={whatsappHref} variant="outline" target="_blank" rel="noopener noreferrer">
        Falar no WhatsApp
      </Button>
    </div>
  );
}
