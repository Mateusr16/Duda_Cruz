# Diário de bordo

## 2026-12-01 14:50 — Galeria03: botão Apagar comprovado de verdade
- **O que mudou:** nenhum arquivo do site. O Mateus rodou a exclusão com a senha certa pelo PowerShell.
- **Por quê:** faltava provar o item 2 do pedido (a Duda apagar foto errada).
- **Como verificar:** o Worker respondeu `ok: True`. A lista `image/list/galeria03-teste.json`, que antes mostrava `ufx4shvixepur3wfnw6z`, ficou sem fotos. A cadeia inteira funciona: senha → Worker → assinatura com API_SECRET → Cloudinary apagou.
- **Pendências:** a senha apareceu em texto na conversa; recomendado trocar a SENHA no Cloudflare. Push com o Mateus; depois dele, testar o botão na galeria publicada (`?duda#galera`). V2 do visual (mural polaroid e modo telão) continua na fila.

## 2026-12-01 14:30 — Galeria03: Worker de apagar no ar
- **O que mudou:** `Trabalhos/Galeria03/config.js` com `moderacao.endereco` = https://galeria03-apagar.mateus-r-s-o16.workers.dev. O Mateus publicou o Worker pelo painel do Cloudflare e cadastrou as variáveis.
- **Por quê:** liga o botão Apagar do Modo Duda (`?duda`).
- **Como verificar:** OPTIONS → 204 com `Access-Control-Allow-Origin: https://mateusr16.github.io`; POST com senha errada → 401 `{"erro":"Senha incorreta"}`. O app manda `{senha, public_id}`, os mesmos campos que o Worker lê.
- **Pendências:** a exclusão com a senha certa precisa ser feita pelo Mateus, porque só ele tem a senha. O botão na galeria só funciona a partir do site publicado (CORS). Para funcionar de file://, faltaria o push.

## 2026-12-01 13:45 — Galeria03: Cloudinary funcionando de ponta a ponta
- **O que mudou:** nenhum arquivo do site. O Mateus liberou "Resource list" no Cloudinary.
- **Por quê:** sem isso a aba "Fotos da galera" não conseguia ler as fotos enviadas.
- **Como verificar:** `image/list/galeria03-teste.json` → HTTP 200 com a foto de teste (`ufx4shvixepur3wfnw6z`, nome "Teste do Claude"). No Chrome headless, com a tag trocada por um instante para `galeria03-teste` (o config.js foi restaurado depois), a aba da galera mostrou a foto real do Cloudinary e o nome, sem a faixa de demonstração. A tag real `galeria03-convidados` volta 404 porque ainda não há fotos; o app trata isso como lista vazia.
- **Pendências:** publicar o Worker e cadastrar API_SECRET e SENHA para o botão Apagar funcionar de verdade. A foto de teste pode ser apagada na Biblioteca de Mídia.

## 2026-12-01 13:20 — Galeria03 ligada à conta Cloudinary
- **O que mudou:** `Trabalhos/Galeria03/config.js` com `cloudName: "gksed8x6"` e `uploadPreset: "galeria03"`; `servidor/wrangler.toml` com CLOUD_NAME e API_KEY (não são secretos).
- **Por quê:** o Mateus criou a conta Cloudinary e o preset sem assinatura.
- **Como verificar:** um envio real por curl (preset galeria03, tag `galeria03-teste`) voltou com `public_id ufx4shvixepur3wfnw6z`. A leitura de `image/list/galeria03-teste.json` voltou 401 ("Resources of type list are restricted").
- **Pendências:** liberar "Resource list" em Configurações → Segurança → Restricted media types; sem isso a aba "Fotos da galera" fica vazia. Apagar no Cloudinary a imagem de teste (um quadrado bordô de 64px). Publicar o Worker (Node 22 ou pelo painel) e cadastrar API_SECRET e SENHA.

## 2026-12-01 13:10 — Galeria03: configuração do Wrangler para o Worker
- **O que mudou:** criado `Trabalhos/Galeria03/servidor/wrangler.toml` (nome `galeria03-apagar`, ORIGEM do GitHub Pages, CLOUD_NAME e API_KEY vazios; os segredos ficam fora do arquivo). Criada a pasta `%APPDATA%
pm`, que faltava e travava o npx.
- **Por quê:** o conector do Cloudflare não chegou a esta sessão; a alternativa é publicar pelo Wrangler.
- **Como verificar:** `npx wrangler whoami` roda até a checagem de versão.
- **Pendências:** o Wrangler exige Node 22.12 ou mais novo (o PC tem a 20.3.1). Ou o Mateus atualiza o Node e faz o `wrangler login`, ou cola o Worker pelo painel. A conta Cloudinary ainda não foi criada.

