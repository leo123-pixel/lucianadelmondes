# STATE

## Decisions

### AD-001 · active
- **Decision**: O site roda em Next.js (App Router, TypeScript estrito) com Supabase (Postgres, Auth, Storage) na Vercel, e-mail transacional pela Resend.
- **Reason**: Definido no PRD (RT-01) e no prompt da Onbind.
- **Trade-off**: Dependência de três fornecedores gerenciados em troca de não operar servidor.
- **Scope**: Todas as features.
- **Date**: 2026-12-09
- **Status**: active

### AD-002 · active
- **Decision**: O catálogo Beltone não tem coluna de preço nem de condição comercial, e nenhuma Server Action aceita esses campos.
- **Reason**: CFFa, Código de Ética art. 37, I, e PRD VT-04. Sem o campo, o erro não tem onde acontecer.
- **Trade-off**: Se a regra mudar, exige migration.
- **Scope**: e04-modelo-de-dados, e03-vitrine-publica, e09-admin-vitrine-leads.
- **Date**: 2026-12-09
- **Status**: active

### AD-003 · active
- **Decision**: Existe uma única lista de termos proibidos, em `src/lib/compliance/forbidden-terms.ts`, com uma lista de exceções. A varredura do HTML na CI e a validação ao salvar no admin usam a mesma função.
- **Reason**: Prompt, seção 6 (VT-04, BL-05). Duas listas divergiriam.
- **Trade-off**: Termos legítimos em contexto de saúde ("promoção da saúde auditiva") precisam entrar nas exceções, revisadas pela Onbind.
- **Scope**: e01-design-system, e09, e10, e14.
- **Date**: 2026-12-09
- **Status**: active

### AD-004 · active
- **Decision**: Instantes ficam em `timestamptz` (UTC). Toda regra de agenda (dia da semana, horário de atendimento, antecedência, prazo de reagendamento) é calculada no fuso `America/Campo_Grande`.
- **Reason**: Prompt, seção 3. O servidor da Vercel roda em UTC.
- **Trade-off**: Todo teste de agenda precisa fixar o fuso.
- **Scope**: e04, e05, e06, e08.
- **Date**: 2026-12-09
- **Status**: active

### AD-005 · active
- **Decision**: Agendamento duplo é impedido no banco por uma constraint de exclusão (`btree_gist`, `tstzrange`) em `appointments`, além da checagem na aplicação.
- **Reason**: Prompt, E5. Duas pessoas podem escolher o mesmo horário ao mesmo tempo; só o banco garante.
- **Trade-off**: A aplicação precisa traduzir o erro de violação em "este horário acabou de ser reservado".
- **Scope**: e04, e05, e08.
- **Date**: 2026-12-09
- **Status**: active

### AD-006 · active
- **Decision**: Os dados da clínica vivem na linha única de `settings`, com `content/site.ts` como fallback. O número do CRFa e o título "Especialista em Audiologia" são flags desligadas por padrão.
- **Reason**: Decisão da cliente de 2026-12-09 (CRFa fora do site) e CFFa art. 7, I.
- **Trade-off**: Rodapé e schema dependem de leitura do banco; o fallback cobre falha.
- **Scope**: e01 (Footer), e02, e13.
- **Date**: 2026-12-09
- **Status**: active

### AD-007 · active
- **Decision**: Páginas institucionais ficam no código; blog, agenda, catálogo, leads e depoimentos ficam no banco. Páginas públicas são estáticas e revalidadas por tag quando o admin publica.
- **Reason**: PRD RT-09 e meta de Lighthouse ≥ 90.
- **Trade-off**: Mudar texto institucional exige deploy.
- **Scope**: Todas as páginas públicas.
- **Date**: 2026-12-09
- **Status**: active

### AD-008 · active
- **Decision**: O rate limit (login, agendamento, lead) usa uma tabela `rate_limits` no próprio Postgres, com janela fixa.
- **Reason**: Volume baixo de uma clínica. Evita um quarto fornecedor (Redis).
- **Trade-off**: Uma ida ao banco por requisição limitada.
- **Scope**: e04, e05, e03, e07.
- **Date**: 2026-12-09
- **Status**: active

### AD-009 · active
- **Decision**: Testes com Vitest (unidade e integração), Playwright (e2e, varredura CFFa, axe) e pgTAP via `supabase test db` (RLS).
- **Reason**: Q3: "Quais testes usamos?" Opção escolhida: a recomendada. Respondida pelo usuário em 2026-12-09: "ok para as recomendações, pode seguir".
- **Trade-off**: Três ferramentas para manter na CI.
- **Scope**: Todas as features.
- **Date**: 2026-12-09
- **Status**: active

### AD-010 · active
- **Decision**: Contas de Supabase, Vercel, Resend e Google ficam na organização da Onbind, com a clínica como membro.
- **Reason**: Q4: "Contas em nome da Onbind ou da clínica?" Opção escolhida: Onbind, transferível depois. Respondida pelo usuário em 2026-12-09: "ok para as recomendações, pode seguir".
- **Trade-off**: A clínica depende da Onbind para acessar o painel das contas até a transferência.
- **Scope**: e00-fundacao, e06, e08.
- **Date**: 2026-12-09
- **Status**: active

### AD-011 · active
- **Decision**: Ajustes de texto em relação às telas: "Começo pela sua história" vira "Começamos pela sua história"; a frase "Sem compromisso de compra." sai do formulário do modelo; o título "Conversas recuperadas" vira "Quem já passou por aqui"; todo depoimento usa primeiro nome e cidade, nunca empresa.
- **Reason**: Q5, Q6, Q10 e Q11: voz institucional em "nós", sem vocabulário de venda, sem promessa de resultado (CFFa art. 11) e RF-06. Opções escolhidas: as recomendadas. Respondida pelo usuário em 2026-12-09: "ok para as recomendações, pode seguir".
- **Trade-off**: O texto diverge da captura nesses quatro pontos.
- **Scope**: e02-paginas-institucionais, e03-vitrine-publica.
- **Date**: 2026-12-09
- **Status**: active

### AD-012 · active
- **Decision**: Filtros da vitrine: Todos, Discretos, Recarregáveis, Conectam ao celular e um grupo "Grau de perda" (leve, moderada, severa, profunda) no lugar de "Perdas profundas". Nível de tecnologia aparece no card, sem filtro.
- **Reason**: Q7: a tela e o PRD pedem filtros diferentes. Opção escolhida: a recomendada. Respondida pelo usuário em 2026-12-09: "ok para as recomendações, pode seguir".
- **Trade-off**: Nível de tecnologia não filtra.
- **Scope**: e03-vitrine-publica.
- **Date**: 2026-12-09
- **Status**: active

### AD-013 · active
- **Decision**: Tipos de atendimento vêm do banco; o fluxo público mostra só os marcados como agendáveis online, começando pelos 4 da tela (avaliação 40 min, adaptação 60 min, retorno 30 min, tampão 30 min). Teleconsulta é modalidade, não tipo.
- **Reason**: Q8: a tela mostra 4 tipos e o PRD lista 7. Opção escolhida: a recomendada. Respondida pelo usuário em 2026-12-09: "ok para as recomendações, pode seguir".
- **Trade-off**: Os outros 3 tipos só entram por agendamento manual até a clínica liberar.
- **Scope**: e04, e05, e08.
- **Date**: 2026-12-09
- **Status**: active

