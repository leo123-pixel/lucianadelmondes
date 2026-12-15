import { cx } from "@/lib/cx";

/** O `id` do texto do artigo: a barra de leitura mede o quanto dele já passou. */
export const ID_TEXTO_ARTIGO = "texto-do-artigo";

/**
 * Tipografia do texto, como a captura: parágrafos de 21 px com linha de até 72 caracteres,
 * o primeiro maior; intertítulos em Cinzel na cor de destaque da superfície (bronze no claro,
 * AD-021); figura num quadro com a legenda embaixo.
 */
const TIPOGRAFIA = cx(
  "max-w-[45rem] text-body leading-[1.9] text-(--color-text)",
  "[&>p:first-child]:text-[1.4375rem] [&>p:first-child]:leading-[1.8]",
  "[&_p]:m-0 [&_p]:mb-7",
  "[&_h2]:m-0 [&_h2]:mt-14 [&_h2]:mb-5 [&_h2]:text-[clamp(1.5rem,2.4vw,1.875rem)] [&_h2]:leading-[1.25] [&_h2]:text-accent",
  "[&_h3]:m-0 [&_h3]:mt-10 [&_h3]:mb-4 [&_h3]:text-[1.5rem] [&_h3]:leading-[1.25] [&_h3]:text-accent",
  "[&_h4]:m-0 [&_h4]:mt-8 [&_h4]:mb-3 [&_h4]:font-ui [&_h4]:text-[1.125rem] [&_h4]:font-medium",
  "[&_ul]:mb-7 [&_ul]:list-disc [&_ul]:pl-7 [&_ol]:mb-7 [&_ol]:list-decimal [&_ol]:pl-7 [&_li]:mb-2",
  "[&_a]:text-accent [&_a]:underline [&_a]:underline-offset-4 [&_a:hover]:opacity-80",
  "[&_blockquote]:m-0 [&_blockquote]:mb-7 [&_blockquote]:border-l [&_blockquote]:border-(--color-accent-text) [&_blockquote]:pl-6 [&_blockquote]:italic",
  "[&_hr]:my-10 [&_hr]:border-0 [&_hr]:border-t [&_hr]:border-surface",
  "[&_figure]:mx-0 [&_figure]:my-10 [&_figure]:flex [&_figure]:flex-col [&_figure]:gap-8 [&_figure]:rounded-[1.25rem] [&_figure]:border [&_figure]:border-surface [&_figure]:bg-off-white [&_figure]:px-6 [&_figure]:pt-10 [&_figure]:pb-6 md:[&_figure]:px-8",
  "[&_figure_img]:mx-auto [&_figure_img]:h-auto [&_figure_img]:w-full md:[&_figure_img]:w-[calc(100%-2.5rem)]",
  "[&_img]:h-auto [&_img]:max-w-full",
  "[&_figcaption]:font-ui [&_figcaption]:text-[0.8125rem] [&_figcaption]:leading-[1.5] [&_figcaption]:tracking-[0.1em] [&_figcaption]:text-grafite-medio",
);

/**
 * O texto do artigo (BP-04, AC 6). Recebe o HTML já limpo pela lista de permitidos
 * (`limparHtml`, em `buscarArtigo`) e só o mostra.
 */
export function CorpoArtigo({ html }: { html: string }) {
  return (
    <article
      id={ID_TEXTO_ARTIGO}
      data-corpo-artigo=""
      className={TIPOGRAFIA}
      dangerouslySetInnerHTML={{ __html: html }}
    />
  );
}
