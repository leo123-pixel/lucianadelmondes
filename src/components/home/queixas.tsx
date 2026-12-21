import { CardQueixa } from "@/components/site/card-queixa";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";
import { AGENDAR_HREF } from "@/content/agendamento";

/** As seis queixas da seção "Você se identifica?", com as frases da captura do desktop. */
export const QUEIXAS_HOME = [
  "Escuto, mas não entendo o que as pessoas dizem.",
  "Parece que todo mundo fala baixo demais.",
  "Em casa reclamam do volume da TV.",
  "Tenho um zumbido que não passa.",
  "Em reuniões e ambientes grandes, eu me perco na conversa.",
  "Preciso olhar os lábios para entender.",
] as const;

/** "Você se identifica?": seis cartões, o sexto escuro com o convite para agendar (PG-02 AC3). */
export function HomeQueixas() {
  return (
    <Section surface="light" aria-labelledby="home-queixas" data-home-section="queixas">
      <div className="flex flex-col gap-10 md:gap-14">
        <div className="reveal flex flex-wrap items-end justify-between gap-8">
          <div className="flex max-w-[45rem] flex-col gap-[18px]">
            <Eyebrow>Você se identifica?</Eyebrow>
            <h2 id="home-queixas" className="m-0 text-h2">
              Pedir para repetir não é falta de atenção. Costuma ser audição.
            </h2>
          </div>
          <p className="m-0 max-w-[26.25rem] text-body text-muted">
            A perda auditiva é gradual e silenciosa. Quase sempre, quem percebe primeiro é a
            família.
          </p>
        </div>
        <div className="grid gap-3 md:grid-cols-2 md:gap-5 lg:grid-cols-4" data-queixas="">
          {QUEIXAS_HOME.map((frase, i) => {
            const ultima = i === QUEIXAS_HOME.length - 1;
            return (
              <CardQueixa
                key={frase}
                numero={String(i + 1).padStart(2, "0")}
                frase={frase}
                tone={ultima ? "dark" : "light"}
                link={ultima ? { href: AGENDAR_HREF, label: "Vamos entender juntos" } : undefined}
                linkNoCelular
                className="reveal"
              />
            );
          })}
        </div>
      </div>
    </Section>
  );
}
