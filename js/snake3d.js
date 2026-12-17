/* Snake 3D - candy prototype (stage 1 of the 3D upgrade plan).
   Standalone module page: procedural tube snake, candy arena, follow camera.
   The 2D game remains the default experience; this page proves the render
   layer before any integration work. */
import * as THREE from '../vendor/three/three.module.js';

const ARENA_HALF = 20;          // playable bounds: |x|, |z| < ARENA_HALF - 0.5
const WALL_AT = ARENA_HALF + 0.4;
const POINT_SPACING = 0.3;      // path history spacing (world units)
const START_SIZE = 5;           // snake length in world units
const MIN_SIZE = 3;
const FOOD_GAIN = 0.9;
const BOOST_DRAIN = 1.6;        // length burned per second while boosting
const BASE_SPEED = 6.5;
const TURN_SPEED = 2.4;
const HEAD_R = 0.46;
const BODY_R = 0.36;

const canvas = document.getElementById('scene');
const overlay = document.getElementById('overlay');
const ovTitle = document.getElementById('ovTitle');
const ovText = document.getElementById('ovText');
const btnStart = document.getElementById('btnStart3d');
const hudScore = document.getElementById('hudScore');
const hudLen = document.getElementById('hudLen');
const hudBest = document.getElementById('hudBest');

/* ---------------- renderer / scene ---------------- */
let renderer;
try {
  renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
} catch (err) {
  ovTitle.textContent = 'WEBGL UNAVAILABLE';
  ovText.innerHTML = 'This prototype needs WebGL. Open it in a current desktop or mobile browser.';
  btnStart.hidden = true;
  throw err;
}
renderer.setPixelRatio(Math.min(2, window.devicePixelRatio || 1));
renderer.setSize(window.innerWidth, window.innerHeight, false);
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFSoftShadowMap;

const scene = new THREE.Scene();
scene.background = new THREE.Color('#cfeaf5');
scene.fog = new THREE.Fog('#cfeaf5', 46, 95);

const camera = new THREE.PerspectiveCamera(55, window.innerWidth / window.innerHeight, 0.1, 220);
camera.position.set(0, 14, 16);

const hemi = new THREE.HemisphereLight(0xffffff, 0xb8e9b8, 0.85);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xfff2d0, 1.15);
sun.position.set(16, 30, 10);
sun.castShadow = true;
sun.shadow.mapSize.set(1024, 1024);
sun.shadow.camera.left = -30;
sun.shadow.camera.right = 30;
sun.shadow.camera.top = 30;
sun.shadow.camera.bottom = -30;
sun.shadow.camera.far = 80;
sun.shadow.bias = -0.0004;
scene.add(sun);

