# E1 Design system screens

**Verifier**: independent sub-agent (author != verifier)
**Round**: 1

Fotos tiradas pelo verificador em HEAD 5543936 (`ENABLE_DESIGN_SYSTEM=1 pnpm build`, `pnpm start --port 3300`, `/design-system`, janelas de 1440 × 900 e 390 × 844, `reducedMotion: "reduce"`, `document.fonts.ready`, página inteira a 1x). Inventário limitado a Header, botões, cards, Footer e botão flutuante do WhatsApp da captura; hero, faixa de queixas, selo, números, FAQ e demais conteúdos da Home ficam fora (não são construídos nesta feature). Aplicadas as diferenças confirmadas AD-018 (botão "A+"), AD-019 (logotipo textual), AD-020 (maiúsculas cheias) e AD-021 (bronze escurecido).

| Screen | Compared with | Verdict | Finding |
| --- | --- | --- | --- |
| `captures/home-desktop.running.png` | `captures/home-desktop.png` | diverges | 11 rows differ |
| `captures/home-mobile.running.png` | `captures/home-mobile.png` | diverges | 10 rows differ |

### `captures/home-desktop.running.png`

| Element | Result | Picture draws |
| --- | --- | --- |
| header: barra grafite em toda a largura, altura ~75 px, fio bronze fino embaixo | same | |
| header: logo à esquerda | same | logotipo textual "PLENITUDE" (Cinzel, ouro) sobre "CENTRO AUDITIVO" (Jost espaçado), AD-019 |
| header: links "A CLÍNICA", "SERVIÇOS", "APARELHOS AUDITIVOS", "DÚVIDAS", "BLOG", "CONTATO" em Jost maiúsculo espaçado, off-white, nessa ordem | same | nota: o bloco de links começa ~22 px mais à direita por causa da largura do logotipo |
| header: botão "A+" (circular, contorno bronze) antes do CTA | same | controle que a captura não mostra, aprovado em AD-018 |
| header: CTA "AGENDAR AVALIAÇÃO" em pílula ouro à direita, texto grafite | same | |
| botão primário do hero: pílula ouro "AGENDE SUA AVALIAÇÃO AUDITIVA" com seta "→" à direita do rótulo | differs | o mesmo botão sem a seta |
| botão primário sem seta (pílula ouro, Jost maiúsculo grafite; "VER TODOS OS APARELHOS", "AGENDE SUA AVALIAÇÃO AUDITIVA" da faixa final) | same | |
| botão outline: pílula com contorno ouro translúcido sobre grafite, texto off-white ("CONVERSAR NO WHATSAPP", "(67) 99127-2015", "CONHEÇA A CLÍNICA") | same | |
| link com seta em ouro sobre grafite ("VAMOS ENTENDER JUNTOS →", "SAIBA COMO FUNCIONA →", "QUERO CONHECER →", seta solitária dos cards de serviço) | same | "CONHEÇA A CLÍNICA →" e "QUERO CONHECER →"; nota: a seta é um ícone maior e mais grosso que o "→" fino da captura |
| link com seta em bronze sobre off-white ("VER TODOS OS ARTIGOS →") | differs | nenhum link sobre superfície clara; a variante não aparece |
| card claro de queixa: fundo branco, borda cinza fina, cantos ~16 px, número bronze em Cormorant, frase em Cormorant | same | nota: frase a ~18 px contra ~24 px na captura; fundo levemente creme; grade de 3 colunas em vez de 4 (layout da seção, não do card) |
| card escuro de queixa sobre off-white: fundo grafite, número ouro, frase off-white, link "VAMOS ENTENDER JUNTOS →" | differs | ausente; nenhum card grafite sobre superfície clara |
| card de serviço sobre grafite: fundo grafite médio, borda sutil, número ouro ("02", "03"), título Cinzel, texto, link de seta | differs | card "AVALIAÇÃO AUDITIVA" só com título e texto; sem número e sem link de seta |
| card de serviço em destaque: borda ouro, selo "EM DESTAQUE" em pílula ouro com texto grafite, número, título, texto e link "SAIBA COMO FUNCIONA →" | differs | borda ouro igual, mas "EM DESTAQUE" é só um eyebrow de texto off-white, sem pílula; sem número e sem link |
| card de modelo: área de foto com placeholder "[FOTO OFICIAL BELTONE: …]", rótulo ouro, nome Cinzel, resumo, "QUERO CONHECER →", borda bronze, 3 colunas | same | nota: dados de exemplo diferentes da Home (Serene com rótulo "RECARREGÁVEL", terceiro modelo "BELTONE IMAGINE" em vez de "BELTONE RELY") |
| card de depoimento: fundo grafite médio, borda bronze, aspas ouro, texto em Cormorant itálico, assinatura em Jost maiúsculo | differs | ausente |
| card de artigo do blog: capa colorida (grafite, branco ou bronze) com título Cinzel, faixa branca com categoria · tempo em bronze e título em Cormorant | differs | ausente |
| painel do audiograma: card branco de cantos arredondados, "AUDIOGRAMA" e "VIA AÉREA" no topo, grade, curva bronze com pontos vazados (miolo branco, contorno bronze), eixo 250 a 8k Hz, legenda | differs | mesmo painel, mas os pontos são círculos preenchidos de preto com contorno bronze (fill do SVG sem cor definida) |
| botão flutuante do WhatsApp: círculo ouro ~62 px no canto inferior direito da janela, ícone grafite | same | |
| footer: fundo grafite mais escuro, quatro colunas no topo | same | |
| footer: coluna 1 com logo e "Ouvir bem é voltar ao que importa." | same | logotipo textual, AD-019 |
| footer: coluna "NAVEGAÇÃO" com "A CLÍNICA", "SERVIÇOS", "BLOG", "DÚVIDAS" | differs | seis links: "A CLÍNICA", "SERVIÇOS", "APARELHOS AUDITIVOS", "BLOG", "DÚVIDAS", "CONTATO", com espaçamento ~48 px entre itens contra ~32 px |
| footer: coluna "ATENDIMENTO" com WhatsApp (67) 99127-2015, e-mail, endereço e "Teleconsulta para todo o MS" | differs | WhatsApp, "Fixo (67) 3301-9858", e-mail e endereço; falta "Teleconsulta para todo o MS" (texto confirmado no spec) |
| footer: coluna "REDES" com Instagram @lucianacdelmondes, Fixo (67) 3301-9858 e "Representante oficial Beltone" em ouro | differs | "REDES" só com Instagram; o telefone fixo foi para "ATENDIMENTO"; "Representante oficial Beltone" fica sob um título novo "BELTONE" que a captura não tem |
| footer: fio dourado em degradê separando a faixa inferior | same | |
| footer: linha legal "Plenitude Centro Auditivo · CNPJ 66.299.768/0001-16 · Luciana Delmondes, Fonoaudióloga" à esquerda, "Política de privacidade · © 2026" à direita | same | nota: o texto da direita fica ~11 px abaixo da linha legal, fora da mesma linha de base |