### AD-014 · active
- **Decision**: O blog tem 6 categorias: as 5 da tela mais "Tecnologia em aparelhos auditivos".
- **Reason**: Q9: o PRD acrescenta uma categoria que a tela não mostra. Opção escolhida: seguir o PRD. Respondida pelo usuário em 2026-12-09: "ok para as recomendações, pode seguir".
- **Trade-off**: A tela do editor ganha uma opção a mais.
- **Scope**: e04, e10, e11.
- **Date**: 2026-12-09
- **Status**: active

### AD-015 · active
- **Decision**: O clique em "Quero conhecer este aparelho" no WhatsApp é só evento de analytics com o modelo; lead no banco nasce apenas do formulário com aceite LGPD.
- **Reason**: Q13: sem formulário não há nome nem aceite. Opção escolhida: a recomendada. Respondida pelo usuário em 2026-12-09: "ok para as recomendações, pode seguir".
- **Trade-off**: Leads vindos só do WhatsApp não aparecem na caixa de leads; a clínica os vê no próprio WhatsApp.
- **Scope**: e03, e09, e13.
- **Date**: 2026-12-09
- **Status**: active

### AD-016 · active
- **Decision**: O papel recepção só lê a vitrine; edita agenda, pacientes e leads.
- **Reason**: Q14: o PRD não diz se a recepção edita a vitrine. Opção escolhida: só leitura. Respondida pelo usuário em 2026-12-09: "ok para as recomendações, pode seguir".
- **Trade-off**: A Luciana é a única a mudar o catálogo.
- **Scope**: e04, e09.
- **Date**: 2026-12-09
- **Status**: active

### AD-017 · active
- **Decision**: A sincronização com o Google Agenda fica na Etapa 2; o motor de slots já considera a tabela `external_busy` desde a Etapa 1.
- **Reason**: Q15: "Google Agenda entra na Etapa 1?" Opção escolhida: Etapa 2. Respondida pelo usuário em 2026-12-09: "ok para as recomendações, pode seguir".
- **Trade-off**: Até a Etapa 2, compromissos fora do sistema precisam virar bloqueio manual.
- **Scope**: e05, e08.
- **Date**: 2026-12-09
- **Status**: active

### AD-018 · active
- **Decision**: O Header ganha um botão "A+" que alterna o tamanho da fonte entre 100% e 112,5% e lembra a escolha.
- **Reason**: Q16: RT-08 pede a opção e nenhuma tela a desenha. Opção escolhida: botão "A+" no Header. Respondida pelo usuário em 2026-12-09: "ok para as recomendações, pode seguir".
- **Trade-off**: O Header tem um controle que a captura não mostra.
- **Scope**: e01-design-system.
- **Date**: 2026-12-09
- **Status**: active

### AD-019 · active
- **Decision**: Enquanto a logo oficial e o Manual não chegam, o site usa um logotipo textual "PLENITUDE · CENTRO AUDITIVO" em Cinzel, num componente `Logo` trocável, e só a paleta e as fontes do PRD.
- **Reason**: Q2: arquivos de marca ausentes. Opção escolhida: seguir com o PRD e trocar quando os arquivos chegarem. Respondida pelo usuário em 2026-12-09: "ok para as recomendações, pode seguir".
- **Trade-off**: Revisão visual depois que o Manual chegar.
- **Scope**: e01-design-system e todas as páginas.
- **Date**: 2026-12-09
- **Status**: active

### AD-020 · active
- **Decision**: Títulos em Cinzel com `text-transform: uppercase` (maiúsculas cheias), como pede o spec de E1, e não o versalete que a captura mostra ao escrever os títulos em caixa mista.
- **Reason**: As fotos de E1 mostraram a diferença entre o spec aprovado (DS-01 AC 3) e a captura. Pergunta: maiúsculas cheias (spec) ou versalete (captura)? Respondida pelo usuário em 2026-12-10: "manter o spec".
- **Trade-off**: Os títulos ficam mais largos e quebram em mais linhas que na captura.
- **Scope**: e01-design-system e todas as páginas.
- **Date**: 2026-12-10
- **Status**: active

### AD-021 · active
- **Decision**: Na superfície clara, o texto de destaque (eyebrow, numerais, links) usa bronze com 10% de grafite (`color-mix`), não o bronze `#8C6A2E` puro.
- **Reason**: O axe mediu 4,48:1 para bronze puro sobre off-white, abaixo do AA (4,5:1) para texto pequeno. Pergunta: aceitar o leve escurecimento? Respondida pelo usuário em 2026-12-10: "ok para o bronze".
- **Trade-off**: Uma mistura derivada da paleta, em vez do hex puro do Manual, no texto pequeno sobre claro.
- **Scope**: e01-design-system e todas as páginas.
- **Date**: 2026-12-10
- **Status**: active

### AD-022 · active
- **Decision**: Seguir as capturas da Home no botão com seta, na pílula "Em destaque", no rodapé (desktop e mobile), nos cartões de queixa e de serviço e no rótulo curto do botão no celular. Depoimento e artigo do blog ficam para os épicos do conteúdo; a fileira de modelos do celular fica para a Home (E2); o rodapé mobile mantém a linha Beltone (DS-02 AC 10).
- **Reason**: O round 1 da verificação de E1 achou essas diferenças. Pergunta: seguir as seis recomendações? Respondida pelo usuário em 2026-12-10: "ok, siga as recomendações e corrija tudo".
- **Trade-off**: Mais variantes de cartão no E1; dois cartões e um arranjo adiados.
- **Scope**: e01-design-system.
- **Date**: 2026-12-10
- **Status**: active

### AD-023 · active
- **Decision**: Teleconsulta é descrita como "para todo o MS" em todo o site (rodapé e página de avaliação), até a clínica confirmar outro alcance.
- **Reason**: Q12: o rodapé diz "Teleconsulta para todo o MS"; a página de avaliação diz "para todo o MS e outras cidades". Opção escolhida: a recomendada, "Teleconsulta para todo o MS". Respondida pelo usuário em 2026-12-09: "ok para as recomendações, pode seguir".
- **Trade-off**: A página de avaliação diverge da captura nessa frase.
- **Scope**: e01-design-system, e02-paginas-institucionais.
- **Date**: 2026-12-09
- **Status**: active

### AD-024 · active
- **Decision**: No E2: (Q17) o E2 vem antes do E4, com fallback em cada leitura; modelos caem nos 3 placeholders da captura e depoimentos e artigos só aparecem com dados; (Q18) a landing de avaliação leva o cartão "Escolha um horário" para `/agendar` e o seletor de horários entra no E5; (Q19) a Home tem o mesmo conteúdo em todas as larguras, com o arranjo da captura do celular; (Q20) rodapé completo em todas as páginas do site, mínimo só nas landings; (Q21) sem mapa na Home, mapa no Contato; (Q22) sem menção a palestras em empresas; (Q23) 4 perguntas próprias na página de avaliação; (Q24) WhatsApp flutuante também na landing; (Q25) textos sem captura redigidos pela Onbind para revisão da Luciana, dados pendentes como marcadores entre colchetes barrados no E14, política de privacidade como rascunho para revisão jurídica. A Audibel não aparece em nenhuma página (PRD, "O que mudou").
- **Reason**: Perguntas Q17 a Q25 do spec do E2, cada uma com a recomendação. Pergunta: "Posso seguir todas as recomendações, ou quer mudar alguma?" Respondida pelo usuário em 2026-12-10: "pode terminar".
- **Trade-off**: A Home e a landing divergem das capturas nesses pontos; a landing só fica completa no E5.
- **Scope**: e02-paginas-institucionais, e05-agendamento, e14-qualidade-lancamento.
- **Date**: 2026-12-10
- **Status**: active

