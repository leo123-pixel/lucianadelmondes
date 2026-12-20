# E14 Qualidade e lançamento (enxugado) Specification

**Approved**: 2026-12-20 - user: "Aprovar e seguir (Recomendado)"

## Problem Statement

O site está quase pronto para a Etapa 1, mas falta o que prova a qualidade antes do lançamento e o que guia quem vai lançar e usar. A varredura CFFa, o axe, os e2e de agendamento e lead e os testes de RLS já existem e rodam na CI (AD-048); falta medir a performance, fazer a varredura acompanhar o conteúdo real e escrever os documentos que a clínica assina e usa. Pelo AD-048, o E14 aproveita esses testes em vez de reescrevê-los.

## Goals

- [ ] A CI falha quando uma página medida fica abaixo de 90 de performance no Lighthouse mobile; LCP de 2,5 s ou mais vira aviso (AD-050).
- [ ] A varredura de conformidade e de acessibilidade cobre toda URL do sitemap, de modo que modelo ou artigo novo entra sem mudar o teste.
- [ ] Um smoke test de leitura roda contra qualquer endereço, inclusive o de produção, sem gravar nada.
- [ ] O checklist CFFa e LGPD, o guia do painel e o checklist de lançamento estão em `docs/`, prontos para a Luciana e para quem lançar.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Reescrever a varredura CFFa, o axe, os e2e de agendamento e lead e os testes de RLS (E14-01, E14-02, E14-04, E14-09) | Já existem e rodam na CI (`e2e/pages.spec.ts`, `e2e/agendar.spec.ts`, `e2e/link.spec.ts`, `e2e/emails-lead.spec.ts`, `supabase/tests/0016_matriz_rls.test.sql`); AD-048. Só muda a fonte das páginas da varredura (QA-02). |
| Deploy, DNS, contas e segredos de produção, monitoramento ligado (execução do E14-08) | Usuário em 2026-12-20: "Só o checklist e o smoke test (Recomendado)". Cada ação remota pede autorização própria. |
| Seed do conteúdo real: 3 artigos e catálogo (E14-06) e a revisão final com a cliente (E14-10) | Dependem do material da clínica (C-04, C-12). Usuário em 2026-12-20: "Preparar e deixar pendente (Recomendado)". |
| A assinatura do checklist e o treinamento presencial | São da Luciana e da clínica; o épico entrega os documentos. |
| Vitrine, leads e blog no painel | E9 e E10 ficam para a Etapa 2 (AD-048); o guia diz que ainda não existem. |
| Lighthouse em desktop e notas de acessibilidade, SEO e boas práticas | RT-04 fixa só a performance mobile; acessibilidade já é provada pelo axe. |

---

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Como o Lighthouse roda | Job próprio na CI, contra o build de produção local (`next start`) com o Supabase local, perfil mobile padrão do Lighthouse, 3 execuções por página; a mediana decide | Usuário em 2026-12-20: "Na CI, barrando abaixo de 90 (Recomendado)" | y |
| LCP de 2,5 s ou mais | Aviso no log do job, sem falhar; a nota abaixo de 90 continua barrando | Depois da logo otimizada, a máquina do GitHub mediu notas de 90 a 99 e LCP de 2,2 a 3,4 s; descer o LCP pediria mudar o carregamento das fontes ou do JavaScript. Usuário em 2026-12-20: "Nota barra, LCP vira aviso (Recomendado)" (AD-050) | y |
| Páginas medidas | `/`, `/aparelhos-auditivos`, `/aparelhos-auditivos/beltone-envision`, `/lp/avaliacao-auditiva`, `/lp/aparelhos-auditivos`, `/blog` e `/blog/5-sinais-de-que-voce-nao-esta-ouvindo-bem` | São as do E14-03 no plano (Home, Vitrine, Modelo, Landings, Blog, Artigo), com um modelo e um artigo do seed | y |
| Fonte das páginas da varredura | Toda URL de `/sitemap.xml`, convertida em caminho, mais as vistas fora do sitemap que a varredura já cobre (busca e categoria do blog, 404, link inválido, landings, passos do `/agendar` e páginas do link) | Usuário em 2026-12-20: "Ler as páginas do sitemap (Recomendado)" | y |
| Alcance do lançamento | Checklist em `docs/` e smoke test de leitura; nenhuma ação remota | Usuário em 2026-12-20: "Só o checklist e o smoke test (Recomendado)" | y |
| Conteúdo da clínica | Checklist CFFa e LGPD pronto para assinar; o checklist de lançamento lista as pendências da clínica (C-01 a C-13 do plano) ainda abertas | Usuário em 2026-12-20: "Preparar e deixar pendente (Recomendado)" | y |
| Guia do painel (E14-07) | Um guia curto em `docs/guia-do-painel.md`, em pt-BR, para a equipe da clínica | Entrou no E14 enxugado (AD-048, "Enxugar") | y |
| Onde o smoke test busca o endereço | Variável `SMOKE_URL`; sem ela, o endereço local dos e2e | Um só teste serve ao local e à produção; aprovado com o spec | y |
| Páginas do smoke test | `/`, `/aparelhos-auditivos`, um modelo, `/blog`, um artigo, `/agendar`, `/contato`, `/robots.txt`, `/sitemap.xml` e `/admin/login` | Uma por área pública e o painel; o modelo e o artigo saem do próprio sitemap, para servir à produção com conteúdo real; aprovado com o spec | y |

