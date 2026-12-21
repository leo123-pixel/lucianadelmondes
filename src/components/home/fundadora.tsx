import { Assinatura } from "@/components/ui/assinatura";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/ui/section";

/**
 * Seção da fundadora (PG-02 AC14). É o único lugar da Home onde cabe a voz da Luciana
 * (`data-founder`). A biografia não cita palestras em empresas (AD-024, Q22).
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
        <div className="reveal flex flex-col justify-center gap-4 md:border-r md:border-surface md:py-24 md:pl-[100px]">
          <p className="m-0 font-body text-[9.5rem] leading-[0.9] text-accent lining-nums md:text-[15rem]">
            24
          </p>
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