## 2026-12-01 12:00 — Galeria03: visual novo da aba "Nossas fotos" (V1)
- **O que mudou:** `Trabalhos/Galeria03/index.html`, `assets/js/app.js` e `assets/css/style.css`. Capa de cinema com zoom lento (Ken Burns) e título grande; fotos agrupadas em capítulos (um por subpasta de `assets/fotos`; no modo demonstração: Cerimônia, Festa e Detalhes) com atalhos no topo; arranjo editorial (foto grande, pares e trios); fotos surgem suavemente ao rolar a página, com reserva que mostra tudo o que já está na tela; botão "Baixar" e contador "N / M" no visualizador; textura leve de grão de filme.
- **Por quê:** o Mateus achou a galeria "muito simples, sem graça". Ideias tiradas de Pixieset, Pic-Time e ShootProof.
- **Como verificar:** `node --check app.js` ok. No Chrome headless: 3 capítulos, 16 itens, atalhos presentes, sem rolagem lateral. Capturas em 1280px e 500px mostram a foto grande e os pares no desktop e uma coluna no celular.
- **Pendências:** V2 (mural polaroid e modo telão na aba da galera). No headless, algumas fotos de exemplo ainda estavam baixando na hora da captura; falta conferir num navegador de verdade. Push fica com o Mateus.

## 2026-12-01 11:15 — Galeria03: Modo Duda com botão Apagar
- **O que mudou:** `Trabalhos/Galeria03/servidor/apagar-worker.js` (função do Cloudflare Workers que guarda a chave do Cloudinary e apaga a foto após conferir a senha); `config.js` ganhou `moderacao.endereco`; `app.js` e `style.css` ganharam o "Modo Duda" (abrir a galeria com `?duda`, digitar a senha, botão Apagar em cada foto da galera); manual seção 8(c).
- **Por quê:** o Mateus escolheu a opção B: apagar pela própria galeria, sem expor a chave secreta no site público.
- **Como verificar:** assinatura SHA-1 do worker igual à do `crypto` do Node; worker com senha errada → 401, OPTIONS → 204 com CORS para mateusr16.github.io, código inválido → 400; Chrome headless: `?duda#galera` mostra a faixa e 6 botões, sem `?duda` nenhum; clique em Apagar (demonstração) removeu o item (6 → 5) com "Demonstração: nada foi apagado."; grep por API_SECRET/SENHA no front-end vazio.
- **Pendências:** publicar o Worker, cadastrar CLOUD_NAME, API_KEY, API_SECRET, SENHA (pelo Mateus, no painel) e preencher `moderacao.endereco`; conta Cloudinary ainda não criada.

## 2026-12-01 10:30 — Galeria03: fotos da galera com Cloudinary
- **O que mudou:** nova pasta `Trabalhos/Galeria03` com `index.html` (capa + abas "Nossas fotos" e "Fotos da galera", visualizador em tela cheia, bloco "Chame a galera" com link, copiar, compartilhar e QR code), `convidados.html` (página separada para os convidados enviarem fotos: nome, galeria ou câmera, redução no celular, progresso, envio sem login ao Cloudinary com a tag do evento), `config.js`, `gerar_galeria.py` + `atualizar-galeria.bat`, `manual.html`, `LEIA-ME.txt`. Cartão "Galeria 03 — Fotos da galera" em `Portfolio_duda/js/modelos.js`.
- **Por quê:** pedido do Mateus: galeria nova em que a Duda posta fotos e vídeos e os convidados mandam as deles por um link próprio; aparecem na hora; a Duda pode apagar (pela Biblioteca de Mídia do Cloudinary, ou esconder na hora pela lista `ocultar`).
- **Como verificar:** `node --check` em config.js, app.js, galeria.js e convidados.js sem erro. Chrome headless: as duas abas renderizam (16 itens de exemplo na aba da Duda, 6 da galera, todos carregados), sem rolagem lateral a 500px; QR code gerado; na página dos convidados, um envio simulado aceitou a imagem, recusou um .txt com aviso e terminou com "Demonstração: nenhuma foto foi enviada."; o portfólio mostra os 3 cartões.
- **Pendências:** envio real não testado. Falta o Mateus criar a conta Cloudinary, criar o upload preset não assinado, liberar "Resource list" e preencher `cloudName` e `uploadPreset` no `config.js` (passo a passo na seção 5 do manual). Os nomes das telas do Cloudinary no manual não foram conferidos no painel real. Nada enviado ao GitHub.

## 2026-12-01 09:15 — Tirado o botão "Ver no celular" da galeria
- **O que mudou:** `Portfolio_duda/js/galeria-modelos.js` não cria mais o botão "Ver no celular" nem o modo de prévia 9:16; `css/estilo.css` perdeu a regra da moldura de celular. Cada cartão ficou só com "Abrir em tela cheia".
- **Por quê:** pedido do Mateus: quem abre no celular já está no celular, e a prévia não permite interagir com a galeria, então a opção não fazia sentido.
- **Como verificar:** `node --check js/galeria-modelos.js` ok; `grep` por "Ver no celular" e `data-formato` sem resultado; captura do Chrome headless mostra os 2 cartões só com "Abrir em tela cheia".
- **Pendências:** push fica com o Mateus.

