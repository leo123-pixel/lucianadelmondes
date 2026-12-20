// `pnpm lighthouse` (QA-01): sobe o build de produção (`next start`) numa porta própria, mede
// cada página 3 vezes com o Lighthouse no perfil mobile, guarda os relatórios em `lighthouse/`
// e sai com 1 quando alguma página reprova pela mediana. Precisa de `pnpm build` antes e do
// Supabase local rodando (as páginas leem o banco).
import { spawn } from "node:child_process";
import { mkdir, rm, writeFile } from "node:fs/promises";
import { chromium } from "@playwright/test";
import * as chromeLauncher from "chrome-launcher";
import lighthouse from "lighthouse";
import { execucoes, PASTA, veredito } from "./lighthouse-veredito.mjs";

const PORTA = Number(process.env.LIGHTHOUSE_PORT ?? 3200);
const BASE = `http://localhost:${PORTA}`;
// O Chromium que o Playwright instala; `CHROME_PATH` troca por outro.
const CHROME = process.env.CHROME_PATH || chromium.executablePath();

function subirServidor() {
  const servidor = spawn("node_modules/.bin/next", ["start", "--port", String(PORTA)], {
    stdio: ["ignore", "ignore", "inherit"],
    detached: true,
  });
  return servidor;
}

async function esperarServidor(servidor) {
  const limite = Date.now() + 60_000;
  while (Date.now() < limite) {
    if (servidor.exitCode !== null) throw new Error("O `next start` parou. Rodou `pnpm build`?");
    try {
      const r = await fetch(BASE);
      if (r.ok) return;
    } catch {
      // ainda subindo
    }
    await new Promise((ok) => setTimeout(ok, 500));
  }
  throw new Error(`O servidor não respondeu em ${BASE} em 60 s.`);
}

async function medir(url) {
  const chrome = await chromeLauncher.launch({
    chromePath: CHROME,
    chromeFlags: ["--headless=new", "--no-sandbox", "--disable-dev-shm-usage"],
  });
  try {
    const resultado = await lighthouse(url, {
      port: chrome.port,
      output: "json",
      logLevel: "error",
      onlyCategories: ["performance"],
    });
    return { lhr: resultado?.lhr, json: resultado?.report };
  } finally {
    await chrome.kill();
  }
}

async function main() {
  await rm(PASTA, { recursive: true, force: true });
  await mkdir(PASTA, { recursive: true });
  const servidor = subirServidor();
  const parar = () => {
    try {
      process.kill(-servidor.pid, "SIGTERM");
    } catch {
      // já parou
    }
  };
  process.on("SIGINT", () => {
    parar();
    process.exit(130);
  });
  try {
    await esperarServidor(servidor);
    const resultados = [];
    for (const { pagina, execucao, relatorio } of execucoes()) {
      try {
        const { lhr, json } = await medir(`${BASE}${pagina}`);
        if (json) await writeFile(relatorio, Array.isArray(json) ? json[0] : json);
        resultados.push({ pagina, lhr });
        const nota = lhr?.categories?.performance?.score;
        const lcp = lhr?.audits?.["largest-contentful-paint"]?.numericValue;
        console.log(
          `${pagina} #${execucao}: nota ${nota == null ? "-" : Math.round(nota * 100)}, LCP ${
            lcp == null ? "-" : `${Math.round(lcp)} ms`
          }`,
        );
      } catch (erro) {
        resultados.push({ pagina, erro: erro instanceof Error ? erro.message : String(erro) });
        console.log(`${pagina} #${execucao}: erro ${erro}`);
      }
    }
    const { ok, falhas, avisos, tabela } = veredito(resultados);
    console.log("\nMediana de 3 execuções (Lighthouse mobile):");
    console.table(
      tabela.map(({ pagina, nota, lcp }) => ({
        página: pagina,
        nota: nota ?? "-",
        "LCP (s)": lcp == null ? "-" : (lcp / 1000).toFixed(2),
      })),
    );
    if (avisos.length) {
      console.warn(`\nAviso (LCP, não reprova):\n${avisos.map((a) => `  - ${a}`).join("\n")}`);
    }
    if (!ok) {
      console.error(`\nReprovado:\n${falhas.map((f) => `  - ${f}`).join("\n")}`);
      process.exitCode = 1;
    } else {
      console.log("\nTodas as páginas com nota 90 ou mais.");
    }
  } finally {
    parar();
  }
}

main().catch((erro) => {
  console.error(erro instanceof Error ? erro.message : erro);
  process.exit(1);
});
