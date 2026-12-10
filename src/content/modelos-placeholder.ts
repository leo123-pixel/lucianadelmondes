import type { CardModeloProps } from "@/components/site/card-modelo";

/**
 * Os três modelos da captura da Home. Aparecem enquanto o catálogo (E3/E4) não tiver
 * modelos em destaque. Sem foto: o cartão mostra o marcador da foto oficial Beltone.
 */
export const MODELOS_PLACEHOLDER: CardModeloProps[] = [
  {
    slug: "beltone-envision",
    nome: "Beltone Envision",
    rotulo: "Lançamento",
    resumo: "Tecnologia inteligente para transformar o barulho do dia em clareza.",
  },
  {
    slug: "beltone-serene",
    nome: "Beltone Serene",
    rotulo: "Discreto",
    resumo: "Aparelhos minúsculos para uma rotina cheia de conversas.",
  },
  {
    slug: "beltone-rely",
    nome: "Beltone Rely",
    rotulo: "Essencial",
    resumo: "Recarregável, com streaming e opções de cores.",
  },
];
