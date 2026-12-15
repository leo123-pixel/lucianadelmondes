import Link from "next/link";
import { Section } from "@/components/ui/section";
import type { PostResumo } from "@/lib/blog/listar";

/**
 * "Continue lendo", como a captura (BP-05): até 3 outros artigos, já escolhidos (mesma
 * categoria primeiro), cada um com categoria e título e link para a página dele. Sem outro
 * artigo, a seção não aparece.
 */
export function ContinueLendo({ artigos }: { artigos: PostResumo[] }) {
  if (artigos.length === 0) return null;
  return (
    <Section surface="light" aria-labelledby="continue-lendo-titulo" data-continue-lendo="">
      <h2 id="continue-lendo-titulo" className="m-0 mb-10 text-[clamp(2rem,3vw,2.5rem)]">
        Continue lendo
      </h2>
      <ul className="m-0 grid list-none gap-6 p-0 md:grid-cols-3">
        {artigos.map((artigo) => (
          <li key={artigo.slug}>
            <Link
              href={`/blog/${artigo.slug}`}
              data-relacionado=""
              className="flex h-full min-h-11 flex-col gap-3 rounded-card-sm border border-surface bg-raised p-8 transition duration-500 hover:-translate-y-1 hover:border-(--color-accent-text) focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-accent-text)"
            >
              {artigo.categoria && (
                <p
                  data-relacionado-categoria=""
                  className="m-0 font-ui text-eyebrow tracking-[0.2em] text-accent uppercase"
                >
                  {artigo.categoria.nome}
                </p>
              )}
              <h3 className="m-0 font-body text-[1.625rem] leading-[1.3] font-medium normal-case">
                {artigo.titulo}
              </h3>
            </Link>
          </li>
        ))}
      </ul>
    </Section>
  );
}
