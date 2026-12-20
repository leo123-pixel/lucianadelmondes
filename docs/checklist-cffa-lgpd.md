# Checklist CFFa e LGPD

Este checklist reúne as regras de conformidade do site da Plenitude Centro Auditivo: as do Código de Ética da Fonoaudiologia (CFFa), como estão no `CLAUDE.md` do projeto, e as de proteção de dados (LGPD), como estão no PRD. Cada item diz o que o site faz e qual teste automático prova isso. Os testes rodam a cada mudança no código, na integração contínua.

A responsável técnica confere cada item, marca a caixa e assina no fim, antes do lançamento.

## Conformidade CFFa

<!-- lista-de-termos-proibidos:inicio -->

Esta parte nomeia os termos que o site nunca usa. É o único trecho do checklist em que eles aparecem.

- [ ] **CFFa-1. Termos proibidos.** Nenhuma página usa "grátis", "gratuito", "teste grátis", preço, "R$", parcelamento, desconto, promoção, sorteio, "compre", urgência, promessa de resultado ou diagnóstico online. A varredura lê o texto, os atributos e os links de cada página do sitemap e das vistas fora dele. Prova: `e2e/pages.spec.ts` (teste "no page contains a forbidden term or Dra"), `src/lib/compliance/forbidden-terms.test.ts`.
- [ ] **CFFa-2. Nunca "Dra.".** O site chama a Luciana de Fonoaudióloga e nunca usa "Dra.", nem com o "ª". Prova: `e2e/pages.spec.ts` (teste "no page contains a forbidden term or Dra"), `src/lib/compliance/forbidden-terms.test.ts` (teste "finds Dra with the ordinal indicator").
- [ ] **CFFa-3. Catálogo sem preço.** A tabela de modelos de aparelho não tem coluna de preço nem de condição comercial. Prova: `supabase/tests/0002_catalogo.test.sql` (teste "hearing_aid_models has no price or commercial column").

<!-- lista-de-termos-proibidos:fim -->

- [ ] **CFFa-4. Título de especialista e CRFa desligados.** "Especialista em Audiologia" e o número do CRFa só aparecem quando a clínica liga a configuração própria de cada um; as duas começam desligadas. Prova: `supabase/tests/0007_settings.test.sql`, `src/components/site/footer.test.tsx` (testes "appends the CRFa only when show_crfa is on" e "appends Especialista em Audiologia only when the flag is on").
- [ ] **CFFa-5. Identificação no rodapé.** Toda página pública e toda landing terminam com: Plenitude Centro Auditivo, CNPJ 66.299.768/0001-16, Luciana Delmondes, Fonoaudióloga. Prova: `e2e/pages.spec.ts` (teste "every page shows the identification line"), `src/components/site/footer.test.tsx` (teste "shows the CFFa identification line").
- [ ] **CFFa-6. Aviso da página de modelo.** Toda página de modelo traz: "A indicação do aparelho depende da avaliação auditiva e da adaptação com a fonoaudióloga." Prova: `e2e/modelo.spec.ts` (teste "model page shows the indication notice on every active model").
- [ ] **CFFa-7. Depoimento só com autorização registrada.** O banco recusa depoimento sem autorização, e o site mostra só os autorizados, com o primeiro nome e a cidade. Prova: `supabase/tests/0010_depoimentos.test.sql` (teste "testimonial without authorization is rejected"), `src/lib/testimonials.test.ts` (teste "returns only authorized ones with first name and city").
- [ ] **CFFa-8. Lista única de termos.** A varredura do site e a conferência dos textos usam a mesma lista, em `src/lib/compliance/forbidden-terms.ts`. Prova: `src/lib/compliance/forbidden-terms.test.ts` (teste "finds every listed term").

## LGPD

- [ ] **LGPD-1. Aviso de cookies e ferramentas só depois do aceite.** O aviso aparece na primeira visita, com três botões iguais. GA4, Meta e Google Ads só carregam depois do aceite da categoria certa, e param quando a escolha é retirada. Prova: `e2e/cookies.spec.ts`, `e2e/medicao.spec.ts` (testes "no request to the tools before the choice or with only the necessary" e "withdrawing the choice stops the requests").
- [ ] **LGPD-2. Página de privacidade.** A página `/privacidade` diz quem controla os dados, quais dados, para quê, com quem, por quanto tempo e quais cookies. Prova: `e2e/privacidade.spec.ts` (teste "privacidade names controller data purposes providers retention and cookies").
- [ ] **LGPD-3. Nenhum dado clínico no sistema.** O cadastro do paciente não tem campo clínico, e a página de privacidade diz que o site não coleta dado de saúde. Prova: `supabase/tests/0012_agenda_agendamentos.test.sql` (teste "patients has no clinical column and requires consent_at"), `e2e/privacidade.spec.ts` (teste "privacidade states that the site collects no health data").
- [ ] **LGPD-4. WhatsApp mascarado no painel.** O painel mostra só o DDD e o primeiro dígito do WhatsApp do paciente. Prova: `src/lib/admin/agenda/whatsapp.test.ts` (teste "shows only the area code and the first digit"), `src/components/admin/agenda/painel-atendimento.test.tsx`.
- [ ] **LGPD-5. Links de agendamento com prazo.** Os links de reagendar e cancelar deixam de valer depois de usados, vencidos ou com o agendamento cancelado, e não mudam nada dentro do prazo de reagendamento definido no painel. Eles não mostram os dados do paciente. Prova: `src/lib/booking/link.test.ts` (testes "expired used or cancelled reads as expired", "inside the deadline reads as deadline and refuses changes" e "a valid reschedule or cancel token shows the type modality and start without patient data"), `e2e/link.spec.ts`.
- [ ] **LGPD-6. Aceite explícito no agendamento e no lead.** O agendamento e o pedido de informação de aparelho só seguem com o aceite da política de privacidade, e o aceite fica gravado. Prova: `e2e/agendar.spec.ts` (teste "agendar saves the booking with source utm and consent"), `src/lib/leads/create-lead.test.ts` (teste "without consent saves nothing and asks for it").
- [ ] **LGPD-7. Formulários só com o necessário.** O agendamento pede nome, WhatsApp, e-mail e o aceite; o pedido de informação pede nome, WhatsApp, modelo e o aceite. Nenhum desses dados vai para as ferramentas de medição. Prova: `src/components/booking/dados-step.test.tsx`, `src/components/vitrine/lead-form.test.tsx` (teste "asks only for name whatsapp model and consent"), `e2e/medicao.spec.ts` (teste "no request carries the name phone or email typed in the forms").
- [ ] **LGPD-8. Acesso restrito ao login da clínica.** Toda tabela tem RLS, e o painel só abre com o login da equipe. O painel não entra no Google. Prova: `supabase/tests/0016_matriz_rls.test.sql`, `src/lib/admin/proxy.test.ts`.
- [ ] **LGPD-9. Acesso, correção e exclusão a pedido.** A página de privacidade explica como pedir acesso, correção e exclusão por e-mail. Prova: `e2e/privacidade.spec.ts` (teste "privacidade explains access correction and deletion by email").

## Assinatura da responsável técnica

Conferi os itens acima e marquei os que o site cumpre.

| Campo | Preenchimento |
| --- | --- |
| Nome | |
| Data | |
| Assinatura | |
