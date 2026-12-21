import { ServicoChamada } from "@/components/servicos/servico-chamada";
import { ServicoHero } from "@/components/servicos/servico-hero";
import { type Passo, ServicoPassos } from "@/components/servicos/servico-passos";
import { ComSettings, enderecoLinha, horariosLinha } from "@/components/site/com-settings";
import { Accordion } from "@/components/ui/accordion";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";
import { FAQ_AVALIACAO } from "@/content/faq";
import { metadadosDaPagina } from "@/lib/seo/metadados";
import { AGENDAR_HREF } from "@/content/agendamento";

// Título e descrição da tabela do E13 (SE-01).
export const metadata = metadadosDaPagina({
  caminho: "/servicos/avaliacao-auditiva",
  titulo: "Avaliação auditiva em Campo Grande | Plenitude Centro Auditivo",
  descricao:
    "Audiometria tonal, logoaudiometria e imitanciometria com a fonoaudióloga Luciana Delmondes, no Jardim dos Estados, em Campo Grande (MS).",
});

const QUEM = [
  "Escuta, mas não entende as palavras",
  "Aumenta o volume da TV",
  "Sente zumbido",
  "Se cansa em reuniões e ambientes grandes",
  "Precisa ler os lábios para entender",
  "Trabalha exposto a ruído",
];

const PASSOS: Passo[] = [
  {
    numero: "I",
    titulo: "Sua história primeiro",
    texto:
      "Conversamos sobre as situações em que a dificuldade aparece, sua rotina, trabalho e o que mais incomoda. É essa conversa que orienta o cuidado.",
  },
  {
    numero: "II",
    titulo: "Exames em cabine",
    texto:
      "Audiometria e exames complementares, cada um explicado antes de começar. Você não precisa se preparar de nenhuma forma especial.",
    itens: ["Audiometria tonal", "Logoaudiometria (compreensão de fala)", "Imitanciometria"],
  },
  {
    numero: "III",
    titulo: "Resultado traduzido",
    texto:
      "O audiograma explicado na hora, em palavras simples, ligado ao que você contou na conversa.",
  },
  {
    numero: "IV",
    titulo: "Próximos passos, juntos",
    texto:
      "Orientação, acompanhamento periódico e, quando faz sentido para você, seleção e adaptação de aparelho auditivo.",
  },
];

/** Avaliação auditiva (PG-04), na ordem da captura servico-avaliacao-auditiva. */
export default function AvaliacaoAuditiva() {
  return (
    <>
      <ServicoHero
        path="/servicos/avaliacao-auditiva"
        titulo="Avaliação auditiva"
        destaque="Antes de tratar, entender."
        foto="[Foto do ensaio: Luciana em atendimento na cabine de audiometria]"
      >
        Quanto mais cedo uma dificuldade é identificada e acompanhada, maiores as chances de reduzir
        os impactos na comunicação e na qualidade de vida.
      </ServicoHero>

      <Section surface="light" aria-labelledby="avaliacao-quem">
        <div className="grid items-start gap-10 lg:grid-cols-2 lg:gap-16">
          <div className="reveal flex flex-col gap-6">
            <Eyebrow>Para quem é</Eyebrow>
            <h2 id="avaliacao-quem" className="m-0 text-h2 text-accent">
              Para quem sente que algo mudou nas conversas
            </h2>
            <p className="m-0 max-w-[38rem] text-body text-muted">
              E para quem trabalha exposto a ruído, usa a voz como ferramenta ou quer acompanhar a
              própria audição com o passar dos anos.
            </p>
          </div>
          <ul className="m-0 grid list-none grid-cols-1 gap-4 p-0 sm:grid-cols-2" data-para-quem="">
            {QUEM.map((item) => (
              <Card
                key={item}
                as="li"
                tone="light"
                flush
                className="reveal justify-start px-6 py-5"
              >
                <p className="m-0 text-body-sm">{item}</p>
              </Card>
            ))}
          </ul>
        </div>
      </Section>

      <Section surface="dark" aria-labelledby="avaliacao-passos">
        <div className="mx-auto flex max-w-[45rem] flex-col gap-12 lg:mx-[6.75rem]">
          <div className="reveal flex flex-col gap-[18px]">
            <Eyebrow>Passo a passo</Eyebrow>
            <h2 id="avaliacao-passos" className="m-0 text-h2">
              O que acontece na avaliação
            </h2>
          </div>
          <ServicoPassos passos={PASSOS} />
        </div>
      </Section>

      <Section surface="light" aria-label="Duração e formas de atendimento">
        <div className="flex flex-col gap-section-sm">
          <ul className="m-0 grid list-none grid-cols-1 gap-5 p-0 md:grid-cols-3" data-formatos="">
            <Card as="li" tone="light" flush className="reveal gap-5 p-8 md:p-10">
              <h3 className="m-0 text-[2.5rem] leading-[1.1] text-accent">~40 min</h3>
              <p className="m-0 text-body-sm text-muted">
                Duração média da avaliação, com tempo para perguntas.
              </p>
            </Card>
            <Card as="li" tone="light" flush className="reveal gap-5 p-8 md:p-10">
              <h3 className="m-0 text-[2.5rem] leading-[1.1] text-accent">Presencial</h3>
              <ComSettings>
                {(s) => (
                  <p className="m-0 text-body-sm text-muted">
                    {enderecoLinha(s)} · {horariosLinha(s)}
                  </p>
                )}
              </ComSettings>
            </Card>
            <Card as="li" tone="dark" flush className="reveal gap-5 p-8 md:p-10">
              <h3 className="m-0 text-[2.5rem] leading-[1.1] text-accent">Teleconsulta</h3>
              <p className="m-0 text-body-sm text-muted" data-teleconsulta="">
                Orientação e acompanhamento a distância para todo o MS.
              </p>
            </Card>
          </ul>
          <div className="mx-auto flex w-full max-w-[60rem] flex-col gap-8" data-avaliacao-faq="">
            <div className="reveal flex flex-col items-center gap-[18px] text-center">
              <Eyebrow>Dúvidas frequentes</Eyebrow>
              <h2 className="m-0 text-h2 text-accent">Antes da avaliação</h2>
            </div>
            <Accordion items={FAQ_AVALIACAO} firstOpen />
          </div>
        </div>
      </Section>

      <ServicoChamada titulo="Vamos entender juntos o que está acontecendo">
        <Button href={AGENDAR_HREF} className="w-full sm:w-auto">
          Escolher dia e horário
        </Button>
      </ServicoChamada>
    </>
  );
}
