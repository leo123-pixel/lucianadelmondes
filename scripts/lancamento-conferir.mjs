// Confere o site publicado antes e depois do lançamento (E14, LN-03). Só lê páginas.
// Uso: pnpm lancamento:conferir https://endereco-do-site
import { executar } from "./conferir/percurso.mjs";

process.exitCode = await executar(process.argv.slice(2), {
  log: (m) => console.log(m),
  erro: (m) => console.error(m),
});
