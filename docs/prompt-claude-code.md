# Prompt · Claude Code · Site Plenitude Centro Auditivo

> Atualizado em 09/12/2026: o site passou a ser institucional da Plenitude Centro Auditivo, com vitrine Beltone. Cole tudo abaixo da linha no Claude Code, na raiz do repositório onde está a pasta `docs/` deste kit.

---

Você vai planejar e depois construir o site institucional da **Plenitude Centro Auditivo**, clínica de audiologia da fonoaudióloga Luciana Delmondes em Campo Grande (MS), representante oficial **Beltone**. Cliente da Onbind. O site apresenta a clínica, leva à avaliação auditiva e mostra a linha Beltone como **vitrine, sem venda online** (sem carrinho, pagamento ou preço). Antes de escrever qualquer código, use a skill **tlc-data-driven** para estruturar TODAS as tasks do projeto. Siga o formato, os campos e as etapas que a skill define; quando algo abaixo conflitar com o formato da skill, a skill vence no formato e este prompt vence no conteúdo.

## 1. Leia primeiro (fontes de verdade, em ordem de precedência)

1. `docs/brand/BRAND.md`, `docs/brand/Manual_de_Marca_v1.3.pdf` e `docs/brand/logos/plenitude/`: cores, fontes, grafismos, voz e regras de conformidade do Manual; a logo oficial da Plenitude substitui a assinatura pessoal da Luciana.
2. `docs/PRD.md`: exportação do "PRD · Site Plenitude Centro Auditivo" (Claude Docs). Escopo, requisitos com IDs (RF, AD, VT, BL, AG, RT), regras CFFa e LGPD, pendências.
3. `docs/design/*.dc.html` + `docs/design/README.md`: telas de referência do canvas "Site Plenitude Centro Auditivo · Telas" (layout, hierarquia, copy e animações). Reconstrua em componentes; não copie o markup.
4. `docs/beltone/`: fotos, textos e selo oficiais autorizados pelo distribuidor. Até chegarem, use placeholders.
5. `docs/briefing/Briefing_Site.pdf`: respostas originais da cliente, só para contexto. Está desatualizado quanto à Audibel e ao site pessoal.

Em conflito: Manual > PRD > telas > briefing. Exemplos: o briefing cita verde e azul escuros, "avaliação gratuita" e a Audibel; nada disso entra no site.

## 2. Dados da clínica (centralizar em `content/site.ts` ou na tabela `settings`)

- Nome: Plenitude Centro Auditivo · CNPJ 66.299.768/0001-16
- Fundadora e única profissional: Luciana Delmondes, Fonoaudióloga. O número do CRFa NÃO aparece no site por decisão da cliente (09/12/2026); deixe o campo `crfa` em `settings`, vazio e desligado, para ativar se o CRFa 5ª Região exigir.
- Endereço: Rua da Paz, 468, Jardim dos Estados, Campo Grande/MS, CEP 79020-250
- Celular e WhatsApp: (67) 99127-2015 · Fixo: (67) 3301-9858
- E-mail: contato@plenitudecentroauditivo.com.br · Domínio: www.plenitudecentroauditivo.com.br
- Instagram: @lucianacdelmondes (perfil da clínica a confirmar)
- Assinatura: "Ouça a vida em plenitude."

## 3. Stack e decisões já tomadas

- Next.js (App Router, TypeScript estrito, Server Components por padrão, Server Actions para mutações).
- Supabase: Postgres, Auth (papéis `admin` e `recepcao`; hoje só a Luciana usa), Storage (mídia do blog e fotos da vitrine), RLS em todas as tabelas.
- Vercel para hospedagem; e-mail transacional com Resend saindo do domínio da clínica (SPF, DKIM, DMARC); GA4, Meta Pixel e Google Ads só após consentimento.
- Estilo: Tailwind CSS com os tokens de `BRAND.md` (ou CSS Modules, se a skill preferir). Fontes via `next/font/google`: Cinzel, Cormorant Garamond, Jost, Italianno. Grafite com ouro, como na logo, para hero, vitrine e rodapé.
- Animações: CSS scroll-driven (`animation-timeline: view()`) com fallback que deixa o conteúdo visível, mais keyframes para anéis de onda, símbolo da orelha flutuando, faixa de queixas e desenho da curva do audiograma. Biblioteca de animação só se for necessária e leve. Tudo desligado com `prefers-reduced-motion`.
- Editor do blog: TipTap (ou equivalente) salvando JSON + HTML sanitizado.
- Fuso: America/Campo_Grande em toda lógica de agenda; armazenar em UTC.
- Idioma do site: pt-BR. Voz institucional em "nós" ("Na Plenitude, avaliamos…"); primeira pessoa da Luciana só na seção da fundadora e em artigos assinados. Tom do Manual (cap. 07), nunca de loja.

