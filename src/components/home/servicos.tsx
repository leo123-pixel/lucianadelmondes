import { CardServico } from "@/components/site/card-servico";
import { Eyebrow, FioDourado } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";

/** Serviços da Home (PG-02 AC4), cada um para a sua página. */
export function HomeServicos() {
  return (
    <Section surface="dark" aria-labelledby="home-servicos" data-home-section="servicos">
      <div className="flex flex-col gap-10 md:gap-14">
        <div className="reveal flex max-w-[47.5rem] flex-col gap-[18px]">
          <Eyebrow>Como cuidamos da sua audição</Eyebrow>
          <h2 id="home-servicos" className="m-0 text-h2">
            Cuidado auditivo do primeiro exame ao acompanhamento
          </h2>
          {/* O celular desenha o título sem o fio. */}
          <FioDourado size="longo" className="max-md:hidden" />
        </div>
        <div className="grid gap-3.5 md:grid-cols-2 md:gap-5 lg:grid-cols-4">
          <CardServico
            numero="01"
            titulo="Avaliação auditiva"
            texto="Antes de tratar, entender. Audiometria e exames complementares com tempo para ouvir a sua história e explicar cada resultado."
            href="/servicos/avaliacao-auditiva"
            destaque={{ convite: "Saiba como funciona" }}
            className="reveal md:col-span-2"
          />
          <CardServico
            numero="02"
            titulo="Aparelho auditivo"
            texto="Seleção, adaptação e acompanhamento de aparelhos Beltone, a partir da sua avaliação."
            href="/servicos/adaptacao-de-aparelho-auditivo"
            className="reveal"
          />
          <CardServico
            numero="03"
            titulo="Tampões sob medida"
            texto="Silicone personalizado para natação, uso como EPI, pré ou pós-cirúrgico e pré-molde para ponto musical."
            href="/servicos/tampoes-personalizados"
            className="reveal"
          />
        </div>
      </div>
    </Section>
  );
}