/* ---------------- candy ground ---------------- */
function makeGroundTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#b8e9b8';
  g.fillRect(0, 0, 256, 256);
  const dots = ['#a7dfa7', '#cdf3cb', '#ffe3ee', '#fff6d4', '#d9f4d4'];
  for (let i = 0; i < 110; i++) {
    g.fillStyle = dots[(Math.random() * dots.length) | 0];
    g.beginPath();
    g.arc(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 5, 0, Math.PI * 2);
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(7, 7);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

const ground = new THREE.Mesh(
  new THREE.PlaneGeometry(120, 120),
  new THREE.MeshStandardMaterial({ map: makeGroundTexture(), roughness: 0.95, metalness: 0 }),
);
ground.rotation.x = -Math.PI / 2;
ground.receiveShadow = true;
scene.add(ground);

/* Arena walls: four candy rails plus sugar-bush corners. */
const wallMat = new THREE.MeshStandardMaterial({ color: '#ffb3c1', roughness: 0.55, metalness: 0.05 });
const railGeo = new THREE.BoxGeometry(WALL_AT * 2 + 1.6, 1.1, 0.8);
for (const [x, z, rotY] of [[0, -WALL_AT, 0], [0, WALL_AT, 0], [-WALL_AT, 0, Math.PI / 2], [WALL_AT, 0, Math.PI / 2]]) {
  const rail = new THREE.Mesh(railGeo, wallMat);
  rail.position.set(x, 0.55, z);
  rail.rotation.y = rotY;
  rail.castShadow = true;
  rail.receiveShadow = true;
  scene.add(rail);
}
const bushColors = ['#ff9ec6', '#ffd36e', '#b39ddb', '#8fd98f'];
for (let i = 0; i < 4; i++) {
  const bush = new THREE.Mesh(
    new THREE.IcosahedronGeometry(1.3, 1),
    new THREE.MeshStandardMaterial({ color: bushColors[i], roughness: 0.7 }),
  );
  const sx = i % 2 ? 1 : -1;
  const sz = i < 2 ? 1 : -1;
  bush.position.set(sx * (WALL_AT + 1.6), 1.0, sz * (WALL_AT + 1.6));
  bush.castShadow = true;
  scene.add(bush);
}

/* ---------------- snake ---------------- */
const state = {
  started: false,
  alive: true,
  score: 0,
  size: START_SIZE,
  best: Number(localStorage.getItem('snake3d-best') || 0),
  heading: 0,
  pos: new THREE.Vector3(0, 0, 6),
  points: [],
  input: { left: false, right: false, boost: false },
  orbit: 0,
};

const snakeGroup = new THREE.Group();
scene.add(snakeGroup);

const bodyMat = new THREE.MeshStandardMaterial({ color: '#7fd48b', roughness: 0.42, metalness: 0.05 });
const bodyGeo = new THREE.BufferGeometry();
const bodyMesh = new THREE.Mesh(bodyGeo, bodyMat);
bodyMesh.castShadow = true;
bodyMesh.frustumCulled = false;
snakeGroup.add(bodyMesh);

const head = new THREE.Group();
const skull = new THREE.Mesh(
  new THREE.SphereGeometry(HEAD_R, 24, 18),
  new THREE.MeshStandardMaterial({ color: '#8fdd9a', roughness: 0.4, metalness: 0.05 }),
);
skull.scale.set(1, 0.92, 1.18);
skull.castShadow = true;
head.add(skull);
const eyeWhiteMat = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.25 });
const pupilMat = new THREE.MeshStandardMaterial({ color: '#2f2130', roughness: 0.3 });
for (const side of [-1, 1]) {
  const eye = new THREE.Mesh(new THREE.SphereGeometry(0.14, 14, 12), eyeWhiteMat);
  eye.position.set(side * 0.2, 0.17, 0.28);
  head.add(eye);
  const pupil = new THREE.Mesh(new THREE.SphereGeometry(0.07, 10, 8), pupilMat);
  pupil.position.set(side * 0.22, 0.18, 0.39);
  head.add(pupil);
}
snakeGroup.add(head);

/* Tapered tube along the path: radius profile from neck to tail. */
function radiusAt(t) {
  if (t < 0.12) return BODY_R * (0.82 + 0.18 * (t / 0.12)); // neck blend
  if (t < 0.55) return BODY_R;
  const k = (t - 0.55) / 0.45;
  return Math.max(0.05, BODY_R * (1 - Math.pow(k, 1.5)));
}

function buildTube(points) {
  const curve = new THREE.CatmullRomCurve3(points, false, 'catmullrom', 0.5);
  const segs = Math.max(8, Math.min(260, points.length * 4));
  const radial = 10;
  const frames = curve.computeFrenetFrames(segs, false);
  const count = (segs + 1) * (radial + 1);
  const positions = new Float32Array(count * 3);
  const normals = new Float32Array(count * 3);
  const indices = [];
  const p = new THREE.Vector3();
  const n = new THREE.Vector3();
  let v = 0;
  for (let i = 0; i <= segs; i++) {
    const t = i / segs;
    curve.getPointAt(t, p);
    const r = radiusAt(t);
    const N = frames.normals[Math.min(i, segs - 1)];
    const B = frames.binormals[Math.min(i, segs - 1)];
    for (let j = 0; j <= radial; j++) {
      const angle = (j / radial) * Math.PI * 2;
      const sin = Math.sin(angle);
      const cos = -Math.cos(angle);
      n.set(cos * N.x + sin * B.x, cos * N.y + sin * B.y, cos * N.z + sin * B.z).normalize();
      positions[v * 3] = p.x + r * n.x;
      positions[v * 3 + 1] = p.y + r * n.y;
      positions[v * 3 + 2] = p.z + r * n.z;
      normals[v * 3] = n.x;
      normals[v * 3 + 1] = n.y;
      normals[v * 3 + 2] = n.z;
      v++;
    }
  }
  for (let i = 0; i < segs; i++) {
    for (let j = 0; j < radial; j++) {
      const a = i * (radial + 1) + j;
      const b = a + radial + 1;
      indices.push(a, b, a + 1, b, b + 1, a + 1);
    }
  }
  bodyGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
  bodyGeo.setAttribute('normal', new THREE.BufferAttribute(normals, 3));
  bodyGeo.setIndex(indices);
}

