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
const MODERA = String((C.moderacao && C.moderacao.endereco) || "").trim();   // Worker que apaga fotos (Modo Duda)
const DUDA = new URLSearchParams(location.search).has("duda");               // abrir com ?duda ativa o Modo Duda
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

// listas da aba "Nossas fotos" (Duda), agrupadas em capítulos pela primeira subpasta
const pastaDe = p => { const s = String(p).replace(/\\/g, "/").split("/"); return s.length > 1 ? s[0] : ""; };
const nomeBonito = p => { const s = String(p || "").replace(/[-_]+/g, " ").replace(/\s+/g, " ").trim(); return s ? s.charAt(0).toUpperCase() + s.slice(1) : ""; };
const fotosLocais = (G.fotos || []).map((f, i) => ({
  tipo: "foto", src: PASTA.fotos + enc(f), full: PASTA.fotos + enc(f), alt: `Foto ${i + 1} do evento`, legenda: "", local: true, pasta: pastaDe(f)
}));
const videosLocais = (G.videos || []).map((v, i) => ({
  tipo: "video", src: PASTA.video + enc(v), full: PASTA.video + enc(v), alt: `Vídeo ${i + 1} do evento`, legenda: "", local: true
}));
const usaDemoDuda = !fotosLocais.length && !videosLocais.length && DEMO_ON;
const DEMO_CAPS = [["Cerimônia", 0, 6], ["Festa", 6, 11], ["Detalhes", 11, 16]];   // os exemplos divididos em 3 capítulos
const capitulosDuda = [];   // [{ titulo, itens }] na ordem em que aparecem
if (usaDemoDuda) {
  DEMO_CAPS.forEach(([titulo, a, b]) => capitulosDuda.push({
    titulo, itens: DEMO_FOTOS.slice(a, b).map((id, k) => ({ tipo: "foto", src: unsplash(id, 900), full: unsplash(id, 1800), alt: `Foto de exemplo ${a + k + 1}`, legenda: "" }))
  }));
} else {
  const porPasta = new Map();
  for (const it of fotosLocais) {
    if (!porPasta.has(it.pasta)) { const cap = { titulo: nomeBonito(it.pasta), itens: [] }; porPasta.set(it.pasta, cap); capitulosDuda.push(cap); }
    porPasta.get(it.pasta).itens.push(it);
  }
  if (videosLocais.length) capitulosDuda.push({ titulo: "Filme", itens: videosLocais });
}
const listaDuda = capitulosDuda.flatMap(c => c.itens);

// capa: assets/capa, senão a primeira foto, senão um exemplo (se a demonstração estiver ligada)
const capaSrc = G.capa ? PASTA.capa + enc(G.capa)
  : (fotosLocais.length ? fotosLocais[0].src : (DEMO_ON ? unsplash(DEMO_CAPA, 1600) : null));
if (capaSrc) { const img = $("capaFoto"); img.src = capaSrc; img.hidden = false; }

// contagem na capa: o texto vai sempre, mas só aparece com fotos de verdade (nos exemplos fica escondido)
{
  const nF = listaDuda.filter(x => x.tipo === "foto").length, nV = listaDuda.length - nF;
  const pl = (n, um, muitos) => `${n} ${n === 1 ? um : muitos}`;
  $("contagem").textContent = `${pl(nF, "foto", "fotos")} · ${pl(nV, "vídeo", "vídeos")}`;
  $("contagem").hidden = !listaDuda.length || usaDemoDuda;
}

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
// revelar ao rolar: só sem "movimento reduzido" e com IntersectionObserver
const REVELA = !reduz && "IntersectionObserver" in window;
let revelador = null;

function itemDuda(it, gi, j) {
  const atraso = REVELA ? ` style="transition-delay:${(j % 3) * 90}ms"` : "";
  if (it.tipo === "video") {
    return `<button type="button" class="ed-item ed-video" data-i="${gi}" aria-label="Abrir vídeo ${gi + 1}"${atraso}>` +
      `<video src="${esc(it.src)}#t=0.1" muted playsinline preload="metadata" disablepictureinpicture></video>` +
      `<span class="play" aria-hidden="true"></span></button>`;
  }
  return `<button type="button" class="ed-item" data-i="${gi}"${atraso}>` +
    `<img src="${esc(it.src)}" alt="${esc(it.alt)}" loading="lazy" decoding="async"></button>`;
}

