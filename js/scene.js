// Layered landscape with parallax and drifting mist.
(() => {
  const hero = document.querySelector(".hero");
  const style = document.createElement("style");
  style.textContent = `
    .hero{position:relative;overflow:hidden;isolation:isolate;background:#0b0f14}
    .hero>.wrap{position:relative;z-index:1}
    .scene{position:absolute;inset:0;z-index:0;pointer-events:none}
    .scene>*{position:absolute;top:0;left:-40px;width:calc(100% + 80px);height:100%}
    .scene img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;transition:opacity 1.6s}
    .scene .day,.dawn .scene .night{opacity:0}.dawn .scene .day{opacity:1}
    .dawn .hero{background:#f1e5c8}
    @media (prefers-reduced-motion:reduce){.scene img{transition:none}}`;
  document.head.append(style);

  const scene = document.createElement("div");
  scene.className = "scene";
  scene.setAttribute("aria-hidden", "true");

  // [file, scroll depth, mouse shift in px]
  const layers = [
    ["sky", 0.45, 0], ["moon", 0.38, 5], ["ridge1", 0.28, 10],
    ["ridge2", 0.18, 16], ["mist"], ["ridge3", 0.09, 25], ["ridge4", 0, 36]
  ].map(([name, depth, shift]) => {
    const el = document.createElement(name === "mist" ? "canvas" : "div");
    if (name !== "mist") {
      for (const prefix of ["", "dawn-"]) {
        const img = new Image();
        img.src = `images/${prefix ? "dawn" : "night"}/${prefix}${name}.webp`;
        img.alt = "";
        img.className = prefix ? "day" : "night";
        el.append(img);
      }
      el.dataset.layer = name;
    }
    scene.append(el);
    return { el, depth, shift };
  });
  hero.prepend(scene);

  const canvas = scene.querySelector("canvas");
  const ctx = canvas.getContext("2d");

  // One soft puff, drawn once and reused.
  const puff = document.createElement("canvas");
  puff.width = puff.height = 256;
  const p = puff.getContext("2d");
  const fade = p.createRadialGradient(128, 128, 0, 128, 128, 128);
  fade.addColorStop(0, "rgba(190,200,205,0.16)");
  fade.addColorStop(1, "rgba(190,200,205,0)");
  p.fillStyle = fade;
  p.fillRect(0, 0, 256, 256);

  const mist = Array.from({ length: 28 }, () => ({
    x: Math.random(), y: 0.56 + Math.random() * 0.24,
    size: 260 + Math.random() * 320, speed: 4 + Math.random() * 10,
    dx: 0, dy: 0
  }));

  const still = matchMedia("(prefers-reduced-motion: reduce)");
  const mouse = { x: -9999, y: -9999, tilt: 0 };
  let tilt = 0, last = 0, frame = 0, visible = true;

  function draw(dt) {
    const w = canvas.width, h = canvas.height;
    ctx.clearRect(0, 0, w, h);
    for (const m of mist) {
      m.x = (m.x + (m.speed * dt) / w) % 1;
      const x = m.x * (w + m.size) - m.size / 2;
      const y = m.y * h;
      // Push puffs away from the cursor, then let them settle back.
      const ax = x + m.dx - mouse.x, ay = y + m.dy - mouse.y;
      const dist = Math.hypot(ax, ay) || 1;
      const push = Math.max(0, 1 - dist / 240) * 420 * dt;
      const ease = Math.exp(-dt * 0.8);
      m.dx = m.dx * ease + (ax / dist) * push;
      m.dy = m.dy * ease + (ay / dist) * push;
      ctx.drawImage(puff, x + m.dx - m.size / 2, y + m.dy - m.size / 4, m.size, m.size / 2);
    }
  }

  function place() {
    const scroll = still.matches ? 0 : Math.min(window.scrollY, hero.offsetHeight);
    for (const l of layers) {
      if (l.depth === undefined) continue;
      l.el.style.transform = `translate3d(${-tilt * l.shift}px, ${scroll * l.depth}px, 0)`;
    }
    canvas.style.transform = `translateY(${scroll * 0.13}px)`;
  }

  function tick(now) {
    const dt = Math.min((now - last) / 1000, 0.05);
    last = now;
    tilt += (mouse.tilt - tilt) * 0.05;
    place();
    draw(dt);
    frame = requestAnimationFrame(tick);
  }

  function update() {
    cancelAnimationFrame(frame);
    if (still.matches) { tilt = 0; mouse.x = mouse.y = -9999; place(); draw(0); }
    else if (visible) { last = performance.now(); frame = requestAnimationFrame(tick); }
  }

  function resize() {
    canvas.width = canvas.clientWidth;
    canvas.height = canvas.clientHeight;
    update();
  }

  hero.addEventListener("pointermove", (e) => {
    const box = canvas.getBoundingClientRect();
    mouse.x = e.clientX - box.left;
    mouse.y = e.clientY - box.top;
    mouse.tilt = (e.clientX / window.innerWidth - 0.5) * 2;
  });
  hero.addEventListener("pointerleave", () => { mouse.x = mouse.y = -9999; mouse.tilt = 0; });
  still.addEventListener("change", update);
  new ResizeObserver(resize).observe(hero);
  new IntersectionObserver(([entry]) => { visible = entry.isIntersecting; update(); }).observe(hero);
})();

