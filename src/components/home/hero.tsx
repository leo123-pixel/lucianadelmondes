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
      <Section
        surface="dark"
        spacing="none"
        aria-labelledby="home-titulo"
        data-home-section="hero"
        className="pt-12 pb-10 md:pt-20 md:pb-5"
      >
        <div className="flex flex-col gap-7">
          {/* No celular a captura tira o fio do eyebrow. */}
          <Eyebrow fio className="max-md:[&>[data-fio-dourado]]:hidden">
            Centro auditivo · Campo Grande, MS
          </Eyebrow>
          <h1 id="home-titulo" className="m-0 text-h1 max-sm:text-[2.5rem]">
            Ouvir bem é voltar ao que <span className="block text-accent">importa</span>
          </h1>
          <p className="m-0 max-w-[35rem] text-lead text-muted">
            Um exame mostra como está a sua audição. <em className="text-accent">A sua história</em>{" "}
            nos ajuda a entender o que você sente falta de ouvir.
          </p>
          {/* Celular: foto do ensaio em arco, como na captura home-mobile. */}
          <div
            aria-hidden="true"
            data-hero-foto=""
            className="relative flex aspect-[350/380] w-full items-end overflow-hidden rounded-t-full rounded-b-[1.25rem] border border-ouro/30 bg-radial-[80%_70%_at_50%_30%] from-grafite-medio to-grafite p-5 md:hidden"
          >
            <span className="pointer-events-none absolute top-[45%] left-[42%] aspect-square w-[85%] rounded-full border border-ouro/70" />
            <span className="relative font-ui text-[0.6875rem] tracking-[0.14em] text-cinza-nevoa uppercase">
              [Foto do ensaio: fachada ou recepção da Plenitude]
            </span>
          </div>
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
          {/* Desktop: o fio que fecha o herói antes da faixa, como na captura. */}
          <span aria-hidden="true" className="mt-5 hidden border-t border-ouro/20 md:block" />
          {/* Celular: a faixa 24 · Beltone · MS da captura; no desktop esses dados estão nas seções. */}
          <dl
            data-hero-numeros=""
            className="m-0 grid grid-cols-3 gap-4 border-t border-ouro/20 pt-6 md:hidden"
          >
            {[
              ["24", "Anos de atuação"],
              ["Beltone", "Representante oficial"],
              ["MS", "Campo Grande"],
            ].map(([valor, rotulo]) => (
              <div key={valor} className="flex flex-col gap-1.5">
                <dt className="order-2 font-ui text-[0.6875rem] tracking-[0.14em] text-muted uppercase">
                  {rotulo}
                </dt>
                <dd className="order-1 m-0 font-display text-[1.375rem] text-accent uppercase">
                  {valor}
                </dd>
              </div>
            ))}
          </dl>
        </div>
      </Section>
      <FaixaQueixas />
    </>
  );
}
