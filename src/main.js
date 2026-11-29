import * as THREE from 'three';

/* ---------- config ---------- */
const BLUE = 0x2f55ff, INK = 0x111111, GREY = 0x8c9eff;
const H = 2.0;                 // model height in scene units
const MM = 82;                 // physical height shown in UI
const LAYER_MM = 0.2;
const LAYERS = Math.round(MM / LAYER_MM);
import { DICT, getLang, applyLang } from './i18n.js';
let LANG = getLang(); applyLang(LANG);
const T = () => DICT[LANG];
const reduceMotion = matchMedia('(prefers-reduced-motion: reduce)').matches;

/* ---------- shapes: radius as f(t ∈ [0,1] height, θ) ---------- */
const smooth = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };
const SHAPES = [
  {
    id: 'vase', prompt: 'a ribbed vase for one tulip',
    reply: 'A slim vase with 12 soft ribs — tall enough for one stem.',
    wall: '1.6 mm', sup: 'NONE NEEDED', exp: 'STL',
    r: (t, a) => {
      const prof = 0.42 + 0.34 * Math.sin(Math.PI * (0.15 + t * 0.85)) ** 1.6 - 0.18 * smooth(0.78, 1, t) + 0.1 * smooth(0.93, 1, t);
      return prof * (1 + 0.07 * Math.cos(12 * a));
    },
  },
  {
    id: 'cup', prompt: 'a teacup with a curly handle',
    reply: 'A round teacup — handle thickened so it survives printing.',
    wall: '1.2 mm', sup: 'AUTO-ADDED', exp: '3MF',
    r: (t) => 0.38 + 0.5 * Math.sqrt(Math.sin(Math.PI * 0.5 * Math.min(1, t * 1.25))) - 0.06 * smooth(0.8, 1, t),
    height: 1.35,
    handle: true,
  },
  {
    id: 'lamp', prompt: 'a twisted lamp shade',
    reply: 'Eight ribs, half a turn of twist. Overhangs stay under 45°.',
    wall: '1.4 mm', sup: 'NOT NEEDED', exp: '3MF',
    r: (t, a) => (0.5 + 0.38 * Math.sin(Math.PI * t) ** 0.8) * (1 + 0.09 * Math.cos(8 * a + t * Math.PI * 1.2)),
  },
];

function revolve(rf, height, segY, segA) {
  const pos = [], idx = [];
  for (let j = 0; j <= segY; j++) {
    const t = j / segY;
    for (let i = 0; i <= segA; i++) {
      const a = (i / segA) * Math.PI * 2;
      const r = rf(t, a);
      pos.push(Math.cos(a) * r, t * height, Math.sin(a) * r);
    }
  }
  const row = segA + 1;
  for (let j = 0; j < segY; j++) for (let i = 0; i < segA; i++) {
    const a = j * row + i, b = a + row;
    idx.push(a, b, a + 1, b, b + 1, a + 1);
  }
  // bottom cap
  const c = pos.length / 3; pos.push(0, 0, 0);
  for (let i = 0; i < segA; i++) idx.push(c, i + 1, i);
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setIndex(idx);
  g.computeVertexNormals();
  return g;
}

/* ---------- renderer / scene ---------- */
const stage = document.getElementById('stage');
const canvas = document.getElementById('scene');
const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true });
renderer.setPixelRatio(Math.min(devicePixelRatio, 2));
renderer.localClippingEnabled = true;
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.toneMapping = THREE.ACESFilmicToneMapping;
renderer.toneMappingExposure = 1.05;

const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
scene.add(new THREE.HemisphereLight(0xdfe4ff, 0x1a1d33, 1.5));
const key = new THREE.DirectionalLight(0xffffff, 2.2); key.position.set(3, 5, 4); scene.add(key);
const rim = new THREE.DirectionalLight(0xbfd0ff, 1.2); rim.position.set(-4, 3, -3); scene.add(rim);

const world = new THREE.Group(); scene.add(world);

