# Plano

## Objetivo
Deixar o portfólio da Duda pronto para divulgar, só com conteúdo real, e manter as galerias de entrega de clientes funcionando.

## Estado atual (30/11/2026)
- Portfólio publicado no GitHub Pages com tema bordô. O retrato já usa a foto real (`retrato: "fotos/Eu.jpg"` em `js/dados.js`).
- Ainda há conteúdo de exemplo no site: projetos, contatos e textos de apresentação.
- A selfie `IMG-20250514-WA0020.jpg` não está mais nos arquivos do repositório, mas pode continuar no histórico do Git. A data de nascimento segue em `js/dados.js`.
- `Trabalhos/Galeria01`: página de entrega com repositório próprio. Há alterações não commitadas em `assets/js/app.js`, `assets/js/galeria.js` e `index.html` (feitas antes desta estrutura; não mexer sem confirmar com o Mateus).

## Etapas (o orquestrador refina)
1. ~~Usar a foto real no site~~ (já feito antes desta estrutura).
2. **Trocar contatos de exemplo pelos reais** (pedir os dados ao Mateus). Pronto quando nenhum `exemplo.com`, `@seuusuario` ou `(00) 00000-0000` aparecer em `js/dados.js`.
3. **Substituir os projetos de exemplo por trabalhos reais**, com fotos e vídeos verticais em `fotos/` e `videos/`. Pronto quando nenhum projeto tiver "(exemplo)" e todos os arquivos referenciados existirem.
4. **Revisar textos de apresentação e serviços com a Duda.** Pronto quando o Mateus aprovar o texto.
5. **Decidir sobre dados expostos** (selfie no histórico do Git e data de nascimento no código). Pronto quando o Mateus decidir e a decisão estiver aplicada e registrada aqui.
6. **Conferir a Galeria01** (fotos, vídeos e `config.js` preenchidos). Pronto quando o `index.html` abrir sem mídia quebrada.

## Tarefa atual (01/12/2026) — pedido do Mateus via /goal
O portfólio continua como tela principal. Pedidos:
- A. **Contatos reais.** WhatsApp (37) 98407-7078, Instagram @eduarda_cruz_social_media. E-mail não informado: esconder no site. Pronto quando `grep` em `js/dados.js` não achar `@seuusuario` nem `00000-0000`, e os links apontarem para wa.me e instagram.com.
- B. **Fotos e vídeos do Instagram.** O acesso automático foi bloqueado pelo ambiente (consulta ao perfil sem login negada). Pastas `fotos/instagram/` e `videos/instagram/` criadas para receber os arquivos que o Mateus baixar.
- C. **Página de galeria** `modelos.html` no Portfolio_duda, com link no menu e uma chamada na página principal. Mostra os modelos de entrega com prévia ao vivo (iframe) e botão para abrir: galeria de entrega, exemplo preenchido e manual, publicados em mateusr16.github.io/Duda-Mateus/. Lista de modelos em `js/modelos.js`. Pronto quando a página abrir sem erro e os 3 iframes carregarem.

## Tarefa atual (01/12/2026, 2º /goal)
- D. **Galeria = trabalhos de `Trabalhos/`.** Tirar da `modelos.html` a galeria duplicada e o manual; mostrar um cartão por pasta de trabalho (Galeria01: página de entrega de evento; Galeria02: álbum de fotografia), com prévia do `index.html` de cada uma via caminho relativo `../Trabalhos/GaleriaXX/index.html`. Pronto quando `js/modelos.js` tiver exatamente esses 2 itens, nenhum link para manual.html, exemplo.html ou github.io, e a página renderizar as 2 prévias.

- E. **Manual do portfólio** `Portfolio_duda/manual.html` + `Portfolio_duda/LEIA-ME.txt`, no formato dos manuais das galerias (seções numeradas, índice, linguagem simples). Pronto quando o HTML for válido, todo nome de arquivo e de campo citado existir de verdade no projeto, e o manual for acessível pelo rodapé do portfólio.

## Feito
- 01/12/2026 — E: `Portfolio_duda/manual.html` (11 seções) e `LEIA-ME.txt` criados; link "Manual do portfólio" no rodapé do index. Campos citados conferidos com grep; captura do Chrome headless ok.
- 01/12/2026 — D: `modelos.html` mostra só os trabalhos (Galeria01 e Galeria02) via `../Trabalhos/GaleriaXX/index.html`; sem manual nem duplicata. Captura no Chrome headless com as 2 prévias renderizadas. Para novos trabalhos: acrescentar um item em `js/modelos.js`.
- 01/12/2026 — A: contatos reais aplicados; e-mail vazio escondido (`.contato__email[hidden]`). Verificado no Chrome headless.
- 01/12/2026 — C: `modelos.html` + `js/modelos.js` + `js/galeria-modelos.js`, link "Galeria" no menu e chamada na página principal. As 3 prévias carregam (GitHub Pages não bloqueia iframe). Sem rolagem lateral a 390px.
- 01/12/2026 — B: bloqueado. Falta o Mateus baixar fotos/vídeos do Instagram e colocar em `fotos/instagram/` e `videos/instagram/`; depois trocar os projetos de exemplo em `js/dados.js` (etapa 3).
- Nada commitado. O repositório agora é a pasta Duda (Duda_Cruz).
