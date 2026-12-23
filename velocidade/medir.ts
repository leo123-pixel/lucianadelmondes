import { execFile } from "node:child_process";
import { createRequire } from "node:module";
import { dirname, join } from "node:path";
import { promisify } from "node:util";
import { chromium, type FullConfig } from "@playwright/test";
import { MEDICOES, type Medida, mediana, PAGINAS_MEDIDAS, type Resultado } from "./limites";

const rodar = promisify(execFile);
const lighthouse = join(
  dirname(createRequire(__filename).resolve("lighthouse/package.json")),
  "cli/index.js",
);

/** Uma medição em modo celular, o padrão do Lighthouse. */
async function medir(url: string): Promise<Medida | null> {
  try {
    const { stdout } = await rodar(
      process.execPath,
      [
        lighthouse,
        url,
        "--quiet",
        "--only-categories=performance",
        "--output=json",
        "--chrome-flags=--headless --no-sandbox",
      ],
      {
        env: { ...process.env, CHROME_PATH: chromium.executablePath() },
        maxBuffer: 64 * 1024 * 1024,
        timeout: 90_000,
      },
    );
    const { audits, categories } = JSON.parse(stdout);
    const medida = {
      nota: Math.round(categories.performance.score * 100),
      lcp: audits["largest-contentful-paint"].numericValue,
      cls: audits["cumulative-layout-shift"].numericValue,
    };
    return Object.values(medida).every(Number.isFinite) && categories.performance.score !== null
      ? medida
      : null;
  } catch (e) {
    console.error(`${url}: ${e instanceof Error ? e.message.slice(0, 500) : e}`);
    return null;
  }
}

/** Mede as páginas antes dos testes, uma de cada vez, e entrega as medidas a eles. */
export default async function medirTudo(config: FullConfig) {
  const base = config.projects[0]!.use.baseURL!;
  const resultados: Resultado[] = [];
  for (const pagina of PAGINAS_MEDIDAS) {
    // A primeira visita aquece o servidor: o que se mede é a página, não o banco frio.
    await fetch(`${base}${pagina}`).then((r) => r.text());
    const medidas = [];
    for (let i = 0; i < MEDICOES; i++) medidas.push(await medir(`${base}${pagina}`));
    resultados.push({ pagina, medidas });
    const m = mediana({ pagina, medidas });
    const notas = medidas.map((x) => x?.nota ?? "-").join(", ");
    console.log(
      m
        ? `${pagina}: nota ${m.nota} (${notas}), LCP ${Math.round(m.lcp)} ms, CLS ${m.cls.toFixed(3)}`
        : `${pagina}: sem medida`,
    );
  }
  process.env.VELOCIDADE_RESULTADOS = JSON.stringify(resultados);
}
