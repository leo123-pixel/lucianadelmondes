import { useId } from "react";
import { Eyebrow } from "@/components/ui/eyebrow";

type CabecalhoBlogProps = {
  /** Busca atual (`?q=`), já lida e aparada. */
  q: string | null;
  /** Slug da categoria atual (`?categoria=`), mantida na busca nova. */
  categoria: string | null;
};

/**
 * Topo de `/blog`, como a captura: eyebrow, título, texto e a busca (BP-02, BP-03). A busca
 * é um formulário GET comum: funciona sem JavaScript, mantém a categoria e volta à página 1.
 */
export function CabecalhoBlog({ q, categoria }: CabecalhoBlogProps) {
  const id = useId();
  return (
    <div className="flex flex-col gap-6">
      <Eyebrow>Blog</Eyebrow>
      <h1 className="m-0 max-w-[45rem] text-h1">Para entender a sua audição</h1>
      <div className="flex flex-wrap items-center justify-between gap-x-10 gap-y-6">
        <p className="m-0 text-lead text-muted">
          Artigos curtos, com fontes, para você e para a sua família.
        </p>
        <form role="search" method="get" action="/blog" className="relative w-full sm:w-[22.5rem]">
          <label htmlFor={id} className="sr-only">
            Buscar artigos
          </label>
          <svg
            width="18"
            height="18"
            viewBox="0 0 24 24"
            fill="none"
            stroke="currentColor"
            strokeWidth="1.8"
            aria-hidden="true"
            className="pointer-events-none absolute top-1/2 left-5 -translate-y-1/2 text-(--color-text)"
          >
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" />
          </svg>
          <input
            id={id}
            type="search"
            name="q"
            defaultValue={q ?? ""}
            placeholder="Buscar: zumbido, aparelho, audiograma"
            enterKeyHint="search"
            className="min-h-[54px] w-full rounded-pill border border-(--color-border) bg-raised pr-5 pl-12 font-ui text-[1.125rem] text-(--color-text) placeholder:text-(--color-text-muted) focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-(--color-accent-text)"
          />
          {categoria && <input type="hidden" name="categoria" value={categoria} />}
        </form>
      </div>
    </div>
  );
}
