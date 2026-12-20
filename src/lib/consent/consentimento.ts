/**
 * Escolha de cookies da pessoa (CK-01): guardada no `localStorage` do navegador, com a data.
 * Vale por 12 meses; mais velha, ilegível ou com o armazenamento bloqueado, conta como sem
 * escolha, e então nenhuma ferramenta de medição carrega (CK-02).
 */

export type Escolha = { estatistica: boolean; marketing: boolean; data: string };
export type Categorias = Pick<Escolha, "estatistica" | "marketing">;

export const CHAVE_CONSENTIMENTO = "plenitude.cookies";
const VERSAO = 1;
const VALIDADE_MESES = 12;

/** O armazenamento do navegador, ou `null` quando não existe ou está bloqueado. */
function armazenamento(): Storage | null {
  try {
    if (typeof window === "undefined") return null;
    return window.localStorage ?? null;
  } catch {
    return null;
  }
}

/** A data em que a escolha feita em `data` deixa de valer: 12 meses depois. */
function vencimento(data: Date) {
  const fim = new Date(data.getTime());
  fim.setMonth(fim.getMonth() + VALIDADE_MESES);
  return fim;
}

/** A escolha guardada, ou `null` sem escolha válida. */
export function lerConsentimento(agora: Date = new Date()): Escolha | null {
  try {
    const bruto = armazenamento()?.getItem(CHAVE_CONSENTIMENTO);
    if (!bruto) return null;
    const valor: unknown = JSON.parse(bruto);
    if (typeof valor !== "object" || valor === null) return null;
    const { versao, estatistica, marketing, data } = valor as Record<string, unknown>;
    if (versao !== VERSAO) return null;
    if (typeof estatistica !== "boolean" || typeof marketing !== "boolean") return null;
    if (typeof data !== "string") return null;
    const feita = new Date(data);
    if (Number.isNaN(feita.getTime())) return null;
    if (agora.getTime() >= vencimento(feita).getTime()) return null;
    return { estatistica, marketing, data };
  } catch {
    return null;
  }
}

/**
 * Script do `<head>` (E14, QA-01): roda antes da primeira pintura e marca
 * `<html data-aviso-cookies="mostrar">` quando não há escolha válida, com a mesma chave, versão
 * e validade de `lerConsentimento`. O aviso já vem no HTML do servidor, escondido por CSS; a
 * marca o mostra antes do JavaScript da página, e quem já escolheu nunca o vê piscar.
 */
export const SCRIPT_AVISO_COOKIES = `(function(){var h=document.documentElement,ok=false;try{var b=localStorage.getItem(${JSON.stringify(
  CHAVE_CONSENTIMENTO,
)}),o=b?JSON.parse(b):null;if(o&&typeof o==="object"&&o.versao===${VERSAO}&&typeof o.estatistica==="boolean"&&typeof o.marketing==="boolean"&&typeof o.data==="string"){var f=new Date(o.data);if(!isNaN(f.getTime())){f.setMonth(f.getMonth()+${VALIDADE_MESES});ok=Date.now()<f.getTime()}}}catch(e){}if(!ok)h.dataset.avisoCookies="mostrar"})()`;

type Ouvinte<T> = (valor: T) => void;
const ouvintesEscolha = new Set<Ouvinte<Escolha | null>>();
const ouvintesPreferencias = new Set<Ouvinte<void>>();

/**
 * Guarda a escolha com a data e avisa quem assina. Com o armazenamento bloqueado nada fica
 * guardado: quem assina recebe `null` (sem escolha), sem erro.
 */
export function salvarConsentimento(
  categorias: Categorias,
  agora: Date = new Date(),
): Escolha | null {
  const escolha: Escolha = {
    estatistica: categorias.estatistica,
    marketing: categorias.marketing,
    data: agora.toISOString(),
  };
  let guardada: Escolha | null = null;
  try {
    const store = armazenamento();
    if (store) {
      store.setItem(CHAVE_CONSENTIMENTO, JSON.stringify({ versao: VERSAO, ...escolha }));
      guardada = lerConsentimento(agora);
    }
  } catch {
    guardada = null;
  }
  for (const fn of ouvintesEscolha) fn(guardada);
  return guardada;
}

/** Avisa `fn` a cada escolha salva. Devolve a função que cancela a assinatura. */
export function assinarConsentimento(fn: Ouvinte<Escolha | null>): () => void {
  ouvintesEscolha.add(fn);
  return () => {
    ouvintesEscolha.delete(fn);
  };
}

/** Pede ao aviso de cookies que se abra em "Escolher" ("Preferências de cookies"). */
export function abrirPreferencias() {
  for (const fn of ouvintesPreferencias) fn();
}

/** Avisa `fn` quando alguém pede as preferências. Devolve a função que cancela. */
export function assinarPreferencias(fn: Ouvinte<void>): () => void {
  ouvintesPreferencias.add(fn);
  return () => {
    ouvintesPreferencias.delete(fn);
  };
}
