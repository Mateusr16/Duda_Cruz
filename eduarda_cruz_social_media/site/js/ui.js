(() => {
  const CONFIG = window.CONFIG || {};
  const cfg = CONFIG.contatos || {};
  const esc = s => String(s ?? "").replace(/[&<>"]/g, c => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" }[c]));
  const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;
  const $ = (s, el = document) => el.querySelector(s);
  const $$ = (s, el = document) => [...el.querySelectorAll(s)];

  $("#year").textContent = new Date().getFullYear();

  // ---------- Menu ----------
  const nav = $("#nav"), toggle = $("#navToggle");
  toggle.addEventListener("click", () => {
    const open = nav.classList.toggle("open");
    toggle.setAttribute("aria-expanded", open);
  });
  $$("#navLinks a").forEach(a => a.addEventListener("click", () => {
    nav.classList.remove("open");
    toggle.setAttribute("aria-expanded", "false");
  }));
  addEventListener("scroll", () => nav.classList.toggle("scrolled", scrollY > 40), { passive: true });

  // ---------- Portfólio ----------
  // Mídias de cada trabalho: arquivos da pasta (lista gerada pelo atualizar-trabalhos.bat);
  // pasta vazia -> exemplos da internet (se mostrarDemo) ou trabalho escondido.
  const arquivos = window.TRABALHOS_ARQUIVOS || {};
  const ehVideo = src => /\.(mp4|webm|mov|m4v)(\?|$)/i.test(src);
  const midias = pasta => {
    const lista = (arquivos[pasta] || []).map(a => `trabalhos/${encodeURIComponent(pasta)}/${encodeURIComponent(a)}`);
    if (lista.length) return lista;
    if (CONFIG.mostrarDemo === false) return [];
    return (window.DEMO || {})[pasta] || window.DEMO_PADRAO || [];
  };
  const works = (CONFIG.trabalhos || [])
    .map(t => ({ ...t, media: midias(t.pasta) }))
    .filter(t => {
      if (!t.media.length) console.info(`Trabalho "${t.pasta}" escondido: pasta vazia ou não encontrada.`);
      return t.media.length;
    });

  $("#works").innerHTML = works.map(w => `
    <article class="work reveal" data-cat="${esc(w.categoria)}">
      <div class="phone tilt" tabindex="0" aria-label="Story de ${esc(w.cliente)}: ${esc(w.titulo)}">
        <div class="phone-notch"></div>
        <div class="story">
          <div class="story-bars">${w.media.map(() => '<span><i></i></span>').join("")}</div>
          <div class="story-user"><b>${esc(String(w.cliente || "").split(" ").map(p => p[0]).slice(0, 2).join(""))}</b>${esc(w.cliente)}</div>
          <div class="story-frames">${w.media.map((src, j) => ehVideo(src)
            ? `<video src="${esc(src)}" muted playsinline loop preload="none" class="${j === 0 ? "on" : ""}"></video>`
            : `<img src="${esc(src)}" alt="" loading="lazy" decoding="async" class="${j === 0 ? "on" : ""}">`).join("")}</div>
          <div class="story-reply">Enviar mensagem</div>
        </div>
      </div>
      <div class="work-info"><span class="work-tag">${esc(w.servico)}</span><h3>${esc(w.titulo)}</h3><p>${esc(w.cliente)}</p></div>
    </article>`).join("");

  // Filtros: só as categorias que têm trabalho
  const cats = CONFIG.categorias || {};
  const usadas = [...new Set(works.map(w => w.categoria))];
  $("#filters").innerHTML = '<button class="filter active" data-filter="all">Todos</button>' +
    usadas.map(c => `<button class="filter" data-filter="${esc(c)}">${esc(cats[c] || c)}</button>`).join("");

  // Story: avança os quadros enquanto o celular está em foco/hover
  $$(".work").forEach(work => {
    const phone = $(".phone", work);
    const frames = $$(".story-frames > *", work);
    const bars = $$(".story-bars i", work);
    const DUR_IMG = (CONFIG.tempoFoto || 2.5) * 1000, DUR_VIDEO = (CONFIG.tempoVideo || 5) * 1000;
    let timer = null, idx = 0;
    const show = i => {
      idx = i;
      const dur = frames[i].tagName === "VIDEO" ? DUR_VIDEO : DUR_IMG;
      frames.forEach((f, j) => {
        f.classList.toggle("on", j === i);
        if (f.tagName !== "VIDEO") return;
        if (j === i) { f.currentTime = 0; f.play().catch(() => {}); } else f.pause();
      });
      bars.forEach((b, j) => {
        b.style.transition = "none";
        b.style.width = j < i ? "100%" : "0%";
        if (j === i) { b.offsetWidth; b.style.transition = `width ${dur}ms linear`; b.style.width = "100%"; }
      });
      timer = setTimeout(() => show((idx + 1) % frames.length), dur);
    };
    const play = () => { if (timer) return; show(0); work.classList.add("playing"); };
    const stop = () => {
      clearTimeout(timer); timer = null; work.classList.remove("playing");
      frames.forEach(f => { if (f.tagName === "VIDEO") f.pause(); });
    };
    phone.addEventListener("mouseenter", play);
    phone.addEventListener("mouseleave", stop);
    phone.addEventListener("focus", play);
    phone.addEventListener("blur", stop);
    phone.addEventListener("touchstart", () => (timer ? stop() : play()), { passive: true });
  });

  // Filtros
  $$(".filter").forEach(btn => btn.addEventListener("click", () => {
    $$(".filter").forEach(b => b.classList.toggle("active", b === btn));
    const f = btn.dataset.filter;
    $$(".work").forEach(w => w.classList.toggle("hidden", f !== "all" && w.dataset.cat !== f));
  }));

  // ---------- Revelar ao rolar ----------
  const io = new IntersectionObserver(entries => entries.forEach(e => {
    if (e.isIntersecting) { e.target.classList.add("in"); io.unobserve(e.target); }
  }), { threshold: 0.15 });
  $$(".reveal").forEach((el, i) => { el.style.transitionDelay = `${(i % 4) * 70}ms`; io.observe(el); });

  // ---------- Contadores ----------
  const countIO = new IntersectionObserver(entries => entries.forEach(e => {
    if (!e.isIntersecting) return;
    const el = e.target, target = +el.dataset.count, suf = el.dataset.suffix || "+";
    countIO.unobserve(el);
    if (reduceMotion) { el.textContent = target.toLocaleString("pt-BR") + suf; return; }
    const t0 = performance.now(), D = 1400;
    const step = t => {
      const p = Math.min(1, (t - t0) / D), v = Math.round(target * (1 - Math.pow(1 - p, 3)));
      el.textContent = v.toLocaleString("pt-BR") + suf;
      if (p < 1) requestAnimationFrame(step);
    };
    requestAnimationFrame(step);
  }), { threshold: 0.6 });
  $$("[data-count]").forEach(el => countIO.observe(el));

  // ---------- Inclinação 3D (cards e celulares) ----------
  if (!reduceMotion && matchMedia("(hover: hover)").matches) {
    $$(".tilt").forEach(el => {
      el.addEventListener("mousemove", e => {
        const r = el.getBoundingClientRect();
        const x = (e.clientX - r.left) / r.width - 0.5, y = (e.clientY - r.top) / r.height - 0.5;
        el.style.transform = `perspective(900px) rotateY(${x * 14}deg) rotateX(${-y * 14}deg) translateZ(10px)`;
        el.style.setProperty("--mx", `${(x + 0.5) * 100}%`);
        el.style.setProperty("--my", `${(y + 0.5) * 100}%`);
      });
      el.addEventListener("mouseleave", () => { el.style.transform = ""; });
    });
  }

  // ---------- Contato ----------
  const links = {
    instagram: cfg.instagram && `https://instagram.com/${cfg.instagram}`,
    whatsapp: cfg.whatsapp && `https://wa.me/${cfg.whatsapp}`,
    email: cfg.email && `mailto:${cfg.email}`
  };
  $$("[data-link]").forEach(a => {
    const url = links[a.dataset.link];
    if (url) a.href = url; else { a.classList.add("disabled"); a.removeAttribute("href"); a.title = "A definir em config.js"; }
  });

  const form = $("#contactForm"), note = $("#formNote");
  form.addEventListener("submit", e => {
    e.preventDefault();
    const nome = form.nome.value.trim(), marca = form.marca.value.trim(), msg = form.mensagem.value.trim();
    if (!nome || !msg) { note.textContent = "Preencha seu nome e o que você precisa."; note.className = "form-note err"; return; }
    if (!cfg.whatsapp) { note.textContent = "WhatsApp ainda não configurado (config.js)."; note.className = "form-note err"; return; }
    const text = `Olá, Eduarda! Sou ${nome}${marca ? ` (${marca})` : ""}.\n${msg}`;
    window.open(`https://wa.me/${cfg.whatsapp}?text=${encodeURIComponent(text)}`, "_blank", "noopener");
    note.textContent = "Abrindo o WhatsApp…"; note.className = "form-note ok";
  });
})();
