import { CardModelo } from "@/components/site/card-modelo";
import { WhatsAppLink } from "@/components/site/whatsapp-link";
import { Button } from "@/components/ui/button";
import { DEFAULT_WHATSAPP_MESSAGE } from "@/content/whatsapp";
import type { CatalogModel } from "@/lib/catalog/models";
import { AGENDAR_HREF } from "@/content/agendamento";

export const GRADE_COPY = {
  vazio: "Nenhum aparelho com esse filtro.",
  verTodos: "Ver todos os aparelhos",
  indisponivel: "Não conseguimos carregar os aparelhos agora.",
} as const;

type GradeModelosProps =
  | {
      /** Os modelos que entram no filtro atual. */
      modelos: CatalogModel[];
      /** Quantos modelos ativos o catálogo tem, com ou sem filtro. */
      totalAtivos: number;
      indisponivel?: false;
    }
  | { indisponivel: true };

/** Botões de saída quando não há o que mostrar: avaliação e WhatsApp (AP-02, AC 8). */
function Saidas() {
  return (
    <div className="flex flex-wrap gap-4">
      <Button href={AGENDAR_HREF}>Agende sua avaliação auditiva</Button>
      <WhatsAppLink message={DEFAULT_WHATSAPP_MESSAGE} variant="outline">
        Falar no WhatsApp
      </WhatsAppLink>
    </div>
  );
}

/**
 * Grade da vitrine (AP-02): um cartão por modelo, na ordem do catálogo. Sem resultado no
 * filtro, a mensagem e o link para todos; sem modelo ativo, a mensagem sem o link e com os
 * botões; banco fora do ar, a mensagem de indisponível com os botões.
 */
export function GradeModelos(props: GradeModelosProps) {
  if (props.indisponivel) {
    return (
      <div className="flex flex-col gap-6" data-grade="indisponivel">
        <p className="m-0 text-lead">{GRADE_COPY.indisponivel}</p>
        <Saidas />
      </div>
    );
  }

  const { modelos, totalAtivos } = props;
  if (modelos.length === 0) {
    return (
      <div className="flex flex-col gap-6" data-grade="vazia">
        <p className="m-0 text-lead">{GRADE_COPY.vazio}</p>
        {totalAtivos > 0 ? (
          <Button href="/aparelhos-auditivos" variant="link">
            {GRADE_COPY.verTodos}
          </Button>
        ) : (
          <Saidas />
        )}
      </div>
    );
  }

  return (
    <ul
      className="m-0 grid list-none grid-cols-1 gap-5 p-0 md:grid-cols-2 xl:grid-cols-4"
      data-grade="modelos"
    >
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
  );
}
