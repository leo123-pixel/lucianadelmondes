import { FaixaQueixas } from "@/components/site/faixa-queixas";
import { WhatsAppLink } from "@/components/site/whatsapp-link";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";
import { DEFAULT_WHATSAPP_MESSAGE } from "@/content/whatsapp";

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
          {/* Celular: foto da Luciana em arco, como na captura home-mobile. */}
          <div
            data-hero-foto=""
            className="relative aspect-[350/380] w-full overflow-hidden rounded-t-full rounded-b-[1.25rem] border border-ouro/30 bg-grafite md:hidden"
          >
            <picture>
              {/* No desktop o arco não aparece: a imagem vazia evita baixar a foto à toa. O corte é em rem, como o `md:` do Tailwind. */}
              <source
                media="(min-width: 48rem)"
                srcSet="data:image/gif;base64,R0lGODlhAQABAAAAACH5BAEKAAEALAAAAAABAAEAAAICTAEAOw=="
              />
              <img
                src="/img/fundadora/luciana-sorrindo.webp"
                alt="Luciana Delmondes, fonoaudióloga e fundadora da Plenitude, sorrindo"
                width={800}
                height={1198}
                fetchPriority="high"
                className="absolute inset-0 h-full w-full object-cover object-[50%_15%]"
              />
            </picture>
          </div>
          <div className="mt-2 flex flex-wrap gap-3.5">
            <Button href="/agendar" arrow="sm" className="w-full sm:w-auto">
              <span className="sm:hidden">Agende sua avaliação</span>
              <span className="hidden sm:inline">Agende sua avaliação auditiva</span>
            </Button>
            <WhatsAppLink
              message={DEFAULT_WHATSAPP_MESSAGE}
              variant="outline"
              className="w-full sm:w-auto"
            >
              Conversar no WhatsApp
            </WhatsAppLink>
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