// padrão editorial que se repete: 1 larga · 2 lado a lado · 1 larga + 1 alta · 3 lado a lado
const PADRAO = [["a", 1], ["b", 2], ["c", 2], ["d", 3]];
const LAYOUT_SOBRA = { 1: "a", 2: "b", 3: "d" };   // sobra no fim do capítulo usa o layout mais simples

function desenhaDuda() {
  let html = "", base = 0, passo = 0;
  capitulosDuda.forEach((cap, ci) => {
    const num = String(ci + 1).padStart(2, "0");
    const id = `cap-${ci + 1}`;
    const tit = cap.titulo ? `<h2 class="cap-titulo" id="${id}-t">${esc(cap.titulo)}</h2>` : "";
    html += `<section class="capitulo" id="${id}"${cap.titulo ? ` aria-labelledby="${id}-t"` : ` aria-label="Capítulo ${num}"`}>` +
      `<header class="cap-cab"><span class="cap-num">${num}</span>${tit}</header><div class="cap-blocos">`;
    const itens = cap.itens;
    for (let p = 0; p < itens.length; ) {
      const [letra, tam] = PADRAO[passo % PADRAO.length];
      const pedaco = itens.slice(p, p + tam);
      const tipo = pedaco.length < tam ? LAYOUT_SOBRA[pedaco.length] : letra;
      html += `<div class="bloco bloco-${tipo}" data-n="${pedaco.length}">` +
        pedaco.map((it, j) => itemDuda(it, base + p + j, j)).join("") + `</div>`;
      p += pedaco.length;
      passo++;
    }
    html += `</div></section>`;
    base += itens.length;
  });
  $("gradeDuda").innerHTML = html;
  $("demoDuda").hidden = !usaDemoDuda;
  mostraVazio("vazioDuda", listaDuda.length ? "" : "As fotos aparecerão aqui em breve.");
  desenhaCapitulos();
  revelaItens();
}

// barra de capítulos (chips): só com 2 ou mais capítulos
function desenhaCapitulos() {
  const nav = $("navCapitulos");
  nav.innerHTML = capitulosDuda.length < 2 ? "" :
    capitulosDuda.map((c, ci) => `<button type="button" class="chip" data-cap="cap-${ci + 1}">${esc(c.titulo || "Capítulo " + (ci + 1))}</button>`).join("");
  nav.hidden = capitulosDuda.length < 2;
}
$("navCapitulos").addEventListener("click", e => {
  const b = e.target.closest("[data-cap]");
  const alvo = b && $(b.dataset.cap);
  if (alvo) alvo.scrollIntoView({ behavior: reduz ? "auto" : "smooth", block: "start" });
});

// cada foto entra com fade + subida ao aparecer na tela
function revelaItens() {
  if (!REVELA) return;
  $("gradeDuda").classList.add("ed-pronto");
  if (!revelador) {
    revelador = new IntersectionObserver(ents => {
      for (const en of ents) {
        if (en.isIntersecting) { en.target.classList.add("visivel"); revelador.unobserve(en.target); }
      }
    }, { rootMargin: "0px 0px -6% 0px" });
  }
  $("gradeDuda").querySelectorAll(".ed-item").forEach(el => revelador.observe(el));
  revelaVisiveis();
}
// garantia: se o observador não disparar (alguns navegadores/visualizações embutidas),
// revela pela posição na tela a cada rolagem, para nenhuma foto ficar invisível
function revelaVisiveis() {
  const limite = window.innerHeight * 1.1;
  $("gradeDuda").querySelectorAll(".ed-item:not(.visivel)").forEach(el => {
    const r = el.getBoundingClientRect();
    if (r.top < limite && r.bottom > 0) el.classList.add("visivel");
  });
}
let revelaAgendado = false;
window.addEventListener("scroll", () => {
  if (!REVELA || revelaAgendado) return;
  revelaAgendado = true;
  setTimeout(() => { revelaAgendado = false; revelaVisiveis(); }, 60);
}, { passive: true });
window.addEventListener("resize", () => { if (REVELA) revelaVisiveis(); });
$("gradeDuda").addEventListener("click", e => {
  const b = e.target.closest("[data-i]");
  if (b) abrirVisualizador(listaDuda, Number(b.dataset.i), b);
});

