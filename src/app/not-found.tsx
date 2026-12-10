import type { Metadata } from "next";
import { SiteShell } from "@/components/site/site-shell";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";

export const metadata: Metadata = {
  title: "Página não encontrada · Plenitude Centro Auditivo",
};

/** Caminho inexistente (PG-01 AC3): status 404, um H1, link para a Home e o CTA. */
export default function NotFound() {
  return (
    <SiteShell>
      <Section surface="dark">
        <div className="flex max-w-[44rem] flex-col items-start gap-7">
          <Eyebrow>Erro 404</Eyebrow>
          <h1 className="m-0 text-h1 max-sm:text-[2.25rem]">Página não encontrada</h1>
          <p className="m-0 text-lead text-muted">
            O endereço pode ter mudado ou estar incompleto. Volte para o início ou marque a sua
            avaliação auditiva.
          </p>
          <div className="flex w-full flex-wrap gap-3.5">
            <Button href="/agendar" arrow="sm" className="w-full sm:w-auto">
              <span className="sm:hidden">Agende sua avaliação</span>
              <span className="hidden sm:inline">Agende sua avaliação auditiva</span>
            </Button>
            <Button href="/" variant="outline" className="w-full sm:w-auto">
              Voltar para o início
            </Button>
          </div>
        </div>
      </Section>
    </SiteShell>
  );
}
