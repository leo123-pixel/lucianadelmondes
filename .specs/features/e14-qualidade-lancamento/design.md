# E14 Qualidade e lançamento (enxugado) Design

**Spec**: `.specs/features/e14-qualidade-lancamento/spec.md`
**Status**: Approved

## Medição de partida

Lighthouse 12, perfil mobile, uma execução por página, build de produção em `next start` e Supabase local, em 2026-12-20:

| Página | Nota | LCP | CLS | Elemento do LCP |
| --- | --- | --- | --- | --- |
| `/` | 73 | 3,6 s | 0,308 | parágrafo do aviso de cookies |
| `/aparelhos-auditivos` | 87 | 3,4 s | 0 | parágrafo do aviso de cookies |
| `/aparelhos-auditivos/beltone-envision` | 85 | 3,0 s | 0 | parágrafo do aviso de cookies |
| `/lp/avaliacao-auditiva` | 85 | 3,0 s | 0 | parágrafo do aviso de cookies |
| `/lp/aparelhos-auditivos` | 89 | 3,1 s | - | - |
| `/blog` | 90 | 3,1 s | - | - |
| `/blog/5-sinais-de-que-voce-nao-esta-ouvindo-bem` | 84 | 3,1 s | 0 | parágrafo do aviso de cookies |

Nenhuma página cumpre o LCP de 2,5 s. Duas causas explicam quase tudo:

1. **O aviso de cookies nasce só no navegador.** `AvisoCookies` lê a escolha no `localStorage` e, no servidor, responde "com escolha"; o aviso aparece depois que o JavaScript carrega. O Lighthouse abre sem escolha guardada, e o parágrafo do aviso vira o maior texto pintado, tarde: o LCP fica 1,3 a 1,7 s depois do FCP (1,5 a 2,1 s).
2. **Na home, a foto do topo pula quando as fontes chegam.** O texto do topo troca a fonte de reserva pela web font e muda de altura; o bloco `[data-hero-foto]` desce (CLS 0,308).

## Decisões

### O aviso de cookies vai no primeiro HTML

O aviso passa a sair no HTML do servidor, escondido por CSS. Um script inline curto no `<head>`, que roda antes da primeira pintura, lê a escolha no `localStorage` com a mesma chave e a mesma validação de versão de `src/lib/consent/consentimento.ts` e marca `<html data-aviso-cookies="mostrar">` quando não há escolha válida. O CSS mostra o aviso só com essa marca. Depois da hidratação, o componente segue como hoje: botões, "Escolher", foco, espaço no fim da página.

- Quem já escolheu não vê o aviso piscar: a marca não é posta antes da primeira pintura.
- Sem JavaScript, o aviso continua escondido, como hoje: os botões dependem de JavaScript.
- A escolha continua só no navegador; nada novo vai para o servidor nem para cookie (CK-01 e a privacidade do E13 não mudam).
- O projeto não tem CSP, então o script inline não pede mudança de cabeçalho. Se um CSP entrar depois, o script precisa de nonce ou hash.

Alternativa descartada: guardar a escolha num cookie lido pelo servidor. Muda o armazenamento aprovado no E13 e manda a escolha ao servidor a cada visita.

### O topo da home reserva o espaço do texto

O bloco de texto do topo da home ganha altura mínima igual à que ocupa com as web fonts, nas larguras em que a foto fica abaixo dele, para a troca de fonte não mexer na foto. As fontes continuam com `display: "swap"`; trocar para `optional` mudaria o visual da marca em conexões lentas.

### Lighthouse num script do projeto

`scripts/lighthouse.mjs` sobe o build de produção numa porta própria, roda o pacote `lighthouse` (dependência de desenvolvimento) 3 vezes por página com o Chromium que o Playwright já instala, grava os relatórios em `lighthouse/` e decide pela mediana com uma função pura em `scripts/lighthouse-veredito.mjs`. Um job `lighthouse` na CI roda o script depois do build, com o Supabase local, e guarda `lighthouse/` como artefato. O `@lhci/cli` foi descartado: o servidor de resultados dele não é usado, e as regras de mediana e de status 200 ficam mais claras numa função testada.

### Varredura pelo sitemap

`src/lib/qualidade/sitemap.ts` tem funções puras: `caminhosDoSitemap(xml, host)` (caminhos únicos, erro com URL de outro host ou lista vazia), `primeiroModeloEArtigo(caminhos)` e `juntarUrl(base, caminho)`. `e2e/pages.spec.ts` busca `/sitemap.xml` no `beforeAll` e varre esses caminhos mais as vistas fora do sitemap. `SITE_PAGES` continua para os testes que dependem dela (cabeçalho, rodapé e WhatsApp).

### Smoke test

`e2e/lancamento.spec.ts`, no projeto `chromium`, usa `SMOKE_URL` quando definida e a `baseURL` dos e2e quando não. Só faz `GET`: nada de formulário, login ou agendamento.

### Documentos e seus testes

Os três documentos ficam em `docs/`. Cada um tem um teste em `tests/docs/` que lê o arquivo e confere o que pode ser conferido: arquivos citados existem, rótulos citados aparecem nos componentes do painel, variáveis citadas aparecem no código, nenhum termo proibido (pela lista única de `src/lib/compliance/forbidden-terms.ts`).

## Riscos

- O runner da CI é mais lento ou mais rápido que este container; a mediana de 3 reduz o ruído, mas uma página perto de 90 pode oscilar. Se oscilar, a decisão volta ao usuário, sem afrouxar o limite por conta própria.
- Corrigido o aviso, alguma página pode ainda ficar abaixo de 90 por outra causa (CSS que bloqueia a pintura, cerca de 1 s estimado na home). A tarefa de medição final diz qual e por quê.
