import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";

export type AppResumo = { slug: string; name: string; description: string };

/**
 * "Apps e acessórios" da vitrine (AP-05, AC 1): a seção clara da captura, com os itens
 * recebidos e o link para a página própria (AD-027).
 */
export function AppsResumo({ itens }: { itens: AppResumo[] }) {
  return (
    <Section surface="light" aria-labelledby="vitrine-apps" data-vitrine-section="apps">
      <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-x-16">
        <div className="flex max-w-[40rem] flex-col gap-[18px]">
          <Eyebrow>Apps e acessórios</Eyebrow>
          <h2 id="vitrine-apps" className="m-0 text-h2 text-accent">
            O aparelho conversa com o seu celular e a sua TV
          </h2>
          <p className="m-0 text-body text-muted">
            Ajuste o som pelo app, receba ligações nos dois ouvidos e transmita a TV direto para o
            aparelho.
          </p>
          <Button href="/aparelhos-auditivos/apps-e-acessorios" variant="link">
            Ver apps e acessórios
          </Button>
        </div>
        {itens.length > 0 && (
          <ul className="m-0 flex list-none flex-col gap-3.5 p-0">
            {itens.map((item) => (
              <li key={item.slug}>
                <Card tone="light" className="gap-2!">
                  <h3 className="m-0 text-[1.5rem] leading-tight">{item.name}</h3>
                  <p className="m-0 text-body-sm text-muted">{item.description}</p>
                </Card>
              </li>
            ))}
          </ul>
        )}
      </div>
    </Section>
  );
}