## 4. Escopo a quebrar em tasks

Use os IDs do PRD em cada task para rastreabilidade. Agrupe nestes épicos (ajuste nomes ao padrão da skill):

| Épico | Conteúdo | IDs do PRD |
| --- | --- | --- |
| E0 Fundação | Repo, Next.js, lint/format, CI, Supabase local e remoto, variáveis de ambiente, Vercel preview, domínio | RT-01, RT-02 |
| E1 Design system | Tokens, tipografia, componentes base (Botão, Header com logo Plenitude, Footer com CNPJ e responsável técnica, WhatsApp flutuante, Card, Section, Eyebrow, FioDourado, Audiograma, SeloBeltone, CardModelo), utilitários de animação | Manual, RT-08 |
| E2 Páginas institucionais | Home, A clínica, Avaliação auditiva, Adaptação de aparelho, Manutenção e acompanhamento, Tampões, Dúvidas, Contato com mapa, Landing de avaliação, Privacidade, 404 | RF-01, RF-05, RF-06, RF-09, RF-12 |
| E3 Vitrine Beltone pública | /aparelhos-auditivos com filtros, /aparelhos-auditivos/[modelo], apps e acessórios, landing de aparelhos, CTA "Quero conhecer este aparelho" (WhatsApp com o modelo), formulário de lead, comparador (Could) | RF-10, RF-11, VT-01 a VT-03 |
| E4 Modelo de dados | Migrations e RLS: posts, categories, tags, media, hearing_aid_models, hearing_aid_media, apps_accessories, leads, appointment_types, availability_rules, blocks, appointments, patients, booking_tokens, testimonials, settings, audit_log. `hearing_aid_models` NÃO tem coluna de preço | AG-08, VT-01, VT-05, RT-10 |
| E5 Agendamento público | Geração de slots (disponibilidade − bloqueios − agendamentos − Google), fluxo de 5 passos, modelo de interesse quando vier da vitrine, confirmação, links assinados para reagendar/cancelar, proteção contra agendamento duplo (constraint de exclusão), rate limit e honeypot | RF-02, AG-01 a AG-07 |
| E6 Notificações | E-mails com a marca da clínica (confirmação com endereço e mapa, reagendamento, cancelamento, lembrete 24 h via cron da Vercel, aviso para a clínica, aviso de novo lead) com arquivo .ics | AG-06, RF-03, RF-10 |
| E7 Admin: acesso e painel | Login, recuperação, middleware de proteção, papéis admin e recepção, layout com sidebar, painel inicial com leads | AD-01, AD-02, AD-05 |
| E8 Admin: agenda | Tipos (avaliação, seleção e teste de aparelho, adaptação, retorno e ajuste, manutenção, tampão, teleconsulta), disponibilidade, bloqueios, calendário, agendamento manual, status, pacientes, CSV, sync Google Agenda | AG-01 a AG-10 |
| E9 Admin: vitrine e leads | Cadastro de modelos, ordem e destaques, apps e acessórios, trava de termos proibidos ao salvar, caixa de leads com status e CSV | VT-01 a VT-05 |
| E10 Admin: blog | Editor, autosave, mídia com WebP, categorias/tags, SEO por artigo com prévia, agendamento de publicação, checklist ético, revalidação | BL-01 a BL-05, BL-08 |
| E11 Blog público | Listagem com filtro/busca/paginação, artigo com barra de leitura, relacionados, links para modelos citados, schema BlogPosting | BL-06 a BL-08 |
| E12 Admin: depoimentos | Depoimentos com autorização obrigatória | AD-04 |
| E13 SEO, analytics e LGPD | Metadata, sitemap com modelos, robots, OG, schema MedicalBusiness/LocalBusiness da clínica + Person (founder) + FAQPage, banner de consentimento, eventos de conversão (WhatsApp, ligação, agendamento, lead) com UTM e modelo | RF-07, RF-08, RT-05 a RT-07 |
| E14 Qualidade e lançamento | Testes, acessibilidade, Lighthouse, checklist CFFa, conteúdo inicial (3 artigos e catálogo via seed), Search Console, Perfil da Empresa no Google, treinamento da clínica | RT-04, RT-08 |

