/* =====================================================================
   PÁGINA DOS CONVIDADOS — envia fotos para o Cloudinary (upload não assinado).
   Sem bibliotecas. Configuração vem de config.js (CONFIG.cloudinary).
   ===================================================================== */
(function () {
  "use strict";

  var CONF = window.CONFIG || {};
  var CL = CONF.cloudinary || {};
  var cloudName = String(CL.cloudName || "").trim();
  var uploadPreset = String(CL.uploadPreset || "").trim();
  var tag = String(CL.tag || "").trim();
  var MODO_DEMO = !cloudName || !uploadPreset;

  var LIMITE_FOTOS = 20;               // fotos por envio
  var MAX_LADO = 2000;                 // px, lado maior depois de reduzir
  var QUALIDADE_JPEG = 0.85;
  var AVISO_MB = 25;                   // acima disso, avisa
  var AVISO_BYTES = AVISO_MB * 1024 * 1024;
  var CHAVE_NOME = "convidados.nome";

  var el = {
    evTitulo: document.getElementById("cv-evento-titulo"),
    evData: document.getElementById("cv-evento-data"),
    demo: document.getElementById("cv-demo"),
    form: document.getElementById("cv-form"),
    nome: document.getElementById("cv-nome"),
    btnGaleria: document.getElementById("cv-btn-galeria"),
    btnCamera: document.getElementById("cv-btn-camera"),
    arqGaleria: document.getElementById("cv-arq-galeria"),
    arqCamera: document.getElementById("cv-arq-camera"),
    aviso: document.getElementById("cv-aviso"),
    lista: document.getElementById("cv-lista"),
    vazio: document.getElementById("cv-vazio"),
    enviar: document.getElementById("cv-enviar"),
    resumo: document.getElementById("cv-resumo"),
    sucesso: document.getElementById("cv-sucesso"),
    sucessoTxt: document.getElementById("cv-sucesso-txt"),
    mais: document.getElementById("cv-mais")
  };

  var fotos = [];          // {arquivo, url, li, fill, estado, tentar, remover, status, progresso, erro}
  var enviando = false;
  var totalEnviadas = 0;
  var seq = 0;

  /* ---------- cabeçalho e modo demonstração ---------- */
  if (CONF.evento) {
    el.evTitulo.textContent = CONF.evento.titulo || "";
    el.evData.textContent = CONF.evento.data || "";
  }
  el.demo.hidden = !MODO_DEMO;

  /* ---------- nome (lembrado no navegador) ---------- */
  try { el.nome.value = localStorage.getItem(CHAVE_NOME) || ""; } catch (e) { /* sem armazenamento: segue sem lembrar */ }
  el.nome.addEventListener("input", function () {
    try { localStorage.setItem(CHAVE_NOME, el.nome.value); } catch (e) { /* ignora */ }
  });

  /* ---------- utilitários ---------- */
  function tamanho(bytes) {
    if (bytes >= 1024 * 1024) return (bytes / (1024 * 1024)).toFixed(1).replace(".", ",") + " MB";
    return Math.max(1, Math.round(bytes / 1024)) + " KB";
  }

  // Remove | e = do nome (são separadores do context do Cloudinary).
  function limparNome(valor) {
    return String(valor || "").replace(/[|=]/g, "").trim();
  }

  function avisar(msg) {
    el.aviso.textContent = msg;
    el.aviso.hidden = !msg;
  }

  /* ---------- escolher fotos ---------- */
  el.btnGaleria.addEventListener("click", function () { el.arqGaleria.click(); });
  el.btnCamera.addEventListener("click", function () { el.arqCamera.click(); });
  el.arqGaleria.addEventListener("change", lerEscolha);
  el.arqCamera.addEventListener("change", lerEscolha);

  function lerEscolha(e) {
    var input = e.target;
    var arquivos = Array.prototype.slice.call(input.files || []);
    input.value = ""; // permite escolher o mesmo arquivo de novo
    adicionar(arquivos);
  }

  function adicionar(arquivos) {
    var rejeitados = 0, excedentes = 0, grandes = 0, msgs = [];

    arquivos.forEach(function (arq) {
      if (!arq.type || arq.type.indexOf("image/") !== 0) { rejeitados++; return; }
      if (fotos.length >= LIMITE_FOTOS) { excedentes++; return; }
      if (arq.size > AVISO_BYTES) grandes++;
      criarItem(arq);
    });

    if (rejeitados) {
      msgs.push(rejeitados === 1
        ? "1 arquivo não é imagem e foi ignorado."
        : rejeitados + " arquivos não são imagem e foram ignorados.");
    }
    if (excedentes) {
      msgs.push("Limite de " + LIMITE_FOTOS + " fotos por envio. "
        + (excedentes === 1 ? "1 foto ficou de fora" : excedentes + " fotos ficaram de fora")
        + "; envie depois.");
    }
    if (grandes) {
      msgs.push((grandes === 1 ? "1 foto tem" : grandes + " fotos têm")
        + " mais de " + AVISO_MB + " MB. Ela será reduzida antes do envio, mas pode demorar.");
    }
    avisar(msgs.join(" "));
    atualizarBotoes();
  }

  /* ---------- itens da lista ---------- */
  function criarItem(arquivo) {
    var li = document.createElement("li");
    li.className = "cv-item";

    var img = document.createElement("img");
    img.className = "cv-mini";
    img.alt = "";
    var url = URL.createObjectURL(arquivo);
    img.src = url;

    var info = document.createElement("div");
    info.className = "cv-info";

    var nomeFoto = document.createElement("p");
    nomeFoto.className = "cv-nomefoto";
    nomeFoto.textContent = arquivo.name + " · " + tamanho(arquivo.size);

    var barra = document.createElement("div");
    barra.className = "cv-barra";
    var fill = document.createElement("div");
    fill.className = "cv-barra-fill";
    barra.appendChild(fill);

    var estado = document.createElement("p");
    estado.className = "cv-estado";

    var acoes = document.createElement("div");
    acoes.className = "cv-acoes";

    var tentar = document.createElement("button");
    tentar.type = "button";
    tentar.className = "cv-mini-btn";
    tentar.textContent = "Tentar de novo";
    tentar.hidden = true;

    var remover = document.createElement("button");
    remover.type = "button";
    remover.className = "cv-mini-btn";
    remover.textContent = "Remover";
    remover.setAttribute("aria-label", "Remover " + arquivo.name);

    acoes.appendChild(tentar);
    acoes.appendChild(remover);
    info.appendChild(nomeFoto);
    info.appendChild(barra);
    info.appendChild(estado);
    info.appendChild(acoes);
    li.appendChild(img);
    li.appendChild(info);

    var f = {
      arquivo: arquivo, url: url, li: li, fill: fill, estado: estado,
      tentar: tentar, remover: remover, status: "pronta", progresso: 0, erro: ""
    };

    remover.addEventListener("click", function () { removerFoto(f); });
    tentar.addEventListener("click", function () { enviarLista([f]); });

    fotos.push(f);
    el.lista.appendChild(li);
    renderFoto(f);
  }

  function renderFoto(f) {
    var pct = Math.round(f.progresso * 100);
    f.fill.style.width = (f.status === "ok" ? 100 : pct) + "%";
    f.li.classList.toggle("cv-ok", f.status === "ok");
    f.li.classList.toggle("cv-erro", f.status === "erro");

    if (f.status === "pronta") f.estado.textContent = "Pronta para enviar";
    else if (f.status === "enviando") f.estado.textContent = "Enviando… " + pct + "%";
    else if (f.status === "ok") f.estado.textContent = "Enviada";
    else f.estado.textContent = f.erro || "Não foi possível enviar.";

    f.tentar.hidden = f.status !== "erro";
    f.tentar.disabled = enviando;
    f.remover.disabled = enviando;
  }

  function removerFoto(f) {
    if (enviando) return;
    URL.revokeObjectURL(f.url);
    f.li.remove();
    fotos = fotos.filter(function (x) { return x !== f; });
    atualizarBotoes();
  }

  function atualizarBotoes() {
    var pendentes = fotos.filter(function (f) {
      return f.status === "pronta" || f.status === "erro";
    }).length;
    el.enviar.disabled = enviando || pendentes === 0;
    el.enviar.textContent = enviando ? "Enviando…" : "Enviar fotos";
    el.vazio.hidden = fotos.length > 0;
    el.btnGaleria.disabled = enviando;
    el.btnCamera.disabled = enviando;
    el.nome.disabled = enviando;
  }

  /* ---------- reduzir antes de enviar ---------- */
  // Lado maior até MAX_LADO, JPEG. Se não der (formato não suportado), devolve o original.
  async function reduzir(arquivo) {
    try {
      var bmp = await createImageBitmap(arquivo, { imageOrientation: "from-image" });
      var escala = Math.min(1, MAX_LADO / Math.max(bmp.width, bmp.height));
      var canvas = document.createElement("canvas");
      canvas.width = Math.max(1, Math.round(bmp.width * escala));
      canvas.height = Math.max(1, Math.round(bmp.height * escala));
      var ctx = canvas.getContext("2d");
      ctx.fillStyle = "#ffffff"; // fundo branco para PNG com transparência
      ctx.fillRect(0, 0, canvas.width, canvas.height);
      ctx.drawImage(bmp, 0, 0, canvas.width, canvas.height);
      if (bmp.close) bmp.close();

      var blob = await new Promise(function (ok, falha) {
        canvas.toBlob(function (b) {
          if (b) ok(b); else falha(new Error("toBlob vazio"));
        }, "image/jpeg", QUALIDADE_JPEG);
      });
      return new File([blob], arquivo.name.replace(/\.[^.]+$/, "") + ".jpg", { type: "image/jpeg" });
    } catch (e) {
      return arquivo;
    }
  }

  /* ---------- envio para o Cloudinary ---------- */
  function subir(f, arquivo, nome) {
    return new Promise(function (resolve, reject) {
      var dados = new FormData();
      dados.append("file", arquivo, arquivo.name);
      dados.append("upload_preset", uploadPreset);
      if (tag) dados.append("tags", tag);
      if (nome) dados.append("context", "nome=" + nome);

      var xhr = new XMLHttpRequest();
      xhr.open("POST", "https://api.cloudinary.com/v1_1/" + encodeURIComponent(cloudName) + "/image/upload");

      xhr.upload.onprogress = function (e) {
        if (e.lengthComputable) {
          f.progresso = e.loaded / e.total;
          renderFoto(f);
        }
      };
      xhr.onload = function () {
        var json = null;
        try { json = JSON.parse(xhr.responseText); } catch (e) { json = null; }
        if (xhr.status === 200 && json && json.public_id) {
          resolve(json);
          return;
        }
        var msg = (json && json.error && json.error.message)
          || ("Não foi possível enviar (código " + xhr.status + ").");
        reject(new Error(msg));
      };
      xhr.onerror = function () {
        reject(new Error("Sem conexão. Verifique a internet e tente de novo."));
      };
      xhr.send(dados);
    });
  }

  // Só para o modo demonstração: anima a barra sem enviar nada.
  function simular(f) {
    return new Promise(function (ok) {
      var p = 0;
      var t = setInterval(function () {
        p = Math.min(1, p + 0.12);
        f.progresso = p;
        renderFoto(f);
        if (p >= 1) {
          clearInterval(t);
          setTimeout(ok, 250);
        }
      }, 120);
    });
  }

  async function enviarLista(lista) {
    if (enviando || lista.length === 0) return;
    enviando = true;
    avisar("");
    el.resumo.textContent = "";
    atualizarBotoes();
    var nome = limparNome(el.nome.value);

    for (var i = 0; i < lista.length; i++) {
      var f = lista[i];
      f.status = "enviando";
      f.progresso = 0;
      f.erro = "";
      renderFoto(f);

      if (MODO_DEMO) {
        await simular(f);
        f.status = "pronta";
      } else {
        try {
          var arq = await reduzir(f.arquivo);
          await subir(f, arq, nome);
          f.status = "ok";
          totalEnviadas++;
        } catch (err) {
          f.status = "erro";
          f.erro = (err && err.message) || "Não foi possível enviar.";
        }
      }
      if (f.status !== "ok") f.progresso = 0;
      renderFoto(f);
    }

    enviando = false;
    atualizarBotoes();

    var erros = fotos.filter(function (x) { return x.status === "erro"; }).length;
    if (MODO_DEMO) {
      el.resumo.textContent = "Demonstração: nenhuma foto foi enviada.";
    } else if (erros > 0) {
      el.resumo.textContent = (totalEnviadas ? totalEnviadas + " enviada(s). " : "")
        + (erros === 1 ? "1 foto não foi enviada. Use \"Tentar de novo\" na foto com erro."
                       : erros + " fotos não foram enviadas. Use \"Tentar de novo\" nas fotos com erro.");
    } else if (totalEnviadas > 0) {
      mostrarSucesso();
    }
  }

  el.enviar.addEventListener("click", function () {
    enviarLista(fotos.filter(function (f) {
      return f.status === "pronta" || f.status === "erro";
    }));
  });

  /* ---------- tela de sucesso ---------- */
  function mostrarSucesso() {
    el.sucessoTxt.textContent = totalEnviadas === 1
      ? "1 foto enviada. Obrigado!"
      : totalEnviadas + " fotos enviadas. Obrigado!";
    el.form.hidden = true;
    el.sucesso.hidden = false;
    el.resumo.textContent = "";
    window.scrollTo(0, 0);
  }

  el.mais.addEventListener("click", function () {
    fotos.forEach(function (f) { URL.revokeObjectURL(f.url); });
    fotos = [];
    el.lista.textContent = "";
    totalEnviadas = 0;
    el.sucesso.hidden = true;
    el.form.hidden = false;
    el.resumo.textContent = "";
    avisar("");
    atualizarBotoes();
    window.scrollTo(0, 0);
  });

  atualizarBotoes();
})();