// print bed
const bed = new THREE.Mesh(new THREE.BoxGeometry(2.5, 0.08, 2.5), new THREE.MeshStandardMaterial({ color: 0x3a3a3a, roughness: 0.55, metalness: 0.2 }));
bed.position.y = -0.04; world.add(bed);
const bedTex = (() => { // engraved grid on bed top
  const c = document.createElement('canvas'); c.width = c.height = 512; const x = c.getContext('2d');
  x.fillStyle = '#3a3a3a'; x.fillRect(0, 0, 512, 512); x.strokeStyle = 'rgba(255,255,255,.08)'; x.lineWidth = 2;
  for (let i = 0; i <= 512; i += 32) { x.beginPath(); x.moveTo(i, 0); x.lineTo(i, 512); x.stroke(); x.beginPath(); x.moveTo(0, i); x.lineTo(512, i); x.stroke(); }
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
})();
const bedTop = new THREE.Mesh(new THREE.PlaneGeometry(2.5, 2.5), new THREE.MeshStandardMaterial({ map: bedTex, roughness: 0.6 }));
bedTop.rotation.x = -Math.PI / 2; bedTop.position.y = 0.001; world.add(bedTop);
// soft contact shadow
const shadowTex = (() => {
  const c = document.createElement('canvas'); c.width = c.height = 256; const x = c.getContext('2d');
  const g = x.createRadialGradient(128, 128, 10, 128, 128, 128); g.addColorStop(0, 'rgba(47,85,255,.28)'); g.addColorStop(1, 'rgba(0,0,0,0)');
  x.fillStyle = g; x.fillRect(0, 0, 256, 256); return new THREE.CanvasTexture(c);
})();
const shadow = new THREE.Mesh(new THREE.PlaneGeometry(4.6, 4.6), new THREE.MeshBasicMaterial({ map: shadowTex, transparent: true, depthWrite: false }));
shadow.rotation.x = -Math.PI / 2; shadow.position.y = -0.085; world.add(shadow);

/* clipping planes: printed keeps y < h, ghost keeps y > h */
const planeBelow = new THREE.Plane(new THREE.Vector3(0, -1, 0), 0);
const planeAbove = new THREE.Plane(new THREE.Vector3(0, 1, 0), 0);

const printedMat = new THREE.MeshStandardMaterial({ color: BLUE, roughness: 0.78, metalness: 0, side: THREE.DoubleSide, clippingPlanes: [planeBelow] });
printedMat.onBeforeCompile = (s) => {
  s.uniforms.uLayers = { value: 72 / H }; // visual layer density (stylised; real count shown in UI)
  s.vertexShader = s.vertexShader.replace('#include <common>', '#include <common>\nvarying float vWy;')
    .replace('#include <begin_vertex>', '#include <begin_vertex>\nvWy = (modelMatrix * vec4(transformed,1.0)).y;');
  s.fragmentShader = s.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vWy;\nuniform float uLayers;')
    .replace('#include <color_fragment>', `#include <color_fragment>
      float lv = vWy * uLayers;
      float fw = fwidth(lv);
      float f = fract(lv);
      float groove = smoothstep(0.0, 0.22, f) * smoothstep(1.0, 0.78, f);
      float amp = 1.0 - smoothstep(0.25, 0.6, fw);   // fade grooves when they get sub-pixel -> no moire
      diffuseColor.rgb *= mix(1.0, mix(0.74, 1.0, groove), amp);`);
};
const ghostMat = new THREE.MeshBasicMaterial({ color: 0x9fb0ff, wireframe: true, transparent: true, opacity: 0.55, blending: THREE.AdditiveBlending, depthWrite: false, clippingPlanes: [planeAbove] });

const model = new THREE.Group(); world.add(model);
let current = null, cutRing = null, nozzle = null;

const ringMat = new THREE.LineBasicMaterial({ color: 0xffffff });
nozzle = new THREE.Group();
const nz = new THREE.Mesh(new THREE.ConeGeometry(0.07, 0.16, 24), new THREE.MeshStandardMaterial({ color: 0xd9d6cf, metalness: 0.6, roughness: 0.3 }));
nz.rotation.x = Math.PI; nz.position.y = 0.08; nozzle.add(nz);
const glow = new THREE.Mesh(new THREE.SphereGeometry(0.025, 16, 16), new THREE.MeshBasicMaterial({ color: 0xffb36b }));
nozzle.add(glow); world.add(nozzle);

