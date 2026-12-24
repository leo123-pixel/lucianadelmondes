# E14 Qualidade e lançamento Specification

**Approved**: 2026-12-23 - user: "Aprovar e enviar" (resposta a "Você aprova a especificação do E14 e o envio dos commits do E14 para a branch claude/busy-sagan-0l3hv0?")

## Problem Statement

As telas da Etapa 1 estão prontas, mas falta o que garante o lançamento: a velocidade no celular está abaixo da meta, ninguém confere o site publicado e não há guia para a clínica nem checklist. Além disso, o endereço provisório `lucianadelmondes.vercel.app` já é público e se declara aberto ao Google, com marcadores como "[horários a confirmar]" e com a vitrine, antes da consulta ao CRFa.

## Goals

- [ ] Nota 90 ou mais no Lighthouse em modo celular e carregamento principal (LCP) abaixo de 2,5 s em 7 páginas, conferidos no CI.
- [ ] O Google só indexa o site no domínio oficial.
- [ ] Um comando diz se o site publicado está pronto para o lançamento e lista o que falta.
- [ ] A clínica usa a agenda, a vitrine e os leads com um guia próprio.

## Out of Scope

| Feature | Reason |
| --- | --- |
| Publicar, entrar na `main`, mexer em DNS, contas ou banco de produção | Cada ação pede autorização própria (CLAUDE.md, Processo; AD-050, 6); o E14 entrega o checklist e o comando |
| Escrever ou carregar os 3 artigos | Dependem dos textos da Luciana (C-12); se atrasarem, o site sai sem eles (AD-050, 5) |
| Fotos do ensaio, cores e fichas dos modelos, horário de atendimento | Conteúdo da cliente (C-02, C-04, C-10); o comando de conferência lista o que ainda é marcador |
| Consulta ao CRFa 5ª Região | É da Luciana (C-06); entra no checklist como trava |
| Refazer os testes de agendamento, reagendamento, cancelamento, lead, axe e RLS | Já existem e rodam no CI (`e2e/agendar`, `link`, `vitrine`, `pages`; `supabase/tests/0016`); E14-02, E14-04 e E14-09 são só conferidos |
| Serviço pago de monitoramento | A conferência diária cobre o lançamento |
| Mudança de desenho das telas para ganhar velocidade | As capturas aprovadas continuam valendo |

---

## Assumptions & Open Questions

| Assumption / decision | Chosen default | Rationale | Confirmed? |
| --- | --- | --- | --- |
| Escopo e ordem de publicação | As 6 regras do E14 | AD-050 | y - AD-050 |
| Indexação | O site só se abre ao Google quando está em produção e `NEXT_PUBLIC_SITE_URL` é `https://www.plenitudecentroauditivo.com.br`; em qualquer outro endereço, todas as páginas saem com `noindex` | O endereço provisório já é público; a regra se liga sozinha no domínio oficial, sem chave para alguém esquecer | y - aprovação da spec |
| Marcadores no lançamento | Qualquer marcador "[...]" visível numa página pública reprova a conferência | Texto provisório não vai ao ar no domínio oficial; hoje aparecem na Home, na vitrine, nos modelos, no contato e no blog | y - aprovação da spec |
| Páginas medidas | Home, Vitrine, um modelo, as 2 landings, Blog e um artigo | PLAN E14-03 | y - AD-050 |
| Nota do Lighthouse | Mediana de 3 medições por página, contra o build de produção no CI | Uma medição só varia de uma vez para outra | y - aprovação da spec |
| Ponto de partida (medido em 2026-12-23, uma vez por página, no ambiente local) | Home 72, Vitrine 88, Modelo 85, landings 86 e 90, Blog 91, Artigo 85; LCP de 3,0 a 3,7 s | Causas vistas: logo de 277 KB, texto do aviso de cookies que só aparece depois do JavaScript e deslocamento na Home quando as fontes chegam | y - aprovação da spec |
| Lista de termos proibidos | Passa a pegar "R $" com espaço e termos com caractere invisível no meio | Lacuna achada no E9; a aprovação desta especificação vale como a revisão da Onbind que a lista pede | y - aprovação da spec |
| Conferência diária | Uma tarefa agendada do GitHub roda o comando no endereço de produção uma vez por dia; a falha aparece no GitHub e gera o aviso por e-mail dele | Cobre "monitoramento" de E14-08 sem serviço novo | y - aprovação da spec |
| Guia da clínica | `docs/guia-da-clinica.md`, em português simples, com imagens das telas feitas com dados inventados | E14-07; nenhum dado de paciente real | y - aprovação da spec |

**Open questions:** none.

### Dimensions

