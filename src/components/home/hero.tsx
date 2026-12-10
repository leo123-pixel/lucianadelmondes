import { FaixaQueixas } from "@/components/site/faixa-queixas";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";
import { SITE } from "@/content/site";
import { DEFAULT_WHATSAPP_MESSAGE, whatsappHref } from "@/content/whatsapp";

/** Herói da Home (captura home-desktop): título, texto e os dois botões, e a faixa de queixas. */
export function HomeHero() {
  return (
    <>
      <Section surface="dark" aria-labelledby="home-titulo" data-home-section="hero">
        <div className="flex max-w-[72rem] flex-col gap-7">
          <Eyebrow fio>Centro auditivo · Campo Grande, MS</Eyebrow>
          <h1 id="home-titulo" className="m-0 text-h1">
            Ouvir bem é voltar ao que <span className="block text-accent">importa</span>
          </h1>
          <p className="m-0 max-w-[35rem] text-lead text-muted">
            Um exame mostra como está a sua audição. <em className="text-accent">A sua história</em>{" "}
            nos ajuda a entender o que você sente falta de ouvir.
          </p>
          <div className="mt-2 flex flex-wrap gap-3.5">
            <Button href="/agendar" arrow="sm" className="w-full sm:w-auto">
              <span className="sm:hidden">Agende sua avaliação</span>
              <span className="hidden sm:inline">Agende sua avaliação auditiva</span>
            </Button>
            <Button
              href={whatsappHref(SITE.whatsapp, DEFAULT_WHATSAPP_MESSAGE)}
              variant="outline"
              target="_blank"
              rel="noopener noreferrer"
              className="w-full sm:w-auto"
            >
              Conversar no WhatsApp
            </Button>
          </div>
        </div>
      </Section>
      <FaixaQueixas />
    </>
  );
}
