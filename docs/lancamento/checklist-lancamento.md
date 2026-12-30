# Checklist de lançamento

Faça na ordem. Cada item diz quem faz: **Responsável técnica** (Onbind) ou **Clínica** (Luciana Delmondes, Fonoaudióloga). Nenhuma senha ou chave é escrita aqui: elas ficam só nas contas de cada serviço.

## Travas do lançamento

O site não vai ao domínio oficial sem as duas.

- [ ] **Trava 1. Resposta do CRFa 5ª Região** sobre a vitrine de aparelhos e a inscrição no rodapé. Quem faz: Clínica.

  Data da resposta: ____________________

  Assinatura: ____________________

- [ ] **Trava 2. Aprovação do conteúdo pela Luciana**: textos, fotos, modelos e o `docs/lancamento/checklist-cffa-lgpd.md` assinado. Os 3 artigos entram nesta aprovação se estiverem prontos; se atrasarem, o site sai sem eles e cada um é aprovado depois. Quem faz: Clínica.

  Data da aprovação: ____________________

  Assinatura: ____________________

## Passo a passo

### 1. Banco e código na `main`

Quem faz: Responsável técnica.

- [ ] Entra primeiro a correção de reservas simultâneas, com a migration 0028 (PR 1 do repositório). Espere o fluxo "Produção" terminar verde.
- [ ] Só depois entram as migrations 0029 a 0033, com o painel e o lançamento. Se elas entrarem antes, o banco recusa a 0028 por estar fora de ordem e a publicação para.
- [ ] Depois entra a migration 0034, com os 6 tipos de atendimento. Os horários não vêm com ela: a clínica cadastra os seus no painel (item 7).
- [ ] Por último entra a migration 0035, que grava o e-mail da clínica no domínio certo.
- [ ] O fluxo "Produção" aplica as migrations e só publica o site se elas passarem.

### 2. Contas e segredos de produção

Quem faz: Responsável técnica.

- [ ] As contas de Vercel, Supabase, Resend, Google e Meta estão com a responsável técnica e com a clínica como membro.
- [ ] As variáveis obrigatórias do `.env.example` estão no ambiente de produção da Vercel, com segredos próprios, diferentes dos locais.
- [ ] `ENABLE_DESIGN_SYSTEM`, `MAILPIT_URL` e `DOMINIO_OFICIAL_DE_TESTE` ficam vazias em produção.

### 3. Domínio e HTTPS

Quem faz: Responsável técnica, com o acesso ao registro do domínio dado pela Clínica.

- [ ] `www.centroauditivoplenitude.com.br` aponta para o projeto da Vercel e abre com HTTPS.
- [ ] O domínio sem `www` redireciona para o endereço com `www`.
- [ ] `NEXT_PUBLIC_SITE_URL` em produção é `https://www.centroauditivoplenitude.com.br`, e o site foi publicado de novo depois da troca. É esse valor que abre o site ao Google: faça só com as duas travas resolvidas.

### 4. E-mail do domínio

Quem faz: Responsável técnica.

- [ ] SPF, DKIM e DMARC do domínio aparecem como verificados na Resend.
- [ ] `RESEND_API_KEY` e `EMAIL_FROM` estão em produção, com um remetente do domínio.

### 5. E-mail de acesso do Supabase Auth

Quem faz: Responsável técnica.

- [ ] O Supabase Auth manda e-mails por SMTP próprio, com a conta da Resend. O envio padrão do Supabase só entrega a endereços da equipe do projeto e a poucos por hora: com ele, o convite da clínica não chega.
- [ ] O limite de e-mails por hora foi conferido em Authentication, Rate Limits. Com SMTP próprio, ele começa em 30 por hora.
- [ ] Os textos dos e-mails são os de `supabase/templates/`: convite e recuperação de senha.
- [ ] O cadastro público continua desligado.

### 6. Endereço de redefinição de senha

Quem faz: Responsável técnica.

- [ ] `https://www.centroauditivoplenitude.com.br/admin/redefinir-senha` está nas URLs de redirecionamento do Supabase Auth, e o endereço do site no Auth é o oficial.

### 7. Conta da Luciana

Quem faz: Responsável técnica cria; Clínica define a senha.

- [ ] A conta foi criada com `pnpm admin:criar`, apontando para o banco de produção.
- [ ] A Luciana recebeu o convite, criou a senha e entrou no painel.
- [ ] A Luciana pediu uma nova senha em "Esqueci minha senha" e o e-mail chegou.
- [ ] A clínica recebeu o `docs/guia-da-clinica.md` e conferiu horários, bloqueios e modelos.

### 8. Cópia diária do banco

Quem faz: Responsável técnica.

- [ ] O projeto do Supabase está num plano com cópia diária (o plano sem mensalidade não tem) e a última cópia aparece em Database, Backups.
- [ ] As fotos enviadas pelo painel não entram nessa cópia: a clínica guarda os arquivos originais.

### 9. Medição

Quem faz: Responsável técnica.

- [ ] Os códigos do GA4 e do Meta Pixel estão em produção.
- [ ] GA4, medição aprimorada: "Mudanças de página com base em eventos do histórico do navegador" está desligada. Ligada, cada página conta duas vezes.
- [ ] Meta, Gerenciador de Eventos: a correspondência avançada automática está desligada. Ligada, ela leria e-mail e telefone dos formulários.
- [ ] Sem aceite no aviso de cookies, nenhuma ferramenta carrega; com o aceite, a visita aparece uma vez em cada uma.

### 10. Search Console

Quem faz: Responsável técnica.

- [ ] A propriedade do domínio está verificada.
- [ ] O sitemap `https://www.centroauditivoplenitude.com.br/sitemap.xml` foi enviado.

### 11. Perfil da Empresa no Google

Quem faz: Clínica, com apoio da Responsável técnica.

- [ ] Nome, endereço e telefone são iguais aos do site, e o link é o do domínio oficial.

### 12. Agendamento real de teste

Quem faz: Responsável técnica e Clínica, juntas.

- [ ] Um agendamento feito pelo site, com dados da própria equipe, aparece no painel, e os e-mails da pessoa e da clínica chegam.
- [ ] O cancelamento pelo link do e-mail funciona, o horário volta para o site e o e-mail de cancelamento chega.

### 13. Conferência do site

Quem faz: Responsável técnica.

- [ ] O comando abaixo termina com "Tudo certo.":

  ```bash
  pnpm lancamento:conferir https://www.centroauditivoplenitude.com.br
  ```

- [ ] A variável `SITE_URL` do repositório no GitHub tem o mesmo endereço. Com ela, a conferência roda uma vez por dia e o GitHub avisa se algo reprovar.

## Como voltar à versão anterior

Quem faz: Responsável técnica.

1. Na Vercel, abra o projeto, escolha a última publicação que funcionava e use "Instant Rollback". O site volta em segundos.
2. O banco não volta junto. As migrations 0028 a 0035 só acrescentam e ajustam regras do banco; um erro nelas se corrige com uma migration nova.
3. Restaurar uma cópia do banco é o último recurso: o site fica fora do ar durante a volta e os agendamentos feitos depois da cópia se perdem.
4. Corrija o problema na `main` e, com a nova publicação pronta, promova-a a produção na Vercel. Depois de um rollback, a Vercel não troca o domínio sozinha.
5. Rode a conferência do site de novo.