### AD-025 · active
- **Decision**: O rodapé do celular tem as mesmas informações do desktop (marca e frase, Navegação, WhatsApp e número, e-mail, endereço, teleconsulta, Instagram, telefone fixo, linha Beltone e linha de identificação), numa coluna. Substitui, no rodapé, a parte da AD-022 que seguia o rodapé curto de `home-mobile.png`.
- **Reason**: Achado F9 da verificação do E2 (Q19 e Q20 contra a captura do celular). Pergunta: "Mantém o rodapé do celular sem o endereço?" Respondida pelo usuário em 2026-12-12: "sem o endereço nao, precisa ter as informações no rodapé".
- **Trade-off**: O rodapé do celular fica mais longo que o da captura.
- **Scope**: e01-design-system (Footer), e02-paginas-institucionais.
- **Date**: 2026-12-12
- **Status**: active

### AD-026 · active
- **Decision**: O E2 fecha com as 7 linhas que o round 2 de telas deixou `differs`: com a janela no tamanho exato da captura, o fim de home-mobile, a-clinica e servico-avaliacao-auditiva fica fora da imagem porque as páginas são mais longas que as capturas (conteúdo aprovado na AD-024 e na AD-025). Nas imagens de página inteira essas partes eram `same`. `validate_verification.py e02-paginas-institucionais` sai 1 só por essas três imagens; o veredito do sub-agente de telas fica como está.
- **Reason**: Pergunta: "Aceita como efeito do método de captura as partes que ficam fora da imagem nessas três páginas?" Respondida pelo usuário em 2026-12-12: "sim, aceito, pode fechar a E2".
- **Trade-off**: O gate do E2 não sai 0; a aceitação fica registrada aqui e em screens.md.
- **Scope**: e02-paginas-institucionais.
- **Date**: 2026-12-12
- **Status**: active

### AD-027 · active
- **Decision**: O E3 segue as 7 recomendações do spec. Q26: as tabelas `hearing_aid_models`, `hearing_aid_media`, `apps_accessories`, `model_apps` e `leads` (migrations locais, RLS, no máximo 3 destaques, seed com os 8 modelos do PRD) e o módulo de rate limit e honeypot entram no E3; o E4 faz o resto. Q27: o botão do topo da página do modelo só abre o WhatsApp com o modelo na mensagem; o lead é registrado pelo formulário. Q28: "Sem compromisso. A conversa começa pela sua audição." no lugar de "Sem compromisso de compra. ...". Q29: a landing `/lp/aparelhos-auditivos` usa o layout das landings com título, botões, 3 destaques, 4 etapas, formulário e botão final, textos para a Luciana revisar. Q30: comparador na Etapa 2. Q31: link "Ver apps e acessórios" para a página própria. Q32: WhatsApp flutuante na vitrine e na página do modelo, que não o desenham.
- **Reason**: Perguntas Q26 a Q32 do spec do E3. Resposta do usuário, recebida em 2026-12-13 por mensagem de outra sessão dele que ele autorizou: "aceita as 7 recomendações da vitrine Beltone. Pode seguir."
- **Trade-off**: O E3 cria tabelas que o plano punha no E4 e o rate limit do E5; Q28, Q31 e Q32 se afastam das capturas, que continuam valendo no resto.
- **Scope**: e03-vitrine-beltone.
- **Date**: 2026-12-13
- **Status**: active

### AD-028 · active
- **Decision**: O E3 usa o material oficial Beltone que o usuário entregou: a pasta de marketing da GN ReSound (fabricante da Beltone), com pastas por modelo, imagens de produto e fichas técnicas, e o PDF interativo do Beltone Envision. As fotos de produto vão para `public/beltone/modelos/<slug>/`, sem recolorir, em WebP, com um manifesto `public/beltone/FONTES.md` (arquivo de origem de cada foto), e entram no seed como `hearing_aid_media` com `source = 'Beltone'`. A ficha de cada modelo (estilos, bateria, conexão, grau de perda) e os campos dos filtros vêm das fichas técnicas; o que nenhuma ficha disser continua como marcador. O site da Beltone serve de apoio para modelo sem imagem utilizável no kit. As fotos ficam só nas áreas de produto, nunca junto da logo Plenitude. Parte do kit (Amaze, Rely, Boost Ultra) só tem foto com fundo branco, e recortar o fundo apagava partes do aparelho (tubo transparente, tampa do carregador); por isso nenhuma foto é recortada, e a área da foto no cartão e na galeria é um painel branco, onde as fotos com fundo transparente e as de fundo branco ficam iguais. O site da Beltone Brasil (consultado em 2026-12-13) só tem fotos de estilo de vida desses modelos e lista hoje Boost Max S, Commence, Envision e Serene nas soluções auditivas; quais modelos a clínica trabalha segue com a cliente.
- **Reason**: Resposta do usuário em 2026-12-13, na aprovação das tarefas: "busca as fotos no site da beltone, e aqui abaixo tem dois drives que você pode usar como referência e pode baixar informações e fotos".
- **Trade-off**: As páginas passam a mostrar fotos onde as capturas desenham marcadores; o "Out of Scope" do spec deixa de valer para fotos e fichas. As imagens vivem em `public/` até o E9 levar a mídia para o Storage.
- **Scope**: e03-vitrine-beltone.
- **Date**: 2026-12-13
- **Status**: active