function resetSnake() {
  state.alive = true;
  state.score = 0;
  state.size = START_SIZE;
  state.heading = 0;
  state.pos.set(0, 0, 6);
  state.points.length = 0;
  // The body trails behind the spawn heading (forward is +z at heading 0).
  for (let i = 0; i < Math.ceil(START_SIZE / POINT_SPACING) + 4; i++) {
    state.points.push(new THREE.Vector3(0, 0, 6 - i * POINT_SPACING));
  }
  updateHud();
}

function updateHud() {
  hudScore.textContent = String(state.score);
  hudLen.textContent = String(Math.round(state.size * 10) / 10);
  hudBest.textContent = String(state.best);
}

/* ---------------- food ---------------- */
const FOOD_COLORS = [
  { body: '#ff6b81', leaf: '#5fbf6a' }, // strawberry
  { body: '#ffd36e', leaf: '#f2994a' }, // lemon drop
  { body: '#b39ddb', leaf: '#8fd98f' }, // grape
];
const food = new THREE.Group();
const foodBall = new THREE.Mesh(
  new THREE.SphereGeometry(0.5, 20, 16),
  new THREE.MeshStandardMaterial({ color: '#ff6b81', roughness: 0.3, emissive: '#ff6b81', emissiveIntensity: 0.22 }),
);
foodBall.castShadow = true;
food.add(foodBall);
const foodLeaf = new THREE.Mesh(
  new THREE.ConeGeometry(0.22, 0.4, 8),
  new THREE.MeshStandardMaterial({ color: '#5fbf6a', roughness: 0.6 }),
);
foodLeaf.position.y = 0.55;
food.add(foodLeaf);
scene.add(food);

const foodState = { x: 6, z: -4, spin: 0 };

function placeFood(x, z) {
  foodState.x = x;
  foodState.z = z;
  const pick = FOOD_COLORS[(Math.random() * FOOD_COLORS.length) | 0];
  foodBall.material.color.set(pick.body);
  foodBall.material.emissive.set(pick.body);
  foodLeaf.material.color.set(pick.leaf);
  food.position.set(x, 0.6, z);
}

function scatterFood() {
  const margin = ARENA_HALF - 3;
  let x = 0;
  let z = 0;
  for (let tries = 0; tries < 20; tries++) {
    x = (Math.random() * 2 - 1) * margin;
    z = (Math.random() * 2 - 1) * margin;
    if (Math.hypot(x - state.pos.x, z - state.pos.z) > 5) break;
  }
  placeFood(x, z);
}

/* ---------------- pickup pop effect ---------------- */
const pops = [];
const popGeo = new THREE.TorusGeometry(0.4, 0.08, 8, 24);
function spawnPop(x, z, color) {
  const mesh = new THREE.Mesh(popGeo, new THREE.MeshBasicMaterial({
    color, transparent: true, opacity: 0.9, depthWrite: false,
  }));
  mesh.rotation.x = -Math.PI / 2;
  mesh.position.set(x, 0.35, z);
  scene.add(mesh);
  pops.push({ mesh, t: 0 });
}
function updatePops(dt) {
  for (let i = pops.length - 1; i >= 0; i--) {
    const pop = pops[i];
    pop.t += dt;
    const k = pop.t / 0.45;
    pop.mesh.scale.setScalar(1 + k * 4);
    pop.mesh.material.opacity = Math.max(0, 0.9 * (1 - k));
    if (k >= 1) {
      scene.remove(pop.mesh);
      pop.mesh.material.dispose();
      pops.splice(i, 1);
    }
  }
}

