import type { CardModeloProps } from "@/components/site/card-modelo";

/**
 * Os três modelos da captura da Home. Aparecem enquanto o catálogo (E3/E4) não tiver
 * modelos em destaque. Cada um com a foto oficial do kit Beltone (AD-028, public/beltone/FONTES.md).
 */
export const MODELOS_PLACEHOLDER: CardModeloProps[] = [
  {
    slug: "beltone-envision",
    foto: {
      src: "/beltone/modelos/beltone-envision/01.webp",
      alt: "Beltone Envision microRIE na cor azul-marinho",
    },
    nome: "Beltone Envision",
    rotulo: "Lançamento",
    resumo: "Tecnologia inteligente para transformar o barulho do dia em clareza.",
  },
  {
    slug: "beltone-serene",
    foto: {
      src: "/beltone/modelos/beltone-serene/01.webp",
      alt: "Beltone Serene microRIE na cor champanhe",
    },
    nome: "Beltone Serene",
    rotulo: "Discreto",
    resumo: "Aparelhos minúsculos para uma rotina cheia de conversas.",
  },
  {
    slug: "beltone-rely",
    foto: { src: "/beltone/modelos/beltone-rely/01.webp", alt: "Beltone Rely RIE na cor grafite" },
    nome: "Beltone Rely",
    rotulo: "Essencial",
    resumo: "Recarregável, com streaming e opções de cores.",
  },
];
