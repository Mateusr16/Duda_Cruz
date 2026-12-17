/* Fotos e vídeos de EXEMPLO (Unsplash e Mixkit, bancos gratuitos da internet).
   Só aparecem quando a pasta do trabalho está vazia e "mostrarDemo" está true no config.js.
   Não precisa editar este arquivo. */
(() => {
  const foto = id => `https://images.unsplash.com/photo-${id}?auto=format&fit=crop&w=540&h=960&q=70`;
  const video = id => `https://assets.mixkit.co/videos/${id}/${id}-720.mp4`;

  window.DEMO = {
    "cafe-grao-nobre":     [foto("1532713107108-dfb5d8d2fc42"), video(810), foto("1670404161009-29548c027d06"), foto("1774619273339-5c39dff79ff1")],
    "atelie-lume":         [foto("1524504388940-b1c1722653e1"), video(805), foto("1529139574466-a303027c1d8b"), foto("1515886657613-9f3515b0c78f")],
    "inauguracao-bloom":   [foto("1699730185428-d11054059c7f"), video(48636), foto("1699730164892-d7c433524ff3"), foto("1770135005669-0094609c733e")],
    "clinica-sorriso":     [foto("1588776814546-daab30f310ce"), video(4872), foto("1698749778813-ad5f2814e50f"), foto("1606811856475-5e6fcdc6e509")],
    "massa-mae-padaria":   [foto("1559811814-e2c57b5e69df"), video(42467), foto("1549413468-cd78edb7e75c"), foto("1567042661848-7161ce446f85")],
    "studio-venus-beauty": [foto("1594465919760-441fe5908ab0"), video(367), foto("1512496015851-a90fb38ba796"), foto("1709477542149-f4e0e21d590b")]
  };
  // Para trabalhos novos com a pasta ainda vazia
  window.DEMO_PADRAO = [foto("1611162617213-7d7a39e9b1d7"), video(4919), foto("1523240795612-9a054b0db644")];
})();
