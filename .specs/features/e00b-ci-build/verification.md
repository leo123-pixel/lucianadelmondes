# E0b Build do CI com variáveis de teste verification

**Verdict**: FAIL
**Proofs**: `proofs.md` at bcc0fd8 (lido em `HEAD` 8e75d2d; o diff de `bcc0fd8..8e75d2d` só toca `.specs/`)
**Verifier**: independent sub-agent (author != verifier)

## Checks

| Check | Test | Holds |
| --- | --- | --- |
| C1 | `Run build` / `build ok sem variáveis do ambiente` | não - o `env -i` vale só para o script; o `pnpm build` herda o ambiente de quem roda a prova, e a prova não confere as 7 variáveis que o AC 1 nomeia (`EMAIL_FROM` e `CRON_SECRET` são opcionais em `src/env.ts`, o build passa sem elas) |
| C2 | `Run nosecret` / `ci sem secrets` | sim - o `grep` cobre o `ci.yml` inteiro (inclui `env:` do workflow) e falha se aparecer `secrets.`; só não pega a forma `secrets['X']`, que hoje não existe no arquivo |
| C3 | `Run build` / `build ok sem variáveis do ambiente` | não - é a mesma prova local do C1, não lê o check `build` do PR; o AC 3 fala do job no PR |

## Experimentos próprios (descartáveis, em `HEAD` 8e75d2d)

- Controle negativo: sem `.env.local`, `env -i PATH="$PATH" HOME="$HOME" pnpm build` sai com 1 e "Variáveis de ambiente inválidas: NEXT_PUBLIC_SITE_URL (ausente), ..." no prerender de `/api/cron/lembretes`. A prova do C1 falha, então, quando o arquivo falta num ambiente vazio.
- Script e build os dois em ambiente vazio: `env -i PATH="$PATH" HOME="$HOME" sh -c 'sh scripts/ci-env-build.sh && pnpm build'` sai com 0 e `/api/cron/lembretes` sai `ƒ`.
- Valores contra o schema: `.env.local` carregado com `@next/env` e passado a `parseEnv(serverSchema, ...)` passa (`EMAIL_FROM` com espaços e `<...>` lido inteiro, segredos com 64 caracteres, `NEXT_PUBLIC_SITE_URL` aceito por `z.url()`).
- Mesmo arquivo sem `EMAIL_FROM` e `CRON_SECRET`: `parseEnv` também passa, logo a prova do C1 seguiria verde com um script que esquecesse as duas.
- Script rodado duas vezes: 7 linhas, mesmas chaves, segredos novos a cada vez (`>` sobrescreve; idempotente nas chaves).
- Check do PR: a execução 50619401941 (`pull_request`, `headSha` 8e75d2d) e a 50619386790 (`push`) têm o job `build` `completed success`. O claim do C3 é verdadeiro hoje, mas isso não está em `proofs.md`.

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| A prova do C1 não roda o build "num ambiente sem nenhuma variável do site": num shell com as variáveis exportadas ela passa mesmo que o script não escreva nada | `**Run build**:` em `tasks.md` - `env -i ... sh scripts/ci-env-build.sh && pnpm build`; o `env -i` termina no `&&` | pôr o `pnpm build` também sob `env -i` (ex.: `env -i PATH="$PATH" HOME="$HOME" sh -c 'sh scripts/ci-env-build.sh && pnpm build'`, que passa em `HEAD`) | 6511cf9 - `ci-env-build.check.sh` roda script e build sob `env -i` e sai com 1 se uma das 7 variáveis vier do ambiente (C1) |
| A prova do C1 não confere as 7 variáveis do AC 1; um script sem `EMAIL_FROM` e `CRON_SECRET` deixa o build verde | `src/env.ts` - `EMAIL_FROM: optional(...)`, `CRON_SECRET: optional(...)`; `parseEnv` passa no arquivo sem as duas | afirmar que as chaves do `.env.local` escrito são exatamente as 7 do AC 1 (ex.: `grep -c` de cada nome ou comparação da lista de chaves) | 6511cf9 - a prova confere as 7 chaves exatas e imprime "as 7 variáveis de teste"; sem `CRON_SECRET` sai com 1 (C1) |
| C3 usa a prova local do C1 e não falharia se o check `build` do PR ficasse vermelho | `## Checks` - C3 com `Proof: run build`; `proofs.md` não cita execução do GitHub Actions | prova que lê o check do PR (ex.: `gh run view <id> --json jobs` filtrando `build` com `conclusion` `success`), ou registrar a execução 50619401941 como prova | 6511cf9 - `ci-build-pr.check.sh 2` lê o check `build` do head do PR; contra o PR #1 (vermelho) sai com 1 (C3) |
| O script sobrescreve `.env.local` sem checar, e a prova `Run build` o chama na árvore de trabalho: rodar a prova numa máquina de desenvolvimento apaga o `.env.local` real e deixa o de teste no lugar, e builds e e2e locais seguintes usam chaves fictícias sem aviso | `scripts/ci-env-build.sh` - `} > .env.local`; após o `check_proofs.py` havia um `.env.local` com `sb_publishable_ci_build_sem_acesso` na raiz (removido nesta verificação) | o script recusar sobrescrever um `.env.local` existente fora do CI (ex.: sair com erro se o arquivo existe e `CI` não está definido), ou a prova rodar numa cópia temporária e apagar o arquivo ao fim | 6511cf9 - o script só imprime (o CI grava com `> .env.local`); a prova guarda e devolve um `.env.local` existente |
