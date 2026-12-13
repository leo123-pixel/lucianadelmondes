import { CardModelo } from "@/components/site/card-modelo";
import { Section } from "@/components/ui/section";
import type { CatalogModel } from "@/lib/catalog/models";

/**
 * "Outros aparelhos Beltone" da página do modelo (AP-03, AC 9). Recebe a seleção de
 * `otherModels`; sem outros modelos, a seção não aparece.
 */
export function OutrosModelos({ modelos }: { modelos: CatalogModel[] }) {
  if (modelos.length === 0) return null;
  return (
    <Section surface="dark" aria-labelledby="outros-modelos" data-modelo-section="outros">
      <div className="flex flex-col gap-10">
        <h2 id="outros-modelos" className="m-0 text-h3">
          Outros aparelhos Beltone
        </h2>
        <ul className="m-0 grid list-none grid-cols-1 gap-5 p-0 md:grid-cols-3">
          {modelos.map((m) => (
            <li key={m.slug} className="flex">
              <CardModelo
                slug={m.slug}
                nome={m.name}
                {...(m.label ? { rotulo: m.label } : {})}
                resumo={m.summary}
                {...(m.indicatedFor ? { indicadoPara: m.indicatedFor } : {})}
                {...(m.photos[0] ? { foto: m.photos[0] } : {})}
              />
            </li>
          ))}
        </ul>
      </div>
    </Section>
  );
}