/* ---------------- game flow ---------------- */
const overlayEls = { show: true };
function showOverlay(title, html, button) {
  ovTitle.textContent = title;
  ovText.innerHTML = html;
  btnStart.textContent = button;
  overlay.hidden = false;
  overlayEls.show = true;
}
function hideOverlay() {
  overlay.hidden = true;
  overlayEls.show = false;
}

function startGame() {
  if (state.started && state.alive) return;
  resetSnake();
  scatterFood();
  state.started = true;
  hideOverlay();
}

function die(reason) {
  if (!state.alive) return;
  state.alive = false;
  state.best = Math.max(state.best, state.score);
  localStorage.setItem('snake3d-best', String(state.best));
  updateHud();
  showOverlay('GAME OVER', `${reason}<br>Score <b>${state.score}</b> &nbsp; Best <b>${state.best}</b>`, 'RETRY');
}

btnStart.addEventListener('click', startGame);

/* ---------------- input ---------------- */
const KEY_LEFT = new Set(['ArrowLeft', 'a', 'A']);
const KEY_RIGHT = new Set(['ArrowRight', 'd', 'D']);
const KEY_BOOST = new Set([' ', 'Shift']);
window.addEventListener('keydown', (e) => {
  if (KEY_LEFT.has(e.key)) { state.input.left = true; e.preventDefault(); }
  if (KEY_RIGHT.has(e.key)) { state.input.right = true; e.preventDefault(); }
  if (KEY_BOOST.has(e.key)) {
    state.input.boost = true;
    e.preventDefault();
    if (!state.started || !state.alive) startGame();
  }
  if (e.key === 'Enter' && (!state.started || !state.alive)) startGame();
});
window.addEventListener('keyup', (e) => {
  if (KEY_LEFT.has(e.key)) state.input.left = false;
  if (KEY_RIGHT.has(e.key)) state.input.right = false;
  if (KEY_BOOST.has(e.key)) state.input.boost = false;
});

function bindHold(id, prop) {
  const el = document.getElementById(id);
  const on = (e) => { e.preventDefault(); state.input[prop] = true; if (!state.started) startGame(); };
  const off = (e) => { e.preventDefault(); state.input[prop] = false; };
  el.addEventListener('pointerdown', on);
  el.addEventListener('pointerup', off);
  el.addEventListener('pointercancel', off);
  el.addEventListener('pointerleave', off);
}
bindHold('btnLeft', 'left');
bindHold('btnRight', 'right');
bindHold('btnBoost', 'boost');

/* ---------------- simulation ---------------- */
function step(dt) {
  if (!state.started || !state.alive) return;

  const turning = (state.input.left ? 1 : 0) - (state.input.right ? 1 : 0);
  state.heading += turning * TURN_SPEED * dt;

  const boosting = state.input.boost && state.size > MIN_SIZE + 0.05;
  const speed = BASE_SPEED * (boosting ? 1.9 : 1);
  if (boosting) state.size = Math.max(MIN_SIZE, state.size - BOOST_DRAIN * dt);

  const fx = Math.sin(state.heading);
  const fz = Math.cos(state.heading);
  state.pos.x += fx * speed * dt;
  state.pos.z += fz * speed * dt;

  const head0 = state.points[0];
  if (!head0 || head0.distanceTo(state.pos) >= POINT_SPACING) {
    state.points.unshift(state.pos.clone());
    const keep = Math.ceil((state.size + 1.2) / POINT_SPACING) + 4;
    if (state.points.length > keep) state.points.length = keep;
  }

  // Food pickup
  const dFood = Math.hypot(state.pos.x - foodState.x, state.pos.z - foodState.z);
  if (dFood < HEAD_R + 0.55) {
    state.score += 10;
    state.size += FOOD_GAIN;
    spawnPop(foodState.x, foodState.z, foodBall.material.color.getHexString());
    scatterFood();
    updateHud();
  }

  // Walls
  const limit = ARENA_HALF - 0.5;
  if (Math.abs(state.pos.x) > limit || Math.abs(state.pos.z) > limit) {
    die('You hit the candy rail.');
    return;
  }

  // Self collision (skip the first few segments near the head)
  for (let i = 14; i < state.points.length; i++) {
    const q = state.points[i];
    if (Math.hypot(q.x - state.pos.x, q.z - state.pos.z) < HEAD_R + BODY_R - 0.12) {
      die('You crossed your own tail.');
      return;
    }
  }
}

