import { randomUUID } from "node:crypto";
import sharp from "sharp";
import { serviceClient } from "./db";

/**
 * Modelos da vitrine dos e2e do painel (E9): criados pelo service role ou pelo formulário,
 * sempre com o mesmo começo no nome, e apagados no fim com as fotos.
 */
const COMECO = "Beltone Prova";
export const FOTO_DO_SITE = "beltone/modelos/beltone-serene/01.webp";

export const nomeDeTeste = () => `${COMECO} ${randomUUID().slice(0, 8)}`;
export const enderecoDe = (nome: string) => nome.toLowerCase().replaceAll(" ", "-");

export type ModeloDeTeste = { id: string; nome: string; slug: string; fotos: string[] };

/** Um modelo no fim da ordem, com `fotos` fotos do site; `ativo` pede pelo menos uma. */
export async function criarModelo(
  opts: { nome?: string; ativo?: boolean; fotos?: number; destaque?: boolean; ordem?: number } = {},
): Promise<ModeloDeTeste> {
  const db = serviceClient();
  const nome = opts.nome ?? nomeDeTeste();
  const slug = enderecoDe(nome);
  const { data, error } = await db
    .from("hearing_aid_models")
    .insert({
      name: nome,
      slug,
      label: "De prova",
      summary: "Um resumo de prova.",
      is_active: opts.ativo ?? false,
      is_featured: opts.destaque ?? false,
      sort_order: opts.ordem ?? 900,
    })
    .select("id")
    .single();
  if (error) throw error;
  const linhas = Array.from({ length: opts.fotos ?? 0 }, (_, i) => ({
    id: randomUUID(),
    model_id: data.id,
    storage_path: FOTO_DO_SITE,
    alt: `Foto de prova ${i + 1}`,
    sort_order: i + 1,
  }));
  if (linhas.length > 0) {
    const { error: erroFotos } = await db.from("hearing_aid_media").insert(linhas);
    if (erroFotos) throw erroFotos;
  }
  return { id: data.id, nome, slug, fotos: linhas.map((l) => l.id) };
}

/** Apaga os modelos dos testes, as fotos (`on delete cascade`) e os arquivos enviados. */
export async function apagarModelos() {
  const db = serviceClient();
  const { data, error } = await db
    .from("hearing_aid_models")
    .select("id")
    .like("name", `${COMECO}%`);
  if (error) throw error;
  for (const { id } of data) {
    const arquivos = await arquivosDe(id);
    if (arquivos.length > 0) await db.storage.from("media").remove(arquivos);
    const { error: erroModelo } = await db.from("hearing_aid_models").delete().eq("id", id);
    if (erroModelo) throw erroModelo;
  }
}

/** Os arquivos que o painel enviou para o modelo, no bucket `media`. */
export async function arquivosDe(id: string) {
  const { data, error } = await serviceClient().storage.from("media").list(`vitrine/${id}`);
  if (error) throw error;
  return data.map((a) => `vitrine/${id}/${a.name}`);
}

/** O modelo gravado, com as fotos e os apps, ou `null`. */
export async function modeloNoBanco(nome: string) {
  const { data, error } = await serviceClient()
    .from("hearing_aid_models")
    .select("*, hearing_aid_media(id, alt, storage_path, sort_order), model_apps(app_accessory_id)")
    .eq("name", nome)
    .maybeSingle();
  if (error) throw error;
  data?.hearing_aid_media.sort((a, b) => a.sort_order - b.sort_order);
  return data;
}

/** Um JPG de verdade para o campo de arquivo, com a cor dada e dados de câmera. */
export async function jpg(nome = "foto.jpg", lado = 600) {
  const buffer = await sharp({
    create: { width: lado, height: Math.round(lado * 0.75), channels: 3, background: "#c6c6c4" },
  })
    .withExif({ IFD0: { Make: "Camera Teste" } })
    .jpeg()
    .toBuffer();
  return { name: nome, mimeType: "image/jpeg", buffer };
}