/* ---------- 6. Aba "Fotos da galera" (convidados, Cloudinary) ---------- */
let galeraItens = [];          // itens no formato do visualizador
let galeraChave = null;        // para não redesenhar a grade à toa
const APAGADAS = new Set();    // fotos apagadas nesta visita (não voltam pelo cache até recarregar)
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
    .filter(r => r && r.public_id && r.format && r.version && !OCULTAR.has(r.public_id) && !APAGADAS.has(r.public_id))
    .sort((a, b) => String(b.created_at || "").localeCompare(String(a.created_at || "")) || (Number(b.version) || 0) - (Number(a.version) || 0))
    .map(r => {
      const nome = String((r.context && r.context.custom && r.context.custom.nome) || "").trim();
      return {
        tipo: "foto", src: urlCloud(r, 900), full: urlCloud(r, 2000),
        alt: `Foto enviada por ${nome || SEM_NOME}`, nome, legenda: `Enviado por ${nome || SEM_NOME}`,
        w: r.width, h: r.height, pid: r.public_id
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
    const mostrarApagar = botoesApagarVisiveis();
    $("gradeGalera").innerHTML = itens.map((it, i) => {
      const dim = it.w && it.h ? ` width="${Number(it.w)}" height="${Number(it.h)}"` : "";
      const quem = it.nome ? `<strong>${esc(it.nome)}</strong>` : SEM_NOME;
      const apagar = mostrarApagar
        ? `<button type="button" class="btn-apagar" data-apagar="${i}">${ICONE_LIXEIRA}Apagar</button>`
        : "";
      return `<figure class="item galera-item">` +
        `<button type="button" class="abrir" data-i="${i}">` +
        `<img src="${esc(it.src)}" alt="${esc(it.alt)}" loading="lazy" decoding="async"${dim}></button>` +
        `<figcaption>Enviado por ${quem}</figcaption>${apagar}</figure>`;
    }).join("");
  }
  mostraVazio("vazioGalera", itens.length ? "" : vazioTxt);
}
$("gradeGalera").addEventListener("click", e => {
  const b = e.target.closest("[data-i]");
  if (b) abrirVisualizador(galeraItens, Number(b.dataset.i), b);
});

/* ---------- 6b. Modo Duda: apagar fotos da galera pela própria galeria ----------
   Só aparece com ?duda no endereço. A senha fica só na sessionStorage desta aba. */
const ICONE_LIXEIRA = `<svg viewBox="0 0 24 24" width="16" height="16" aria-hidden="true" focusable="false"><path fill="currentColor" d="M9 3h6l1 2h4v2H4V5h4l1-2zM7 9h2v9H7zM11 9h2v9h-2zM15 9h2v9h-2z"/></svg>`;
const DUDA_CHAVE = "galeriaDudaSenha";
let dudaAtivo = DUDA;
let faixaDuda = null;
let senhaDuda = lerSenhaDuda();

function lerSenhaDuda() {
  try { return sessionStorage.getItem(DUDA_CHAVE) || ""; } catch (e) { return ""; }
}
function gravarSenhaDuda(s) {
  senhaDuda = s;
  try { if (s) sessionStorage.setItem(DUDA_CHAVE, s); else sessionStorage.removeItem(DUDA_CHAVE); } catch (e) { /* sem sessionStorage: pede de novo */ }
}

// botões Apagar: sempre na demonstração; com o Worker configurado, só depois da senha
function botoesApagarVisiveis() {
  if (!dudaAtivo) return false;
  if (!CLOUD) return true;
  return !!MODERA && !!senhaDuda;
}

function iniciaModoDuda() {
  if (!dudaAtivo) return;
  faixaDuda = document.createElement("div");
  faixaDuda.className = "faixa-duda";
  faixaDuda.innerHTML =
    `<p class="faixa-duda-titulo"><strong>Modo Duda</strong></p>` +
    `<p id="dudaMsg" class="faixa-duda-msg" role="status"></p>` +
    `<form id="dudaForm" class="faixa-duda-form" hidden>` +
      `<input type="password" id="dudaSenhaCampo" aria-label="Senha" placeholder="Senha" autocomplete="off">` +
      `<button type="submit" class="faixa-duda-entrar">Entrar</button>` +
    `</form>` +
    `<div class="faixa-duda-acoes"><button type="button" id="dudaSair">Sair</button></div>`;
  ABAS.galera.painel.prepend(faixaDuda);
  $("dudaForm").addEventListener("submit", e => {
    e.preventDefault();
    const s = $("dudaSenhaCampo").value;
    if (!s) return;
    $("dudaSenhaCampo").value = "";
    gravarSenhaDuda(s);
    atualizaFaixaDuda();
    redesenhaGaleraDuda();
  });
  $("dudaSair").addEventListener("click", sairModoDuda);
  atualizaFaixaDuda();
}

function atualizaFaixaDuda(aviso) {
  if (!faixaDuda) return;
  let msg;
  if (!CLOUD) msg = "Modo demonstração: o botão Apagar só simula, nada é apagado de verdade.";
  else if (!MODERA) msg = "Para apagar por aqui, configure moderacao.endereco no config.js (veja o manual, seção Apagar).";
  else if (!senhaDuda) msg = "Digite a senha para liberar o botão Apagar nas fotos.";
  else msg = "Pronto. Toque em Apagar na foto que quiser tirar de vez.";
  $("dudaMsg").textContent = aviso || msg;
  $("dudaForm").hidden = !(CLOUD && MODERA && !senhaDuda);
}

function redesenhaGaleraDuda() {
  galeraChave = null;   // força a grade a ser desenhada de novo
  desenhaGalera(galeraItens, galeraItens.length ? "" : (T.galeraVazia || ""));
}

function tirarDaTela(foto) {
  galeraItens = galeraItens.filter(x => x !== foto);
  redesenhaGaleraDuda();
}

function sairModoDuda() {
  dudaAtivo = false;
  gravarSenhaDuda("");
  if (faixaDuda) faixaDuda.remove();
  faixaDuda = null;
  try { history.replaceState(null, "", location.pathname + location.hash); } catch (e) { /* ignora */ }
  redesenhaGaleraDuda();
}

async function apagarFotoDuda(i, botao) {
  const foto = galeraItens[i];
  if (!foto || !botoesApagarVisiveis()) return;
  if (!confirm("Apagar esta foto de vez?")) return;

  if (!CLOUD) {                       // demonstração: só simula
    tirarDaTela(foto);
    atualizaFaixaDuda("Demonstração: nada foi apagado.");
    return;
  }

  botao.disabled = true;
  let r, j = {};
  try {
    r = await fetch(MODERA, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ senha: senhaDuda, public_id: foto.pid })
    });
    try { j = await r.json(); } catch (e) { j = {}; }
  } catch (e) {
    botao.disabled = false;
    atualizaFaixaDuda("Não foi possível falar com o servidor agora. Tente de novo em instantes.");
    return;
  }

  if (r.status === 401) {             // senha errada: esquece a senha e pede de novo
    gravarSenhaDuda("");
    atualizaFaixaDuda("Senha incorreta");
    redesenhaGaleraDuda();
    return;
  }
  if (r.ok && j.ok) {
    APAGADAS.add(foto.pid);
    tirarDaTela(foto);
    atualizaFaixaDuda("Foto apagada.");
    return;
  }
  botao.disabled = false;
  atualizaFaixaDuda(String(j.erro || "Não foi possível apagar agora. Tente de novo."));
}

$("gradeGalera").addEventListener("click", e => {
  const b = e.target.closest("[data-apagar]");
  if (b) apagarFotoDuda(Number(b.dataset.apagar), b);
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
  legenda.textContent = it.legenda || "";
  const cont = $("vContador");
  cont.textContent = n > 1 ? `${vIdx + 1} / ${n}` : "";
  cont.hidden = n < 2;
  // Baixar: arquivo local vai direto para download; foto remota (exemplo ou convidados) abre em nova aba
  const bx = $("vBaixar");
  bx.href = it.full || it.src;
  if (it.local) { bx.setAttribute("download", ""); bx.removeAttribute("target"); bx.removeAttribute("rel"); bx.removeAttribute("title"); }
  else { bx.removeAttribute("download"); bx.target = "_blank"; bx.rel = "noopener"; bx.title = "Abre em nova aba"; }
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
iniciaModoDuda();
ativar(nomeDoHash());
if (aba !== "galera") carregarGalera();   // deixa a aba da galera pronta antes de abrir
})();
