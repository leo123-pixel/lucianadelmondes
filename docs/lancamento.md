# Checklist de lançamento

Este checklist leva o site da Plenitude Centro Auditivo do repositório à produção em `www.plenitudecentroauditivo.com.br`. Os passos seguem esta ordem; cada um só começa com o anterior conferido.

**Autorização.** Todo passo que mexe em algo fora do repositório (contas, segredos, DNS, banco de produção, deploy, configurações das ferramentas) precisa de autorização explícita do responsável pelo projeto antes de ser feito, passo a passo. Aprovar este checklist não autoriza nenhum deles. Cada passo diz se precisa.

Atenção: o workflow `.github/workflows/deploy.yml` publica em produção a cada push na `main`. Push ou merge na `main` é deploy e também precisa de autorização explícita.

## Antes de começar: pendências da clínica

As pendências abaixo vêm de `docs/plan/PLAN.md` ("Conteúdo dependente da cliente"). Estão abertas até a clínica responder; cada uma bloqueia o lançamento até ser resolvida ou até o responsável aceitar lançar com o valor provisório.

- [ ] C-01: Confirmar (67) 99127-2015 como WhatsApp.
- [ ] C-02: Horário de funcionamento, estacionamento e acessibilidade do local.
- [ ] C-03: Instagram da clínica.
- [ ] C-04: Modelos Beltone trabalhados e kit de marca do distribuidor.
- [ ] C-05: Registro da clínica no CRFa.
- [ ] C-06: Consulta ao CRFa 5ª Região sobre a vitrine. Bloqueia o lançamento: a regra vigente para a venda de aparelhos precisa ser confirmada com o CRFa antes de o site ir ao ar.
- [ ] C-07: Título de especialista em Audiologia.
- [ ] C-08: Regras finais da agenda (tipos, duração, dias, horários, antecedência, prazo).
- [ ] C-09: Logo em vetor e versão para fundo claro.
- [ ] C-10: Fotos do ensaio na clínica.
- [ ] C-11: Depoimentos autorizados.
- [ ] C-12: Textos dos 3 artigos de lançamento.
- [ ] C-13: Data de lançamento.

Também antes do lançamento: o checklist `docs/checklist-cffa-lgpd.md` assinado pela responsável técnica.

## 1. Contas e segredos de produção

**Autorização:** precisa de autorização explícita do responsável antes de ser feito.

- [ ] Projeto do Supabase de produção criado, com o backup diário ligado.
- [ ] Projeto da Vercel ligado ao repositório, com a produção da integração Git desligada (`vercel.json`).
- [ ] Segredos do GitHub, no ambiente `production`: `SUPABASE_ACCESS_TOKEN`, `SUPABASE_DB_PASSWORD` e `VERCEL_TOKEN`. Variáveis: `SUPABASE_PROJECT_REF`, `VERCEL_ORG_ID` e `VERCEL_PROJECT_ID`.
- [ ] Variáveis de produção na Vercel, que o código lê:
  - `NEXT_PUBLIC_SITE_URL`: `https://www.plenitudecentroauditivo.com.br`, sem barra no fim.
  - `NEXT_PUBLIC_SUPABASE_URL` e `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`: do projeto de produção.
  - `SUPABASE_SERVICE_ROLE_KEY`: só no servidor.
  - `BOOKING_TOKEN_SECRET`: novo, com pelo menos 32 caracteres (`openssl rand -hex 32`). Assina os links de reagendar e cancelar e a sessão do painel.
  - `RESEND_API_KEY` e `EMAIL_FROM`: da conta da Resend, com o remetente do domínio.
  - `CRON_SECRET`: novo, com pelo menos 32 caracteres, para a rota dos lembretes.
  - `NEXT_PUBLIC_GA4_ID`, `NEXT_PUBLIC_META_PIXEL_ID` e `NEXT_PUBLIC_GOOGLE_ADS_ID`: os códigos das contas da clínica.
  - `NEXT_PUBLIC_GOOGLE_ADS_LABEL_WHATSAPP_CLICK`, `NEXT_PUBLIC_GOOGLE_ADS_LABEL_PHONE_CLICK`, `NEXT_PUBLIC_GOOGLE_ADS_LABEL_BOOKING_COMPLETED`, `NEXT_PUBLIC_GOOGLE_ADS_LABEL_HEARING_AID_LEAD` e `NEXT_PUBLIC_GOOGLE_ADS_LABEL_FORM_SUBMITTED`: os rótulos de conversão; sem rótulo, o evento não vai ao Ads.
- [ ] Ficam fora da produção: `MAILPIT_URL` (só local e testes) e `ENABLE_DESIGN_SYSTEM` (vazio ou 0).
- [ ] `VERCEL_ENV` é posto pela própria Vercel: com `production`, o site libera a indexação e o `robots.txt`.

## 2. Domínio e HTTPS

**Autorização:** precisa de autorização explícita do responsável antes de ser feito.

