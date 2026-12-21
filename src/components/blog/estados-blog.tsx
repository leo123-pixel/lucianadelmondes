import { WhatsAppLink } from "@/components/site/whatsapp-link";
import { Button } from "@/components/ui/button";
import { DEFAULT_WHATSAPP_MESSAGE } from "@/content/whatsapp";
import { AGENDAR_HREF } from "@/content/agendamento";

export const ESTADOS_COPY = {
  vazio: "Ainda não há artigos publicados.",
  semResultado: "Nenhum artigo encontrado.",
  verTodos: "Ver todos os artigos",
  indisponivel: "Não conseguimos carregar os artigos agora.",
} as const;

type EstadoBlogProps = { tipo: "vazio" | "sem-resultado" | "indisponivel" };

/**
 * O que `/blog` mostra sem cartões (BP-02, AC 13 a 15): blog vazio; categoria ou busca sem
 * resultado, com o link para todos; banco fora do ar, com a avaliação e o WhatsApp.
 */
export function EstadoBlog({ tipo }: EstadoBlogProps) {
  if (tipo === "vazio") {
    return (
      <div data-estado="vazio" className="flex flex-col gap-6">
        <p className="m-0 text-lead">{ESTADOS_COPY.vazio}</p>
      </div>
    );
  }

  if (tipo === "sem-resultado") {
    return (
      <div data-estado="sem-resultado" className="flex flex-col items-start gap-6">
        <p className="m-0 text-lead">{ESTADOS_COPY.semResultado}</p>
        <Button href="/blog" variant="link">
          {ESTADOS_COPY.verTodos}
        </Button>
      </div>
    );
  }

  return (
    <div data-estado="indisponivel" className="flex flex-col gap-6">
      <p className="m-0 text-lead">{ESTADOS_COPY.indisponivel}</p>
      <div className="flex flex-wrap gap-4">
        <Button href={AGENDAR_HREF}>Agende sua avaliação auditiva</Button>
        <WhatsAppLink message={DEFAULT_WHATSAPP_MESSAGE} variant="outline">
          Falar no WhatsApp
        </WhatsAppLink>
      </div>
    </div>
  );
}
