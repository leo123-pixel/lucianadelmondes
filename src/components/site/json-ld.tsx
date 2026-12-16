import { connection } from "next/server";
import { Suspense } from "react";
import { jsonLd } from "@/lib/blog/schema";
import { urlDoSite } from "@/lib/seo/metadados";
import { clinicaSchema } from "@/lib/seo/schema";
import { getPublicSettings } from "@/lib/settings";

/** Um `<script type="application/ld+json">`, com `<`, `>` e `&` escapados. */
export function JsonLd({ dados }: { dados: object }) {
  return <script type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(dados) }} />;
}

async function ClinicaLida() {
  // Lê `settings` na requisição, nunca na pré-renderização do build.
  await connection();
  return <JsonLd dados={clinicaSchema(await getPublicSettings(), urlDoSite())} />;
}

/**
 * O `MedicalBusiness` da clínica com os dados de `settings` (SE-03, AC 1). Sem marcação
 * enquanto carrega: um JSON-LD só, já com os dados do banco.
 */
export function ClinicaJsonLd() {
  return (
    <Suspense fallback={null}>
      <ClinicaLida />
    </Suspense>
  );
}
