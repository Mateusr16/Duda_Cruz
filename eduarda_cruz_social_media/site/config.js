/* =====================================================================
   CONFIGURAÇÕES DO SITE  —  este é o arquivo que você edita.

   Abra com o Bloco de Notas (ou VS Code), troque o que está entre
   aspas "assim", salve e atualize a página no navegador (F5).

   Atenção: mantenha as aspas, as vírgulas no fim das linhas e não
   apague as chaves { } e colchetes [ ].
   ===================================================================== */

window.CONFIG = {

  /* ----- Contatos -----
     Deixe "" (vazio) para esconder/desativar o link. */
  contatos: {
    whatsapp:  "5537984077078",              // só números: 55 + DDD + número
    instagram: "eduarda_cruz_social_media",  // usuário sem @
    email:     ""                            // ex.: "contato@dominio.com.br"
  },

  /* ----- Botões de filtro dos trabalhos -----
     O nome à esquerda é o que você usa em "categoria" lá embaixo.
     O texto à direita é o que aparece no botão. */
  categorias: {
    gastro:   "Gastronomia",
    moda:     "Moda & beleza",
    eventos:  "Eventos",
    negocios: "Negócios"
  },

  /* ----- Trabalhos (portfólio) -----
     Cada trabalho é um celular que toca um story com as fotos e vídeos
     da PASTA dele, dentro de  trabalhos/ .

     Para adicionar um trabalho:
       1. Crie uma pasta em  trabalhos/  (sem acento ou espaço, ex.: loja-da-ana)
       2. Coloque as fotos (.jpg .png .webp) e vídeos (.mp4) dentro dela.
          Eles tocam em ordem de nome: use 01.jpg, 02.mp4, 03.jpg...
          Ideal: vertical 9:16 (1080x1920); vídeos curtos (5 a 15 s).
       3. Copie um bloco { ... } abaixo, troque a "pasta" e os textos.
       4. Dê duplo clique em  atualizar-trabalhos.bat
     A ordem dos blocos aqui é a ordem no site. Para tirar um trabalho,
     apague o bloco dele (com a vírgula). */
  trabalhos: [
    {
      pasta:     "cafe-grao-nobre",
      cliente:   "Café Grão Nobre",
      titulo:    "Bastidores da torra",
      servico:   "Stories semanais",
      categoria: "gastro"
    },
    {
      pasta:     "atelie-lume",
      cliente:   "Ateliê Lume",
      titulo:    "Lançamento de coleção",
      servico:   "Reels + Stories",
      categoria: "moda"
    },
    {
      pasta:     "inauguracao-bloom",
      cliente:   "Inauguração Bloom",
      titulo:    "Cobertura em tempo real",
      servico:   "Cobertura 24h",
      categoria: "eventos"
    },
    {
      pasta:     "clinica-sorriso",
      cliente:   "Clínica Sorriso+",
      titulo:    "Humanizando a marca",
      servico:   "Gestão de perfil",
      categoria: "negocios"
    },
    {
      pasta:     "massa-mae-padaria",
      cliente:   "Massa Mãe Padaria",
      titulo:    "Fornada do dia",
      servico:   "Story Maker",
      categoria: "gastro"
    },
    {
      pasta:     "studio-venus-beauty",
      cliente:   "Studio Vênus Beauty",
      titulo:    "Transformações",
      servico:   "Reels",
      categoria: "moda"
    }
  ],

  /* ----- Tempo de cada quadro do story (em segundos) ----- */
  tempoFoto:  2.5,
  tempoVideo: 5,

  /* ----- Demonstração -----
     true  = se a pasta de um trabalho estiver vazia, mostra fotos/vídeos de exemplo da internet.
     false = pasta vazia = trabalho escondido (use quando publicar de verdade). */
  mostrarDemo: true
};