| Dimension | Where |
| --- | --- |
| Input validation & bounds | LN-03 AC 2 (endereço do comando) |
| Failure / partial-failure states | LN-03 AC 3 e 4 |
| Idempotency / duplicate handling | LN-03 AC 5: só lê, pode repetir |
| Auth boundaries & rate limits | LN-03 AC 1 (painel fechado); limites do Supabase Auth em LN-05 AC 2 |
| Concurrency / ordering | LN-05 AC 3 (ordem das migrations) |
| Data lifecycle / expiry | N/A because nenhum dado novo é gravado |
| Observability | LN-03 AC 6 |
| External-dependency failure | LN-03 AC 4 |
| State-transition integrity | LN-02 AC 1 e 2 (antes e depois do domínio) |

---

## User Stories

### P1: Site rápido no celular ⭐ MVP

**User Story**: Como paciente no celular, quero que a página abra rápido, para achar a clínica sem esperar.

**Why P1**: RT-04 e E14-03.

**Acceptance Criteria**:

1. The system SHALL ter nota de desempenho 90 ou mais no Lighthouse em modo celular, pela mediana de 3 medições, em `/`, `/aparelhos-auditivos`, `/aparelhos-auditivos/beltone-envision`, `/lp/avaliacao-auditiva`, `/lp/aparelhos-auditivos`, `/blog` e `/blog/5-sinais-de-que-voce-nao-esta-ouvindo-bem`.
2. The system SHALL ter LCP abaixo de 2.500 ms nas mesmas páginas e medições.
3. The system SHALL ter deslocamento de conteúdo (CLS) de no máximo 0,1 nas mesmas páginas e medições.
4. IF uma das 7 páginas não cumpre um dos três limites THEN the CI SHALL falhar e dizer a página, a medida e o valor.
5. The system SHALL entregar a logo do cabeçalho com no máximo 40 KB no celular, sem mudar cor, forma nem proporção do desenho.
6. The system SHALL mostrar o aviso de cookies ao visitante sem escolha gravada e não mostrar a quem já escolheu, com nenhuma ferramenta carregada antes do aceite.

**Independent Test**: rodar o comando de velocidade e ler a tabela das 7 páginas.

---

### P1: Google só no domínio oficial ⭐ MVP

**User Story**: Como responsável técnica, quero que o endereço provisório fique fora do Google, para o site só aparecer depois do CRFa e da revisão.

**Why P1**: Risco de conformidade aberto hoje.

**Acceptance Criteria**:

1. WHILE o endereço do site não é `https://www.plenitudecentroauditivo.com.br`, the system SHALL responder toda página com `noindex, nofollow`, mesmo em produção.
2. WHILE o site está em produção no domínio oficial, the system SHALL deixar indexar as páginas que o E13 já define como indexáveis e manter `noindex` nas landings, no agendamento pelo link e no painel.
3. WHILE o endereço do site não é o oficial, the system SHALL servir `/robots.txt` sem a linha do sitemap e sem bloquear as páginas públicas, para o buscador conseguir ler o `noindex`.

**Independent Test**: subir o build com o endereço provisório e com o oficial e comparar o `noindex` da Home.

---

### P1: Conferência do site publicado ⭐ MVP

**User Story**: Como responsável técnica, quero um comando que confira o site no ar, para lançar sem esquecer nada.

**Why P1**: E14-08.

**Acceptance Criteria**:

1. WHEN alguém roda `pnpm lancamento:conferir <endereço>` THEN the command SHALL conferir e listar, um por linha: HTTPS; redirecionamento do domínio sem `www` para o `www`; resposta 200 das páginas do sitemap, das landings e do login; identificação da clínica em cada página pública; termo proibido ou "Dra."; marcador "[...]" visível; `noindex` e sitemap conforme o endereço; `/admin` fechado para quem não entrou; `/avaliacao-auditiva` levando à landing; página inexistente com 404.
2. IF o endereço falta ou não é um `https://` válido THEN the command SHALL sair com erro e mostrar como usar, sem fazer nenhum pedido.
3. IF um item reprova THEN the command SHALL terminar os outros itens, mostrar a página e o motivo e sair com código 1.
4. IF uma página não responde em 15 segundos THEN the command SHALL tentar mais uma vez e, na segunda falha, marcar o item como reprovado.
5. The command SHALL só ler páginas, sem enviar formulário, criar agendamento nem gravar lead.
6. WHERE a variável `SITE_URL` está configurada no GitHub, the system SHALL rodar a conferência uma vez por dia contra esse endereço.
7. WHEN todos os itens passam THEN the command SHALL mostrar "Tudo certo." e sair com código 0.

**Independent Test**: rodar contra o servidor de teste com uma página reprovada e com tudo certo.

---

### P1: Conformidade em tudo que o Google e as redes leem ⭐ MVP

**User Story**: Como fonoaudióloga, quero que nenhum termo proibido apareça nem no resultado do Google, para cumprir o Código de Ética.

