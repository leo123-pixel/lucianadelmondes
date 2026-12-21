import { Button } from "@/components/ui/button";
import { AGENDAR_HREF } from "@/content/agendamento";

/**
 * Chamada no fim do texto, como a captura (BP-04, AC 7): o quadro grafite com "Antes de
 * tratar, entender." e o botão para a avaliação auditiva.
 */
export function ChamadaArtigo() {
  return (
    <aside
      data-surface="dark"
      data-chamada-artigo=""
      aria-labelledby="chamada-artigo-titulo"
      className="flex flex-col items-start gap-6 rounded-[1.25rem] bg-grafite px-7 py-9 md:px-10 md:py-11"
    >
      <div className="flex flex-col gap-2">
        <h2 id="chamada-artigo-titulo" className="m-0 text-[1.625rem] leading-[1.2]">
          Antes de tratar, entender.
        </h2>
        <p className="m-0 max-w-[24rem] text-body-sm text-muted">
          Agende uma avaliação e saia sabendo o que acontece.
        </p>
      </div>
      <Button href={AGENDAR_HREF} className="w-full sm:w-auto">
        Agendar avaliação
      </Button>
    </aside>
  );
}