## 2026-12-01 09:00 — Raiz do site abre o portfólio
- **O que mudou:** criado `index.html` na raiz da pasta Duda, que redireciona para `Portfolio_duda/index.html`.
- **Por quê:** o GitHub Pages do repositório Duda_Cruz publica a raiz; sem `index.html` lá, mostrava o `README.md` em vez do portfólio.
- **Como verificar:** Chrome headless abrindo o `index.html` da raiz termina no portfólio (título e seção `.abertura` presentes). No site: https://mateusr16.github.io/Duda_Cruz/ deve abrir o portfólio após o push.
- **Pendências:** commit e push, aguardando o Mateus.

## 2026-12-01 08:45 — Manual do portfólio
- **O que mudou:** criados `Portfolio_duda/manual.html` (11 seções: resumo, mapa das pastas, foto, contatos, idade, abertura, trabalhos, galeria de modelos, formatos, publicar, problemas comuns) e `Portfolio_duda/LEIA-ME.txt`, no mesmo formato dos manuais das galerias. Rodapé do `index.html` ganhou o link "Manual do portfólio".
- **Por quê:** pedido do Mateus: cada galeria tem manual, o portfólio também precisava de um.
- **Como verificar:** abrir `Portfolio_duda/manual.html`; HTML aceito pelo parser; todos os campos citados (retrato, nascimento, contato, QUADROS_ABERTURA, PROJETOS, MODELOS etc.) existem em `dados.js`/`modelos.js` (grep); blocos de exemplo passam em `node --check`; captura do Chrome headless renderizada.
- **Pendências:** nada commitado. O manual vai ficar público junto com o site.

## 2026-12-01 08:30 — Galeria mostra os trabalhos da pasta Trabalhos
- **O que mudou:** `Portfolio_duda/js/modelos.js` agora lista só os trabalhos: "Galeria 01 — Entrega de evento" (`../Trabalhos/Galeria01/index.html`) e "Galeria 02 — Álbum de fotografia" (`../Trabalhos/Galeria02/index.html`). Saíram a galeria repetida e o manual (links do github.io). Texto da introdução de `modelos.html` passou a falar em escolher entre trabalhos prontos.
- **Por quê:** o Mateus apontou que a galeria aparecia duas vezes com o manual; a aba deve mostrar os trabalhos, que são os exemplos para o cliente escolher.
- **Como verificar:** `grep` por manual.html/exemplo.html/github.io em modelos.js e modelos.html volta vazio; `MODELOS.length = 2`; captura do Chrome headless de `modelos.html` mostra as duas prévias diferentes.
- **Pendências:** no site publicado, os links relativos só funcionam se o GitHub Pages publicar a raiz do repositório Duda_Cruz (não confirmado). Nada commitado.

## 2026-12-01 08:25 — Contatos reais e galeria de modelos
- **O que mudou:** `Portfolio_duda/js/dados.js` com WhatsApp (37) 98407-7078 (wa.me/5537984077078) e Instagram @eduarda_cruz_social_media; e-mail vazio e escondido (`main.js` + regra `.contato__email[hidden]` no CSS); links abrem em nova aba. Nova página `Portfolio_duda/modelos.html` (com `js/modelos.js` e `js/galeria-modelos.js`) mostrando galeria de entrega, exemplo e manual com prévia ao vivo e botões "Abrir em tela cheia" e "Ver no celular". Link "Galeria" no menu e seção "Modelos de entrega" na página principal. Pastas `fotos/instagram/` e `videos/instagram/` criadas. `CLAUDE.md` corrigido: a pasta Duda agora é o repositório Duda_Cruz.
- **Por quê:** pedido do Mateus (/goal): portfólio como tela principal, contatos da Duda, conteúdo do Instagram e uma galeria para ver os outros HTMLs.
- **Como verificar:** Chrome headless em servidor local: `emailVisivel=false`, Instagram e WhatsApp com links corretos e `_blank`, `navGaleria=true`, `chamada=true`; `scrollWidth=375` a 390px nas duas páginas; captura de desktop da galeria com as 3 prévias renderizadas; `node --check` sem erros.
- **Pendências:** baixar fotos e vídeos do Instagram (o acesso automático foi bloqueado pelo ambiente) e trocar os projetos de exemplo; nada commitado nem publicado.

## 2026-11-30 13:27 — Criação do projeto
- **O que mudou:** a pasta `Duda` passou a usar o padrão Modo Deus. Foram criados `CLAUDE.md`, `README.md`, `.claude/agents/orquestrador.md`, `.claude/agents/executor.md`, `.claude/settings.json`, a pasta vazia `.claude/skills/`, `memoria/plano.md` e este diário. Nada dentro de `Portfolio_duda/` ou `Trabalhos/` foi alterado.
- **Por quê:** pedido do Mateus para a pasta funcionar pela skill modo-deus, com uma estrutura única na raiz cobrindo os dois projetos.
- **Como verificar:** listar a pasta `Duda` e conferir os arquivos acima (conferido: todos existem e o `settings.json` é JSON válido). `git status` do Portfolio_duda ficou limpo; as alterações pendentes no Galeria01 já existiam. Abrir o Claude Code em `Duda`, que deve iniciar como orquestrador (`/model` Opus, `/effort status` high).
- **Pendências:** as etapas de `memoria/plano.md`. A inicialização do Claude Code como orquestrador não foi testada.
