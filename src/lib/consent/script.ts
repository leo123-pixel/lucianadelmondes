import { CHAVE_CONSENTIMENTO, VALIDADE_MESES, VERSAO } from "./consentimento";

/**
 * Roda no `<head>`, antes da primeira pintura (E14, LN-01, AC 6): sem uma escolha válida,
 * marca `data-cookies="sem"` no `<html>`, e o CSS mostra o aviso que já veio na página. A
 * regra é a de `lerConsentimento`; script.test.ts passa os mesmos casos pelos dois.
 */
export const COOKIES_SCRIPT = `(function(){var ok=false;try{var v=JSON.parse(localStorage.getItem("${CHAVE_CONSENTIMENTO}"));if(v&&typeof v.data==="string"){var f=new Date(v.data);f.setMonth(f.getMonth()+${VALIDADE_MESES});ok=v.versao===${VERSAO}&&typeof v.estatistica==="boolean"&&typeof v.marketing==="boolean"&&Date.now()<f.getTime()}}catch(e){}if(!ok)document.documentElement.dataset.cookies="sem"})()`;
