import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";
import { AGENDAR_HREF } from "@/content/agendamento";

/**
 * Conteúdo do 404 (PG-01 AC3): um H1, link para a Home e o CTA. Serve ao 404 do site e
 * ao das páginas de modelo (AP-03, AC 2).
 */
export function NotFoundContent() {
  return (
    <Section surface="dark">
      <div className="flex max-w-[44rem] flex-col items-start gap-7">
        <Eyebrow>Erro 404</Eyebrow>
        <h1 className="m-0 text-h1 max-sm:text-[2.25rem]">Página não encontrada</h1>
        <p className="m-0 text-lead text-muted">
          O endereço pode ter mudado ou estar incompleto. Volte para o início ou marque a sua
          avaliação auditiva.
        </p>
        <div className="flex w-full flex-wrap gap-3.5">
          <Button href={AGENDAR_HREF} arrow="sm" className="w-full sm:w-auto">
            <span className="sm:hidden">Agende sua avaliação</span>
            <span className="hidden sm:inline">Agende sua avaliação auditiva</span>
          </Button>
          <Button href="/" variant="outline" className="w-full sm:w-auto">
            Voltar para o início
          </Button>
        </div>
      </div>
    </Section>
  );
}
