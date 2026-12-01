/* Monta a grade de modelos (modelos.html) a partir de MODELOS (js/modelos.js).
   Cada prévia é a página real dentro de um iframe, desenhada em 1280x800
   (ou 390x844 no modo celular) e reduzida com transform: scale até caber na moldura. */
(function () {
  var FORMATOS = {
    desktop: { largura: 1280, altura: 800 },
    celular: { largura: 390, altura: 844 }
  };

  var lista = document.querySelector("[data-modelos]");
  if (!lista || typeof MODELOS === "undefined") return;

  // escala = largura da moldura / largura do quadro original
  function ajustarEscala(moldura) {
    var formato = FORMATOS[moldura.dataset.formato] || FORMATOS.desktop;
    moldura.style.setProperty("--quadro-largura", formato.largura + "px");
    moldura.style.setProperty("--quadro-altura", formato.altura + "px");
    moldura.style.setProperty("--escala", moldura.clientWidth / formato.largura);
  }

  var observador = new ResizeObserver(function (entradas) {
    entradas.forEach(function (entrada) {
      ajustarEscala(entrada.target);
    });
  });

  MODELOS.forEach(function (modelo) {
    var item = document.createElement("li");
    item.className = "modelo";

    var moldura = document.createElement("div");
    moldura.className = "modelo__moldura";
    moldura.dataset.formato = "desktop";

    var quadro = document.createElement("iframe");
    quadro.className = "modelo__quadro";
    quadro.src = modelo.link;
    quadro.loading = "lazy";
    quadro.title = "Prévia: " + modelo.titulo;
    quadro.tabIndex = -1;
    moldura.appendChild(quadro);

    var corpo = document.createElement("div");
    corpo.className = "modelo__corpo";

    var titulo = document.createElement("h2");
    titulo.className = "modelo__titulo";
    titulo.textContent = modelo.titulo;

    var descricao = document.createElement("p");
    descricao.className = "modelo__descricao";
    descricao.textContent = modelo.descricao;

    var acoes = document.createElement("div");
    acoes.className = "modelo__acoes";

    var abrir = document.createElement("a");
    abrir.className = "modelo__botao modelo__botao--principal";
    abrir.href = modelo.link;
    abrir.target = "_blank";
    abrir.rel = "noopener";
    abrir.textContent = "Abrir em tela cheia";

    var celular = document.createElement("button");
    celular.type = "button";
    celular.className = "modelo__botao";
    celular.setAttribute("aria-pressed", "false");
    celular.textContent = "Ver no celular";
    celular.addEventListener("click", function () {
      var estavaNoCelular = moldura.dataset.formato === "celular";
      moldura.dataset.formato = estavaNoCelular ? "desktop" : "celular";
      celular.setAttribute("aria-pressed", String(!estavaNoCelular));
      celular.textContent = estavaNoCelular ? "Ver no celular" : "Ver no computador";
      ajustarEscala(moldura);
    });

    acoes.appendChild(abrir);
    acoes.appendChild(celular);
    corpo.appendChild(titulo);
    corpo.appendChild(descricao);
    corpo.appendChild(acoes);
    item.appendChild(moldura);
    item.appendChild(corpo);
    lista.appendChild(item);

    observador.observe(moldura);
  });

  document.querySelectorAll("[data-ano]").forEach(function (el) {
    el.textContent = new Date().getFullYear();
  });
})();
