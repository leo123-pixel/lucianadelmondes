import { HomeComoFunciona } from "@/components/home/como-funciona";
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
    </>
  );
}
