# Diário de bordo

## 2026-12-17 10:50 — Portfólio editável no padrão das Galerias
- **O que mudou:**
  - Mesmo padrão de `Duda/Trabalhos/Galeria01`: `site/config.js` comentado (contatos, categorias, lista de trabalhos, tempos, `mostrarDemo`); pastas `site/trabalhos/<pasta>/` com `COLOQUE-AQUI.txt`; `atualizar-trabalhos.bat` + `gerar_trabalhos.py`, que gravam `js/trabalhos-gerado.js`; e `LEIA-ME.txt`.
  - Os exemplos da internet foram para `js/demo.js` e só aparecem quando a pasta está vazia e `mostrarDemo: true`.
  - Os botões de filtro agora são gerados a partir do `config.js` (só aparecem as categorias que têm trabalho).
  - `js/scene.js` virou script comum, que carrega o Three.js com `import()` dinâmico, para o site abrir com duplo clique no `index.html` como as Galerias; o `importmap` foi removido.
  - `js/config.js` e `js/works.js` antigos apagados com o ok do Mateus (nenhum arquivo os referenciava).
- **Por quê:** pedido do Mateus, para facilitar a troca das fotos dos trabalhos e a edição futura do portfólio.
- **Como verificar:** colocar uma foto em `site/trabalhos/cafe-grao-nobre/`, dar duplo clique em `atualizar-trabalhos.bat` e abrir o `index.html`. Testes feitos (servidor local): com as pastas vazias e a demonstração ligada, 6 trabalhos, 24 mídias e 4 filtros, com a cena 3D renderizando e o console sem erros. Com uma foto de teste em `cafe-grao-nobre` ("01 teste.jpg", com espaço no nome) e `mostrarDemo: false`, aparece só esse trabalho, o filtro mostra só "Gastronomia" e a foto carrega. As mídias padrão da demonstração carregam (2 fotos e 1 vídeo). A foto de teste foi removida e a demonstração religada.
- **Pendências:** abrir pelo duplo clique (`file://`) não foi testado (o navegador do app não abre arquivos locais com script); trocar as mídias de exemplo pelas autorais.

## 2026-12-17 — Stories do portfólio com fotos e vídeos
- **O que mudou:** os celulares do portfólio deixaram de mostrar frases e passaram a tocar 3 fotos e 1 vídeo cada. `site/js/works.js` agora tem a lista `media` com fotos do Unsplash e vídeos do Mixkit (bancos gratuitos, carregados direto da internet). Em `site/js/ui.js`, a foto fica 2,5 s e o vídeo 5 s (mudo, inline), e o vídeo pausa ao tirar o mouse. Em `site/css/style.css`, as mídias preenchem a tela do celular (`object-fit: cover`), com sombra em cima e embaixo para o nome e as barras continuarem legíveis. O efeito "orb" e os estilos de texto antigos foram removidos.
- **Por quê:** pedido do Mateus, com material provisório para ser trocado pelos trabalhos autorais da Duda.
- **Como verificar:** abrir http://localhost:5517, ir em Trabalhos e passar o mouse nos celulares. Teste no navegador: 18/18 fotos carregaram; 6/6 vídeos carregaram (1280x720, de 7 s a 34 s) e tocam quando o quadro de vídeo está ativo; console sem erros; no celular, sem rolagem lateral (375/375).
- **Pendências:** trocar fotos e vídeos pelos autorais (instruções no topo de `site/js/works.js`). Os vídeos são horizontais e aparecem cortados nas laterais. Os nomes de clientes continuam fictícios.

## 2026-12-17 — Correções visuais e paleta marsala
- **O que mudou:**
  - Cabeçalho: o conteúdo passava por cima dele ao rolar (o cabeçalho tinha a mesma camada que o conteúdo). Agora fica sempre na frente (`z-index: 50`) e o fundo ficou mais opaco.
  - Stories do portfólio: o texto ficava deslocado e cortado. Agora fica centralizado e o tamanho acompanha a largura do celular (`container-type` + `8cqi`).
  - "Role para explorar" removido do HTML e do CSS.
  - Paleta trocada para tons de marsala (fundo vinho escuro, destaque marsala → nude) no CSS, na cena 3D e nas cores dos stories.
- **Por quê:** pedido do Mateus, com prints dos problemas.
- **Como verificar:** abrir http://localhost:5517 e rolar a página: o texto passa por baixo do cabeçalho; os stories tocam centralizados. Testes feitos no navegador: o ponto (300, 31) do topo é o cabeçalho com a página rolada; o deslocamento do texto em relação ao centro do celular é 0px nos 6 trabalhos; nenhuma palavra ultrapassa a largura do celular em 1366x768 nem em 375x812 (após recarregar); `.scroll-hint` não existe mais; sem rolagem lateral no celular (375/375); console sem erros.
- **Pendências:** no celular, o texto dos stories fica pequeno (~10px) porque os celulares ficam em 2 colunas; e-mail, portfólio real e publicação continuam pendentes.

## 2026-12-17 — Contatos configurados
- **O que mudou:** `site/js/config.js` com WhatsApp 5537984077078 (DDI 55 + DDD 37) e Instagram eduarda_cruz_social_media; o @ dos stories da cena 3D (`site/js/scene.js`) passou a ser eduarda_cruz_social_media.
- **Por quê:** Mateus enviou os contatos reais.
- **Como verificar:** no navegador, o link do Instagram aponta para https://instagram.com/eduarda_cruz_social_media, o do WhatsApp para https://wa.me/5537984077078 e o formulário gera https://wa.me/5537984077078?text=... (testado com window.open interceptado, sem enviar mensagem).
- **Pendências:** e-mail não informado (link segue desativado); portfólio e números ainda fictícios; foto real; publicação.

## 2026-12-17 10:20 — Criação do projeto
- **O que mudou:** criada a pasta `eduarda_cruz_social_media` no Desktop com a estrutura padrão (CLAUDE.md, README.md, .claude/agents, settings.json, memoria/plano.md) e o site em `site/`: página única com hero 3D (Three.js: carrossel de celulares com stories, anéis, esferas e partículas que reagem ao mouse e à rolagem), serviços, portfólio com stories animados e filtros, números com contadores, processo, sobre e contato que monta a mensagem para o WhatsApp.
- **Por quê:** pedido do Mateus: site 3D profissional para empresa de social media / story maker.
- **Como verificar:** rodar `python -m http.server 5517 --directory site` e abrir http://localhost:5517. Testado no navegador do app: 1440x900 e 375x812 sem erros no console; no mobile `scrollWidth = innerWidth = 375`; contadores chegam a "1.200+ 40+ 3x 24h"; formulário sem WhatsApp configurado mostra "WhatsApp ainda não configurado (js/config.js)."; 3 links sociais desativados até configurar.
- **Pendências:** contatos reais em `js/config.js`; portfólio, clientes e números são exemplos fictícios; foto real da Eduarda; publicação. Menu mobile: o clique abre (classe "open" aplicada, cliques liberados), mas a animação de opacidade não foi confirmada em tela porque o painel do navegador estava em segundo plano.