### `captures/home-mobile.running.png`

| Element | Result | Picture draws |
| --- | --- | --- |
| header: barra grafite com fio bronze embaixo, logo à esquerda | same | logotipo textual, AD-019 |
| header: botão de menu circular com contorno bronze e ícone de três linhas à direita | same | |
| header: botão "A+" circular ao lado do menu | same | controle que a captura não mostra, aprovado em AD-018 |
| botão primário largo: pílula ouro de largura total, rótulo "AGENDE SUA AVALIAÇÃO" numa linha, centralizado | differs | rótulo "AGENDE SUA AVALIAÇÃO AUDITIVA" quebrado em duas linhas e alinhado à esquerda dentro da pílula |
| botão outline largo: pílula de contorno ouro, largura total, "CONVERSAR NO WHATSAPP" centralizado | same | |
| link com seta em ouro sobre grafite ("SAIBA COMO FUNCIONA →", seta solitária) | same | "CONHEÇA A CLÍNICA →" e "QUERO CONHECER →"; nota: seta maior e mais grossa |
| card claro de queixa: compacto, número bronze à esquerda e frase na mesma linha, padding pequeno | differs | número acima da frase, padding grande; cada card fica com ~190 a 220 px de altura contra ~100 px |
| card escuro de queixa: fundo grafite sobre off-white, número ouro e frase off-white na mesma linha | differs | ausente |
| card de serviço em destaque: borda ouro, pílula ouro "EM DESTAQUE", título, texto curto e "SAIBA COMO FUNCIONA →" | differs | borda ouro, mas "EM DESTAQUE" só como eyebrow de texto, sem pílula e sem link |
| cards de serviço compactos: uma linha com título à esquerda e seta "→" em ouro à direita | differs | card alto com título em duas linhas e texto, sem seta |
| cards de modelo: fileira com rolagem horizontal, cards de ~240 px só com foto e nome, o segundo cortado na borda | differs | cards empilhados de largura total com foto, rótulo, nome, resumo e "QUERO CONHECER →" |
| painel do audiograma: card branco com grade e curva bronze, sem pontos marcados | differs | pontos preenchidos de preto com contorno bronze; nota: topo "AUDIOGRAMA / VIA AÉREA", eixo e legenda vêm de DS-03 AC 1 e não contam aqui |
| botão flutuante do WhatsApp: círculo ouro no canto inferior direito da janela | same | |
| footer: logo no topo | same | logotipo textual, AD-019 |
| footer: lista curta de contatos sem títulos: "WhatsApp (67) 99127-2015", e-mail, "@lucianacdelmondes" | differs | contatos em blocos com títulos "ATENDIMENTO" e "REDES": WhatsApp, "Fixo (67) 3301-9858", e-mail, endereço, "Instagram @lucianacdelmondes" |
| footer: sem frase, sem navegação e sem títulos de coluna | differs | adiciona "Ouvir bem é voltar ao que importa." e a coluna "NAVEGAÇÃO" com seis links empilhados; o bloco "BELTONE / Representante oficial Beltone" é exigido por DS-02 AC 10 e não conta |
| footer: fio dourado em degradê antes da linha legal | same | |
| footer: linha legal com "· Política de privacidade" no mesmo parágrafo, sem "© 2026" | differs | linha legal sozinha e, abaixo, parágrafo separado "Política de privacidade · © 2026" |
