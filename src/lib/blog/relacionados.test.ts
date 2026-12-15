import { describe, expect, it } from "vitest";
import { escolherRelacionados } from "./relacionados";
import type { PostLinha } from "./repository";

/** Dia `d` de novembro de 2026, ao meio-dia UTC. */
const dia = (d: number) => `2026-11-${String(d).padStart(2, "0")}T12:00:00Z`;

function post(id: string, categoria: string | null, publicado: string): PostLinha {
  return {
    id,
    slug: `artigo-${id}`,
    title: `Título ${id}`,
    cover_title: null,
    excerpt: null,
    category_id: categoria,
    category_name: categoria ? `Categoria ${categoria}` : null,
    category_slug: categoria ? `categoria-${categoria}` : null,
    reading_minutes: 4,
    published_at: publicado,
    cover_path: null,
    cover_alt: null,
  };
}

const ids = (posts: PostLinha[]) => posts.map((p) => p.id);

describe("blog relacionados", () => {
  it("puts the same category first then the newest never the post itself", () => {
    const atual = { id: "atual", categoriaId: "zumbido" };
    const candidatos = [
      post("outra-nova", "perda", dia(20)),
      post("mesma-antiga", "zumbido", dia(2)),
      post("atual", "zumbido", dia(10)),
      post("outra-media", "perda", dia(15)),
      post("mesma-nova", "zumbido", dia(5)),
    ];

    // As 2 da mesma categoria (mais nova antes) e depois a mais recente das outras.
    expect(ids(escolherRelacionados(atual, candidatos))).toEqual([
      "mesma-nova",
      "mesma-antiga",
      "outra-nova",
    ]);
  });

  it("never repeats a post and shows at most 3", () => {
    const atual = { id: "atual", categoriaId: "zumbido" };
    // O repositório traz os da mesma categoria e os mais recentes: o mesmo post pode vir duas vezes.
    const mesma = post("mesma", "zumbido", dia(20));
    const candidatos = [
      mesma,
      post("a", "perda", dia(19)),
      { ...mesma },
      post("b", "perda", dia(18)),
      post("c", "perda", dia(17)),
      post("d", "perda", dia(16)),
    ];

    expect(ids(escolherRelacionados(atual, candidatos))).toEqual(["mesma", "a", "b"]);
  });

  it("shows only the newest without a category", () => {
    const atual = { id: "atual", categoriaId: null };
    const candidatos = [
      post("sem-categoria", null, dia(1)),
      post("antiga", "zumbido", dia(3)),
      post("nova", "perda", dia(25)),
      post("atual", null, dia(30)),
      post("media", "perda", dia(12)),
    ];

    expect(ids(escolherRelacionados(atual, candidatos))).toEqual(["nova", "media", "antiga"]);
  });

  it("gives an empty list without candidates", () => {
    const atual = { id: "atual", categoriaId: "zumbido" };
    expect(escolherRelacionados(atual, [])).toEqual([]);
    expect(escolherRelacionados(atual, [post("atual", "zumbido", dia(1))])).toEqual([]);
  });
});