// Moonrise to dawn: click the moon, or the button in the menu.
(() => {
  const root = document.documentElement;
  const hero = document.querySelector(".hero");
  const moon = hero.querySelector('[data-layer="moon"]');

  const style = document.createElement("style");
  style.textContent = `
    @media (max-width:600px){
      .scene>[data-layer="moon"]{height:420px}
      .scene [data-layer="moon"] img{object-position:70% 50%}
      .hero .intro{margin-top:130px}
      .hero h1{font-size:40px}
      .hero .tagline{font-size:26px}
      .hero nav{gap:8px}
      .theme{margin-right:20px}
    }
    body,footer,#projects article{transition:background-color 1.2s,color 1.2s}
    .theme{font:inherit;color:inherit;background:none;border:0;padding:10px 0;cursor:pointer;margin-left:auto;margin-right:32px}
    .orb{position:absolute;z-index:2;border:0;border-radius:50%;background:transparent;cursor:pointer;padding:0}
    .theme:focus-visible{outline:2px solid currentColor;outline-offset:4px}
    html.dawn body{background:#f1e5c8;color:#231a10}
    html.dawn h1,html.dawn .path strong{color:#231a10}
    html.dawn .seal,html.dawn .gold,html.dawn .tagline,html.dawn h2 span,html.dawn .how-button,html.dawn .how h4{color:#4f340a}
    html.dawn a:hover{color:#7a2e12}
    html.dawn .stack{color:#4d4130}
    html.dawn nav,html.dawn .lined,html.dawn footer{border-color:#6b4a12}
    html.dawn .boxed{border-color:#6b4a12;outline-color:#6b4a12}
    html.dawn #projects article{background:#f8efd9}
    html.dawn #projects article:not(.waiting){border-color:#8a6a2a;outline-color:#b89a5a}
    html.dawn .edge,html.dawn .path li::before{background:#8a6a2a}
    @media (prefers-reduced-motion:reduce){body,footer,#projects article{transition:none!important}}`;
  document.head.append(style);

  const menu = document.createElement("button");
  menu.type = "button";
  menu.className = "theme";
  hero.querySelector("nav a").before(menu);

  const orb = document.createElement("button");
  orb.type = "button";
  orb.className = "orb";
  orb.tabIndex = -1; // keyboard users have the menu button
  orb.setAttribute("aria-hidden", "true");
  hero.append(orb);

  function set(dawn) {
    root.classList.toggle("dawn", dawn);
    menu.textContent = dawn ? "Night" : "Dawn";
    menu.setAttribute("aria-label", dawn ? "Switch to night" : "Switch to dawn");
  }

  // Keep the clickable circle over the painted moon (1600 x 1000 artwork).
  function follow() {
    const box = moon.getBoundingClientRect();
    const base = hero.getBoundingClientRect();
    const s = Math.max(box.width / 1600, box.height / 1000);
    const size = 232 * s;
    orb.style.width = orb.style.height = `${size}px`;
    const across = parseFloat(getComputedStyle(moon.firstElementChild).objectPosition) / 100;
    orb.style.left = `${box.left - base.left + (box.width - 1600 * s) * across + 1170 * s - size / 2}px`;
    orb.style.top = `${box.top - base.top + (box.height - 1000 * s) / 2 + 270 * s - size / 2}px`;
  }

  function toggle() {
    const dawn = !root.classList.contains("dawn");
    set(dawn);
    try { localStorage.setItem("theme", dawn ? "dawn" : "night"); } catch {}
  }
  menu.addEventListener("click", toggle);
  orb.addEventListener("click", toggle);
  addEventListener("scroll", () => requestAnimationFrame(follow), { passive: true });
  new ResizeObserver(follow).observe(hero);

  let saved;
  try { saved = localStorage.getItem("theme"); } catch {}
  set(saved === "dawn");
})();
