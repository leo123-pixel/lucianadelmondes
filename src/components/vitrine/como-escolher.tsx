import { Eyebrow } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";

/** As 4 etapas da escolha, como na captura da vitrine; a landing usa as mesmas. */
export const ETAPAS_ESCOLHA = [
  { numero: "I", titulo: "Avaliação", texto: "Exames e conversa sobre a sua rotina." },
  {
    numero: "II",
    titulo: "Seleção",
    texto: "Os modelos que fazem sentido para o seu caso, explicados.",
  },
  { numero: "III", titulo: "Adaptação", texto: "Ajuste fino e orientação de uso." },
  {
    numero: "IV",
    titulo: "Acompanhamento",
    texto: "Retornos, manutenção e ajustes na clínica ou à distância.",
  },
] as const;

/** "Como é a escolha" (AP-02, captura; AP-06): o aparelho vem depois da avaliação. */
export function ComoEscolher({ id = "como-escolher" }: { id?: string }) {
  return (
    <Section surface="dark" aria-labelledby={id} data-vitrine-section="como-escolher">
      <div className="flex flex-col gap-12">
        <div className="flex max-w-[45rem] flex-col gap-[18px]">
          <Eyebrow>Como é a escolha</Eyebrow>
          <h2 id={id} className="m-0 text-h2">
            Ninguém escolhe aparelho pela vitrine. Começa pela sua história.
          </h2>
        </div>
        <ol className="m-0 grid list-none gap-5 p-0 sm:grid-cols-2 lg:grid-cols-4" data-etapas="">
          {ETAPAS_ESCOLHA.map((etapa) => (
            <li
              key={etapa.numero}
              className="flex flex-col gap-3 border-t border-surface px-8 pt-8"
            >
              <span aria-hidden="true" className="font-display text-[1.375rem] text-accent">
                {etapa.numero}
              </span>
              <p className="m-0 font-ui text-[0.875rem] font-medium tracking-[0.16em] uppercase">
                {etapa.titulo}
              </p>
              <p className="m-0 text-body text-muted">{etapa.texto}</p>
            </li>
          ))}
        </ol>
      </div>
    </Section>
  );
}
