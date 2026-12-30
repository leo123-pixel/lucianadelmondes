# E14b Domínio e e-mail corretos verification

**Verdict**: FAIL
**Proofs**: `proofs.md` at 6f4e295
**Verifier**: independent sub-agent (author != verifier)

## Checks

| Check | Test | Holds |
| --- | --- | --- |
| C1 | `supabase/tests/0035_dominio_oficial.test.sql` `migration replaces the old clinic address in both columns` | yes - reaplica o SQL gravado da 0035 e compara o valor exato das duas colunas |
| C2 | `supabase/tests/0035_dominio_oficial.test.sql` `migration keeps an address set by hand` | yes - prova as duas colunas, uma de cada vez, com a outra no valor antigo |
| C3 | `e2e/privacidade.spec.ts` `privacidade shows the clinic address on the official domain` | yes - todos os links de e-mail do conteúdo têm o texto exato; lista vazia reprova |
| C4 | `src/lib/notifications/settings.test.ts` `falls back to the clinic address on the official domain` | no - só prova o campo ausente; a coluna é `not null`, então na linha real "sem e-mail" é texto vazio, que falha |
| C5 | `src/lib/seo/dominio.test.ts` `the clinic domain in production is official` | yes - endereço literal da especificação, resultado `true` exato |
| C6 | `src/lib/seo/dominio.test.ts` `the swapped domain is not official` | yes - `false` e `noindex, nofollow` exatos; os outros endereços estão em `is only the www address over https in production` |
| C7 | `tests/tooling/dominio-oficial.test.ts` `no current file cites the swapped domain` | no - a busca diferencia maiúsculas e deixa passar o mesmo domínio escrito de outra forma |

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| 1. Com `notification_email` vazio, o aviso à clínica não usa o endereço padrão (DO-04) | Exemplo próprio: `emailSettings(async () => ({ notification_email: "" }))` devolve `""`, e `"  "` devolve `"  "`. O filtro de `src/lib/notifications/settings.ts` só descarta `null` e `undefined`. A coluna é `not null` e sem `check` contra vazio, então o banco aceita `""`; `notify.ts` usa esse valor como destinatário. O defeito é anterior a esta entrega; o valor em produção não foi consultado | Tratar `notification_email` vazio ou só com espaços como ausente e provar os dois casos no teste de C4 | 0caee70, provado por C4 |
| 2. A varredura de C7 não vê o nome antigo com maiúsculas (DO-07); gravidade baixa | Exemplo próprio: um arquivo em `docs/` com `www.PlenitudeCentroAuditivo.com.br` passou; o mesmo em minúsculas reprovou, como deve. Hoje nenhum arquivo está nesse caso | Usar `-i` no `git grep` de `tests/tooling/dominio-oficial.test.ts` | 0caee70, provado por C7 |

## Notes

Fora dos achados, para quem fecha a entrega:

- `proofs.md` registra a árvore suja por um `.pyc` do skill. As provas precisam rodar de novo depois da correção, com a árvore limpa.
- A AD-051 em `.specs/STATE.md` segue ativa e cita o endereço antigo. A AD-052 a corrige de forma explícita, e a varredura exclui `.specs/`.
- Outros exemplos próprios que passaram: o domínio trocado com barra final e sem `www`, o domínio certo sem `.br`, com porta e com caminho continuam provisórios com `noindex, nofollow`; a migration mantém `""`, `CONTATO@plenitudecentroauditivo.com.br` e `x-contato@plenitudecentroauditivo.com.br`, e não falha com a tabela vazia.
