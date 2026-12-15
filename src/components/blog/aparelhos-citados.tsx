import { Button } from "@/components/ui/button";
import type { Artigo } from "@/lib/blog/artigo";

/**
 * "Aparelhos citados neste artigo" (BP-06, Q49): entre o texto e as fontes, um link para a
 * página de cada modelo recebido. Os modelos já chegam filtrados (só ativos); sem nenhum, o
 * bloco não aparece.
 */
export function AparelhosCitados({ modelos }: { modelos: Artigo["modelos"] }) {
  if (modelos.length === 0) return null;
  return (
    <section
      data-aparelhos-citados=""
      aria-labelledby="aparelhos-citados-titulo"
      className="flex flex-col gap-3 border-t border-surface pt-8"
    >
      <h2
        id="aparelhos-citados-titulo"
        className="m-0 font-ui text-eyebrow tracking-[0.2em] text-accent uppercase"
      >
        Aparelhos citados neste artigo
      </h2>
      <ul className="m-0 flex list-none flex-wrap gap-x-8 gap-y-1 p-0">
        {modelos.map((modelo) => (
          <li key={modelo.slug}>
            <Button href={`/aparelhos-auditivos/${modelo.slug}`} variant="link">
              {modelo.nome}
            </Button>
          </li>
        ))}
      </ul>
    </section>
  );
}
