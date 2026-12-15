import { expect } from "@playwright/test";
import { env, serviceClient } from "./db";

/**
 * Leitura da caixa do Mailpit do Supabase local pela API HTTP. Os testes rodam em paralelo:
 * cada um busca só pelo seu destinatário (e-mail sorteado) ou, nos avisos da clínica, pelo
 * nome único do paciente, e apaga só as mensagens que achou, nunca a caixa inteira.
 */

export type Endereco = { Name: string; Address: string };

export type Resumo = {
  ID: string;
  Subject: string;
  To: Endereco[];
  Attachments: number;
  Created: string;
};

export type Anexo = { PartID: string; FileName: string; ContentType: string };

export type Mensagem = {
  ID: string;
  Subject: string;
  From: Endereco;
  To: Endereco[];
  ReplyTo: Endereco[];
  Text: string;
  HTML: string;
  Attachments: Anexo[];
};

const base = () => env("MAILPIT_URL").replace(/\/+$/, "");

async function pedir(caminho: string, init?: RequestInit) {
  const resposta = await fetch(`${base()}${caminho}`, init);
  if (!resposta.ok) throw new Error(`Mailpit ${caminho}: ${resposta.status}`);
  return resposta;
}

/** Um e-mail que nenhum outro teste usa. */
export function testEmail(prefixo = "paciente") {
  return `${prefixo}-${Date.now()}-${Math.random().toString(36).slice(2, 8)}@teste.local`;
}

/** Uma palavra só de letras que nenhum outro teste usa, para pôr no nome do paciente. */
export function testWord() {
  const letras = "abcdefghijklmnopqrstuvwxyz";
  let palavra = "";
  for (let i = 0; i < 10; i++) palavra += letras[Math.floor(Math.random() * letras.length)];
  return `Zz${palavra}`;
}

/** As mensagens que a busca do Mailpit acha (`to:<e-mail>`, palavras do corpo). */
export async function buscar(query: string): Promise<Resumo[]> {
  const resposta = await pedir(`/api/v1/search?limit=200&query=${encodeURIComponent(query)}`);
  const corpo = (await resposta.json()) as { messages: Resumo[] };
  return corpo.messages;
}

/** Espera a busca achar exatamente `quantas` mensagens e as devolve. */
export async function esperar(query: string, quantas: number, timeout = 15_000) {
  let achadas: Resumo[] = [];
  await expect(async () => {
    achadas = await buscar(query);
    expect(achadas).toHaveLength(quantas);
  }).toPass({ timeout });
  return achadas;
}

export async function ler(id: string): Promise<Mensagem> {
  return (await (await pedir(`/api/v1/message/${id}`)).json()) as Mensagem;
}

/** O conteúdo de um anexo, como texto. */
export async function anexo(id: string, partId: string): Promise<string> {
  return (await pedir(`/api/v1/message/${id}/part/${partId}`)).text();
}

/** Apaga só as mensagens dadas. */
export async function apagar(ids: string[]) {
  if (ids.length === 0) return;
  await pedir("/api/v1/messages", {
    method: "DELETE",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ IDs: ids }),
  });
}

/** Apaga tudo o que as buscas acham (as mensagens de um teste). */
export async function apagarBuscas(queries: string[]) {
  const ids = new Set<string>();
  for (const query of queries) for (const m of await buscar(query)) ids.add(m.ID);
  await apagar([...ids]);
}

/** O endereço que recebe os avisos da clínica (`settings.notification_email`). */
export async function enderecoDosAvisos(): Promise<string> {
  const { data, error } = await serviceClient()
    .from("settings")
    .select("notification_email")
    .eq("id", 1)
    .single();
  if (error) throw error;
  return data.notification_email;
}

/** O valor de uma linha `CHAVE:valor` de um `.ics` (sem dobra). */
export function campoIcs(ics: string, chave: string): string | undefined {
  const linha = ics
    .replace(/\r\n[ \t]/g, "")
    .split("\r\n")
    .find((l) => l.startsWith(`${chave}:`));
  return linha?.slice(chave.length + 1);
}

/** Os links de um e-mail pelo texto: o `href` de cada `<a>` cujo texto é `rotulo`. */
export function linksDe(html: string, rotulo: string): string[] {
  const links: string[] = [];
  const rx = /<a\b[^>]*href="([^"]*)"[^>]*>([\s\S]*?)<\/a>/g;
  for (const m of html.matchAll(rx)) {
    const texto = (m[2] ?? "").replace(/<[^>]*>/g, "").trim();
    if (texto === rotulo) links.push((m[1] ?? "").replace(/&amp;/g, "&"));
  }
  return links;
}
