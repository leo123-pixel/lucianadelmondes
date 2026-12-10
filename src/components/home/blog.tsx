import Link from "next/link";
import { connection } from "next/server";
import { Button } from "@/components/ui/button";
import { Eyebrow } from "@/components/ui/eyebrow";
import { Section } from "@/components/ui/section";
import { getLatestPosts, type LatestPostsFetcher } from "@/lib/blog/latest";
import { cx } from "@/lib/cx";

/** Capas sem foto, na sequência da captura: grafite, branco e bronze. */
const CAPAS = [
  { surface: "dark", className: "bg-grafite text-accent" },
  { surface: "light", className: "bg-raised text-accent border-b border-surface" },
  { surface: "dark", className: "bg-bronze text-off-white" },
] as const;

/**
 * Os 3 posts publicados mais recentes (PG-02 AC10 e AC11). Sem post, ou sem banco, a
 * seção inteira não aparece.
 */
export async function HomeBlog({ fetcher }: { fetcher?: LatestPostsFetcher }) {
  // Lê o banco na requisição, nunca na pré-renderização do build.
  if (!fetcher) await connection();
  const posts = await getLatestPosts(3, fetcher);
  if (posts.length === 0) return null;

  return (
    <Section surface="light" aria-labelledby="home-blog" data-home-section="blog">
      <div className="flex flex-col gap-10 md:gap-14">
        <div className="reveal flex flex-wrap items-end justify-between gap-8">
          <div className="flex max-w-[45rem] flex-col gap-[18px]">
            <Eyebrow>Blog</Eyebrow>
            <h2 id="home-blog" className="m-0 text-h2">
              Para entender a sua audição
            </h2>
          </div>
          <Button href="/blog" variant="link">
            Ver todos os artigos
          </Button>
        </div>
        <ul className="m-0 grid list-none gap-5 p-0 md:grid-cols-3">
          {posts.map((post, i) => {
            const capa = CAPAS[i % CAPAS.length]!;
            return (
              <li key={post.slug} className="reveal">
                <Link
                  href={`/blog/${post.slug}`}
                  className="group flex h-full flex-col overflow-hidden rounded-card-sm border border-surface bg-raised transition duration-500 hover:-translate-y-1.5 hover:border-(--color-accent-text) focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-(--color-accent-text)"
                  data-post=""
                >
                  <div
                    data-surface={capa.surface}
                    className={cx(
                      "flex aspect-[16/10] items-center justify-center p-8 text-center",
                      capa.className,
                    )}
                  >
                    <h3 className="m-0 text-[1.625rem] leading-[1.2]">{post.titulo}</h3>
                  </div>
                  <div className="flex flex-col gap-3 p-7">
                    {(post.categoria || post.minutos) && (
                      <p
                        className="m-0 font-ui text-eyebrow tracking-[0.2em] text-accent uppercase"
                        data-post-meta=""
                      >
                        {[post.categoria, post.minutos ? `${post.minutos} min` : null]
                          .filter(Boolean)
                          .join(" · ")}
                      </p>
                    )}
                    <p className="m-0 text-body text-(--color-text)">{post.resumo}</p>
                  </div>
                </Link>
              </li>
            );
          })}
        </ul>
      </div>
    </Section>
  );
}