Ordem de entrega: Etapa 1 = E0, E1, E2, E3, E4, E5, E6, E11, E13, E14 e o mínimo de E7/E8/E9 para operar (login, disponibilidade, bloqueios, lista de agendamentos, cadastro de modelos, lista de leads). Etapa 2 = restante de E7, E8, E9, E10 e E12.

## 5. Fora do escopo por enquanto

Palestras corporativas (página, formulário e caixa no admin) ficam fora desta versão por decisão da cliente. Não crie rotas, tabelas nem tasks para elas.

## 6. Regras inegociáveis (viram critérios de aceite)

- CFFa: nenhuma ocorrência de "grátis", "gratuito", "teste grátis", preço, "R$", parcelamento, desconto, promoção ou sorteio, em serviços ou aparelhos. Rodapé de toda página pública e das landings com Plenitude Centro Auditivo, CNPJ e "Luciana Delmondes, Fonoaudióloga" (valores vindos de `settings`; o CRFa só aparece se a flag for ligada). Nunca "Dra."; "Especialista em Audiologia" só via flag desligada por padrão. Sem promessa de resultado; sem diagnóstico online. Marcas e modelos Beltone são permitidos como informação: sem "compre", sem urgência, sem comparação depreciativa com outras marcas, e toda página de modelo exibe "A indicação do aparelho depende da avaliação auditiva e da adaptação com a fonoaudióloga." Depoimento só com autorização registrada. Crie um teste automatizado que varra o HTML gerado procurando os termos proibidos, e a mesma lista bloqueia o salvamento no admin (VT-04, BL-05).
- Marca Plenitude: só a paleta e as fontes do Manual; ouro nunca como texto sobre off-white (use bronze); Cinzel só em caixa alta e sem negrito; Italianno no máximo uma vez por página; logo oficial de `docs/brand/logos/plenitude/` sem alteração. Nada de fotos de banco: placeholders elegantes até o ensaio na clínica.
- Marca Beltone: logo, selo "Representante oficial", fotos e textos só os autorizados em `docs/beltone/`, em área própria, sem recolorir nem misturar com a logo Plenitude.
- Acessibilidade: WCAG 2.1 AA, texto de leitura ≥ 18 px (as telas usam 20-23 px), alvos ≥ 44 px, foco visível, navegação por teclado, contraste verificado.
- LGPD: dados mínimos, nenhum dado clínico, aceite explícito no agendamento e no lead, exclusão a pedido, pixels só após consentimento.
- Performance: Lighthouse mobile ≥ 90 em Home, Vitrine, Modelo, Landings, Blog e Artigo; LCP < 2,5 s.
- Segurança: RLS testada (anônimo não lê pacientes, agendamentos nem leads; recepção não edita blog nem configurações), tokens de reagendamento assinados e com expiração, rate limit em login, agendamento e lead.

## 7. Pendências da cliente

Não bloqueie o desenvolvimento. Trate como configuração ou placeholder centralizado e liste cada uma como task de conteúdo dependente da cliente: confirmação do WhatsApp, horário de funcionamento, Instagram da clínica, modelos Beltone disponíveis e kit de marca do distribuidor, registro da clínica no CRFa, consulta ao CRFa 5ª Região sobre a vitrine, título de especialista, regras finais da agenda, logo em vetor e versão para fundo claro, fotos do ensaio, depoimentos autorizados, textos dos artigos, data de lançamento.

## 8. O que entregar agora (planejamento)

1. Rode a skill tlc-data-driven e gere a estrutura completa: épicos, tasks e subtasks com ID, descrição, IDs do PRD atendidos, dependências, estimativa, prioridade, critérios de aceite verificáveis e definição de pronto.
2. Inclua o modelo de dados (tabelas, colunas principais, relações, políticas RLS) e a árvore de rotas do App Router como parte do plano.
3. Salve o plano no repositório (no local e formato que a skill indicar; na falta, `docs/plan/`).
4. Liste perguntas e riscos técnicos que encontrar.
5. PARE e me mostre o resumo do plano. Só comece a implementar depois que eu aprovar, seguindo a ordem da Etapa 1.

Ao implementar, trabalhe uma task por vez, rode lint, typecheck e testes ao fim de cada uma, faça commits pequenos referenciando o ID da task e atualize o status no plano.