/* ---------------- visuals per frame ---------------- */
const camLook = new THREE.Vector3(0, 0, 6);
const camWant = new THREE.Vector3();

function updateVisuals(dt, now) {
  const pts = state.points;
  if (pts.length >= 2) {
    buildTube(pts);
    bodyMesh.visible = true;
  } else {
    bodyMesh.visible = false;
  }

  if (pts.length >= 2) {
    head.position.copy(pts[0]);
    head.rotation.y = state.heading;
    const bob = Math.sin(now * 0.006) * 0.03;
    head.position.y = HEAD_R * 0.55 + bob;
    bodyMesh.position.y = bob * 0.5;
  }

  // Food spin + bounce
  foodState.spin += dt * 2.2;
  food.rotation.y = foodState.spin;
  food.position.y = 0.62 + Math.abs(Math.sin(now * 0.003)) * 0.18;

  updatePops(dt);

  // Camera: gentle orbit before start, capped follow afterwards
  const size = state.size;
  const h = Math.min(15, 9.5 + size * 0.22);
  const d = Math.min(12, 7.5 + size * 0.16);
  if (!state.started) {
    state.orbit += dt * 0.16;
    camWant.set(Math.sin(state.orbit) * 17, 12, Math.cos(state.orbit) * 17);
    camLook.lerp(new THREE.Vector3(0, 0, 4), 1 - Math.pow(0.002, dt));
  } else {
    camWant.set(state.pos.x, h, state.pos.z + d);
    camLook.lerp(new THREE.Vector3(state.pos.x, 0.4, state.pos.z + 2), 1 - Math.pow(0.002, dt));
  }
  camera.position.lerp(camWant, 1 - Math.pow(0.0015, dt));
  camera.lookAt(camLook);

  // Boost juice: widen the lens slightly
  const wantFov = state.input.boost && state.alive && state.started ? 60 : 55;
  if (Math.abs(camera.fov - wantFov) > 0.05) {
    camera.fov += (wantFov - camera.fov) * Math.min(1, dt * 8);
    camera.updateProjectionMatrix();
  }
}

/* ---------------- loop ---------------- */
let last = performance.now();
let raf = 0;
function frame(now) {
  raf = requestAnimationFrame(frame);
  if (document.hidden) { last = now; return; }
  const dt = Math.min(0.05, (now - last) / 1000) || 0.016;
  last = now;
  step(dt);
  updateVisuals(dt, now);
  renderer.render(scene, camera);
}

window.addEventListener('resize', () => {
  camera.aspect = window.innerWidth / window.innerHeight;
  camera.updateProjectionMatrix();
  renderer.setSize(window.innerWidth, window.innerHeight, false);
});

/* ---------------- debug hooks for the e2e suite ---------------- */
window.__snake3d = {
  get ready() { return true; },
  state: () => ({
    x: state.pos.x,
    z: state.pos.z,
    heading: state.heading,
    size: state.size,
    score: state.score,
    alive: state.alive,
    started: state.started,
    food: { x: foodState.x, z: foodState.z },
    gl: !!renderer.getContext(),
  }),
  start: startGame,
  restart: startGame,
  placeFood: (x, z) => placeFood(x, z),
  setInput: (left, right, boost) => {
    state.input.left = !!left;
    state.input.right = !!right;
    state.input.boost = !!boost;
  },
  crash: () => {
    if (!state.started) startGame();
    state.pos.x = ARENA_HALF - 0.2;
    state.pos.z = 0;
    state.heading = Math.PI / 2; // facing the east wall
    state.points.unshift(state.pos.clone());
  },
};

resetSnake();
scatterFood();
updateHud();
raf = requestAnimationFrame(frame);
