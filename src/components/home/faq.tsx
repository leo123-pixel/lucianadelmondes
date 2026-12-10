import { Accordion } from "@/components/ui/accordion";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";
import { FAQ_HOME } from "@/content/faq";

/** "Antes de agendar": as 5 perguntas da captura, da mesma fonte de /duvidas (PG-02 AC12). */
export function HomeFaq() {
  return (
    <Section surface="dark" aria-labelledby="home-faq" data-home-section="faq">
      <div className="mx-auto flex max-w-[60rem] flex-col gap-10">
        <div className="reveal flex flex-col gap-[18px]">
          <Eyebrow>Dúvidas frequentes</Eyebrow>
          <h2 id="home-faq" className="m-0 text-h2">
            Antes de agendar
          </h2>
        </div>
        <Accordion items={FAQ_HOME} firstOpen />
      </div>
    </Section>
  );
}