**Open questions:** none - all resolved or logged above.

---

## User Stories

### P1: Performance medida na CI ⭐ MVP

**User Story**: Como responsável técnico, quero que a CI meça a performance mobile das páginas principais para que nenhuma mudança deixe o site lento sem eu saber.

**Why P1**: RT-04 é requisito de lançamento e hoje nada o mede.

**Acceptance Criteria**:

1. WHEN a CI roda em um push THEN o sistema SHALL medir com o Lighthouse mobile cada uma das 7 páginas listadas nas Assumptions, 3 vezes cada, no build de produção local
2. IF a mediana da nota de performance de alguma página ficar abaixo de 90 THEN o sistema SHALL falhar o job e nomear a página e a nota
3. IF a mediana do LCP de alguma página for de 2,5 s ou mais THEN o sistema SHALL registrar um aviso no log que nomeia a página e o LCP, sem falhar o job (AD-050)
4. IF uma página medida não responder 200 THEN o sistema SHALL falhar o job e nomear a página
5. WHEN o job termina THEN o sistema SHALL guardar os relatórios do Lighthouse como artefato da execução

**Independent Test**: rodar o job localmente com uma página deixada lenta de propósito e ver o job falhar com o nome dela.

---

### P1: Varredura que acompanha o conteúdo ⭐ MVP

**User Story**: Como responsável técnico, quero que a varredura CFFa e de acessibilidade leia as páginas do sitemap para que um modelo ou artigo novo seja conferido sem mudar o teste.

**Why P1**: O conteúdo real (E14-06) vai trocar o catálogo e os artigos; com a lista fixa, as páginas novas ficariam fora da varredura.

**Acceptance Criteria**:

1. The system SHALL varrer, nos testes de termo proibido e "Dra." e de axe de `e2e/pages.spec.ts`, cada caminho de URL presente em `/sitemap.xml`
2. The system SHALL continuar varrendo as vistas fora do sitemap que a varredura já cobre: busca e categoria do blog, a página 404, o link inválido, as landings, os passos do `/agendar` e as páginas do link
3. WHEN um modelo ativo ou artigo publicado novo entra no banco THEN o sistema SHALL incluí-lo na varredura sem mudança no código do teste
4. IF `/sitemap.xml` não responder 200 ou não trouxer nenhuma URL THEN o sistema SHALL falhar a varredura em vez de passar sem páginas
5. IF uma URL do sitemap apontar para outro host que não o do site THEN o sistema SHALL falhar a varredura e nomear a URL

**Independent Test**: publicar um artigo de teste com um termo proibido no corpo e ver a varredura falhar nele.

---

### P1: Smoke test de lançamento ⭐ MVP

**User Story**: Como quem lança o site, quero um teste curto de leitura que rode contra qualquer endereço para conferir a produção logo depois do deploy sem gravar nada nela.

**Why P1**: É o passo de conferência do checklist de lançamento.

**Acceptance Criteria**:

1. WHERE a variável `SMOKE_URL` estiver definida, o sistema SHALL rodar o smoke test contra esse endereço; sem ela, contra o endereço local dos e2e
2. WHEN o smoke test roda THEN o sistema SHALL conferir que `/`, `/aparelhos-auditivos`, `/blog`, `/agendar`, `/contato` e `/admin/login` respondem 200 e mostram um título de nível 1
3. WHEN o smoke test roda THEN o sistema SHALL conferir que o primeiro modelo e o primeiro artigo listados no `/sitemap.xml` respondem 200 e mostram um título de nível 1
4. WHEN o smoke test roda THEN o sistema SHALL conferir que `/robots.txt` e `/sitemap.xml` respondem 200
5. WHEN o smoke test abre `/admin/login` THEN o sistema SHALL conferir que a página traz `noindex`
6. The system SHALL não enviar formulário, não agendar e não fazer login durante o smoke test
7. IF uma página do smoke test não responder 200 THEN o sistema SHALL falhar e nomear a página e o status

**Independent Test**: rodar com `SMOKE_URL` apontando para o build local e ver passar; apontar para um endereço sem o site e ver falhar.

---

### P2: Checklist CFFa e LGPD para assinar

**User Story**: Como Luciana, quero um checklist do que o site cumpre do CFFa e da LGPD, com a prova de cada item, para assinar antes do lançamento.

**Why P2**: E14-05 é requisito de lançamento, mas não bloqueia o código.

**Acceptance Criteria**:

1. The system SHALL ter `docs/checklist-cffa-lgpd.md` em pt-BR, com um item por regra de conformidade do `CLAUDE.md` e por regra de LGPD do PRD (aviso de cookies e ferramentas só depois do aceite, página de privacidade, nenhum dado clínico no sistema, WhatsApp mascarado no painel, links de agendamento com prazo)
2. The system SHALL citar em cada item o arquivo de teste que o prova, e cada arquivo citado SHALL existir no repositório
3. The system SHALL terminar o checklist com campos de nome, data e assinatura da responsável técnica em branco
4. The system SHALL não conter termo proibido nem "Dra." no checklist, salvo dentro da lista que os nomeia como proibidos