function buildShape(s) {
  model.clear();
  const h = s.height ?? H;
  const rf = (t, a) => s.r(t, a);
  const solid = new THREE.Mesh(revolve(rf, h, 220, 128), printedMat);
  const ghost = new THREE.Mesh(revolve(rf, h, 26, 40), ghostMat);
  model.add(solid, ghost);
  if (s.handle) {
    const hg = new THREE.TorusGeometry(0.32, 0.075, 20, 48, Math.PI * 1.25);
    for (const m of [printedMat, ghostMat]) {
      const hm = new THREE.Mesh(hg, m);
      hm.rotation.z = -Math.PI * 0.62; hm.position.set(0.86, h * 0.52, 0);
      model.add(hm);
    }
  }
  // cut ring
  const N = 160, pts = new Float32Array((N + 1) * 3);
  const rg = new THREE.BufferGeometry(); rg.setAttribute('position', new THREE.BufferAttribute(pts, 3));
  if (cutRing) world.remove(cutRing);
  cutRing = new THREE.Line(rg, ringMat); world.add(cutRing);
  current = { s, h, rf, N };
}

function setHeight(frac) {
  if (!current) return;
  const y = Math.max(0.0001, frac) * current.h;
  planeBelow.constant = y; planeAbove.constant = -y;
  const t = Math.min(1, y / current.h), arr = cutRing.geometry.attributes.position.array;
  for (let i = 0; i <= current.N; i++) {
    const a = (i / current.N) * Math.PI * 2, r = current.rf(t, a) + 0.004;
    arr[i * 3] = Math.cos(a) * r; arr[i * 3 + 1] = y; arr[i * 3 + 2] = Math.sin(a) * r;
  }
  cutRing.geometry.attributes.position.needsUpdate = true;
  cutRing.visible = nozzle.visible = frac > 0.002 && frac < 0.998;
  const a = performance.now() * 0.006, r = current.rf(t, a);
  nozzle.position.set(Math.cos(a) * r, y, Math.sin(a) * r);
  // UI
  const layer = Math.round(frac * LAYERS);
  ui.layerNow.textContent = layer;
  ui.zNow.textContent = (frac * (current.h / H) * MM).toFixed(1);
  ui.slider.value = Math.round(frac * 1000);
  ui.slider.style.setProperty('--p', frac * 100 + '%');
}

/* ---------- camera fit ---------- */
function resize() {
  const w = stage.clientWidth, h = stage.clientHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  const narrow = w < 700;
  camera.fov = 30;
  // model sits in the lower-middle band; chat lives top-left, checks right
  camera.position.set(0, narrow ? 3.4 : 3.3, narrow ? 11.5 : 8.8);
  camera.lookAt(0, narrow ? 0.75 : 0.8, 0);
  world.position.x = 0;
  world.scale.setScalar(narrow ? 0.85 : 1);
  camera.updateProjectionMatrix();
}
new ResizeObserver(resize).observe(stage);

/* ---------- drag to rotate ---------- */
let yaw = 0.5, vel = 0, dragging = false, lastX = 0;
canvas.addEventListener('pointerdown', (e) => { dragging = true; lastX = e.clientX; canvas.setPointerCapture(e.pointerId); });
canvas.addEventListener('pointermove', (e) => { if (!dragging) return; const dx = e.clientX - lastX; lastX = e.clientX; vel = dx * 0.006; yaw += vel; });
canvas.addEventListener('pointerup', () => { dragging = false; });

/* ---------- UI + flow ---------- */
const ui = {
  log: document.getElementById('chatLog'), chips: document.getElementById('chips'),
  slider: document.getElementById('layer'), layerNow: document.getElementById('layerNow'),
  layerAll: document.getElementById('layerAll'), zNow: document.getElementById('zNow'),
  checks: [...document.querySelectorAll('#checks li')],
};
ui.layerAll.textContent = LAYERS;
const wait = (ms) => new Promise((r) => setTimeout(r, reduceMotion ? 0 : ms));

