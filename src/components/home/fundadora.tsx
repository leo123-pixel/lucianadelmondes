import Image from "next/image";
import { Assinatura } from "@/components/ui/assinatura";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/ui/section";

/**
 * Seção da fundadora (PG-02 AC14). É o único lugar da Home onde cabe a voz da Luciana
 * (`data-founder`). A biografia não cita palestras em empresas (AD-024, Q22).
 * A foto da Luciana (E2c) fica acima do "24", sem moldura, fundida ao fundo.
 */
export function HomeFundadora() {
  return (
    <Section
      surface="dark"
      aria-label="A fundadora, Luciana Delmondes"
      data-home-section="fundadora"
      data-founder=""
    >
      <div className="grid gap-10 md:grid-cols-2 md:gap-0">
        <div className="reveal flex flex-col justify-center gap-4 md:border-r md:border-surface md:py-24 md:pr-14 md:pl-[100px]">
          <div
            data-founder-foto=""
            className="relative mx-auto mb-2 aspect-[4/5] w-full max-w-[22rem] md:max-w-[26rem] [mask-image:linear-gradient(to_right,transparent,black_14%,black_86%,transparent),linear-gradient(to_bottom,transparent,black_10%,black_78%,transparent)] [mask-composite:intersect] md:mx-0"
          >
            {/* Foto real enviada pela clínica (2026-12-21), sem corte nem retoque no arquivo. Sem
                moldura: as bordas se dissolvem no grafite da seção (pedido do usuário, E2c). */}
            <Image
              src="/img/fundadora/luciana-aparelho.webp"
              alt="Luciana Delmondes, fonoaudióloga, segurando um aparelho auditivo receptor no canal"
              width={800}
              height={1199}
              loading="lazy"
              unoptimized
              sizes="(min-width: 768px) 26rem, 22rem"
              className="absolute inset-0 h-full w-full object-cover object-[50%_40%]"
            />
          </div>
          <p className="m-0 font-body text-[6rem] leading-[0.9] text-accent lining-nums">24</p>
          <p className="m-0 font-ui text-eyebrow tracking-[0.34em] text-muted uppercase">
            Anos de experiência da fundadora
          </p>
        </div>
        <div className="reveal flex max-w-[36rem] flex-col items-start gap-7 md:py-24 md:pl-14">
          <blockquote className="m-0 font-body text-[1.5rem] leading-[1.5] italic md:text-[2.125rem] md:leading-[1.6]">
            “Ouvir é muito mais do que perceber sons. Ouvir é participar, é aprender, é criar
            vínculos e continuar conectado com o mundo.”
          </blockquote>
          <Assinatura>Luciana</Assinatura>
          <p className="m-0 max-w-[32rem] text-body text-muted" data-founder-bio="">
            Fonoaudióloga formada pela UCDB em 2001, docente no SENAC em Segurança no Trabalho.
          </p>
          <Button href="/a-clinica" variant="outline" className="w-full sm:w-auto">
            Conheça a clínica
          </Button>
        </div>
      </div>
    </Section>
  );
}
