import type { PostLinha } from "./repository";

const maisNovoAntes = (a: PostLinha, b: PostLinha) =>
  Date.parse(b.published_at) - Date.parse(a.published_at);

/**
 * "Continue lendo": até `limite` outros artigos, primeiro os da mesma categoria (mais novos
 * antes), depois os mais recentes; nunca o próprio e sem repetir.
 */
export function escolherRelacionados(
  atual: { id: string; categoriaId: string | null },
  candidatos: PostLinha[],
  limite = 3,
): PostLinha[] {
  const unicos = new Map<string, PostLinha>();
  for (const p of candidatos) {
    if (p.id !== atual.id && !unicos.has(p.id)) unicos.set(p.id, p);
  }
  const todos = [...unicos.values()].sort(maisNovoAntes);
  const mesma =
    atual.categoriaId === null ? [] : todos.filter((p) => p.category_id === atual.categoriaId);
  const resto = todos.filter((p) => !mesma.includes(p));
  return [...mesma, ...resto].slice(0, limite);
}
