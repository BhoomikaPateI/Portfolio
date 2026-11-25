/* =========================================================
   Hero 3D: "Signal globe"
   Fibonacci-sphere of leads, neighbour links, hot accounts
   that pulse, and signal arcs travelling across the surface.
   Colours are read from CSS variables so all 3 themes match.
   ========================================================= */
import * as THREE from 'three';

const canvas = document.getElementById('hero-canvas');
const hero = document.querySelector('.hero');
const reduceMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;

function hasWebGL() {
  try {
    const c = document.createElement('canvas');
    return !!(window.WebGLRenderingContext && (c.getContext('webgl2') || c.getContext('webgl')));
  } catch (e) {
    return false;
  }
}

if (canvas && hero && hasWebGL()) {
  try { init(); } catch (e) { console.warn('3D hero disabled:', e); }
}

function makeDotTexture(soft) {
  const size = 64;
  const c = document.createElement('canvas');
  c.width = c.height = size;
  const ctx = c.getContext('2d');
  const g = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  if (soft) {
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.25, 'rgba(255,255,255,0.55)');
    g.addColorStop(1, 'rgba(255,255,255,0)');
  } else {
    g.addColorStop(0, 'rgba(255,255,255,1)');
    g.addColorStop(0.55, 'rgba(255,255,255,1)');
    g.addColorStop(0.75, 'rgba(255,255,255,0)');
  }
  ctx.fillStyle = g;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function init() {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: 'high-performance' });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.setClearColor(0x000000, 0);

  const scene = new THREE.Scene();
  const camera = new THREE.PerspectiveCamera(40, 1, 0.1, 100);
  camera.position.set(0, 0, 9);

  const root = new THREE.Group();   // positioned per layout
  const tiltGroup = new THREE.Group(); // pointer parallax
  const globe = new THREE.Group();  // auto-rotation
  scene.add(root);
  root.add(tiltGroup);
  tiltGroup.add(globe);
  tiltGroup.rotation.z = 0.18;

  const R = 2.2;
  const dotTex = makeDotTexture(false);
  const glowTex = makeDotTexture(true);

  /* ---- Points on a Fibonacci sphere ---- */
  const N = 1400;
  const vecs = [];
  const pos = new Float32Array(N * 3);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < N; i++) {
    const y = 1 - (i / (N - 1)) * 2;
    const r = Math.sqrt(1 - y * y);
    const th = golden * i;
    const v = new THREE.Vector3(Math.cos(th) * r, y, Math.sin(th) * r).multiplyScalar(R);
    vecs.push(v);
    pos[i * 3] = v.x; pos[i * 3 + 1] = v.y; pos[i * 3 + 2] = v.z;
  }
  const pGeo = new THREE.BufferGeometry();
  pGeo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const pMat = new THREE.PointsMaterial({
    size: 0.05, map: dotTex, transparent: true, opacity: 0.9,
    depthWrite: false, sizeAttenuation: true, alphaTest: 0.01
  });
  globe.add(new THREE.Points(pGeo, pMat));

  /* ---- Neighbour links ---- */
  const linePos = [];
  const maxD2 = 0.235 * 0.235;
  for (let i = 0; i < N; i++) {
    const a = vecs[i];
    for (let j = i + 1; j < Math.min(N, i + 60); j++) {
      const b = vecs[j];
      if (a.distanceToSquared(b) < maxD2 && Math.random() < 0.42) {
        linePos.push(a.x, a.y, a.z, b.x, b.y, b.z);
      }
    }
  }
  const lGeo = new THREE.BufferGeometry();
  lGeo.setAttribute('position', new THREE.Float32BufferAttribute(linePos, 3));
  const lMat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.22, depthWrite: false });
  globe.add(new THREE.LineSegments(lGeo, lMat));

  /* ---- Inner core (wireframe icosahedron) ---- */
  const coreGeo = new THREE.WireframeGeometry(new THREE.IcosahedronGeometry(0.95, 1));
  const coreMat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.28, depthWrite: false });
  const core = new THREE.LineSegments(coreGeo, coreMat);
  tiltGroup.add(core);

  /* ---- Atmosphere glow ---- */
  const glowMat = new THREE.SpriteMaterial({ map: glowTex, transparent: true, opacity: 0.55, depthWrite: false });
  const glow = new THREE.Sprite(glowMat);
  glow.scale.set(R * 3.6, R * 3.6, 1);
  glow.position.z = -1.2;
  root.add(glow);

  /* ---- Hot accounts (pulsing) ---- */
  const hot = [];
  const hotMat = new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false });
  const hotCoreMat = new THREE.SpriteMaterial({ map: dotTex, transparent: true, depthWrite: false });
  const hotIdx = new Set();
  while (hotIdx.size < 18) hotIdx.add(Math.floor(Math.random() * N));
  hotIdx.forEach((i) => {
    const halo = new THREE.Sprite(hotMat);
    const dot = new THREE.Sprite(hotCoreMat);
    halo.position.copy(vecs[i]).multiplyScalar(1.005);
    dot.position.copy(halo.position);
    dot.scale.setScalar(0.11);
    globe.add(halo, dot);
    hot.push({ halo, v: vecs[i], phase: Math.random() * Math.PI * 2 });
  });

  /* ---- Signal arcs ---- */
  const ARC_SEG = 64;
  const arcs = [];
  const pulseMat = new THREE.SpriteMaterial({ map: glowTex, transparent: true, depthWrite: false });

  function newArc(arc) {
    const from = hot[Math.floor(Math.random() * hot.length)].v;
    let to;
    for (let k = 0; k < 20; k++) {
      to = vecs[Math.floor(Math.random() * N)];
      const ang = from.angleTo(to);
      if (ang > 0.6 && ang < 1.9) break;
    }
    const mid = from.clone().add(to).multiplyScalar(0.5);
    mid.setLength(R * (1.18 + from.angleTo(to) * 0.16));
    arc.curve = new THREE.QuadraticBezierCurve3(from.clone(), mid, to.clone());
    const pts = arc.curve.getPoints(ARC_SEG);
    const attr = arc.line.geometry.getAttribute('position');
    pts.forEach((p, k) => attr.setXYZ(k, p.x, p.y, p.z));
    attr.needsUpdate = true;
    arc.line.geometry.computeBoundingSphere();
    arc.line.geometry.setDrawRange(0, 0);
    arc.t = 0;
    arc.speed = 0.35 + Math.random() * 0.35;
    arc.delay = Math.random() * 1.5;
    arc.mat.opacity = 0.7;
  }

  for (let i = 0; i < 9; i++) {
    const mat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.7, depthWrite: false });
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array((ARC_SEG + 1) * 3), 3));
    const line = new THREE.Line(geo, mat);
    const pulse = new THREE.Sprite(pulseMat);
    pulse.scale.setScalar(0.22);
    globe.add(line, pulse);
    const arc = { line, mat, pulse };
    newArc(arc);
    arc.t = Math.random(); // stagger the start
    arcs.push(arc);
  }

  /* ---- Priority orbits ---- */
  const orbits = [];
  [[2.85, 0.42, 0.9], [3.25, -0.3, -0.6]].forEach(([rad, tilt, speed]) => {
    const curve = new THREE.EllipseCurve(0, 0, rad, rad * 0.98, 0, Math.PI * 2);
    const pts = curve.getPoints(200).map((p) => new THREE.Vector3(p.x, 0, p.y));
    const mat = new THREE.LineBasicMaterial({ transparent: true, opacity: 0.25, depthWrite: false });
    const ring = new THREE.LineLoop(new THREE.BufferGeometry().setFromPoints(pts), mat);
    const g = new THREE.Group();
    g.rotation.x = Math.PI / 2 - 0.35 + tilt;
    g.rotation.z = tilt;
    g.add(ring);
    const sats = [];
    for (let s = 0; s < 3; s++) {
      const sat = new THREE.Sprite(hotCoreMat);
      sat.scale.setScalar(0.09);
      g.add(sat);
      sats.push({ sat, off: (s / 3) * Math.PI * 2 });
    }
    tiltGroup.add(g);
    orbits.push({ g, rad, speed, sats, mat });
  });

  /* ---- Ambient dust ---- */
  const DUST = 320;
  const dPos = new Float32Array(DUST * 3);
  for (let i = 0; i < DUST; i++) {
    const v = new THREE.Vector3().randomDirection().multiplyScalar(3.4 + Math.random() * 3.5);
    dPos[i * 3] = v.x; dPos[i * 3 + 1] = v.y; dPos[i * 3 + 2] = v.z;
  }
  const dGeo = new THREE.BufferGeometry();
  dGeo.setAttribute('position', new THREE.BufferAttribute(dPos, 3));
  const dMat = new THREE.PointsMaterial({ size: 0.035, map: dotTex, transparent: true, opacity: 0.5, depthWrite: false, alphaTest: 0.01 });
  const dust = new THREE.Points(dGeo, dMat);
  root.add(dust);

  /* ---- Theme colours ---- */
  const lineMats = () => [lMat, coreMat, ...arcs.map((a) => a.mat), ...orbits.map((o) => o.mat)];
  const allMats = () => [pMat, dMat, glowMat, hotMat, hotCoreMat, pulseMat, ...lineMats()];

  function applyTheme() {
    const cs = getComputedStyle(document.documentElement);
    const read = (name, fallback) => (cs.getPropertyValue(name).trim() || fallback);
    const cPoint = new THREE.Color(read('--g-point', '#6ea8ff'));
    const cLine = new THREE.Color(read('--g-line', '#2f6fe0'));
    const cHot = new THREE.Color(read('--g-hot', '#bcd7ff'));
    const cGlow = new THREE.Color(read('--g-glow', '#1d4ed8'));
    const additive = read('--g-blend', 'additive') === 'additive';
    const blending = additive ? THREE.AdditiveBlending : THREE.NormalBlending;

    pMat.color.copy(cPoint);
    dMat.color.copy(cPoint);
    lMat.color.copy(cLine);
    coreMat.color.copy(cLine);
    orbits.forEach((o) => o.mat.color.copy(cLine));
    arcs.forEach((a) => a.mat.color.copy(cHot));
    hotMat.color.copy(cHot);
    hotCoreMat.color.copy(cHot);
    pulseMat.color.copy(cHot);
    glowMat.color.copy(cGlow);

    lMat.opacity = additive ? 0.22 : 0.3;
    hotMat.opacity = additive ? 1 : 0.35;
    pulseMat.opacity = additive ? 1 : 0.6;
    glowMat.opacity = additive ? 0.5 : 0.9;
    pMat.opacity = additive ? 0.9 : 0.75;

    allMats().forEach((m) => { m.blending = blending; m.needsUpdate = true; });
    if (reduceMotion) render(performance.now());
  }

  /* ---- Layout ---- */
  let baseScale = 1;
  function layout() {
    const w = hero.clientWidth;
    const h = hero.clientHeight;
    renderer.setSize(w, h, false);
    camera.aspect = w / h;
    camera.updateProjectionMatrix();

    const halfH = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2)) * camera.position.z;
    const halfW = halfH * camera.aspect;

    if (w >= 960) {
      const narrow = w < 1280;
      root.position.set(halfW * (narrow ? 0.6 : 0.5), 0, 0);
      baseScale = narrow ? 0.88 : 1.02;
    } else {
      root.position.set(0, halfH * 0.42, 0);
      baseScale = Math.min(0.85, halfW / 3.6);
    }
    root.scale.setScalar(baseScale);
    if (reduceMotion) render(performance.now());
  }

  /* ---- Pointer parallax ---- */
  const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
  window.addEventListener('pointermove', (e) => {
    pointer.tx = (e.clientX / window.innerWidth) * 2 - 1;
    pointer.ty = (e.clientY / window.innerHeight) * 2 - 1;
  }, { passive: true });

  /* ---- Render loop ---- */
  let last = performance.now();
  let running = false;
  let rafId = 0;
  let scrollP = 0;

  function render(now) {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    const t = now / 1000;

    if (!reduceMotion) {
      globe.rotation.y += dt * 0.08;
      core.rotation.y -= dt * 0.15;
      core.rotation.x += dt * 0.05;
      dust.rotation.y += dt * 0.01;

      pointer.x += (pointer.tx - pointer.x) * 0.05;
      pointer.y += (pointer.ty - pointer.y) * 0.05;
      tiltGroup.rotation.y = pointer.x * 0.35;
      tiltGroup.rotation.x = pointer.y * 0.22;

      hot.forEach((h) => {
        const s = 0.28 + (Math.sin(t * 2.2 + h.phase) * 0.5 + 0.5) * 0.32;
        h.halo.scale.setScalar(s);
      });

      arcs.forEach((a) => {
        if (a.delay > 0) { a.delay -= dt; return; }
        a.t += dt * a.speed;
        const draw = Math.min(1, a.t);
        a.line.geometry.setDrawRange(0, Math.floor(draw * ARC_SEG) + 1);
        a.pulse.visible = a.t < 1;
        if (a.t < 1) a.pulse.position.copy(a.curve.getPoint(draw));
        if (a.t > 1) a.mat.opacity = Math.max(0, 0.7 - (a.t - 1) * 1.4);
        if (a.t > 1.5) newArc(a);
      });

      orbits.forEach((o) => {
        o.sats.forEach((s) => {
          const ang = t * 0.25 * o.speed + s.off;
          s.sat.position.set(Math.cos(ang) * o.rad, 0, Math.sin(ang) * o.rad * 0.98);
        });
      });

      // Scroll: drift back & fade slightly
      root.position.z = -scrollP * 2.5;
      root.scale.setScalar(baseScale * (1 - scrollP * 0.12));
    } else {
      // Static composition
      arcs.forEach((a) => {
        a.line.geometry.setDrawRange(0, ARC_SEG + 1);
        a.pulse.position.copy(a.curve.getPoint(0.6));
      });
      orbits.forEach((o) => o.sats.forEach((s) => s.sat.position.set(Math.cos(s.off) * o.rad, 0, Math.sin(s.off) * o.rad)));
    }

    renderer.render(scene, camera);
  }

  function loop(now) {
    if (!running) return;
    render(now);
    rafId = requestAnimationFrame(loop);
  }
  function start() {
    if (running || reduceMotion) return;
    running = true;
    last = performance.now();
    rafId = requestAnimationFrame(loop);
  }
  function stop() {
    running = false;
    cancelAnimationFrame(rafId);
  }

  window.addEventListener('scroll', () => {
    scrollP = Math.min(1, Math.max(0, window.scrollY / hero.offsetHeight));
  }, { passive: true });

  let resizeT;
  window.addEventListener('resize', () => {
    clearTimeout(resizeT);
    resizeT = setTimeout(layout, 120);
  });
  window.addEventListener('themechange', applyTheme);

  // Pause when hero is off-screen or tab hidden
  let heroVisible = true;
  new IntersectionObserver((entries) => {
    heroVisible = entries[0].isIntersecting;
    heroVisible && !document.hidden ? start() : stop();
  }).observe(hero);
  document.addEventListener('visibilitychange', () => {
    document.hidden ? stop() : heroVisible && start();
  });

  layout();
  applyTheme();
  render(performance.now());
  start();
  requestAnimationFrame(() => {
    canvas.classList.add('is-ready');
    document.querySelector('.hero-fallback')?.remove();
  });
}
