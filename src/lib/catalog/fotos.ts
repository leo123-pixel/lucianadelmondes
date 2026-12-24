import { getPublicEnv } from "@/env";

/** Fotos enviadas pelo painel (E9): `media/` é o bucket público do Storage. */
const DO_STORAGE = "media/";

/**
 * O endereço de uma foto do catálogo a partir de `storage_path`: arquivo do Storage, URL
 * completa, ou caminho relativo a `public/` (AD-028).
 */
export function enderecoDaFoto(
  caminho: string,
  supabaseUrl = () => getPublicEnv().NEXT_PUBLIC_SUPABASE_URL,
): string {
  if (/^https?:\/\//.test(caminho)) return caminho;
  const relativo = caminho.replace(/^\/+/, "");
  if (relativo.startsWith(DO_STORAGE))
    return `${supabaseUrl().replace(/\/+$/, "")}/storage/v1/object/public/${relativo}`;
  return `/${relativo}`;
}