function say(who, html) {
  const m = document.createElement('div'); m.className = 'msg ' + who;
  m.innerHTML = who === 'agent' ? `<span class="who">MESHY AGENT</span>${html}` : html;
  ui.log.appendChild(m);
  while (ui.log.children.length > 3) ui.log.firstElementChild.remove();
  return m;
}
function setCheck(k, val) {
  const li = ui.checks.find((l) => l.dataset.k === k);
  li.classList.toggle('on', !!val); li.querySelector('span').textContent = val || '—';
}

let printing = null, progress = 0, runId = 0, current_s = null;
const chipEls = SHAPES.map((s) => {
  const b = document.createElement('button'); b.type = 'button'; b.className = 'chip'; b.textContent = '“' + T().shapes[SHAPES.indexOf(s)].prompt + '”';
  b.setAttribute('aria-pressed', 'false'); b.onclick = () => run(s); ui.chips.appendChild(b); return b;
});

async function run(s) {
  const id = ++runId;
  chipEls.forEach((c, i) => { c.disabled = true; c.setAttribute('aria-pressed', SHAPES[i] === s ? 'true' : 'false'); });
  ui.log.innerHTML = ''; ['wall', 'sup', 'exp'].forEach((k) => setCheck(k, ''));
  printing = null; progress = 0;
  const tx = T().shapes[SHAPES.indexOf(s)]; current_s = s;
  say('you', tx.prompt);
  const t = say('agent', '<span class="typing"><i></i><i></i><i></i></span>');
  await wait(900); if (id !== runId) return;
  buildShape(s); setHeight(0);
  t.innerHTML = `<span class="who">MESHY AGENT</span>${tx.reply}`;
  await wait(700); setCheck('wall', s.wall);
  await wait(450); setCheck('sup', tx.sup);
  await wait(450); setCheck('exp', s.exp);
  await wait(400); if (id !== runId) return;
  say('agent', T().printing(LAYERS));
  printing = { start: performance.now(), dur: reduceMotion ? 1 : 6500, id };
  chipEls.forEach((c) => (c.disabled = false));
}

ui.slider.addEventListener('input', () => {
  printing = null; progress = ui.slider.value / 1000; setHeight(progress);
});

/* ---------- loop ---------- */
const clock = new THREE.Clock();
function frame() {
  const dt = clock.getDelta();
  if (!dragging) { vel *= 0.94; yaw += vel + (reduceMotion ? 0 : dt * 0.18); }
  world.rotation.y = yaw;
  if (printing) {
    const k = Math.min(1, (performance.now() - printing.start) / printing.dur);
    progress = k < 0.5 ? 2 * k * k : 1 - (-2 * k + 2) ** 2 / 2; // easeInOut
    if (k >= 1) {
      printing = null; progress = 1;
      say('agent', T().done);
    }
  }
  if (current) setHeight(progress);
  glow.material.color.setHSL(0.07, 1, 0.6 + 0.15 * Math.sin(performance.now() * 0.02));
  renderer.render(scene, camera);
  requestAnimationFrame(frame);
}
resize();
frame();
setTimeout(() => run(SHAPES[0]), reduceMotion ? 0 : 600);

/* ---------- reserve form (demo only) ---------- */
const form = document.getElementById('reserve');
form.addEventListener('submit', (e) => {
  e.preventDefault();
  const name = form.elements.name.value.trim();
  if (!name) { form.elements.name.classList.add('err'); form.elements.name.focus(); return; }
  form.elements.name.classList.remove('err');
  const day = form.elements.day.value;
  const slot = ['10:30', '11:00', '13:30', '14:00', '15:30', '16:00'][name.length % 6];
  document.getElementById('ticketName').textContent = T()['form.done'](name);
  document.getElementById('ticketMeta').textContent = T()['form.meta'](T()['form.days'][['Mar 18','Mar 19','Mar 20'].indexOf(day)], slot);
  document.getElementById('ticket').hidden = false;
});

/* ---------- language switch ---------- */
document.querySelectorAll('.lang [data-lang]').forEach((btn) => btn.addEventListener('click', () => {
  if (btn.dataset.lang === LANG) return;
  LANG = btn.dataset.lang; applyLang(LANG);
  chipEls.forEach((c, i) => { c.textContent = '“' + T().shapes[i].prompt + '”'; });
  const tk = document.getElementById('ticket');
  if (!tk.hidden) form.requestSubmit();
  run(current_s || SHAPES[0]);
}));
