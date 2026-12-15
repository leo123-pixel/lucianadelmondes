import { NotFoundContent } from "@/components/site/not-found-content";

/**
 * 404 do artigo (BP-04, AC 2), quando a página descobre que o artigo não está publicado: o
 * conteúdo do 404 do site, dentro do layout, com o WhatsApp flutuante de sempre.
 */
export default function ArtigoNaoEncontrado() {
  return <NotFoundContent />;
}
