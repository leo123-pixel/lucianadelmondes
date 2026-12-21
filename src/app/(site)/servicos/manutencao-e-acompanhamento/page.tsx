import { ServicoChamada } from "@/components/servicos/servico-chamada";
import { ServicoHero } from "@/components/servicos/servico-hero";
import { type Topico, ServicoTopicos } from "@/components/servicos/servico-topicos";
import { WhatsAppLink } from "@/components/site/whatsapp-link";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";
import { whatsappMessageFor } from "@/content/whatsapp";
import { metadadosDaPagina } from "@/lib/seo/metadados";
import { AGENDAR_HREF } from "@/content/agendamento";

// Título e descrição da tabela do E13 (SE-01).
export const metadata = metadadosDaPagina({
  caminho: "/servicos/manutencao-e-acompanhamento",
  titulo: "Manutenção e acompanhamento | Plenitude Centro Auditivo",
  descricao:
    "Limpeza, ajustes e retornos para conferir a audição e o funcionamento do aparelho auditivo ao longo do tempo, em Campo Grande (MS).",
});

const PATH = "/servicos/manutencao-e-acompanhamento";

/** Os cinco temas da página (PG-06 AC1). */
const TEMAS: Topico[] = [
  {
    titulo: "Revisões periódicas",
    texto:
      "Retornos combinados com você para conferir a audição e o funcionamento do aparelho ao longo do tempo.",
  },
  {
    titulo: "Limpeza",
    texto:
      "Limpeza cuidadosa do aparelho e orientação de como fazer a manutenção do dia a dia em casa.",
  },
  {
    titulo: "Ajustes",
    texto: "Quando a rotina muda ou algum som incomoda, revemos a regulagem para o seu conforto.",
  },
  {
    titulo: "Ajuste remoto pelo app Beltone",
    texto:
      "Com o app da Beltone, alguns ajustes podem ser feitos a distância, sem precisar vir à clínica.",
  },
  {
    titulo: "Para quem já usa aparelho",
    texto:
      "Adaptado aqui ou em outra clínica, começamos por entender como o aparelho está funcionando na sua rotina.",
  },
];

/** Manutenção e acompanhamento (PG-06). */
export default function ManutencaoEAcompanhamento() {
  return (
    <>
      <ServicoHero
        path={PATH}
        titulo="Manutenção e acompanhamento"
        destaque="O cuidado continua depois da adaptação."
        foto="[Foto do ensaio: limpeza e revisão de aparelho na clínica]"
      >
        Revisões, limpeza e ajustes para o aparelho acompanhar a sua rotina, com a mesma
        fonoaudióloga.
      </ServicoHero>

      <Section surface="light" aria-labelledby="manutencao-temas">
        <div className="flex flex-col gap-10 md:gap-14">
          <div className="reveal flex max-w-[47.5rem] flex-col gap-[18px]">
            <Eyebrow>O que fazemos</Eyebrow>
            <h2 id="manutencao-temas" className="m-0 text-h2 text-accent">
              Um aparelho bem cuidado acompanha o seu dia
            </h2>
          </div>
          <ServicoTopicos topicos={TEMAS} />
        </div>
      </Section>

      <ServicoChamada titulo="Vamos cuidar do seu aparelho">
        <Button href={AGENDAR_HREF} className="w-full sm:w-auto">
          <span className="sm:hidden">Agende sua avaliação</span>
          <span className="hidden sm:inline">Agende sua avaliação auditiva</span>
        </Button>
        <WhatsAppLink
          message={whatsappMessageFor(PATH)}
          variant="outline"
          className="w-full sm:w-auto"
        >
          Conversar no WhatsApp
        </WhatsAppLink>
      </ServicoChamada>
    </>
  );
}
