import { connection } from "next/server";
import { Card } from "@/components/ui/card";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";
import { getAuthorizedTestimonials, type TestimonialsFetcher } from "@/lib/testimonials";

/**
 * Depoimentos com autorização registrada (PG-02 AC8 e AC9). Sem nenhum, ou sem banco, a
 * seção inteira não aparece: nunca há depoimento de exemplo no ar.
 */
export async function HomeDepoimentos({ fetcher }: { fetcher?: TestimonialsFetcher }) {
  // Lê o banco na requisição, nunca na pré-renderização do build.
  if (!fetcher) await connection();
  const depoimentos = await getAuthorizedTestimonials(3, fetcher);
  if (depoimentos.length === 0) return null;

  return (
    <Section surface="dark" aria-labelledby="home-depoimentos" data-home-section="depoimentos">
      <div className="flex flex-col gap-10 md:gap-14">
        <div className="reveal flex flex-col items-center gap-[18px] text-center">
          <Eyebrow>Depoimentos</Eyebrow>
          <h2 id="home-depoimentos" className="m-0 text-h2">
            Quem já passou por aqui
          </h2>
        </div>
        <ul className="m-0 grid list-none gap-5 p-0 md:grid-cols-3">
          {depoimentos.map((d) => (
            <li key={`${d.nome}-${d.texto.slice(0, 24)}`} className="reveal" data-depoimento="">
              <Card tone="dark" as="figure" goldBorder className="h-full">
                <span
                  aria-hidden="true"
                  className="font-body text-[2.5rem] leading-none text-accent"
                >
                  “
                </span>
                <blockquote className="m-0 font-body text-[1.375rem] leading-[1.55] italic">
                  {d.texto}
                </blockquote>
                <figcaption className="font-ui text-eyebrow tracking-[0.2em] text-muted uppercase">
                  {d.nome} · {d.cidade}
                </figcaption>
              </Card>
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
