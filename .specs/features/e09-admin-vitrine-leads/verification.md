# E9 Admin: vitrine e leads (mínimo da Etapa 1) verification

**Verdict**: FAIL
**Proofs**: `proofs.md` at e852346
**Verifier**: independent sub-agent (author != verifier)

## Checks

| Check | Test | Holds |
| --- | --- | --- |
| C1 | `e2e/admin-vitrine.spec.ts` `admin vitrine shows the card and the new model button` | yes |
| C2 | `lista-modelos.test.tsx` `ListaModelos shows every field of active and hidden models`; `vitrine/leitura.test.ts` `listarModelos keeps hidden models in catalogue order`; `e2e/admin-vitrine.spec.ts` `admin vitrine lists the eight models of the catalogue` | yes |
| C3 | `lista-modelos.test.tsx` `ListaModelos names the empty frame of a model without photo` | yes |
| C4 | `editar-modelo.test.tsx` `EditarModelo fills the form with the saved model`; `e2e/admin-vitrine.spec.ts` `admin vitrine editar opens the page of that model` | yes |
| C5 | `lista-modelos.test.tsx` `ListaModelos shows the empty message` | yes |
| C6 | `lista-modelos.test.tsx` `ListaModelos hides the buttons from the reception`; `e2e/admin-vitrine.spec.ts` `admin vitrine the reception sees the list without buttons` | yes |
| C7 | `e2e/admin-vitrine.spec.ts` `admin vitrine fits 360 px without side scroll` | yes |
| C8 | `form-modelo.test.tsx` `FormModelo has every field and none for price`; `e2e/admin-vitrine.spec.ts` `admin vitrine the new model form has every field` | yes |
| C9 | `0032_save_model.test.sql` `save_model: cria oculto e no fim da ordem`; `salvar-modelo.test.ts` `salvarModelo sends a new model to its page`; `e2e/admin-vitrine.spec.ts` `admin vitrine a new model is saved hidden and opens its page` | yes |
| C10 | `0032_save_model.test.sql` `save_model: um app inválido deixa tudo como estava`; `salvar-modelo.test.ts` `salvarModelo saves an edit`; `e2e/admin-vitrine.spec.ts` `admin vitrine an edit saves fields and apps` | yes |
| C11 | `e2e/admin-vitrine.spec.ts` `admin vitrine an edit shows on the public pages` | yes |
| C12 | `modelo.test.ts` `validarModelo requires name and summary`; `form-modelo.test.tsx` `FormModelo shows the required message and keeps the text` | yes |
| C13 | `modelo.test.ts` `validarModelo refuses each field over its limit`; `form-modelo.test.tsx` `FormModelo shows the limit next to the field` | yes - cada limite nos dois lados da borda; a tela é conferida só no Nome |
| C14 | `modelo.test.ts` `validarModelo refuses the reserved address`; `salvar-modelo.test.ts` `salvarModelo shows the repeated name in the form`; `e2e/admin-vitrine.spec.ts` `admin vitrine a repeated name is refused` | yes |
| C15 | `modelo.test.ts` `validarModelo refuses a forbidden term in every text field`; `form-modelo.test.tsx` `FormModelo highlights the forbidden term and keeps the text`; `e2e/admin-vitrine.spec.ts` `admin vitrine teste gratis is refused with the term highlighted` | yes |
| C16 | `0032_save_model.test.sql` `save_model: recusa a versão antiga`; `salvar-modelo.test.ts` `salvarModelo refuses an old version`; `e2e/admin-vitrine.spec.ts` `admin vitrine an edit made in another window is refused` | yes |
| C17 | `0032_save_model.test.sql` `save_model: a recepção não grava`; `acoes.test.ts` `salvarModeloAction refuses the reception`; `e2e/admin-vitrine.spec.ts` `admin vitrine the reception cannot open the form` | no - o teste do painel só chama `salvarModeloAction`; nenhum teste chama as outras cinco ações como recepção (o banco recusa: 0032 e 0013) |
| C18 | `0032_save_model.test.sql` `save_model: o registro guarda quem fez e a mudança` | no - só confere o nome; a troca dos apps marcados não entra no registro e nada falha |
| C19 | `mostrar.test.ts` `mostrarModelo activates a model with a photo`; `e2e/admin-vitrine.spec.ts` `admin vitrine show puts the model on the public page` | yes |
| C20 | `0031_fotos_do_modelo.test.sql` `fotos: modelo sem foto não ativa`; `mostrar.test.ts` `mostrarModelo refuses a model without photo`; `e2e/admin-vitrine.spec.ts` `admin vitrine a model without photo stays hidden` | yes |
| C21 | `mostrar.test.ts` `ocultarModelo hides the model`; `e2e/admin-vitrine.spec.ts` `admin vitrine hide removes the model and its page answers 404` | yes - a saída da Home é conferida no teste do C22 |
| C22 | `e2e/admin-vitrine.spec.ts` `admin vitrine a featured model returns to the home` | yes |
| C23 | `0032_save_model.test.sql` `save_model: a edição não muda endereço, ordem, destaque nem ativo`; `e2e/admin-vitrine.spec.ts` `admin vitrine a new name keeps the address` | yes |
| C24 | `fotos-do-modelo.test.tsx` `FotosDoModelo lists the photos in order with their controls`; `e2e/admin-vitrine.spec.ts` `admin fotos the page lists the photos of the model` | yes |
| C25 | `catalog/fotos.test.ts` `enderecoDaFoto resolves storage public and full addresses`; `vitrine/fotos.test.ts` `enviarFoto saves the photo at the end`; `e2e/admin-vitrine.spec.ts` `admin fotos a sent photo shows on the public page` | yes |
| C26 | `regras-da-foto.test.ts` `validarDescricao refuses an empty description`; `form-foto.test.tsx` `FormFoto shows the missing description`; `e2e/admin-vitrine.spec.ts` `admin fotos a photo without description is refused` | yes |
| C27 | `regras-da-foto.test.ts` `validarDescricao refuses a long text and a forbidden term`; `form-foto.test.tsx` `FormFoto highlights the forbidden term`; `fotos-do-modelo.test.tsx` `FotosDoModelo shows the refused description next to its photo` | yes |
| C28 | `foto.test.ts` `prepararFoto refuses other content under a jpg name`; `foto.test.ts` `prepararFoto refuses more than 4 MB`; `form-foto.test.tsx` `FormFoto refuses a big file before sending`; `e2e/admin-vitrine.spec.ts` `admin fotos a text file and a big photo are refused` | yes |
| C29 | `vitrine/fotos.test.ts` `enviarFoto saves nothing when the storage fails`; `vitrine/fotos.test.ts` `enviarFoto deletes the file when the row fails`; `form-foto.test.tsx` `FormFoto shows the failed sending` | yes |
| C30 | `fotos-do-modelo.test.tsx` `FotosDoModelo asks before removing`; `e2e/admin-vitrine.spec.ts` `admin fotos removing asks first` | yes |
| C31 | `vitrine/fotos.test.ts` `removerFoto deletes the row and then the sent file`; `vitrine/fotos.test.ts` `removerFoto keeps the files of the site`; `e2e/admin-vitrine.spec.ts` `admin fotos a removed photo leaves the model and the storage` | yes |
| C32 | `0031_fotos_do_modelo.test.sql` `fotos: a última foto de um modelo ativo não sai`; `vitrine/fotos.test.ts` `removerFoto explains the only photo of an active model`; `e2e/admin-vitrine.spec.ts` `admin fotos the only photo of an active model stays` | yes |
| C33 | `vitrine/fotos.test.ts` `salvarDescricao saves the description`; `e2e/admin-vitrine.spec.ts` `admin fotos a new description is saved` | yes - só com a foto que ainda existe; ver o achado da foto já removida |
| C34 | `0031_fotos_do_modelo.test.sql` `fotos: a nona foto é recusada`; `vitrine/fotos.test.ts` `enviarFoto refuses the ninth photo` | yes |
| C35 | `foto.test.ts` `prepararFoto drops location and camera` | yes |
| C36 | `leads/leitura.test.ts` `listarLeads orders from the newest`; `e2e/admin-leads.spec.ts` `admin leads lists from the newest to the oldest` | yes |
| C37 | `contato.test.ts` `mascararComFinal shows the area code the first and the last four digits`; `lead.test.ts` `origemDoLead prefers the campaign and names each page`; `lista-leads.test.tsx` `ListaLeads shows every field and the five statuses`; `e2e/admin-leads.spec.ts` `admin leads a lead sent from the site shows source model and time` | yes |
| C38 | `lista-leads.test.tsx` `ListaLeads shows sem modelo` | yes |
| C39 | `lead.test.ts` `inicioDaSemana starts on monday in campo grande`; `lista-leads.test.tsx` `ListaLeads writes one and many of the week`; `e2e/admin-leads.spec.ts` `admin leads counts the leads of the week` | yes |
| C40 | `lista-leads.test.tsx` `ListaLeads opens the conversation in another tab`; `e2e/admin-leads.spec.ts` `admin leads whatsapp opens the conversation` | yes |
| C41 | `lista-leads.test.tsx` `ListaLeads shows anteriores and proximos only when there is a page`; `e2e/admin-leads.spec.ts` `admin leads 51 leads take two pages` | yes |
| C42 | `lista-leads.test.tsx` `ListaLeads shows the empty message` | yes |
| C43 | `0033_leads_leitura.test.sql` `leads: anon e conta sem perfil não leem nada`; `e2e/admin-leads.spec.ts` `admin leads without an account goes to the login` | yes |
| C44 | `e2e/admin-leads.spec.ts` `admin leads fits 360 px without side scroll` | yes |
| C45 | `pagina-vitrine.test.tsx` `Vitrine shows the notice when the database is out`; `lista-leads.test.tsx` `Leads shows the notice when the database is out` | yes |
| C46 | `salvar-modelo.test.ts` `salvarModelo keeps the text when the database is out`; `form-modelo.test.tsx` `FormModelo shows the save failure and keeps the text` | yes |
| C47 | `e2e/admin-vitrine.spec.ts` `admin vitrine an expired session goes to the login and saves nothing` | yes |
| C48 | `0032_save_model.test.sql` `save_model: o mesmo envio duas vezes cria um modelo`; `salvar-modelo.test.ts` `salvarModelo saves once when sent twice` | yes |
| C49 | `leads/leitura.test.ts` `listarLeads opens the last page there is`; `leads/leitura.test.ts` `listarLeads opens the last page when the total is exactly 50` | yes |
| C50 | `editar-modelo.test.tsx` `EditarModelo shows not found and the way back`; `e2e/admin-vitrine.spec.ts` `admin vitrine a missing model shows not found` | yes |
| C51 | `e2e/admin-vitrine.spec.ts` `admin vitrine the whole registration works without javascript`; `e2e/admin-leads.spec.ts` `admin leads the list works without javascript` | no - só envia fotos pequenas; sem JavaScript, uma foto de 6 MB dá erro 500 no lugar da frase do spec |
| C52 | `e2e/admin-vitrine.spec.ts` `admin vitrine every page has no axe violations 44 px targets and 18 px text`; `e2e/admin-leads.spec.ts` `admin leads has no axe violations 44 px targets and 18 px text` | yes |