**Why P1**: E14-01; a varredura atual lê o texto visível, os textos alternativos e os títulos de elementos, mas não o título da aba, a descrição e os dados estruturados.

**Acceptance Criteria**:

1. IF um termo proibido ou "Dra." aparece no título, na descrição, nos textos de compartilhamento ou nos dados estruturados de uma rota pública THEN the CI SHALL falhar com a rota e o termo.
2. WHEN o sitemap lista uma rota fixa que a varredura não conhece THEN the CI SHALL falhar com a rota.
3. The system SHALL tratar "R $ 10", com qualquer espaço entre "R" e "$", como termo proibido.
4. The system SHALL achar um termo proibido mesmo com caractere invisível entre as letras.
5. The system SHALL continuar aceitando "promoção da saúde", "promoção de saúde", "compreender" e "compreensão".

**Independent Test**: pôr "grátis" na descrição de uma página e ver a varredura falhar.

---

### P1: Guia e checklists ⭐ MVP

**User Story**: Como fonoaudióloga, quero um guia curto e uma lista do que assinar, para usar o painel e lançar com segurança.

**Why P1**: E14-05, E14-07, E14-08 e E14-10.

**Acceptance Criteria**:

1. The system SHALL ter `docs/guia-da-clinica.md` com passo a passo e imagem para entrar e recuperar a senha, ver e mudar o status de um agendamento, mudar a disponibilidade, bloquear um período, cadastrar um modelo com foto, mostrar e ocultar um modelo e responder um lead.
2. The system SHALL ter `docs/lancamento/checklist-lancamento.md` com, em ordem e com quem faz cada item: contas e segredos de produção, domínio e HTTPS, e-mail do domínio (SPF, DKIM e DMARC), envio de e-mail do Supabase Auth e o limite dele, endereço de redefinição de senha, conta da Luciana, cópia diária do banco, medição (GA4 e Meta conforme `docs/plan/PLAN.md`), Search Console, Perfil da Empresa no Google, um agendamento real de teste com cancelamento, e a conferência do site.
3. The checklist de lançamento SHALL pôr a entrada da correção de reservas simultâneas (migration 0028) antes da entrada das migrations 0029 a 0033, e dizer como voltar à versão anterior do site.
4. The checklist de lançamento SHALL marcar como travas do lançamento a resposta do CRFa 5ª Região e a aprovação do conteúdo pela Luciana, sem a data nem a assinatura preenchidas por nós.
5. The system SHALL ter `docs/lancamento/checklist-cffa-lgpd.md` com cada regra da tabela de conformidade do PRD, como o site cumpre, onde conferir, e espaço para data e assinatura da Luciana.
6. The guia e os checklists SHALL usar "Fonoaudióloga", nunca "Dra.", e não trazer senha, chave, e-mail pessoal nem dado de paciente real.

**Independent Test**: uma pessoa que nunca viu o painel bloqueia um dia seguindo só o guia.

---

## Edge Cases

- IF o sitemap do endereço conferido está vazio ou não abre THEN the command SHALL reprovar esse item e conferir a lista de páginas fixas.
- IF `NEXT_PUBLIC_SITE_URL` traz barra no fim THEN the system SHALL tratar como o mesmo endereço oficial.
- IF `NEXT_PUBLIC_SITE_URL` é o domínio sem `www` THEN the system SHALL manter `noindex`.
- WHILE o visitante não tem JavaScript, the system SHALL seguir mostrando todas as páginas públicas como hoje.

---

## Requirement Traceability

| Requirement ID | Story | Phase | Status |
| --- | --- | --- | --- |
| LN-01 | P1: Site rápido no celular | T4, T5, T6, T7 | Verified |
| LN-02 | P1: Google só no domínio oficial | T3, T7 | Verified |
| LN-03 | P1: Conferência do site publicado | T8, T9, T10 | Verified |
| LN-04 | P1: Conformidade em tudo que o Google e as redes leem | T1, T2 | Verified |
| LN-05 | P1: Guia e checklists | T11, T12, T13 | Verified |

**Coverage:** 5 total, 5 mapped to tasks, 0 unmapped.

---

## Sources

- `docs/PRD.md` RT-02, RT-04, RT-08, RT-10, VT-04 e a tabela "Conformidade ética CFFa e LGPD"
- `docs/plan/PLAN.md` E14-01 a E14-10, C-01 a C-13 e "Configuração das contas no lançamento"
- `.specs/STATE.md` AD-003, AD-040, AD-043, AD-050 e o Handoff
- `.github/workflows/ci.yml`, `.github/workflows/deploy.yml`, `src/lib/seo/`, `e2e/pages.spec.ts`

---

## Success Criteria

- [x] As 7 páginas passam nos três limites no CI.
- [ ] O endereço provisório responde `noindex` em toda página.
- [ ] No dia do lançamento, a conferência mostra "Tudo certo." no domínio oficial.
