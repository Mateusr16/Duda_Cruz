/* =====================================================================
   CONFIGURAÇÕES DA GALERIA  —  este é o arquivo que você edita.

   Abra com o Bloco de Notas (ou VS Code), troque o que está entre
   aspas "assim", salve e atualize a página no navegador (F5).

   Atenção: mantenha as aspas, as vírgulas no fim das linhas e não
   apague as chaves { } e colchetes [ ].
   ===================================================================== */

window.CONFIG = {

  /* ----- Evento ----- */
  evento: {
    titulo:    "Duda & Mateus",                // grande, na capa
    subtitulo: "Uma noite para lembrar",       // embaixo do título, na capa
    data:      "13 de dezembro de 2026"        // aparece na capa
  },

  /* ----- Textos ----- */
  textos: {
    apresenta:      "Duda Cruz Videomaker apresenta",             // pequeno, acima do título
    abaDuda:        "Nossas fotos",                                // nome da primeira aba
    abaGalera:      "Fotos da galera",                             // nome da segunda aba
    galeraVazia:    "Ainda não chegou nenhuma foto. Seja o primeiro!",
    convidarTitulo: "Chame a galera",                              // título do bloco na aba "Fotos da galera"
    convidarTexto:  "Compartilhe este link ou mostre o QR code para os convidados mandarem as fotos deles.",
    assinatura:     "Duda Cruz | @eduarda_cruz_social_media"       // rodapé
  },

  /* ----- Fotos da galera (enviadas pelos convidados, guardadas no Cloudinary) -----
     cloudName: nome da sua conta no Cloudinary. Vazio = modo demonstração (fotos de exemplo, nada é enviado).
     uploadPreset: preset de envio "sem assinatura" criado no Cloudinary (usado na página de convidados).
     tag: nome único deste evento. Cada evento deve ter a sua, senão as fotos se misturam. */
  cloudinary: { cloudName: "gksed8x6", uploadPreset: "galeria03", tag: "galeria03-convidados" },

  /* Fotos da galera para esconder na hora, sem apagar.
     Cole aqui o "public_id" da foto (aparece no painel do Cloudinary). Ex.: ["abc123xyz"] */
  ocultar: [],

  atualizarGaleraACada: 30,   // segundos entre uma atualização e outra da aba "Fotos da galera"; 0 = não atualiza sozinho

  /* true  = se não houver fotos, mostra exemplos da internet (com a faixa "Modo demonstração").
     false = nada de exemplo (use quando for entregar de verdade). */
  mostrarDemo: true,

  /* ----- Modo Duda: apagar fotos da galera pela própria galeria -----
     Deixe vazio ("") se não quiser esse botão. Para ligar, veja o manual (seção 8, opção c).
     A senha NÃO fica aqui: ela fica só no Cloudflare. */
  moderacao: { endereco: "https://galeria03-apagar.mateus-r-s-o16.workers.dev" }   // endereço do Worker (ex.: https://apagar-galeria.SEU-USUARIO.workers.dev). Vazio = botão de apagar desligado.
};