### AD-029 · active
- **Decision**: Três ajustes do E3, vindos da verificação e do usuário. (1) O limite de envios de lead é de janela deslizante: `hit_rate_limit` guarda contagens em fatias de um minuto e soma as da última janela, de modo que "mais de 5 em 1 hora" vale também na virada da hora cheia (refina AD-008; migration `0005`). (2) O lead é gravado pela função `insert_lead_unless_recent`, que trava por WhatsApp e modelo (`pg_advisory_xact_lock`), confere as últimas 24 horas e insere na mesma transação; só o service role a executa (migration `0006`). (3) O selo "Representante oficial" usa a logo oficial Beltone, baixada da página de logos da Beltone (https://www.beltone.com/en-us/media-center/digital-media-kit-downloads/beltone-logos), sem alteração além do corte da margem transparente: a versão branca sobre fundo escuro e a azul CMYK294 sobre fundo claro; as versões HCF (Hearing Care Foundation) ficam de fora. O logotipo da Plenitude continua textual (AD-019).
- **Reason**: (1) e (2) fecham os achados F3 e F4 do Verificador e cumprem o texto de AP-04 AC 7 e AC 8 como aprovado. Sobre F3, o usuário decidiu em 2026-12-14, por mensagem de outra sessão dele que ele autorizou ("Passar à sessão"), que o limite de 5 envios vale para qualquer intervalo de 60 minutos, e não por hora cheia do relógio. (3) Mensagem de outra sessão do usuário, autorizada por ele, em 2026-12-14: a página oficial tem 5 versões em PNG e as regras são usar só para produtos e serviços Beltone, sem alterar a imagem e com crédito à Beltone; o logo da Plenitude continua pendente com a Luciana.
- **Trade-off**: A tabela `rate_limits` guarda até 60 linhas por chave e hora no lugar de uma. O insert do lead passa a depender de uma função no banco.
- **Scope**: e03-vitrine-beltone.
- **Date**: 2026-12-14
- **Status**: active

### AD-030 · active
- **Decision**: O E3 fecha com as 3 linhas que o round 2 de telas deixou `differs`: a vitrine e a página do modelo são mais altas que as capturas (cerca de 290 px e 200 px, pelo conteúdo aprovado na AD-020, AD-024, AD-025 e AD-027 e pelo aviso da vitrine em duas linhas), e as amostras de cor do modelo são círculos vazios com "[cores conforme ficha Beltone]" até a Luciana mandar as cores. O selo Beltone do hero da vitrine volta para a linha dos botões, com a legenda sob o logo. `validate_verification.py e03-vitrine-beltone` sai 1 só por essas duas imagens; o veredito do sub-agente de telas fica como está.
- **Reason**: Recomendação apresentada ao usuário em 2026-12-14. Resposta dele por mensagem de outra sessão sua, enviada com o Allow dele: "Leonardo aceita sua recomendação para fechar o E3: coloque a logo Beltone na mesma linha dos botões e registre as alturas das páginas e as bolinhas de cor vazias como diferenças aceitas até a Luciana mandar as cores. Depois pode fechar o E3 e começar o E4."
- **Trade-off**: O gate do E3 não sai 0; a aceitação fica registrada aqui, em spec.md e em screens.md. As cores voltam a ser pendência da cliente.
- **Scope**: e03-vitrine-beltone.
- **Date**: 2026-12-14
- **Status**: active

### AD-031 · active
- **Decision**: O E4 segue as 3 recomendações do spec. Q33: 6 tipos de atendimento; avaliação auditiva (40 min), adaptação (60), retorno e ajuste (30) e tampão (30) agendáveis online; seleção e teste de aparelho (60) e manutenção e limpeza (30) só na agenda interna até a Luciana confirmar as durações; teleconsulta só em avaliação auditiva e retorno e ajuste. Q34: em `settings`, antecedência mínima de 12 h, reagendar ou cancelar até 24 h antes e horários a cada 30 min; produção começa sem regra de disponibilidade; o seed local usa segunda a sexta, 08:00 a 12:00 e 13:30 a 18:00. Q35: `audit_log` guarda só os nomes dos campos alterados em `patients`, `appointments` e `leads`, o antes e depois nas demais tabelas auditadas, e apaga linhas com mais de 12 meses.
- **Reason**: Perguntas Q33 a Q35 do spec do E4. Resposta do usuário em 2026-12-14, por mensagem de outra sessão dele, à pergunta "Posso passar que você aceita as 3 e aprova o plano?": "Aceitar as 3".
- **Trade-off**: Duas durações são provisórias; a agenda de produção não oferece horário até a Luciana cadastrar o dela; o log de dado pessoal não mostra os valores antigos.
- **Scope**: e04-modelo-de-dados.
- **Date**: 2026-12-14
- **Status**: active

### AD-032 · active
- **Decision**: Na matriz RLS, a recepção lê as ligações de post (`post_tags`, `post_models`) só dos posts publicados, como lê os próprios posts. A matriz do `docs/plan/DATA-MODEL.md` passa de `L` para `L do post publicado` nessa célula.
- **Reason**: Achado 5 do Verificador do E4: a célula foi mudada no diff sem decisão registrada; a matriz antiga dava à recepção as ligações de rascunhos que ela não vê. Resposta do usuário em 2026-12-14, por mensagem de outra sessão dele, autorizada por ele: "Leonardo aceita: a recepção vê as categorias e os modelos ligados só aos artigos publicados do blog. Pode registrar como decisão e fechar o E4."
- **Trade-off**: A recepção não vê as tags e os modelos de um rascunho; quem edita rascunho é o admin.
- **Scope**: e04-modelo-de-dados, e10, e11.
- **Date**: 2026-12-14
- **Status**: active

### AD-033 · active
- **Decision**: O E5 segue as 5 recomendações do spec. Q36: o agendamento feito pelo site nasce `confirmado`. Q37: o cartão da landing de avaliação pede nome, WhatsApp e e-mail e tem a caixa de aceite da política, como o passo 4 de `/agendar`. Q38: a agenda online abre os próximos 30 dias, num campo novo `settings.booking_horizon_days` (padrão 30); o cartão da landing mostra os 4 próximos dias com horário livre e ganha o link "Ver outros dias" para `/agendar?tipo=avaliacao-auditiva`. Q39: a confirmação de teleconsulta diz "Antes do horário, a clínica envia pelo WhatsApp o link da chamada." Q40: os tipos seguem a captura: "Adaptação de aparelho", "Retorno e acompanhamento" e "Tampão sob medida", com as descrições da tela.
- **Reason**: Perguntas Q36 a Q40 do spec do E5. Resposta do usuário em 2026-12-14, por mensagem de outra sessão dele, autorizada por ele: "Leonardo aceita as 5 recomendações do spec do E5 e aprova o spec. Pode seguir."
- **Trade-off**: O cartão da landing fica com dois campos a mais que a captura; a clínica não revisa o agendamento antes de ele valer; a promessa do link de teleconsulta vira rotina da clínica.
- **Scope**: e05-agendamento, e06, e08.
- **Date**: 2026-12-14
- **Status**: active

### AD-034 · active
- **Decision**: O E6 segue as 4 recomendações do spec. Q41: o e-mail ao paciente que não sai não desfaz o agendamento, a mudança ou o cancelamento; a tela troca "Enviamos a confirmação..." por "Não conseguimos enviar o e-mail agora. A clínica confirma o seu horário pelo WhatsApp." e o aviso à clínica diz "O e-mail ao paciente não foi enviado.". Q42: lembrete na véspera, com cron diário às 10:00 de Campo Grande (14:00 UTC) para os agendamentos confirmados do dia seguinte. Q43: a clínica recebe aviso de agendamento novo, de reagendamento e de cancelamento pelo link. Q44: o e-mail presencial leva o endereço e o link "Ver no mapa" (Google Maps, sem chave de API); o `.ics` vai anexado à confirmação e ao reagendamento, e a rota `/agendamento/[token]/ics` sai do plano.
- **Reason**: Perguntas Q41 a Q44 do spec do E6. Pergunta: "Aceita as 4 recomendações (Q41 a Q44) e aprova o spec do E6?" Resposta do usuário em 2026-12-14: "Aceitar e aprovar".
- **Trade-off**: O lembrete chega entre cerca de 22 e 38 horas antes, não exatamente 24; quem agenda depois das 10:00 para o dia seguinte não recebe lembrete; o e-mail não mostra imagem de mapa.
- **Scope**: e06-notificacoes, e05-agendamento (frase da confirmação), docs/plan/ROUTES.md.
- **Date**: 2026-12-14
- **Status**: active

### AD-035 · active
- **Decision**: O E6 segue o design na abordagem A: e-mails com React Email (`@react-email/components` e `@react-email/render`), envio pelo SDK oficial `resend` em produção e pela API HTTP de envio do Mailpit (`MAILPIT_URL`) no ambiente local e nos testes; 20 tarefas. Duas mudanças de texto do spec: NT-01 AC 2 troca "SMTP para o Mailpit" pela API HTTP de envio do Mailpit; o aviso de lead sem modelo usa o assunto "Novo interesse: sem modelo escolhido" (texto para a Luciana revisar, AD-024).
- **Reason**: Pergunta: "Aprova o design (abordagem A), as 20 tarefas e as 2 mudanças de texto do spec?" Resposta do usuário em 2026-12-14: "Aprovar design e tarefas".
- **Trade-off**: 3 dependências de produção novas; a frase de falha de Q41 é provada no componente e no domínio, não no e2e, porque o servidor do e2e sempre tem o Mailpit.
- **Scope**: e06-notificacoes.
- **Date**: 2026-12-14
- **Status**: active

### AD-036 · active
- **Decision**: O E11 segue as 7 recomendações do spec. Q45: o destaque é o artigo publicado mais recente, só na página 1 sem filtro e sem busca; 6 artigos por página (`?pagina=`). Q46: campo novo e opcional `posts.cover_title` (até 40 caracteres) para a frase da capa, com o título como reserva; capas sem foto em branco, bronze e grafite; a foto de capa, quando houver, entra no lugar. Q47: busca no título, no resumo e no texto, em português, sem diferença de acento (migration nova refaz `search` com `unaccent`), combinada com a categoria, por relevância, em `?q=`, sem JavaScript. Q48: os botões da lateral do artigo são "Compartilhar no WhatsApp" e "Copiar link"; no celular ficam abaixo do cabeçalho. Q49: bloco "Aparelhos citados neste artigo" entre o texto e as fontes, só com modelos ativos. Q50: o seed local ganha os 7 artigos das capturas, com o texto entre colchetes; o de "Exames" vai para "Perda auditiva"; o E14 troca pelos reais. Q51: WhatsApp flutuante no blog e no artigo, com a mensagem padrão.
- **Reason**: Pergunta: "Aceita as 7 recomendações (Q45 a Q51) do spec do E11?" Resposta do usuário em 2026-12-15: "Aceitar as 7".
- **Trade-off**: Um campo a mais para a Luciana preencher no editor (E10); a migration da busca troca a coluna gerada `search`.
- **Scope**: e11-blog-publico.
- **Date**: 2026-12-15
- **Status**: active

### AD-037 · active
- **Decision**: O E11 segue o design na abordagem A: a função `public.list_published_posts` (migration `0024_blog_listagem`) faz filtro, busca, ordem por relevância, paginação e contagem numa chamada, com a configuração de busca `public.pt_unaccent` (migration `0023_blog_busca`, `unaccent` mais radicais do português); o código repete o filtro de publicado e faz o destaque, as páginas, os relacionados e o tempo de leitura em funções puras; o HTML dos artigos é limpo de novo na exibição com `sanitize-html` (dependência nova); as páginas do blog leem o banco na requisição, como a vitrine; 32 tarefas.
- **Reason**: Pergunta: "Aprova o design (abordagem A) e as 32 tarefas do E11?" Resposta do usuário em 2026-12-15: "Aprovar design e tarefas".
- **Trade-off**: Uma função SQL a manter junto com o código; a coluna gerada `search` é refeita.
- **Scope**: e11-blog-publico.
- **Date**: 2026-12-15
- **Status**: active

### AD-038 · active
- **Decision**: A logo oficial é o arquivo `docs/brand/logo-plenitude-original.jpeg` (JPEG 1080 × 365, fundo preto chapado #191816). Para o site, só o fundo preto é recortado para transparente, separando a cor de cada pixel da cor do fundo, sem mudar cor, forma nem proporção do desenho, e a margem vazia é cortada; o resultado fica em `public/brand/logo-plenitude.png` (946 × 345; recomposto sobre o fundo original difere no máximo 8 de 255 por canal). Ela é só para superfícies escuras: sobre off-white o "CENTRO AUDITIVO" creme some e aparecem contornos escuros do próprio desenho. Ela substitui o logotipo textual de AD-019 no cabeçalho, no rodapé e nas landings, numa mudança com spec própria depois que o E11 fechar.
- **Reason**: Em 2026-12-16 o usuário enviou a logo e disse "Essa é a logo original" (não há versão transparente). Pergunta: "A logo entra como está ou recorto só o fundo preto?" Resposta do usuário em 2026-12-16: "Pode recortar o fundo preto".
- **Trade-off**: O recorte é feito por nós a partir do JPEG; bordas suaves do brilho da orelha dependem da separação de cor. Se a Luciana tiver o arquivo em camadas, ele substitui o recorte.
- **Scope**: e01-design-system e todas as páginas.
- **Date**: 2026-12-16
- **Status**: active

### AD-039 · active
- **Decision**: A troca do logotipo textual pela logo oficial (AD-038) segue 4 regras. (1) Cabeçalho do site e topo das landings: 56 px de altura a partir de 1024 px de largura e 44 px abaixo disso. (2) Rodapé: 72 px de altura. (3) Os e-mails continuam com o logotipo textual até o lançamento (E14), porque a imagem precisa de endereço público e muitos leitores de e-mail bloqueiam imagens; o ícone da aba e a imagem de compartilhamento ficam para o E13. (4) A imagem tem o texto alternativo "Plenitude Centro Auditivo"; onde leva à página inicial (cabeçalho e rodapé), o nome do link é "Plenitude Centro Auditivo, início".
- **Reason**: Pergunta: "Aceita as 4 recomendações para a troca da logo?" Resposta do usuário em 2026-12-16: "Aceitar as 4".
- **Trade-off**: O cabeçalho fica uns 8 px mais alto. Os e-mails seguem com o logotipo textual até o domínio existir.
- **Scope**: e01b-logo-oficial; AD-019 deixa de valer para o site e continua valendo para os e-mails.
- **Date**: 2026-12-16
- **Status**: active

### AD-040 · active
- **Decision**: O E13 segue 7 regras. (1) GA4, Meta Pixel e Google Ads ligados direto no site, sem Google Tag Manager, com os códigos das contas em variáveis de ambiente; sem código, nada carrega. (2) Aviso de cookies no rodapé da tela com "Aceitar todos", "Só os necessários" e "Escolher" (as categorias Estatística e Marketing da política), de mesmo destaque; nenhum script de medição antes do aceite; a escolha vale 12 meses; link "Preferências de cookies" no rodapé para mudar. (3) Conversões do PRD (WhatsApp, ligação, agendamento concluído, pedido de informação de aparelho, formulário) com página, UTMs e modelo de interesse quando houver. (4) Dados estruturados: MedicalBusiness com nome, endereço da Rua da Paz, telefones e site na home e em `/a-clinica`; Person da Luciana como fundadora em `/a-clinica`; FAQPage em `/duvidas`; horário e coordenadas ficam de fora até a clínica informar. (5) Sitemap com as páginas públicas, os modelos ativos e os artigos publicados; noindex nas landings de anúncio, no link de agendamento, no design system e nas rotas de API; fora da produção, o site inteiro com noindex. (6) Título e descrição únicos por página, listados na spec para aprovação, com revisão final do Leonardo. (7) Imagem de compartilhamento padrão de 1200 × 630 com a logo sobre o grafite e "Ouça a vida em plenitude."; artigos usam a capa quando têm; ícone da aba com a orelha recortada da logo oficial, sem mudar o desenho.
- **Reason**: Pergunta: "Aceita as 7 recomendações do E13?" Resposta do usuário em 2026-12-16: "Aceitar as 7".
- **Trade-off**: Sem as contas da clínica (GA4, Meta, Google Ads), a medição fica pronta mas desligada. O schema sai sem horário e sem coordenadas até a clínica informar.
- **Scope**: e13-seo-analytics-lgpd.
- **Date**: 2026-12-16
- **Status**: active

### AD-041 · active
- **Decision**: O ícone da aba (32 × 32 e 180 × 180) fica com o recorte da orelha da logo oficial como está, mesmo com o início do "P" de PLENITUDE e do "C" de CENTRO aparecendo na borda direita, porque as curvas da orelha passam por trás das letras e não se separam sem alterar o desenho.
- **Reason**: Pergunta: "Aceita o ícone assim ou esperamos um ícone oficial da designer?" Resposta do usuário em 2026-12-16: "Aceitar o ícone assim".
- **Trade-off**: O ícone mostra pedaços das letras; um ícone oficial da designer substitui os arquivos quando existir.
- **Scope**: e13-seo-analytics-lgpd.
- **Date**: 2026-12-16
- **Status**: active

### AD-042 · active
- **Decision**: O Meta Pixel recebe só o nome do evento (`Contact`, `Schedule`, `Lead`, `FormSubmitted`), sem tipo de atendimento, modelo, UTMs nem caminho; o GA4 recebe todos os parâmetros das conversões.
- **Reason**: Tipo de atendimento ou modelo de aparelho ligado ao cookie do Meta pode ser dado de saúde pela LGPD (CV-01 AC 8). Pergunta: "Confirma que o Meta recebe só o evento, e começo o mínimo de E7, E8 e E9?" Resposta do usuário em 2026-12-19: "Confirmar e seguir".
- **Trade-off**: As campanhas do Meta não otimizam por tipo de atendimento nem por modelo.
- **Scope**: e13-seo-analytics-lgpd.
- **Date**: 2026-12-19
- **Status**: active

### AD-043 · active
- **Decision**: O mínimo do E7 segue 7 regras. (1) Sem cadastro público: a conta de admin é criada por `pnpm admin:criar`, rodado pelo Leonardo com nome e e-mail; o e-mail da Luciana fica `[e-mail da Luciana a confirmar]` até ela informar; a conta da recepção fica para a Etapa 2 (convite). (2) Sexta tentativa errada em 15 minutos com o mesmo e-mail bloqueia o login por 15 minutos; a mensagem de erro é sempre "E-mail ou senha incorretos". (3) Recuperação por link no e-mail, em português, válido por 1 hora; a resposta é sempre "Se o e-mail estiver cadastrado, enviamos um link"; o envio em produção depende do SMTP do Supabase (lista do E14). (4) A sessão expira com 2 horas sem uso e, de todo modo, 12 horas depois do login; ao expirar, volta ao login e, depois de entrar, à página onde estava. (5) Menu lateral com o desenho da captura 11 (grafite, logo oficial com "PAINEL", "Sair" embaixo), só com o que existe na Etapa 1: Agenda, Vitrine e Leads; no celular, abre por um botão. (6) `/admin` leva à Agenda enquanto o painel da captura 11 não existe (Etapa 2). (7) Todo o `/admin` com `X-Robots-Tag: noindex`, anônimo vai ao login e nenhuma ferramenta de medição carrega no admin.
- **Reason**: Pergunta: "Aceita as 7 recomendações do E7?" Resposta do usuário em 2026-12-19: "Aceitar as 7".
- **Trade-off**: Sem painel inicial nem conta da recepção até a Etapa 2; a recuperação de senha em produção depende do SMTP configurado no lançamento.
- **Scope**: e07-admin-acesso.
- **Date**: 2026-12-19
- **Status**: active

### AD-044 · active
- **Decision**: O menu do painel (E7) fica com três diferenças da captura 11: itens, nome e "Sair" em 18 px (a captura tem uns 13 a 15 px), logo oficial com 44 px de altura (a caixa da captura tem 38 px) e ícones de calendário, ouvido e duas pessoas desenhados à mão no traço da captura.
- **Reason**: Pergunta: "Aceita essas três diferenças do menu?" Resposta do usuário em 2026-12-19: "Aceitar as três"; confirmada em seguida: "Aceito as três diferenças do menu da etapa 7: texto de 18 px, logo de 44 px e ícones feitos à mão."
- **Trade-off**: O menu fica um pouco maior que a captura; posições e passo dos itens seguem os dela.
- **Scope**: e07-admin-acesso; vale para as telas do painel do E8 e do E9.
- **Date**: 2026-12-19
- **Status**: active

### AD-045 · active
- **Decision**: O mínimo do E8 segue 8 regras. (1) A Agenda da Etapa 1 é uma lista, não o calendário da captura 12 (E8-05, Etapa 2); da captura ficam o painel "Atendimento selecionado" com "Alterar status" e o botão WhatsApp, o cartão "Disponibilidade" com "Editar regras" e o botão "Bloquear horário"; "Reagendar", "+ Agendamento", "Dia / Semana / Mês", a grade, a legenda e o cartão do Google Agenda ficam para a Etapa 2. (2) A lista começa em hoje, em ordem de data, com filtros de período (hoje, próximos 7 dias, próximos 30 dias, passados) e de status; cada linha mostra dia e hora, nome, tipo, modalidade, status, modelo de interesse e origem; 50 por página. (3) Status: pendente vai a confirmado ou cancelado; confirmado vai a realizado, faltou ou cancelado, e realizado e faltou só depois do início; realizado e faltou se trocam entre si; cancelado é final. (4) Cancelar pela clínica pede confirmação e manda ao paciente o e-mail de cancelamento do E6; confirmar não manda e-mail. (5) Disponibilidade: uma ou mais faixas por dia da semana (o almoço é o espaço entre elas), antecedência mínima, prazo de reagendamento e intervalo entre horários de 15, 20, 30, 45 ou 60 minutos; vale na hora para o site; agendamentos existentes ficam, e a tela diz quantos futuros ficaram fora. (6) Bloqueios: dia inteiro, vários dias ou horas de um dia, com motivo opcional só para a equipe; com agendamentos no período, salva e lista esses agendamentos sem cancelar nada; bloqueio futuro pode ser apagado com confirmação; os passados saem da lista. (7) Endereços `/admin/agenda`, `/admin/agenda/disponibilidade` e `/admin/agenda/bloqueios`; o menu segue com Agenda, Vitrine e Leads. (8) O WhatsApp do paciente aparece mascarado, como na captura, e o botão WhatsApp abre a conversa com o número completo.
- **Reason**: Pergunta: "Aceita as 8 recomendações do E8?" Resposta do usuário em 2026-12-19: "Aceitar e seguir".
- **Trade-off**: Sem visão de calendário, agendamento manual nem reagendamento pela clínica até a Etapa 2; mudanças nas regras não mexem em agendamentos existentes.
- **Scope**: e08-admin-agenda.
- **Date**: 2026-12-19
- **Status**: active

### AD-046 · active
- **Decision**: Gravações concorrentes na agenda são serializadas por uma trava de transação única (`pg_advisory_xact_lock(hashtextextended('agenda:horarios', 0))`), tomada como primeira instrução de `book_appointment` e `reschedule_appointment` (migration 0028), antes de qualquer outra trava. No servidor, `40P01` ou `40001` levam a uma nova tentativa; se falhar de novo, o resultado é `taken`. Toda escrita futura que mude horário em `appointments` (painel do E8) toma a mesma trava primeiro.
- **Reason**: A restrição de exclusão de AD-005 pode travar duas inserções concorrentes que conflitam (`40P01`), e o paciente via o erro genérico. Pergunta: "Aprova a spec e as 3 tarefas com as recomendações?" (trava única para a agenda, as duas abordagens juntas, reagendamento incluído). Resposta do usuário em 2026-12-20: "Aprovar spec e tarefas".
- **Trade-off**: Todas as gravações da agenda passam a ser feitas uma de cada vez; com uma agenda só e gravações de milissegundos, o custo é desprezível.
- **Scope**: e05, e05b, e06, e08.
- **Date**: 2026-12-20
- **Status**: active

### AD-047 · active
- **Decision**: O painel "Atendimento selecionado" (E8) tem o botão "Salvar status" abaixo de "Alterar status", que a captura 12 não desenha.
- **Reason**: Pergunta: "Você aprova manter o botão "Salvar status" no painel do atendimento?" Resposta do usuário em 2026-12-22: "Manter botão e enviar". Sem o botão, o status mudaria ao escolher a opção, com mais risco de erro e sem funcionar sem JavaScript.
- **Trade-off**: O botão "WhatsApp" desce uma linha em relação à captura.
- **Scope**: e08-admin-agenda.
- **Date**: 2026-12-22
- **Status**: active

### AD-048 · active
- **Decision**: O mínimo do E9 segue 8 regras. (1) Vitrine e Leads em páginas separadas, embora a captura 14 junte as duas. (2) Lista de modelos com foto, nome, rótulo, "Ativo" ou "Oculto", "Destaque" e "Editar", e o botão "Novo modelo". (3) Mostrar e ocultar entram na Etapa 1; ordem e destaques ficam para a Etapa 2, e o modelo novo entra no fim. (4) Fotos JPG, PNG ou WebP de até 5 MB, com descrição obrigatória; o modelo precisa de pelo menos uma foto para aparecer. (5) Termos proibidos são recusados em qualquer campo de texto, com o termo destacado; não há campo de preço. (6) O endereço sai do nome e não muda; modelos não são apagados, só ocultados. (7) Só o admin edita; a recepção vê. (8) Leads do mais novo ao mais antigo, 50 por página, com nome, WhatsApp mascarado, botão de conversa, modelo, origem, data e status; mudar status e CSV ficam para a Etapa 2.
- **Reason**: Pergunta: "Você aceita as 8 regras do E9 e autoriza enviar para a branch claude/busy-sagan-0l3hv0 no GitHub os 3 commits de fechamento do E8 e os próximos do E9?" Resposta do usuário em 2026-12-22: "Aceitar as 8 e enviar".
- **Trade-off**: Até a Etapa 2, a ordem e os destaques só mudam no banco e o status do lead não muda pelo painel.
- **Scope**: e09-admin-vitrine-leads.
- **Date**: 2026-12-22
- **Status**: active

### AD-049 · active
- **Decision**: As fotos enviadas pelo painel têm até 4 MB, no lugar dos 5 MB da AD-048 (4). O resto da AD-048 continua valendo.
- **Reason**: A Vercel recusa envios acima de 4,5 MB. Pergunta: "Você aprova a especificação do E9, com fotos de até 4 MB?" Resposta do usuário em 2026-12-22, por outra sessão dele, com as palavras copiadas pelo servidor: "Pode aprop" e "Aprovar".
- **Trade-off**: Uma foto maior precisa ser reduzida antes do envio.
- **Scope**: e09-admin-vitrine-leads.
- **Date**: 2026-12-22
- **Status**: active

### AD-050 · active
- **Decision**: O E14 segue 6 regras. (1) Conferir os testes que já existem (termos proibidos, acessibilidade, agendamento, leads e RLS) e completar só o que faltar. (2) O CI exige nota 90 ou mais no Lighthouse em modo celular e LCP abaixo de 2,5 s nas páginas principais. (3) Guia curto da agenda, da vitrine e dos leads para a clínica. (4) Um checklist do CFFa e da LGPD para a Luciana assinar e um de lançamento. (5) O site só vai ao ar depois da consulta ao CRFa sobre a vitrine e da aprovação do conteúdo pela Luciana; se os 3 artigos atrasarem, sai sem eles. (6) Para publicar, primeiro o PR 1 (reservas simultâneas), depois a branch do E8 e do E9; cada entrada na `main` pede autorização.
- **Reason**: Pergunta: "Você aceita as 6 regras do E14 para eu escrever a especificação?" Resposta do usuário em 2026-12-23: "Sim".
- **Trade-off**: O lançamento depende de respostas da Luciana e do CRFa.
- **Scope**: e14-lancamento.
- **Date**: 2026-12-23
- **Status**: active

### AD-051 · active
- **Decision**: O site só se abre ao Google em produção e no endereço `https://www.plenitudecentroauditivo.com.br`; em qualquer outro, toda página sai com `noindex, nofollow` e o `/robots.txt` libera a leitura das páginas públicas, sem sitemap, para o buscador ler o `noindex`. Isso substitui, fora do domínio oficial, o bloqueio total do `robots.txt` definido no E13 (SE-02, AC 4).
- **Reason**: O endereço provisório da Vercel está público e aberto à indexação antes da consulta ao CRFa. Especificação aprovada pelo usuário em 2026-12-23: "Aprovar e enviar".
- **Trade-off**: Em produção, a mudança só vale depois da entrada na `main`, que pede autorização.
- **Scope**: e14-lancamento, `src/lib/seo/`.
- **Date**: 2026-12-23
- **Status**: active

### AD-052 · active
- **Decision**: O domínio da clínica é `centroauditivoplenitude.com.br`, e o e-mail é `contato@centroauditivoplenitude.com.br`. Na AD-051 e nas especificações antigas, o endereço oficial passa a ser `https://www.centroauditivoplenitude.com.br`; o nome trocado não existe no DNS.
- **Reason**: O usuário confirmou a caixa no Zoho em 2026-12-30 ("corrigi, ja existi no zoho") e aprovou a correção ("Aprovar, corrigir e publicar").
- **Trade-off**: `NEXT_PUBLIC_SITE_URL` em produção fica no endereço provisório, sem Google, até as travas do checklist de lançamento.
- **Scope**: e14b-dominio-oficial, `src/lib/seo/`, `settings`.
- **Date**: 2026-12-30
- **Status**: active

## Handoff

- **E14b** (`e14b-dominio-oficial`) fechado em 2026-12-30 na branch `claude/project-thread-e9q8iw`: domínio `centroauditivoplenitude.com.br` no código e na migration 0035 (AD-052); Verifier FAIL com 2 achados, fechados em 0caee70. Entrada na `main` autorizada na aprovação. `NEXT_PUBLIC_SITE_URL` de produção segue no endereço provisório; faltam a conta da Luciana, os horários, os e-mails (Resend e SMTP do Auth) e os textos provisórios.
- **E5c** (`e05c-tipos-de-atendimento`) fechado em 2026-12-28 na branch `claude/intelligent-shannon-2skzx7`: a migration 0034 cria os 6 tipos de atendimento (AD-031, AD-033), que saíram do seed; Verifier FAIL com 1 achado de teste, fechado em 57bc7d7. A produção estava sem nenhum tipo; a 0034 só chega lá com a entrada na `main`, que pede autorização. Depois dela faltam os horários de atendimento, que a Luciana cadastra no painel, de preferência com os e-mails já ligados.
- **E5b** (`e05b-reserva-concorrente`) fechado em 2026-12-20: trava única da agenda em `book_appointment` e `reschedule_appointment` (migration 0028, AD-046), nova tentativa em `40P01`/`40001` e depois `taken`, e2e de corrida e prova determinística no projeto `agenda-trava`; Verifier FAIL com 3 achados, fechados em 52d24dd. A migration 0028 foi aplicada em produção em 2026-12-23, com o PR 1. Observação do Verifier, fora do escopo: `claim_reminders` e `release_reminder` (0021) atualizam `appointments` sem a trava; o lado do agendamento fica coberto pela nova tentativa, o job de lembretes não.
- **Feature**: `e14-lancamento` fechado em 2026-12-23 (13 tarefas; Verifier FAIL com 9 achados, nenhum grave, todos fechados em 6e346fb; 50 provas verdes em 6e346fb; velocidade verde no CI do GitHub); `e09-admin-vitrine-leads` fechado em 2026-12-22 (17 tarefas; Verifier FAIL com 5 achados e 4 linhas de telas, todos fechados em 033e66a; telas `matches` na rodada 2; 129 provas verdes em fcf6532; `validate_verification.py` 0); `e08-admin-agenda` fechado em 2026-12-22 (16 tarefas; Verifier FAIL com 6 achados, todos fechados em 488c2bd; telas `matches` na rodada 2, com o botão "Salvar status" aprovado na AD-047; 104 provas verdes em be88bfe; `validate_verification.py` 0); `e07-admin-acesso` fechado em 2026-12-19 (10 tarefas; Verifier FAIL com 4 achados, todos fechados em 6eb7e24: bloqueio do login de 15 minutos contado da sexta tentativa com `rate_limit_mark` (migração 0027), validade de 1 hora do link testada, recuperação sem JavaScript testada, `connection()` em `exigirEquipe()`; C36 novo, julgado "yes"; telas `matches` na rodada 1; 71 provas verdes em 61df50d; `validate_verification.py` 0; as três diferenças do menu, texto de 18 px, logo de 44 px e ícones à mão, aprovadas pelo usuário em 2026-12-19: "Aceitar as três"); `e13-seo-analytics-lgpd` fechado em 2026-12-19 (12 tarefas; Verifier FAIL com 3 achados Major e 4 Minor, todos fechados em 7f73474; C42 novo, julgado "yes"; 81 provas verdes em 7f73474; `validate_verification.py` 0); `e01b-logo-oficial` fechado em 2026-12-16 (3 tarefas; Verifier FAIL com 4 achados; F1 a F3 fechados em e2951d7; F4, o texto alternativo transparente do next/image, consertado em 96038da depois da rodada 2, sem terceira rodada: pergunta "Fecho a troca da logo e sigo para o E13?", resposta do usuário em 2026-12-16: "Fechar e seguir"; 18 provas verdes em 96038da); `e11-blog-publico` fechado em 2026-12-16 (32 tarefas; Verifier FAIL com 5 achados menores e 1 linha de telas, todos fechados em 82417aa; telas rodada 2 matches); `e06-notificacoes` fechado em 2026-12-15 (`validate_verification.py` 0, 81 provas verdes em fb5ee1d, 5 achados do Verifier fechados em fb5ee1d); `e05-agendamento` fechado em 2026-12-14 (`validate_verification.py` 0, 89 provas verdes em 658713a, telas `matches` na rodada 2); `e04-modelo-de-dados` fechado; `e03-vitrine-beltone` fechado (AD-030); `e02-paginas-institucionais` fechado (AD-026); `e01-design-system` fechado; `e00-fundacao` (fases 1 a 3)
- **Phase / Task**: mínimos do E8, do E9 e do E14 fechados na branch `claude/busy-sagan-0l3hv0`, com a entrada na `main` autorizada pelo usuário em 2026-12-23 ("Juntar branch na main"). Migrations: 0029 e 0030 (E8), 0031 a 0033 (E9).
- **Completed**: E0 T1 a T15; E1 T1 a T34; E2 T1 a T29; E3 T1 a T31; E4 T1 a T15; E5 T1 a T30, com as correções dos 9 achados do Verifier e das 7 linhas da rodada 1 de telas; E6 T1 a T20, com as correções dos 5 achados do Verifier (migration 0022 `insert_lead`); E11 T1 a T32, com as correções dos 5 achados do Verifier e da barra de leitura (migration 0025 `list_published_posts` com `plainto_tsquery`, figura em `public/img/blog`); E1b T1 a T3 (logo oficial no cabeçalho, no rodapé e nas landings, AD-038 e AD-039), com as correções dos 4 achados do Verifier; E13 T1 a T12 (metadados, sitemap, robots, schema, imagem de compartilhamento, ícone AD-041, aviso de cookies, GA4, Meta e Ads só depois do aceite, conversões), com as correções dos 7 achados do Verifier e C42 (nenhuma ferramenta em `/agendamento/*`); E7 T1 a T10 (login, recuperação, `admin:criar`, proteção do `/admin`, sessão de 2 h e 12 h, moldura do painel), com as correções dos 4 achados do Verifier; E8 T1 a T16; E9 T1 a T17 (vitrine, fotos e leads no painel), com as correções dos 5 achados do Verifier (migration 0033, apps no registro).
- **In-progress** (file:line): none
- **Next step**: depois da branch na `main`, `docs/lancamento/checklist-lancamento.md`, com as duas travas (CRFa e aprovação da Luciana). `pnpm lancamento:conferir` diz o que falta no site publicado. O build do `pnpm test:velocidade` troca o `.next`: fechar antes o servidor da porta 3100. Os e2e do painel precisam do servidor iniciado depois do último `pnpm build`: as provas fazem um build no fim. No E14, conferir o limite de e-mails do próprio Supabase Auth (não roda no local). No E14, configurar as contas conforme `docs/plan/PLAN.md` (E14-08): correspondência avançada automática do Meta desligada e medição aprimorada do GA4 sem "mudanças de página pelo histórico"; códigos `NEXT_PUBLIC_GA4_ID`, `NEXT_PUBLIC_META_PIXEL_ID`, `NEXT_PUBLIC_GOOGLE_ADS_ID` e rótulos de conversão; revisão dos títulos e descrições pelo Leonardo (AD-040, 6). Antes do primeiro deploy (E14): conta da Resend com domínio verificado (E0-13), `RESEND_API_KEY`, `EMAIL_FROM` e `CRON_SECRET` de produção, sem `MAILPIT_URL` em produção.
- **Pending user decisions**: (E9) Sem JavaScript, uma foto acima de 4,5 MB cai na página de erro da Vercel, fora do nosso código. (E13) horário de atendimento no schema precisa de formato estruturado em `settings` quando a clínica informar. (E11) (a) textos de interface do blog menores que 18 px (metas 12 px, chips 14 px, autoria 15 px, legenda 13 px), como no resto do site, apontados pelo Verifier como rótulos e não texto de leitura: confirmar; (b) revisão dos rótulos acessíveis novos "Filtrar artigos" e "Páginas"; (c) a busca de primeira pessoa em `e2e/pages.spec.ts` não olha o texto do artigo assinado (`SIGNED_ARTICLE`), porque artigo assinado pode usar a primeira pessoa da Luciana. (E6) textos dos e-mails para a Luciana revisar (AD-024), inclusive os que o spec não fixa: "Dia e horário anterior", os rótulos "Atendimento", "Modalidade", "Data e horário", o título "Lembrete" e os rótulos dos avisos à clínica ("Nome:", "Origem:", "UTM:", "Página:", "sem UTM"). (1) os botões "Agendar avaliação" do cabeçalho e de várias páginas levam a `/agendar` sem parâmetro, que abre sem tipo escolhido; a captura de `/agendar` desenha a avaliação já escolhida. Levar esses botões a `/agendar?tipo=avaliacao-auditiva` ou abrir `/agendar` com a avaliação escolhida seria critério novo (achado 1 do Verifier do E5). (2) Revisão pelo Leonardo dos textos do E5 sem fonte aprovada: "Escolha como prefere ser atendido para continuar.", "Escolha um horário para continuar.", "Seu agendamento", "Novo dia e horário", "Quer mesmo cancelar este agendamento?", "Manter agendamento", "Agendar outro horário", "Mudar o horário", "Cancelar o agendamento".
- **Blockers**: cores dos modelos, modelos que a clínica trabalha, app HearPlus ou HearMax, revisão dos textos da landing, durações de seleção e teste e de manutenção, horário de atendimento (Luciana); contas da Onbind e autorização para a fase 4 do E0; `BOOKING_TOKEN_SECRET` de produção só com deploy autorizado. O repositório remoto existe: `leo123-pixel/lucianadelmondes` (push autorizado pelo usuário em 2026-12-10).
- **Notes**: na foto de 1440x1877 da landing, o botão do fechamento sai cortado e o rodapé fica fora da janela, porque o cartão aprovado em Q37 e Q38 deixa a página uns 270 px mais longa que a captura (registrado em `screens.md`, fora do inventário).
- **Uncommitted files**: none
- **Branch**: claude/busy-sagan-0l3hv0
