# Regras do projeto

## Quem faz o quê
- O orquestrador (Opus) lidera: planeja, delega e confere.
- O executor (Haiku) faz o trabalho braçal e devolve evidência.
- Trabalho braçal nunca fica no orquestrador.

## Plano e memória
- Toda tarefa grande começa com um plano em memoria/plano.md e termina com evidência de que funcionou.
- Decisões e estado ficam na pasta memoria/. Depois de uma compactação de contexto, releia memoria/plano.md antes de continuar.
- Ao final de cada modificação, acrescente uma entrada no topo de diario-de-bordo.md (o que mudou, por quê, como verificar, pendências).

## Skills que se aprimoram
- Quando uma skill em .claude/skills falhar, for corrigida por mim ou você descobrir um jeito melhor, atualize o SKILL.md dela no fim da tarefa.
- Acrescente a lição na seção "Lições aprendidas", suba a versão (v1 vira v2) e diga em uma linha o que mudou.
- Nunca reescreva a skill inteira. Só acrescente ou ajuste o trecho que falhou.

## Projetos desta pasta
A pasta Duda é um repositório Git (github.com/Mateusr16/Duda_Cruz) que inclui o portfólio; `Trabalhos/Galeria01` tem repositório próprio dentro dela.
- `Portfolio_duda/`: site de portfólio da Maria Eduarda Cruz (Storymaker, Social Media e Videomaker). HTML, CSS e JS puros, sem build. Textos, fotos, projetos e contatos ficam em `js/dados.js`. `modelos.html` é a galeria de modelos de entrega (lista em `js/modelos.js`, prévias em iframe das páginas publicadas da Galeria01).
- `Trabalhos/Galeria01/`: página de entrega de fotos e vídeos para cliente. Nomes, data e textos em `config.js`; a galeria é regerada com `atualizar-galeria.bat` (roda `gerar_galeria.py`). Repositório github.com/Mateusr16/Duda-Mateus. Instruções em `LEIA-ME.txt` e `manual.html`.

## Cuidados
- Os repositórios são do Mateus. Commit e push só quando ele pedir; um push pode publicar o site na hora.
- Antes de publicar, nada de conteúdo de exemplo apresentado como real, e nada de dados pessoais além do que a Duda e o Mateus aprovaram.
- Na dúvida sobre o pedido, perguntar ao Mateus antes de construir. Responder em português.
- E-mail padrão do Mateus quando uma tarefa pedir um: mateus.r.s.o16@gmail.com (envio e cadastros só com confirmação).
