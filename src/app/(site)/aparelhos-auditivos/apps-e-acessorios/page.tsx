import type { Metadata } from "next";
import Link from "next/link";
import { connection } from "next/server";
import { ServicoChamada } from "@/components/servicos/servico-chamada";
import { Breadcrumb } from "@/components/ui/breadcrumb";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { FioDourado } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";
import { GradeModelos } from "@/components/vitrine/grade-modelos";
import { type AppWithModels, listActiveAppsWithModels } from "@/lib/catalog/apps";
import { metadadosDaPagina } from "@/lib/seo/metadados";
import { AGENDAR_HREF } from "@/content/agendamento";

// Lê o banco na requisição e devolve a lista no HTML.
export const instant = false;

export const metadata: Metadata = metadadosDaPagina({
  caminho: "/aparelhos-auditivos/apps-e-acessorios",
  titulo: "Apps e acessórios Beltone | Plenitude Centro Auditivo",
  descricao:
    "Os apps e acessórios Beltone que conectam o aparelho auditivo ao celular e à TV, e os modelos compatíveis com cada um.",
});

const TIPO: Record<AppWithModels["kind"], string> = { app: "App", accessory: "Acessório" };
const SEM_MODELOS = "[Modelos compatíveis conforme ficha Beltone]";

async function itensAtivos(): Promise<AppWithModels[] | null> {
  await connection();
  try {
    return await listActiveAppsWithModels();
  } catch (error) {
    console.warn("apps: catálogo indisponível", error);
    return null;
  }
}

function Item({ item }: { item: AppWithModels }) {
  return (
    <Card tone="light" className="h-full">
      <span className="font-ui text-eyebrow tracking-[0.24em] text-accent uppercase">
        {TIPO[item.kind]}
      </span>
      <h2 className="m-0 text-[1.875rem] leading-tight">{item.name}</h2>
      <p className="m-0 text-body text-muted">{item.description}</p>
      <div className="flex flex-col gap-2" data-compativeis="">
        <p id={`funciona-${item.slug}`} className="m-0 font-ui text-ui tracking-[0.2em] uppercase">
          Funciona com
        </p>
        {item.models.length > 0 ? (
          <ul
            aria-labelledby={`funciona-${item.slug}`}
            className="m-0 flex list-none flex-wrap gap-x-5 p-0"
          >
            {item.models.map((m) => (
              <li key={m.slug}>
                <Link
                  href={`/aparelhos-auditivos/${m.slug}`}
                  className="inline-flex min-h-11 items-center text-body text-accent underline underline-offset-4 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent-text)"
                >
                  {m.name}
                </Link>
              </li>
            ))}
          </ul>
        ) : (
          <p className="m-0 text-body text-muted">{SEM_MODELOS}</p>
        )}
      </div>
    </Card>
  );
}

/** Apps e acessórios (AP-05, AC 2 e 3): cada item ativo e os modelos ativos compatíveis. */
export default async function AppsEAcessorios() {
  const itens = await itensAtivos();
  return (
    <>
      <Section
        surface="dark"
        spacing="none"
        aria-labelledby="apps-titulo"
        className="pt-10 pb-section-sm md:pb-15"
      >
        <div className="flex flex-col items-start gap-7">
          <Breadcrumb
            levels={[
              { label: "Início", href: "/" },
              { label: "Aparelhos auditivos", href: "/aparelhos-auditivos" },
              { label: "Apps e acessórios", href: "/aparelhos-auditivos/apps-e-acessorios" },
            ]}
          />
          <h1 id="apps-titulo" className="m-0 text-h1 max-sm:text-[2.5rem]">
            Apps e acessórios
          </h1>
          <FioDourado size="longo" className="w-[16rem]" />
          <p className="m-0 max-w-[42rem] text-lead text-muted">
            O aparelho conversa com o seu celular e a sua TV. Na adaptação, mostramos como usar cada
            recurso no seu dia a dia.
          </p>
        </div>
      </Section>
      <Section surface="light" aria-label="Itens" data-apps-section="itens">
        {itens === null ? (
          <GradeModelos indisponivel />
        ) : (
          <ul className="m-0 grid list-none grid-cols-1 gap-5 p-0 md:grid-cols-2" data-apps="">
            {itens.map((item) => (
              <li key={item.slug} className="flex flex-col" data-app={item.slug}>
                <Item item={item} />
              </li>
            ))}
          </ul>
        )}
      </Section>
      <ServicoChamada titulo="Venha conhecer os aparelhos de perto" arco={false}>
        <Button href={AGENDAR_HREF} className="w-full sm:w-auto">
          Agende sua avaliação auditiva
        </Button>
      </ServicoChamada>
    </>
  );
}
