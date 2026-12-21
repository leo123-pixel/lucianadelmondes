import { connection } from "next/server";
import { Suspense } from "react";
import { PhoneLink } from "@/components/site/phone-link";
import { Button } from "@/components/ui/button";
import { Section } from "@/components/ui/section";
import { SITE } from "@/content/site";
import { getPublicSettings } from "@/lib/settings";
import { AGENDAR_HREF } from "@/content/agendamento";

/** Celular de `settings`, lido na requisição. */
async function Telefone() {
  await connection();
  const settings = await getPublicSettings();
  return (
    <PhoneLink
      phone={settings.phone_mobile}
      line="mobile"
      variant="outline"
      className="w-full sm:w-auto"
    />
  );
}

/** Chamada final da Home (PG-02 AC13): emblema, "Escuta precisa.", agendar e o telefone. */
export function HomeChamadaFinal() {
  return (
    <Section
      surface="dark"
      aria-labelledby="home-chamada"
      data-home-section="chamada-final"
      className="relative overflow-hidden bg-radial-[60%_80%_at_50%_100%] from-grafite-medio/45 to-grafite"
    >
      {/* Arco ouro da captura: decorativo. */}
      <span
        aria-hidden="true"
        className="pointer-events-none absolute top-[22%] left-1/2 aspect-square w-[26rem] rounded-full border border-ouro/80 md:top-[45%] md:w-[44rem] md:translate-x-[-6%]"
      />
      <div className="relative mx-auto flex max-w-[50rem] flex-col items-center gap-7 text-center">
        {/* Lugar do emblema da marca, como a captura; entra com a logo oficial (AD-019). */}
        <span
          aria-hidden="true"
          data-emblema=""
          className="flex size-[4.75rem] items-center justify-center border border-ouro/40 p-1.5 text-center font-ui text-[0.625rem] leading-tight tracking-[0.12em] text-cinza-nevoa uppercase md:size-[3.75rem]"
        >
          [Emblema]
        </span>
        <h2 id="home-chamada" className="m-0 text-h2">
          Escuta precisa.
        </h2>
        <p className="m-0 text-lead text-muted">
          Escolha o melhor dia e horário. Se precisar mudar, você reagenda sozinho pelo link do
          e-mail.
        </p>
        <div className="flex w-full flex-wrap justify-center gap-3.5">
          <Button href={AGENDAR_HREF} className="w-full sm:w-auto">
            <span className="sm:hidden">Agende sua avaliação</span>
            <span className="hidden sm:inline">Agende sua avaliação auditiva</span>
          </Button>
          <Suspense
            fallback={
              <PhoneLink
                phone={SITE.phone_mobile}
                line="mobile"
                variant="outline"
                className="w-full sm:w-auto"
              />
            }
          >
            <Telefone />
          </Suspense>
        </div>
      </div>
    </Section>
  );
}
