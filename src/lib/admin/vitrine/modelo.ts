import { type ErroDeCampo, erroDeTermo } from "./termos";

/*
 * O formulário do modelo (VL-02): leitura, limites, endereço e termos proibidos. Sem banco,
 * para a tela e o servidor usarem as mesmas regras.
 */

export const OBRIGATORIO = "Preencha este campo.";
export const NOME_REPETIDO = "Já existe um modelo com este nome.";

export const GRAUS = [
  { valor: "leve", rotulo: "Leve" },
  { valor: "moderada", rotulo: "Moderada" },
  { valor: "severa", rotulo: "Severa" },
  { valor: "profunda", rotulo: "Profunda" },
] as const;

export const ESTILOS = [
  { valor: "receptor_no_canal", rotulo: "Receptor no canal" },
  { valor: "intra_auricular", rotulo: "Intra-auricular" },
  { valor: "retroauricular", rotulo: "Retroauricular" },
] as const;

export const CONEXOES = [
  { valor: "bluetooth", rotulo: "Bluetooth" },
  { valor: "streaming", rotulo: "Streaming" },
  { valor: "app", rotulo: "Aplicativo" },
] as const;

/** Os campos de uma linha ou de um parágrafo, com o limite de cada um (AC 6). */
export const LIMITES = {
  nome: 80,
  rotulo: 30,
  resumo: 200,
  descricao: 2000,
  indicacao: 200,
  nivel: 60,
} as const;
export type CampoDeTexto = keyof typeof LIMITES;

const LINHAS = 12;
const POR_LINHA = 160;
export type CampoDeLinhas = "recursos" | "cores";

/** O que a pessoa digitou, como veio. */
export type ValoresModelo = Record<CampoDeTexto | CampoDeLinhas, string> & {
  id: string;
  graus: string[];
  estilos: string[];
  conexoes: string[];
  recarregavel: boolean;
  discreto: boolean;
  apps: string[];
};

export type ErrosModelo = Partial<Record<CampoDeTexto | CampoDeLinhas, ErroDeCampo>>;

/** O que `save_model` recebe em `p_data`; o endereço só vale na criação. */
export type DadosModelo = {
  slug: string;
  name: string;
  label: string | null;
  summary: string;
  description: string | null;
  indicated_for: string | null;
  technology_level: string | null;
  hearing_loss_degrees: string[];
  styles: string[];
  features: string[];
  colors: string[];
  rechargeable: boolean;
  connectivity: string[];
  is_discreet: boolean;
};

export const modeloVazio = (id: string): ValoresModelo => ({
  id,
  nome: "",
  rotulo: "",
  resumo: "",
  descricao: "",
  indicacao: "",
  nivel: "",
  recursos: "",
  cores: "",
  graus: [],
  estilos: [],
  conexoes: [],
  recarregavel: false,
  discreto: false,
  apps: [],
});

export function lerModelo(dados: FormData): ValoresModelo {
  // O navegador manda as quebras de linha como \r\n.
  const texto = (nome: string) => {
    const valor = dados.get(nome);
    return typeof valor === "string" ? valor.replace(/\r\n?/g, "\n") : "";
  };
  const marcados = (nome: string) =>
    dados.getAll(nome).filter((v): v is string => typeof v === "string");
  return {
    id: texto("id"),
    nome: texto("nome"),
    rotulo: texto("rotulo"),
    resumo: texto("resumo"),
    descricao: texto("descricao"),
    indicacao: texto("indicacao"),
    nivel: texto("nivel"),
    recursos: texto("recursos"),
    cores: texto("cores"),
    graus: marcados("graus"),
    estilos: marcados("estilos"),
    conexoes: marcados("conexoes"),
    recarregavel: dados.has("recarregavel"),
    discreto: dados.has("discreto"),
    apps: marcados("apps"),
  };
}

/** Endereços de `/aparelhos-auditivos/` que já são de outra página. */
const RESERVADOS = new Set(["apps-e-acessorios"]);

/** O endereço da página do modelo, a partir do nome: "Beltone Rely 2" vira "beltone-rely-2". */
export const enderecoDoModelo = (nome: string) =>
  nome
    .normalize("NFKD")
    .replace(/\p{Mn}/gu, "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const linhasDe = (texto: string) =>
  texto
    .split("\n")
    .map((linha) => linha.trim())
    .filter(Boolean);

/** Só as opções do formulário, na ordem dele: outro valor não passa do servidor. */
const escolhidas = (opcoes: readonly { valor: string }[], marcadas: string[]) =>
  opcoes.map((o) => o.valor).filter((valor) => marcadas.includes(valor));

function erroDeTexto(campo: CampoDeTexto, valor: string): ErroDeCampo | null {
  if (!valor) return campo === "nome" || campo === "resumo" ? { mensagem: OBRIGATORIO } : null;
  if (valor.length > LIMITES[campo])
    return { mensagem: `Use até ${LIMITES[campo]} caracteres. Agora são ${valor.length}.` };
  return erroDeTermo(valor);
}

function erroDeLinhas(linhas: string[]): ErroDeCampo | null {
  if (linhas.length > LINHAS)
    return { mensagem: `Use até ${LINHAS} linhas. Agora são ${linhas.length}.` };
  const longa = linhas.findIndex((linha) => linha.length > POR_LINHA);
  if (longa >= 0)
    return {
      mensagem: `Use até ${POR_LINHA} caracteres por linha. A linha ${longa + 1} tem ${linhas[longa].length}.`,
    };
  return erroDeTermo(linhas.join("\n"));
}

/** Confere o formulário (AC 5 a 8). `novo`: o nome ainda vira endereço. */
export function validarModelo(
  valores: ValoresModelo,
  { novo }: { novo: boolean },
): { ok: true; dados: DadosModelo } | { ok: false; erros: ErrosModelo } {
  const texto = Object.fromEntries(
    (Object.keys(LIMITES) as CampoDeTexto[]).map((campo) => [campo, valores[campo].trim()]),
  ) as Record<CampoDeTexto, string>;
  const recursos = linhasDe(valores.recursos);
  const cores = linhasDe(valores.cores);
  const slug = enderecoDoModelo(texto.nome);

  const erros: ErrosModelo = {};
  for (const campo of Object.keys(LIMITES) as CampoDeTexto[]) {
    const erro = erroDeTexto(campo, texto[campo]);
    if (erro) erros[campo] = erro;
  }
  if (!erros.nome && !slug) erros.nome = { mensagem: OBRIGATORIO };
  if (!erros.nome && novo && RESERVADOS.has(slug)) erros.nome = { mensagem: NOME_REPETIDO };
  const deRecursos = erroDeLinhas(recursos);
  if (deRecursos) erros.recursos = deRecursos;
  const deCores = erroDeLinhas(cores);
  if (deCores) erros.cores = deCores;
  if (Object.keys(erros).length > 0) return { ok: false, erros };

  return {
    ok: true,
    dados: {
      slug,
      name: texto.nome,
      label: texto.rotulo || null,
      summary: texto.resumo,
      description: texto.descricao || null,
      indicated_for: texto.indicacao || null,
      technology_level: texto.nivel || null,
      hearing_loss_degrees: escolhidas(GRAUS, valores.graus),
      styles: escolhidas(ESTILOS, valores.estilos),
      features: recursos,
      colors: cores,
      rechargeable: valores.recarregavel,
      connectivity: escolhidas(CONEXOES, valores.conexoes),
      is_discreet: valores.discreto,
    },
  };
}
