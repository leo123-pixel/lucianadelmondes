import { connection } from "next/server";
import { getAuthorizedTestimonials, type TestimonialsFetcher } from "@/lib/testimonials";

/**
 * Um depoimento autorizado na landing (PG-11 AC4), com primeiro nome e cidade. Sem
 * nenhum, ou sem banco, o bloco não existe.
 */
export async function LandingDepoimento({ fetcher }: { fetcher?: TestimonialsFetcher }) {
  if (!fetcher) await connection();
  const [depoimento] = await getAuthorizedTestimonials(1, fetcher);
  if (!depoimento) return null;

  return (
    <figure className="m-0 flex flex-col items-center gap-5 text-center" data-depoimento="">
      <span aria-hidden="true" className="font-body text-[2.5rem] leading-none text-accent">
        “
      </span>
      <blockquote className="m-0 max-w-[44rem] font-body text-[1.625rem] leading-[1.5] italic md:text-[2rem]">
        {depoimento.texto}
      </blockquote>
      <figcaption className="font-ui text-eyebrow tracking-[0.2em] text-muted uppercase">
        {depoimento.nome} · {depoimento.cidade}
      </figcaption>
    </figure>
  );
}
