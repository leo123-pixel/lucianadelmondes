// Guarda dos scripts db:*: sai com 1 e mostra como instalar quando a CLI do Supabase não roda.
import { spawnSync } from "node:child_process";

const result = spawnSync("supabase", ["--version"], { stdio: "ignore", shell: false });

if (result.error || result.status !== 0) {
  console.error(
    [
      "A CLI do Supabase não foi encontrada.",
      "Instale com:",
      "  pnpm add -D supabase",
      "Se ela já está no package.json, rode `pnpm install` (e `pnpm rebuild supabase` se o binário não foi baixado).",
      "O Docker também precisa estar rodando para `pnpm db:start`.",
    ].join("\n"),
  );
  process.exit(1);
}
