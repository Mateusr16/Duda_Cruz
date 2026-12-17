# Eduarda Cruz · Social Media & Story Maker

**Objetivo:** site institucional 3D para apresentar os serviços e trabalhos da Eduarda Cruz (social media e story maker) e gerar contatos pelo WhatsApp.

## Estrutura (mesmo padrão das páginas em Duda/Trabalhos/Galeria)
```
site/
  LEIA-ME.txt               passo a passo para quem vai editar
  config.js                 contatos, categorias, lista de trabalhos, demo  <- editar aqui
  trabalhos/<pasta>/        fotos e vídeos de cada trabalho                 <- colocar arquivos aqui
  atualizar-trabalhos.bat   duplo clique: roda gerar_trabalhos.py
  gerar_trabalhos.py        lê trabalhos/ e grava js/trabalhos-gerado.js
  js/trabalhos-gerado.js    lista gerada (não editar à mão)
  js/demo.js                fotos/vídeos de exemplo (Unsplash/Mixkit) para pasta vazia
  js/ui.js                  menu, animações, portfólio, formulário
  js/scene.js               cena 3D (Three.js 0.160 carregado da internet)
  index.html, css/style.css
```

## Como rodar
Duplo clique em `site/index.html` (precisa de internet para a cena 3D, as fontes e os exemplos).
Ou, com servidor local, no PowerShell:
```powershell
python -m http.server 5517 --directory "$env:USERPROFILE\Desktop\eduarda_cruz_social_media\site"
```

## Publicação
Qualquer hospedagem estática (Netlify, Vercel, GitHub Pages, Cloudflare Pages): publicar a pasta `site/`.

## A definir
- E-mail de contato (`config.js`). Enquanto vazio, o link fica desativado.
- Clientes, números e textos do portfólio são **exemplos fictícios**: substituir pelos reais antes de publicar.
- Fotos (Unsplash) e vídeos (Mixkit) dos stories são **provisórios** (modo demonstração). Trocar pelos trabalhos autorais em `site/trabalhos/<pasta>/` e depois deixar `mostrarDemo: false` no `config.js`.
- Foto real da Eduarda (hoje há um monograma "EC").
- Domínio e hospedagem.
