import { Audiograma } from "@/components/site/audiograma";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";

/** Etapas da avaliação, na voz da clínica (AD-011: "Começamos", não "Começo"). */
const ETAPAS = [
  {
    numero: "I",
    titulo: "Conversa",
    texto:
      "Começamos pela sua história: em que situações a dificuldade aparece e o que você sente falta de ouvir.",
  },
  {
    numero: "II",
    titulo: "Exames",
    texto:
      "Audiometria e exames complementares, em cabine, com cada etapa explicada antes de começar.",
  },
  {
    numero: "III",
    titulo: "Resultado explicado",
    texto: "O audiograma traduzido para a sua rotina, sem jargão.",
  },
  {
    numero: "IV",
    titulo: "Próximos passos",
    texto: "Orientação, acompanhamento e, só quando faz sentido, adaptação de aparelho.",
  },
] as const;

/** "Como funciona a avaliação": quatro etapas e o audiograma ilustrativo (PG-02 AC5). */
export function HomeComoFunciona() {
  return (
    <Section surface="light" aria-labelledby="home-como-funciona" data-home-section="como-funciona">
      <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
        <div className="flex flex-col gap-10">
          <div className="reveal flex max-w-[40rem] flex-col gap-[18px]">
            <Eyebrow>Como funciona a avaliação</Eyebrow>
            <h2 id="home-como-funciona" className="m-0 text-h2 text-accent">
              Cerca de 40 minutos para sair sabendo o que está acontecendo
            </h2>
          </div>
          <ol className="m-0 list-none p-0" data-etapas="">
            {ETAPAS.map((etapa) => (
              <li
                key={etapa.numero}
                className="reveal flex gap-6 border-t border-surface py-6 last:border-b"
              >
                <span
                  aria-hidden="true"
                  className="min-w-10 font-display text-[1.375rem] text-accent"
                >
                  {etapa.numero}
                </span>
                <div>
                  <p className="m-0 font-ui text-[0.875rem] font-medium tracking-[0.16em] uppercase">
                    {etapa.titulo}
                  </p>
                  <p className="mt-1.5 mb-0 text-body text-muted" data-etapa-texto="">
                    {etapa.texto}
                  </p>
                </div>
              </li>
            ))}
          </ol>
        </div>
        {/* No celular o audiograma vem antes das etapas, como na captura. */}
        <Audiograma className="reveal max-lg:order-first lg:mt-[7.5rem]" />
      </div>
    </Section>
  );
}
