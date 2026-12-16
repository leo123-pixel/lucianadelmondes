import { Suspense } from "react";
import { HomeBlog } from "@/components/home/blog";
import { HomeChamadaFinal } from "@/components/home/chamada-final";
import { HomeComoFunciona } from "@/components/home/como-funciona";
import { HomeDepoimentos } from "@/components/home/depoimentos";
import { HomeFaq } from "@/components/home/faq";
import { HomeFundadora } from "@/components/home/fundadora";
import { HomeHero } from "@/components/home/hero";
import { HomeModelos } from "@/components/home/modelos";
import { HomeQueixas } from "@/components/home/queixas";
import { HomeServicos } from "@/components/home/servicos";
import { ClinicaJsonLd } from "@/components/site/json-ld";
import { metadadosDaPagina } from "@/lib/seo/metadados";

// Título e descrição da tabela do E13 (SE-01).
export const metadata = metadadosDaPagina({
  caminho: "/",
  titulo: "Clínica de audiologia em Campo Grande | Plenitude Centro Auditivo",
  descricao:
    "Avaliação auditiva, adaptação de aparelhos auditivos Beltone e acompanhamento com a fonoaudióloga Luciana Delmondes, no Jardim dos Estados, em Campo Grande (MS).",
});

/** Home (PG-02), na ordem da captura home-desktop. */
export default function Home() {
  return (
    <>
      {/* Dados estruturados da clínica (SE-03). */}
      <ClinicaJsonLd />
      <HomeHero />
      <HomeQueixas />
      <HomeServicos />
      <HomeComoFunciona />
      <HomeModelos />
      <HomeFundadora />
      {/* Sem depoimento autorizado a seção não existe: nada no lugar enquanto carrega. */}
      <Suspense fallback={null}>
        <HomeDepoimentos />
      </Suspense>
      <Suspense fallback={null}>
        <HomeBlog />
      </Suspense>
      <HomeFaq />
      <HomeChamadaFinal />
    </>
  );
}