## Findings

| Finding | Evidence | Fix | Closed |
| --- | --- | --- | --- |
| Sem JavaScript, uma foto acima do limite do servidor (4,4 MB) mostra "Internal Server Error" (500), não "Envie uma foto JPG, PNG ou WebP de até 4 MB." (VL-03 AC 5; Edge Cases, sem JavaScript) | `next.config.ts:28` corta o envio antes da ação, e a conferência de `form-foto.tsx:38` precisa de JavaScript. Exemplo próprio: 6 MB deu 500; 4,2 MB mostrou a frase certa. O teste do C51 (`e2e/admin-vitrine.spec.ts:341`) só envia fotos pequenas | conferir o `Content-Length` do POST em `/admin/vitrine/` no `proxy` e voltar à edição com a frase do spec; teste sem JavaScript com 6 MB. Acima de 4,5 MB, a Vercel recusa antes do nosso código: registrar esse limite para o usuário aprovar | 033e66a - C51: o proxy devolve à edição com a frase; "a big photo without javascript comes back with the reason" |
| Depois de um salvamento, a tela continua dizendo "Modelo salvo." enquanto o envio seguinte é recusado; o mesmo com "Foto enviada." (VL-02 AC 5 a 8; VL-03 AC 3 a 5) | os avisos vêm da URL (`src/app/admin/(painel)/vitrine/[id]/page.tsx:81` e `:95`), que não muda numa recusa. Exemplo próprio: salvar, depois "Teste grátis" no Resumo, e a tela mostrou "Modelo salvo." e o termo destacado juntos. Nenhum teste recusa depois de salvar | tirar o aviso de sucesso quando o formulário responde com erro ou falha; teste no navegador que salva, recusa e confere que "Modelo salvo." saiu, e outro igual para a foto | 033e66a - C15 e C26: a recusa tira o aviso; "a refused save takes the last success away" e "a refused photo takes the last success away" |
| "Salvar descrição" de uma foto já removida em outra janela mostra "Descrição salva." sem gravar nada (VL-03 AC 10) | `src/lib/admin/vitrine/acoes.ts:182` não confere se o `update` achou a linha. Exemplo próprio: foto apagada com a edição aberta, e a tela voltou com "Descrição salva." O teste do C33 (`fotos.test.ts:124`) usa um `gravar` simulado que sempre grava | pedir a linha de volta (`.select("id")`) e tratar zero linhas como falha; teste com a foto já removida | 033e66a - C33: "does not report a removed photo as saved" e "the description of a photo removed elsewhere is not saved" |
| Marcar ou desmarcar apps não fica no `audit_log` (VL-02 AC 11: "quem fez e a mudança") | `0032_save_model.sql:65` a `:67` muda `model_apps`, que não tem trigger de registro (`0015_audit_log.sql`). Exemplo próprio em pgTAP: a edição que só marca um app não deixa o app em nenhuma linha do registro. O teste do C18 (`0032_save_model.test.sql:105`) só compara o nome | registrar os apps antes e depois na alteração do modelo (migração nova) e conferir isso no pgTAP; ou o usuário aprova que os apps ficam fora do registro | 033e66a - C18: migration 0033; "os apps marcados ficam no registro" |
| Nenhum teste chama `mostrarAction`, `ocultarAction`, `enviarFotoAction`, `salvarDescricaoAction` e `removerFotoAction` como recepção (VL-02 AC 10) | `src/lib/admin/vitrine/acoes.test.ts:24` só cobre `salvarModeloAction`. O código está certo hoje: as seis chamam `exigirAdminDaVitrine`, e o banco recusa a recepção | repetir o teste para as seis ações (`it.each`) | 033e66a - C17: as seis ações como recepção |

## Own examples

- Sem falha: semana na virada do ano (01/01/2027) e em ano bissexto; `?pagina=` com 0, -1, "abc" e 999999; total de 100, 101 e 5000 na conta da última página; nome de 80 letras e origem de 200 letras sem espaço em 360, 1024 e 1440 px (sem rolagem lateral, alvos e textos no tamanho); outra foto com a mesma descrição depois de "voltar" (as duas ficam); "10x de 99", "PROMOÇÕES", "Dra Luciana" e "grátis" com acento separado em Cores (recusados); "compreender" e "promoção da saúde" (aceitos).
- Com falha: foto de 6 MB sem JavaScript, recusa depois de salvar, descrição de foto já removida e apps no registro (achados acima).
- Fora dos achados: "R $ 10", com espaço, e "grátis" com um caractere invisível no meio passam, porque a lista `forbidden-terms.ts`, que o E9 não mudou, não os cobre. A mudança da lista passa pela revisão da Onbind.