**Independent Test**: um teste lê o checklist e confere que cada arquivo citado existe.

---

### P2: Guia do painel

**User Story**: Como equipe da clínica, quero um guia curto do painel para entrar, ver a agenda e cuidar dos horários sem depender de ajuda.

**Why P2**: E14-07; a clínica precisa dele para usar o painel no lançamento.

**Acceptance Criteria**:

1. The system SHALL ter `docs/guia-do-painel.md` em pt-BR, institucional em "nós", com uma seção para cada página do painel: entrar, recuperar a senha, sair, a lista de agendamentos, mudar o status, as regras de disponibilidade e os bloqueios
2. The system SHALL dizer no guia quanto tempo a sessão dura e o que acontece quando ela expira
3. The system SHALL dizer no guia que a vitrine, os leads e o blog ainda não estão no painel e que os leads chegam por e-mail
4. The system SHALL nomear no guia cada botão pelo texto que a tela mostra, igual ao do código
5. The system SHALL não conter termo proibido nem "Dra." no guia

**Independent Test**: um teste confere que cada rótulo citado no guia aparece nos componentes do painel.

---

### P2: Checklist de lançamento

**User Story**: Como quem lança o site, quero um checklist em ordem com tudo o que precisa estar pronto e conferido para lançar sem esquecer nenhum passo.

**Why P2**: E14-08 enxugado: o checklist e o smoke test, sem a execução.

**Acceptance Criteria**:

1. The system SHALL ter `docs/lancamento.md` em pt-BR com os passos em ordem: contas e segredos de produção, domínio e HTTPS com o apex levando ao www, e-mail do domínio (SPF, DKIM, DMARC na Resend), migrations e deploy pelo workflow de produção, primeira conta do painel, configuração das contas do GA4 e da Meta, Search Console, smoke test com `SMOKE_URL` e o que acompanhar na primeira semana
2. The system SHALL nomear cada variável de ambiente de produção que o código lê, e cada uma SHALL existir no código
3. The system SHALL repetir as configurações de conta do GA4 e da Meta escritas em `docs/plan/PLAN.md` (E14-08)
4. The system SHALL listar as pendências da clínica ainda abertas (C-01 a C-13 do plano) que bloqueiam o lançamento, incluindo a consulta ao CRFa (C-06)
5. The system SHALL marcar cada passo que precisa de autorização explícita do responsável antes de ser feito

**Independent Test**: um teste confere que cada variável citada no checklist aparece no código.

---

## Edge Cases

- IF o Lighthouse não conseguir abrir uma página medida THEN o sistema SHALL falhar o job com o nome da página (QA-01, AC 4)
- IF `/sitemap.xml` vier vazio THEN o sistema SHALL falhar a varredura (QA-02, AC 4)
- WHEN o sitemap trouxer a mesma página duas vezes THEN o sistema SHALL varrê-la uma vez
- IF o sitemap não tiver nenhum modelo ou nenhum artigo THEN o smoke test SHALL falhar e dizer qual dos dois falta
- IF `SMOKE_URL` terminar com barra THEN o sistema SHALL montar os caminhos sem barra dupla

---

## Requirement Traceability

| Requirement ID | Story | Phase | Status |
| --- | --- | --- | --- |
| QA-01 | P1: Performance medida na CI | Execute | Implementing |
| QA-02 | P1: Varredura que acompanha o conteúdo | Execute | Implementing |
| QA-03 | P1: Smoke test de lançamento | Execute | Implementing |
| QA-04 | P2: Checklist CFFa e LGPD | Execute | Implementing |
| QA-05 | P2: Guia do painel | Execute | Implementing |
| QA-06 | P2: Checklist de lançamento | Execute | Implementing |

**Coverage:** 6 total, 6 mapped to tasks, 0 unmapped

---

## Sources

- `docs/plan/PLAN.md` E14 (E14-01 a E14-10) e "Configuração das contas no lançamento (E14-08)" - o épico original e as configurações de conta
- `docs/PRD.md` RT-02, RT-04, RT-08, RT-10 - domínio, performance, acessibilidade, medição e segurança
- `.specs/STATE.md` AD-048 - E9 na Etapa 2 e E14 enxugado
- `CLAUDE.md` - regras de conformidade CFFa e técnicas

---

## Success Criteria

- [ ] O job de Lighthouse passa na CI com as 7 páginas em 90 ou mais; o LCP de cada uma aparece no relatório e, quando chega a 2,5 s, como aviso (AD-050).
- [ ] A varredura cobre todas as URLs do sitemap e falha num artigo de teste com termo proibido.
- [ ] O smoke test passa contra o build local com `SMOKE_URL`.
- [ ] Os três documentos estão em `docs/`, com cada teste, rótulo e variável citados existindo no repositório.
