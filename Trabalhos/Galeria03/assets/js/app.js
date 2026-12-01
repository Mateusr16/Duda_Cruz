/* =====================================================================
   CÓDIGO DA GALERIA — normalmente você não edita aqui.

   Ele lê:  config.js (textos e Cloudinary)  +  assets/js/galeria.js (lista de arquivos)
   e monta a página. Seções deste arquivo:
     1. Atalhos
     2. Demonstração (fotos de exemplo da internet)
     3. Capa e textos
     4. Abas (e o endereço #galera)
     5. Aba "Nossas fotos" (fotos e vídeos da Duda)
     6. Aba "Fotos da galera" (fotos dos convidados, no Cloudinary)
     7. "Chame a galera" (link, copiar, compartilhar, QR code)
     8. Visualizador em tela cheia
   ===================================================================== */
(function () {
"use strict";

/* ---------- 1. Atalhos ---------- */
const C = window.CONFIG || {}, G = window.GALERIA || {};
const E = C.evento || {}, T = C.textos || {}, CL = C.cloudinary || {};
const $ = id => document.getElementById(id);
const esc = s => String(s == null ? "" : s).replace(/[&<>"']/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));
const enc = p => String(p).split("/").map(encodeURIComponent).join("/");
const PASTA = { fotos: "assets/fotos/", video: "assets/video/", capa: "assets/capa/" };
const CLOUD = String(CL.cloudName || "").trim();
const TAG = String(CL.tag || "").trim();
const OCULTAR = new Set(Array.isArray(C.ocultar) ? C.ocultar : []);
const ATUALIZA = Math.max(0, Number(C.atualizarGaleraACada) || 0);
const DEMO_ON = C.mostrarDemo !== false;
const reduz = !!(window.matchMedia && matchMedia("(prefers-reduced-motion: reduce)").matches);
const SEM_NOME = "um convidado";
const MSG_ERRO = "Não foi possível carregar as fotos agora. Tente de novo em instantes.";

/* ---------- 2. Demonstração ---------- */
const unsplash = (id, w) => `https://images.unsplash.com/${id}?auto=format&fit=crop&w=${w}&q=80`;
const DEMO_CAPA = "photo-1511285560929-80b456fea0bc";
const DEMO_FOTOS = [
  "photo-1519741497674-611481863552", "photo-1511285560929-80b456fea0bc",
  "photo-1537633552985-df8429e8048b", "photo-1523438885200-e635ba2c371e",
  "photo-1529636798458-92182e662485", "photo-1519225421980-715cb0215aed",
  "photo-1511988617509-a57c8a288659", "photo-1464366400600-7168b8af9bc3",
  "photo-1520857014576-2c4f4c972b57", "photo-1507504031003-b417219a0fde",
  "photo-1511795409834-ef04bbd61622", "photo-1519167758481-83f550bb49b3",
  "photo-1508214751196-bcfd4ca60f91", "photo-1532712938310-34cb3982ef74",
  "photo-1515934751635-c81c6bc9a2d8", "photo-1511895426328-dc8714191300"
];
// exemplos da aba "Fotos da galera" (nomes fictícios)
const DEMO_GALERA = [
  ["photo-1507504031003-b417219a0fde", "Camila Ramos"],
  ["photo-1511795409834-ef04bbd61622", "Rafael Lima"],
  ["photo-1508214751196-bcfd4ca60f91", "Juliana Prado"],
  ["photo-1532712938310-34cb3982ef74", "Bruno Teixeira"],
  ["photo-1515934751635-c81c6bc9a2d8", "Bianca Moura"],
  ["photo-1520857014576-2c4f4c972b57", "Lucas Freitas"]
];

/* ---------- 3. Capa e textos ---------- */
document.title = E.titulo ? `${E.titulo}${E.data ? " — " + E.data : ""}` : "Galeria";
$("apresenta").textContent = T.apresenta || "";
$("apresenta").hidden = !T.apresenta;
$("titulo").innerHTML = esc(E.titulo || "").replace(/&amp;/g, "<em>&amp;</em>");
$("subtitulo").textContent = E.subtitulo || "";
$("subtitulo").hidden = !E.subtitulo;
$("data").textContent = E.data || "";
$("data").hidden = !E.data;
$("assinatura").textContent = T.assinatura || "";

// listas da aba "Nossas fotos" (Duda)
const fotosLocais = (G.fotos || []).map((f, i) => ({
  tipo: "foto", src: PASTA.fotos + enc(f), full: PASTA.fotos + enc(f), alt: `Foto ${i + 1} do evento`, legenda: ""
}));
const videosLocais = (G.videos || []).map((v, i) => ({
  tipo: "video", src: PASTA.video + enc(v), full: PASTA.video + enc(v), alt: `Vídeo ${i + 1} do evento`, legenda: ""
}));
const usaDemoDuda = !fotosLocais.length && !videosLocais.length && DEMO_ON;
const listaDuda = usaDemoDuda
  ? DEMO_FOTOS.map((id, i) => ({ tipo: "foto", src: unsplash(id, 900), full: unsplash(id, 1800), alt: `Foto de exemplo ${i + 1}`, legenda: "" }))
  : [...fotosLocais, ...videosLocais];

// capa: assets/capa, senão a primeira foto, senão um exemplo (se a demonstração estiver ligada)
const capaSrc = G.capa ? PASTA.capa + enc(G.capa)
  : (fotosLocais.length ? fotosLocais[0].src : (DEMO_ON ? unsplash(DEMO_CAPA, 1600) : null));
if (capaSrc) { const img = $("capaFoto"); img.src = capaSrc; img.hidden = false; }

$("verFotos").addEventListener("click", () => {
  window.scrollTo({ top: $("conteudo").offsetTop, behavior: reduz ? "auto" : "smooth" });
});

/* ---------- 4. Abas (e o endereço #galera) ---------- */
const ABAS = { duda: { btn: $("tabDuda"), painel: $("painelDuda") }, galera: { btn: $("tabGalera"), painel: $("painelGalera") } };
let aba = "duda";

function nomeDoHash() { return location.hash === "#galera" ? "galera" : "duda"; }

function ativar(nome, opt) {
  opt = opt || {};
  aba = nome;
  for (const k of Object.keys(ABAS)) {
    const sel = k === nome;
    ABAS[k].btn.setAttribute("aria-selected", String(sel));
    ABAS[k].btn.tabIndex = sel ? 0 : -1;
    ABAS[k].painel.hidden = !sel;
  }
  if (opt.hash) history.replaceState(null, "", nome === "galera" ? "#galera" : "#duda");
  if (opt.rolar) {
    const topo = $("conteudo").offsetTop;
    if (window.scrollY > topo) window.scrollTo({ top: topo, behavior: reduz ? "auto" : "smooth" });
  }
  if (nome === "galera") { carregarGalera(); iniciarTimer(); }
  else pararTimer();
}

ABAS.duda.btn.addEventListener("click", () => ativar("duda", { hash: true, rolar: true }));
ABAS.galera.btn.addEventListener("click", () => ativar("galera", { hash: true, rolar: true }));
$("abas").addEventListener("keydown", e => {
  if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
  e.preventDefault();
  const nome = aba === "duda" ? "galera" : "duda";
  ativar(nome, { hash: true });
  ABAS[nome].btn.focus();
});
addEventListener("hashchange", () => ativar(nomeDoHash()));

/* ---------- 5. Aba "Nossas fotos" (Duda) ---------- */
function desenhaDuda() {
  $("gradeDuda").innerHTML = listaDuda.map((it, i) => it.tipo === "video"
    ? `<button type="button" class="item video" data-i="${i}" aria-label="Abrir vídeo ${i + 1}">` +
      `<video src="${esc(it.src)}#t=0.1" muted playsinline preload="metadata" disablepictureinpicture></video>` +
      `<span class="play" aria-hidden="true"></span></button>`
    : `<button type="button" class="item" data-i="${i}">` +
      `<img src="${esc(it.src)}" alt="${esc(it.alt)}" loading="lazy" decoding="async"></button>`
  ).join("");
  $("demoDuda").hidden = !usaDemoDuda;
  mostraVazio("vazioDuda", listaDuda.length ? "" : "As fotos aparecerão aqui em breve.");
}
$("gradeDuda").addEventListener("click", e => {
  const b = e.target.closest("[data-i]");
  if (b) abrirVisualizador(listaDuda, Number(b.dataset.i), b);
});

/* ---------- 6. Aba "Fotos da galera" (convidados, Cloudinary) ---------- */
let galeraItens = [];          // itens no formato do visualizador
let galeraChave = null;        // para não redesenhar a grade à toa
let carregando = false;
let timer = null;

function mostraVazio(id, txt) { const el = $(id); el.textContent = txt || ""; el.hidden = !txt; }
function setStatus(t) { $("status").textContent = t || ""; }

function itensDemoGalera() {
  return DEMO_GALERA.map(([id, nome]) => ({
    tipo: "foto", src: unsplash(id, 900), full: unsplash(id, 1800),
    alt: `Foto de exemplo enviada por ${nome}`, nome, legenda: `Enviado por ${nome}`
  }));
}

// sem Cloudinary: só exemplos (se a demonstração estiver ligada)
function carregarGaleraLocal() {
  galeraItens = DEMO_ON ? itensDemoGalera() : [];
  $("demoGalera").hidden = !galeraItens.length;
  desenhaGalera(galeraItens, galeraItens.length ? "" : (T.galeraVazia || ""));
}

// URL de entrega do Cloudinary: w = largura (900 na grade, 2000 no visualizador)
function urlCloud(r, w) {
  return `https://res.cloudinary.com/${CLOUD}/image/upload/c_limit,w_${w},q_auto,f_auto/v${r.version}/${enc(r.public_id)}.${r.format}`;
}

function montaItensCloudinary(lista) {
  return lista
    .filter(r => r && r.public_id && r.format && r.version && !OCULTAR.has(r.public_id))
    .sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")) || (Number(b.version) || 0) - (Number(a.version) || 0))
    .map(r => {
      const nome = String((r.context && r.context.custom && r.context.custom.nome) || "").trim();
      return {
        tipo: "foto", src: urlCloud(r, 900), full: urlCloud(r, 2000),
        alt: `Foto enviada por ${nome || SEM_NOME}`, nome, legenda: `Enviado por ${nome || SEM_NOME}`,
        w: r.width, h: r.height
      };
    });
}

// lista do Cloudinary; devolve { lista } ou { erro }
async function buscarListaCloudinary() {
  const url = `https://res.cloudinary.com/${encodeURIComponent(CLOUD)}/image/list/${encodeURIComponent(TAG)}.json?_=${Date.now()}`;
  let r;
  try { r = await fetch(url, { cache: "no-store" }); }
  catch (e) { return { erro: true }; }
  // 404/401: ainda não há fotos com essa tag (ou a lista não está liberada)
  if (r.status === 404 || r.status === 401) return { lista: [] };
  if (!r.ok) return { erro: true };
  try {
    const j = await r.json();
    return { lista: Array.isArray(j.resources) ? j.resources : [] };
  } catch (e) { return { erro: true }; }
}

async function carregarGaleraCloud() {
  if (carregando) return;
  carregando = true;
  try {
    const r = await buscarListaCloudinary();
    $("demoGalera").hidden = true;
    if (r.erro) {
      if (galeraItens.length) setStatus("Não foi possível atualizar agora. Tentaremos de novo em instantes.");
      else mostraVazio("vazioGalera", MSG_ERRO);
      return;
    }
    setStatus("");
    galeraItens = montaItensCloudinary(r.lista);
    desenhaGalera(galeraItens, galeraItens.length ? "" : (T.galeraVazia || ""));
  } finally {
    carregando = false;
  }
}

function carregarGalera() { return CLOUD ? carregarGaleraCloud() : carregarGaleraLocal(); }

function desenhaGalera(itens, vazioTxt) {
  const chave = itens.map(i => i.src).join("|");
  if (chave !== galeraChave) {
    galeraChave = chave;
    $("gradeGalera").innerHTML = itens.map((it, i) => {
      const dim = it.w && it.h ? ` width="${Number(it.w)}" height="${Number(it.h)}"` : "";
      const quem = it.nome ? `<strong>${esc(it.nome)}</strong>` : SEM_NOME;
      return `<figure class="item galera-item">` +
        `<button type="button" class="abrir" data-i="${i}">` +
        `<img src="${esc(it.src)}" alt="${esc(it.alt)}" loading="lazy" decoding="async"${dim}></button>` +
        `<figcaption>Enviado por ${quem}</figcaption></figure>`;
    }).join("");
  }
  mostraVazio("vazioGalera", itens.length ? "" : vazioTxt);
}
$("gradeGalera").addEventListener("click", e => {
  const b = e.target.closest("[data-i]");
  if (b) abrirVisualizador(galeraItens, Number(b.dataset.i), b);
});

// atualiza sozinho enquanto a aba da galera estiver aberta e a página visível
function iniciarTimer() {
  pararTimer();
  if (CLOUD && ATUALIZA > 0) {
    timer = setInterval(() => { if (!document.hidden && aba === "galera") carregarGalera(); }, ATUALIZA * 1000);
  }
}
function pararTimer() { if (timer) { clearInterval(timer); timer = null; } }
document.addEventListener("visibilitychange", () => {
  if (!document.hidden && aba === "galera") carregarGalera();
});

/* ---------- 7. "Chame a galera" ---------- */
// link absoluto de convidados.html, na mesma pasta desta página
const linkConvidados = (() => {
  try {
    const u = new URL(location.href);
    u.search = ""; u.hash = "";
    u.pathname = u.pathname.replace(/[^/]*$/, "convidados.html");
    return u.href;
  } catch (e) { return "convidados.html"; }
})();
$("linkConvidados").value = linkConvidados;
$("convidarTitulo").textContent = T.convidarTitulo || "";
$("convidarTexto").textContent = T.convidarTexto || "";

function copiaComFallback(texto) {
  const ta = document.createElement("textarea");
  ta.value = texto;
  ta.setAttribute("readonly", "");
  ta.style.position = "fixed";
  ta.style.opacity = "0";
  document.body.appendChild(ta);
  ta.select();
  let ok = false;
  try { ok = document.execCommand("copy"); } catch (e) {}
  ta.remove();
  return ok;
}
async function copiarLink() {
  let ok = false;
  try {
    if (navigator.clipboard) { await navigator.clipboard.writeText(linkConvidados); ok = true; }
  } catch (e) {}
  if (!ok) ok = copiaComFallback(linkConvidados);
  if (!ok) $("linkConvidados").select();
  setStatus(ok ? "Link copiado!" : "Não consegui copiar sozinho. Selecione o link acima e copie.");
}
$("btnCopiar").addEventListener("click", copiarLink);

if (navigator.share) {
  const b = $("btnCompartilhar");
  b.hidden = false;
  b.addEventListener("click", async () => {
    try {
      await navigator.share({ title: document.title, text: T.convidarTexto || "", url: linkConvidados });
    } catch (e) {
      if (e && e.name !== "AbortError") setStatus("Não foi possível compartilhar. Use Copiar link.");
    }
  });
}

// QR code do link (biblioteca qrcodejs carregada no index.html)
if (typeof window.QRCode === "function") {
  try { new window.QRCode($("qr"), { text: linkConvidados, width: 180, height: 180 }); }
  catch (e) { $("qr").hidden = true; }
} else {
  $("qr").hidden = true;
}

/* ---------- 8. Visualizador em tela cheia ---------- */
const dlg = $("visualizador"), palco = $("vPalco"), legenda = $("vLegenda");
let vLista = [], vIdx = 0, vOrigem = null;

function abrirVisualizador(lista, i, origem) {
  if (!lista.length || typeof dlg.showModal !== "function") return;
  vLista = lista;
  vOrigem = origem || null;
  if (!dlg.open) dlg.showModal();
  mostrarItem(i);
  $("vFechar").focus();
}

function mostrarItem(i) {
  const n = vLista.length;
  vIdx = ((i % n) + n) % n;
  const it = vLista[vIdx];
  palco.innerHTML = "";
  let el;
  if (it.tipo === "video") {
    el = document.createElement("video");
    el.src = it.full;
    el.controls = true;
    el.playsInline = true;
    el.preload = "metadata";
    el.autoplay = true;
  } else {
    el = document.createElement("img");
    el.src = it.full || it.src;
    el.alt = it.alt || "";
  }
  palco.appendChild(el);
  legenda.textContent = [it.legenda, n > 1 ? `${vIdx + 1} de ${n}` : ""].filter(Boolean).join(" · ");
  $("vAnt").hidden = n < 2;
  $("vProx").hidden = n < 2;
}

function fechar() { if (dlg.open) dlg.close(); }

dlg.addEventListener("close", () => {
  palco.innerHTML = "";
  const o = vOrigem;
  vOrigem = null;
  vLista = [];
  if (o && o.isConnected) o.focus({ preventScroll: true });   // foco volta ao item
});
dlg.addEventListener("click", e => { if (e.target === dlg || e.target === palco) fechar(); });
$("vFechar").addEventListener("click", fechar);
$("vAnt").addEventListener("click", () => mostrarItem(vIdx - 1));
$("vProx").addEventListener("click", () => mostrarItem(vIdx + 1));
dlg.addEventListener("keydown", e => {
  if (e.key === "ArrowLeft") { e.preventDefault(); mostrarItem(vIdx - 1); }
  else if (e.key === "ArrowRight") { e.preventDefault(); mostrarItem(vIdx + 1); }
});

// deslizar no celular (não atrapalha os controles do vídeo)
let toqueX = null, toqueY = 0;
dlg.addEventListener("touchstart", e => {
  if (e.touches.length !== 1 || (e.target.closest && e.target.closest("video"))) { toqueX = null; return; }
  toqueX = e.touches[0].clientX;
  toqueY = e.touches[0].clientY;
}, { passive: true });
dlg.addEventListener("touchend", e => {
  if (toqueX == null || !e.changedTouches.length) return;
  const dx = e.changedTouches[0].clientX - toqueX;
  const dy = e.changedTouches[0].clientY - toqueY;
  toqueX = null;
  if (Math.abs(dx) > 50 && Math.abs(dx) > Math.abs(dy) * 1.3) mostrarItem(vIdx + (dx < 0 ? 1 : -1));
}, { passive: true });

/* ---------- Início ---------- */
desenhaDuda();
ativar(nomeDoHash());
if (aba !== "galera") carregarGalera();   // deixa a aba da galera pronta antes de abrir
})();
