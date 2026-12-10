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

/** Home (PG-02), na ordem da captura home-desktop. */
export default function Home() {
  return (
    <>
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