- [ ] DNS de `www.plenitudecentroauditivo.com.br` apontado para a Vercel, com HTTPS.
- [ ] O apex `plenitudecentroauditivo.com.br` leva ao www: `curl -I` no apex responde 308 para `https://www.`.
- [ ] No Supabase de produção, o endereço do site do Auth é o www, e `https://www.plenitudecentroauditivo.com.br/admin/redefinir-senha` está nas URLs de redirecionamento.

## 3. E-mail do domínio

**Autorização:** precisa de autorização explícita do responsável antes de ser feito.

- [ ] Domínio verificado na Resend, com os registros SPF, DKIM e DMARC no DNS aparecendo como verificados.
- [ ] `EMAIL_FROM` com um endereço desse domínio.
- [ ] SMTP do Supabase Auth configurado, para o convite e a recuperação de senha do painel, e o limite de e-mails do Auth conferido.

## 4. Migrations e deploy

**Autorização:** precisa de autorização explícita do responsável antes de ser feito. Mexe no banco de produção.

- [ ] A CI verde no pull request (ou no branch) que vai para a `main`, antes do merge: lint, tipos, testes, e2e, testes de RLS e Lighthouse. A CI não roda no push à `main`: ali só roda o deploy.
- [ ] Deploy pelo workflow "Produção" (`.github/workflows/deploy.yml`): primeiro as migrations no Supabase de produção (prévia e aplicação), depois a Vercel, só se as migrations passarem.
- [ ] O seed de conteúdo real (modelos e artigos) entra só com o material da clínica (C-04, C-12).

## 5. Primeira conta do painel

**Autorização:** precisa de autorização explícita do responsável antes de ser feito. Usa a chave de produção.

- [ ] Com as variáveis de produção no ambiente (`NEXT_PUBLIC_SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY` e `NEXT_PUBLIC_SITE_URL`), rodar `pnpm admin:criar --nome "<nome>" --email "<e-mail>"`.
- [ ] A pessoa recebe o convite, cria a senha em `/admin/redefinir-senha` e entra no painel. O guia `docs/guia-do-painel.md` mostra o resto.

## 6. GA4 e Meta

**Autorização:** precisa de autorização explícita do responsável antes de ser feito. Mexe nas contas da clínica.

O site manda a visita de cada página e os eventos por conta própria, só depois do aceite no aviso de cookies. As contas não podem somar envios automáticos a isso (`docs/plan/PLAN.md`, E14-08):

- [ ] Meta (Gerenciador de Eventos): a correspondência avançada automática fica desligada. O site já desliga a configuração automática (`autoConfig`) e a visita automática a cada mudança de endereço do pixel; a correspondência avançada é ligada na conta e leria e-mail e telefone dos formulários.
- [ ] GA4 (Fluxo de dados da Web, medição aprimorada): "Mudanças de página com base em eventos do histórico do navegador" fica desligada. A visita de cada rota já sai do site (`page_view` manual, `send_page_view: false`); ligada, cada navegação contaria duas vezes.
- [ ] Google Ads: uma conversão por evento, com os rótulos postos no passo 1.

## 7. Search Console

**Autorização:** precisa de autorização explícita do responsável antes de ser feito.

- [ ] Propriedade do domínio verificada no Search Console.
- [ ] `https://www.plenitudecentroauditivo.com.br/sitemap.xml` enviado.
- [ ] Perfil da Empresa no Google com nome, endereço e telefone idênticos aos do site.

## 8. Smoke test

**Autorização:** precisa de autorização explícita do responsável antes de ser feito. Só lê a produção: abre páginas com `GET`, sem enviar formulário, sem login e sem agendar.

- [ ] Rodar `SMOKE_URL=https://www.plenitudecentroauditivo.com.br pnpm exec playwright test e2e/lancamento.spec.ts --project=chromium`. O Playwright ainda sobe o build local, como nos outros e2e; o teste só abre o endereço de `SMOKE_URL`.
- [ ] Todas as páginas respondem 200: home, vitrine, blog, agendar, contato, login do painel, o primeiro modelo e o primeiro artigo do sitemap, `robots.txt` e `sitemap.xml`. O login do painel traz `noindex`.
- [ ] Se algo falhar, o teste nomeia a página e o status. Corrigir e repetir antes de anunciar o site.

## 9. Primeira semana

**Autorização:** acompanhar só lê painéis e não precisa de autorização. Qualquer correção na produção que sair daqui precisa de autorização explícita do responsável, como nos passos acima.

- [ ] Lembretes: a rota `/api/cron/lembretes` roda todo dia (`vercel.json`) e os pacientes com horário no dia seguinte recebem o e-mail.
- [ ] E-mails: confirmações, avisos à clínica e leads chegando, conferidos nos registros da Resend.
- [ ] Agendamentos: os primeiros agendamentos aparecem no painel e os links de reagendar e cancelar funcionam.
- [ ] Search Console: o sitemap foi lido e as páginas começam a ser indexadas, sem erro de cobertura.
- [ ] GA4 e Meta: as visitas chegam só de quem aceitou os cookies, sem visitas em dobro.
- [ ] Erros: os registros de execução da Vercel sem erros novos.
