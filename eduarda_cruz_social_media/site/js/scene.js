// Cena 3D do fundo: carrossel de celulares com stories, anéis e partículas.
// Se o WebGL ou a internet falharem, o site continua funcionando só com o fundo em CSS.
// Script comum (não módulo) para funcionar também abrindo o index.html com duplo clique.
(async () => {
const canvas = document.getElementById("scene");
const reduceMotion = matchMedia("(prefers-reduced-motion: reduce)").matches;

let THREE;
try {
  THREE = await import("https://unpkg.com/three@0.160.0/build/three.module.js");
} catch (err) {
  console.warn("Three.js não carregou (sem internet?), seguindo sem a cena 3D:", err);
  canvas.remove();
  return;
}

let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
} catch (err) {
  console.warn("WebGL indisponível, seguindo sem a cena 3D:", err);
  canvas.remove();
}

if (renderer) init();

function init() {
  renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
  renderer.outputColorSpace = THREE.SRGBColorSpace;

  const scene = new THREE.Scene();
  scene.fog = new THREE.Fog(0x150a0d, 9, 20);
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0, 10);

  scene.add(new THREE.AmbientLight(0xffffff, 0.55));
  const l1 = new THREE.PointLight(0xc25a6c, 60, 30); l1.position.set(-5, 3, 6); scene.add(l1);
  const l2 = new THREE.PointLight(0xeab89c, 50, 30); l2.position.set(5, -3, 5); scene.add(l2);
  const l3 = new THREE.PointLight(0x8c2f45, 40, 30); l3.position.set(0, 5, -4); scene.add(l3);

  // ---------- Celulares com stories ----------
  const STORIES = [
    { t: "Bastidores", s: "☕", c: ["#9e3b4a", "#e7a983"] },
    { t: "Lançamento", s: "✦", c: ["#6e1f33", "#c76b7c"] },
    { t: "Ao vivo", s: "●", c: ["#4a1824", "#a4475a"] },
    { t: "Antes x depois", s: "✨", c: ["#a8384e", "#f0b9b4"] },
    { t: "Enquete", s: "?", c: ["#8a5a4e", "#d9b8a3"] },
    { t: "Saiu do forno", s: "🥖", c: ["#b4553f", "#efb48f"] },
    { t: "Conheça a equipe", s: "♥", c: ["#c25a6c", "#eab89c"] },
    { t: "Link na bio", s: "↗", c: ["#5c1a2b", "#b5677a"] }
  ];

  const W = 1, H = 2.05;
  const roundedRect = (w, h, r) => {
    const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
    s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
    s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
    s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
    s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
    return s;
  };
  const bodyGeo = new THREE.ExtrudeGeometry(roundedRect(W, H, 0.16), { depth: 0.06, bevelEnabled: true, bevelThickness: 0.03, bevelSize: 0.03, bevelSegments: 4, curveSegments: 10 });
  bodyGeo.translate(0, 0, -0.06);
  const screenGeo = new THREE.ShapeGeometry(roundedRect(W - 0.08, H - 0.08, 0.12), 10);
  { // UV normalizado (ShapeGeometry usa coordenadas da forma)
    const pos = screenGeo.attributes.position, uv = screenGeo.attributes.uv;
    for (let i = 0; i < pos.count; i++) uv.setXY(i, (pos.getX(i) + (W - 0.08) / 2) / (W - 0.08), (pos.getY(i) + (H - 0.08) / 2) / (H - 0.08));
  }
  const bodyMat = new THREE.MeshStandardMaterial({ color: 0x24151a, metalness: 0.7, roughness: 0.3 });

  const makeStoryTexture = ({ t, s, c }) => {
    const cv = document.createElement("canvas"); cv.width = 360; cv.height = 740;
    const g = cv.getContext("2d");
    const grd = g.createLinearGradient(0, 0, 360, 740); grd.addColorStop(0, c[0]); grd.addColorStop(1, c[1]);
    g.fillStyle = grd; g.fillRect(0, 0, 360, 740);
    const glow = g.createRadialGradient(240, 420, 10, 240, 420, 260); glow.addColorStop(0, "rgba(255,255,255,.45)"); glow.addColorStop(1, "rgba(255,255,255,0)");
    g.fillStyle = glow; g.fillRect(0, 0, 360, 740);
    const shade = g.createLinearGradient(0, 0, 0, 740); shade.addColorStop(0, "rgba(0,0,0,.35)"); shade.addColorStop(.25, "rgba(0,0,0,0)"); shade.addColorStop(.7, "rgba(0,0,0,0)"); shade.addColorStop(1, "rgba(0,0,0,.4)");
    g.fillStyle = shade; g.fillRect(0, 0, 360, 740);
    // barras de progresso do story
    for (let i = 0; i < 4; i++) { g.fillStyle = i < 2 ? "#fff" : "rgba(255,255,255,.4)"; g.fillRect(18 + i * 83, 30, 75, 5); }
    // avatar + nome
    g.fillStyle = "rgba(0,0,0,.3)"; g.beginPath(); g.arc(40, 70, 18, 0, Math.PI * 2); g.fill();
    g.strokeStyle = "#fff"; g.lineWidth = 3; g.stroke();
    g.fillStyle = "#fff"; g.font = "700 14px Inter, sans-serif"; g.textAlign = "center"; g.textBaseline = "middle"; g.fillText("EC", 40, 71);
    g.textAlign = "left"; g.font = "600 17px Inter, sans-serif"; g.fillText("eduarda_cruz_social_media", 68, 71);
    // conteúdo central
    g.textAlign = "center"; g.font = "120px sans-serif"; g.fillText(s, 180, 320);
    g.font = "800 44px Syne, sans-serif"; g.shadowColor = "rgba(0,0,0,.3)"; g.shadowBlur = 20;
    const words = t.split(" "); let line = "", y = 450; const lines = [];
    words.forEach(w => { const test = line ? line + " " + w : w; if (g.measureText(test).width > 300) { lines.push(line); line = w; } else line = test; });
    lines.push(line); lines.forEach((ln, i) => g.fillText(ln, 180, y + i * 50));
    g.shadowBlur = 0;
    // campo de resposta
    g.strokeStyle = "rgba(255,255,255,.7)"; g.lineWidth = 2; g.beginPath(); g.roundRect(18, 670, 324, 46, 23); g.stroke();
    g.font = "500 16px Inter, sans-serif"; g.textAlign = "left"; g.fillStyle = "rgba(255,255,255,.9)"; g.fillText("Enviar mensagem", 40, 694);
    const tex = new THREE.CanvasTexture(cv); tex.colorSpace = THREE.SRGBColorSpace; tex.anisotropy = 4;
    return tex;
  };

  const carousel = new THREE.Group();
  scene.add(carousel);
  const phones = [];
  const R = 2.8;
  const buildPhones = () => {
    phones.forEach(p => { carousel.remove(p); p.children[1].material.map.dispose(); p.children[1].material.dispose(); });
    phones.length = 0;
    STORIES.forEach((st, i) => {
      const phone = new THREE.Group();
      phone.add(new THREE.Mesh(bodyGeo, bodyMat));
      const screen = new THREE.Mesh(screenGeo, new THREE.MeshBasicMaterial({ map: makeStoryTexture(st), toneMapped: false }));
      screen.position.z = 0.035; phone.add(screen);
      const a = (i / STORIES.length) * Math.PI * 2;
      phone.position.set(Math.sin(a) * R, Math.sin(i * 1.7) * 0.35, Math.cos(a) * R);
      phone.rotation.y = a;
      phone.userData = { a, seed: i * 1.37 };
      carousel.add(phone); phones.push(phone);
    });
  };
  buildPhones();
  // Recria as texturas quando as fontes carregarem (canvas 2D não espera a fonte web)
  document.fonts?.ready.then(buildPhones);

  // ---------- Anéis ----------
  const ringMat = new THREE.MeshStandardMaterial({ color: 0xc25a6c, emissive: 0xc25a6c, emissiveIntensity: 0.6, metalness: 0.6, roughness: 0.25 });
  const ring1 = new THREE.Mesh(new THREE.TorusGeometry(3.8, 0.025, 16, 160), ringMat);
  ring1.rotation.x = Math.PI / 2.15; carousel.add(ring1);
  const ring2 = new THREE.Mesh(new THREE.TorusGeometry(4.4, 0.012, 16, 160), new THREE.MeshBasicMaterial({ color: 0xeab89c, transparent: true, opacity: 0.5 }));
  ring2.rotation.x = Math.PI / 1.9; ring2.rotation.y = 0.25; carousel.add(ring2);

  // ---------- Esferas brilhantes ----------
  const orbs = [];
  [[0xc25a6c, 0.28], [0xeab89c, 0.2], [0x8c2f45, 0.34], [0xffffff, 0.12], [0xd98c8c, 0.22]].forEach(([col, r], i) => {
    const m = new THREE.Mesh(new THREE.SphereGeometry(r, 32, 32), new THREE.MeshStandardMaterial({ color: col, metalness: 0.3, roughness: 0.15, emissive: col, emissiveIntensity: 0.25 }));
    m.userData = { a: i * 1.3, r: 1.6 + i * 0.4, y: (i - 2) * 0.9, sp: 0.3 + i * 0.07 };
    carousel.add(m); orbs.push(m);
  });

  // ---------- Partículas ----------
  const N = innerWidth < 720 ? 500 : 1100;
  const pPos = new Float32Array(N * 3), pCol = new Float32Array(N * 3);
  const palette = [new THREE.Color(0xc25a6c), new THREE.Color(0xeab89c), new THREE.Color(0x8c2f45), new THREE.Color(0xffffff)];
  for (let i = 0; i < N; i++) {
    const r = 6 + Math.random() * 12, th = Math.random() * Math.PI * 2, ph = Math.acos(2 * Math.random() - 1);
    pPos.set([r * Math.sin(ph) * Math.cos(th), r * Math.cos(ph) * 0.6, r * Math.sin(ph) * Math.sin(th) - 4], i * 3);
    const c = palette[i % 4]; pCol.set([c.r, c.g, c.b], i * 3);
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute("position", new THREE.BufferAttribute(pPos, 3));
  pGeo.setAttribute("color", new THREE.BufferAttribute(pCol, 3));
  const dot = (() => { const c = document.createElement("canvas"); c.width = c.height = 64; const g = c.getContext("2d"); const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32); gr.addColorStop(0, "rgba(255,255,255,1)"); gr.addColorStop(1, "rgba(255,255,255,0)"); g.fillStyle = gr; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
  const particles = new THREE.Points(pGeo, new THREE.PointsMaterial({ size: 0.09, map: dot, vertexColors: true, transparent: true, opacity: 0.8, depthWrite: false, blending: THREE.AdditiveBlending }));
  scene.add(particles);

  // ---------- Interação ----------
  const mouse = { x: 0, y: 0, tx: 0, ty: 0 };
  addEventListener("pointermove", e => { mouse.tx = e.clientX / innerWidth - 0.5; mouse.ty = e.clientY / innerHeight - 0.5; }, { passive: true });

  let isMobile = false;
  const resize = () => {
    const w = innerWidth, h = innerHeight;
    isMobile = w < 900;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.position.z = isMobile ? 14 : 10.5;
    camera.updateProjectionMatrix();
  };
  addEventListener("resize", resize); resize();

  let scrollY_ = scrollY;
  addEventListener("scroll", () => { scrollY_ = scrollY; }, { passive: true });

  const clock = new THREE.Clock();
  let smoothScroll = scrollY_;
  const tick = () => {
    const t = clock.getElapsedTime();
    smoothScroll += (scrollY_ - smoothScroll) * 0.08;
    const hero = Math.min(1, smoothScroll / innerHeight);                    // 0 no topo, 1 após o hero
    const page = smoothScroll / Math.max(1, document.body.scrollHeight - innerHeight);

    mouse.x += (mouse.tx - mouse.x) * 0.05; mouse.y += (mouse.ty - mouse.y) * 0.05;

    // No topo: carrossel à direita do texto. Ao rolar: vai para o centro, recua e fica de pano de fundo.
    const heroX = isMobile ? 0 : 3.7, heroY = isMobile ? -3.2 : 0;
    carousel.position.x = THREE.MathUtils.lerp(heroX, 0, hero);
    carousel.position.y = THREE.MathUtils.lerp(heroY, 0, hero);
    carousel.position.z = THREE.MathUtils.lerp(0, -5, hero);
    carousel.rotation.y = (reduceMotion ? 0 : t * 0.12) + page * Math.PI * 2.5;
    carousel.rotation.x = 0.12 + mouse.y * 0.25 + Math.sin(page * Math.PI) * 0.25;
    carousel.rotation.z = -mouse.x * 0.1;
    canvas.style.opacity = (1 - hero * 0.7).toFixed(3);

    if (!reduceMotion) {
      phones.forEach(p => { p.position.y = Math.sin(t * 0.9 + p.userData.seed) * 0.3; p.rotation.z = Math.sin(t * 0.6 + p.userData.seed) * 0.06; });
      orbs.forEach(o => { const u = o.userData, a = u.a + t * u.sp; o.position.set(Math.cos(a) * u.r, u.y + Math.sin(t + u.a) * 0.4, Math.sin(a) * u.r); });
      ring2.rotation.z = t * 0.08;
      particles.rotation.y = t * 0.02 + page * 0.8;
    }
    camera.position.x = mouse.x * 0.8; camera.position.y = -mouse.y * 0.5;
    camera.lookAt(0, 0, 0);

    renderer.render(scene, camera);
    requestAnimationFrame(tick);
  };
  tick();
}
})();
