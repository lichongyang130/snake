/* Stage 2/3: optional Three.js arena renderer.
   Consumes Game state (camera, snakes, foods, pickups, boss) and paints the
   #canvas3d overlay; the 2D canvas keeps ownership of input, screenshots and
   the default look. Enabled from Settings or ?render=3d, driven from
   Game._draw, disposed when the flag turns off. ES module: imports the
   vendored Three.js build and publishes window.Renderer3D for the classic
   scripts.

   Stage 3 art pass: candy PBR tuning, per-skin stripe/aura treatment,
   berry-shaped food, gradient sky and a region-tinted ground texture,
   plus softer shadow framing that follows the camera span. */
import * as THREE from '../vendor/three/three.module.js';
import { StageEnvironment } from './stage-environment.js';
import { OpenWorldScene } from './open-world-3d.js';
import { CandyMeadowRenderer } from './candy-meadow-3d.js';

const MAX_POINTS = 420;   // trail rings per snake (beyond this we subsample)
const RADIAL = 10;        // ring segments
const RING = RADIAL + 1;
const FOOD_COLORS = ['#ff6b81', '#ffd36e', '#b39ddb', '#8fd98f', '#f6bd57', '#6ec6ff'];
const SKIN_AURA = { Common: 0.05, Rare: 0.1, Epic: 0.16, Legendary: 0.24 };

/* ---------- procedural candy textures (built once) ---------- */
function makeStripeTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 128;
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, 128, 128);
  // Soft diagonal candy stripes: white keeps the base color, grey bands
  // read as a pattern once the material color tints the map.
  g.save();
  g.rotate(Math.PI / 6);
  g.fillStyle = 'rgba(40, 30, 60, 0.16)';
  for (let x = -160; x < 220; x += 34) g.fillRect(x, -160, 14, 400);
  g.restore();
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function makeGroundTexture() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  g.fillStyle = '#ffffff';
  g.fillRect(0, 0, 256, 256);
  const dots = ['rgba(255,255,255,0.55)', 'rgba(70, 120, 80, 0.12)', 'rgba(255, 220, 235, 0.35)'];
  for (let i = 0; i < 130; i++) {
    g.fillStyle = dots[(Math.random() * dots.length) | 0];
    g.beginPath();
    g.arc(Math.random() * 256, Math.random() * 256, 2 + Math.random() * 5, 0, Math.PI * 2);
    g.fill();
  }
  const tex = new THREE.CanvasTexture(c);
  tex.wrapS = tex.wrapT = THREE.RepeatWrapping;
  tex.repeat.set(10, 10);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

/* Vertical sky gradient tinted per region; cached by region id. */
function makeSkyTexture(region) {
  const c = document.createElement('canvas');
  c.width = 4;
  c.height = 128;
  const g = c.getContext('2d');
  const grad = g.createLinearGradient(0, 0, 0, 128);
  const top = new THREE.Color(region.base).offsetHSL(0, 0.05, 0.12).getStyle();
  const bottom = new THREE.Color(region.base).offsetHSL(0, 0, 0.02).getStyle();
  grad.addColorStop(0, top);
  grad.addColorStop(1, bottom);
  g.fillStyle = grad;
  g.fillRect(0, 0, 4, 128);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

function skinAura(skinId) {
  const defs = (window.Sprites && window.Sprites.skinDefs) || [];
  const def = defs.find((item) => item.id === skinId);
  return (def && SKIN_AURA[def.rarity]) || SKIN_AURA.Common;
}

/* One snake: a tapered tube rebuilt from the trail plus a sphere head.
   Buffers are preallocated; each frame only updates counts and contents. */
class SnakeMesh {
  constructor(scene, stripeTexture) {
    this.positions = new Float32Array(MAX_POINTS * RING * 3);
    this.normals = new Float32Array(MAX_POINTS * RING * 3);
    this.uvs = new Float32Array(MAX_POINTS * RING * 2);
    const indices = new Uint32Array((MAX_POINTS - 1) * RADIAL * 6);
    let k = 0;
    for (let i = 0; i < MAX_POINTS - 1; i++) {
      for (let j = 0; j < RADIAL; j++) {
        const a = i * RING + j;
        const b = a + RING;
        // Wind outward from the tube. The previous order culled the outer
        // surface and made the snake look like a flat ribbon from above.
        indices[k++] = a; indices[k++] = a + 1; indices[k++] = b;
        indices[k++] = b; indices[k++] = a + 1; indices[k++] = b + 1;
      }
    }
    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.geometry.setAttribute('normal', new THREE.BufferAttribute(this.normals, 3));
    this.geometry.setAttribute('uv', new THREE.BufferAttribute(this.uvs, 2));
    this.geometry.setIndex(new THREE.BufferAttribute(indices, 1));
    this.geometry.setDrawRange(0, 0);
    // Per-snake texture clone so repeat/offset vary without new uploads.
    this.texture = stripeTexture.clone();
    this.texture.needsUpdate = true;
    this.texture.repeat.set(2, 1);
    this.material = new THREE.MeshStandardMaterial({
      color: '#4fc9ff', roughness: 0.38, metalness: 0.06,
      map: this.texture, emissive: '#4fc9ff', emissiveIntensity: 0.05,
    });
    this.mesh = new THREE.Mesh(this.geometry, this.material);
    this.mesh.frustumCulled = false;
    this.mesh.castShadow = true;
    scene.add(this.mesh);

    this.head = new THREE.Group();
    this.skull = new THREE.Mesh(new THREE.SphereGeometry(1, 20, 16), this.material);
    this.skull.scale.set(1.05, 0.9, 1.25);
    this.skull.castShadow = true;
    this.head.add(this.skull);
    const eyeWhite = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.22 });
    const pupil = new THREE.MeshStandardMaterial({ color: '#2f2130', roughness: 0.3 });
    for (const side of [-1, 1]) {
      const e = new THREE.Mesh(new THREE.SphereGeometry(0.3, 12, 10), eyeWhite);
      e.position.set(side * 0.42, 0.4, 0.72);
      this.head.add(e);
      const p = new THREE.Mesh(new THREE.SphereGeometry(0.16, 10, 8), pupil);
      p.position.set(side * 0.47, 0.44, 0.95);
      this.head.add(p);
    }
    scene.add(this.head);
    this._skin = null;
    this._eyeMats = this.head.children
      .filter((child) => child.material)
      .map((child) => child.material);
    this._fade = 1;
  }

  /* Death dissolve: fade every material then let the ghost sink away. */
  setFade(alpha) {
    this._fade = alpha;
    for (const mat of [this.material, ...this._eyeMats]) {
      mat.transparent = alpha < 1;
      mat.opacity = alpha;
      mat.depthWrite = alpha > 0.5;
    }
  }

  /* Rebuild the tube from head-first trail points (world x, y). */
  update(snake) {
    const trail = snake.trail || [];
    const stride = trail.length > MAX_POINTS
      ? Math.ceil(trail.length / MAX_POINTS) : 1;
    const n = Math.min(MAX_POINTS, Math.ceil(trail.length / stride));
    if (n < 2 || !snake.alive) {
      this.mesh.visible = false;
      this.head.visible = false;
      return;
    }
    const r = snake.radius || 13;
    const pos = this.positions;
    const nor = this.normals;
    const uv = this.uvs;
    let v = 0;
    let t2 = 0;
    for (let i = 0; i < n; i++) {
      const p = trail[Math.min(i * stride, trail.length - 1)];
      const pPrev = trail[Math.min(i * stride + stride, trail.length - 1)];
      const pNext = trail[Math.max(i * stride - stride, 0)];
      // Head is trail[0]: direction points from next toward prev slots.
      const dx = pPrev.x - pNext.x;
      const dz = pPrev.y - pNext.y;
      const len = Math.hypot(dx, dz) || 1;
      const dirX = dx / len;
      const dirZ = dz / len;
      const sideX = dirZ;   // perpendicular in the ground plane
      const sideZ = -dirX;
      const t = i / (n - 1);
      let radius = r;
      if (t < 0.1) radius = r * (0.72 + 0.28 * (t / 0.1));
      else if (t > 0.6) radius = Math.max(r * 0.18, r * (1 - ((t - 0.6) / 0.4) ** 1.4));
      const cx = p.x;
      const cz = p.y;
      const cy = radius;
      for (let j = 0; j <= RADIAL; j++) {
        const a = (j / RADIAL) * Math.PI * 2;
        const ca = Math.cos(a);
        const sa = Math.sin(a);
        const nx = ca * sideX;
        const ny = sa;
        const nz = ca * sideZ;
        pos[v * 3] = cx + nx * radius;
        pos[v * 3 + 1] = cy + ny * radius;
        pos[v * 3 + 2] = cz + nz * radius;
        nor[v * 3] = nx;
        nor[v * 3 + 1] = ny;
        nor[v * 3 + 2] = nz;
        uv[t2 * 2] = j / RADIAL;
        uv[t2 * 2 + 1] = t;
        v++;
        t2++;
      }
    }
    this.geometry.setDrawRange(0, (n - 1) * RADIAL * 6);
    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.normal.needsUpdate = true;
    this.geometry.attributes.uv.needsUpdate = true;
    this.mesh.visible = true;

    // Skin treatment: base hue, stripe scale and rarity-driven aura glow.
    if (this._skin !== snake.skin) {
      this._skin = snake.skin;
      const color = snake.color || '#4fc9ff';
      this.material.color.set(color);
      this.material.emissive.set(color);
      this.material.emissiveIntensity = skinAura(snake.skin);
      this.texture.repeat.set(2 + (snake.skin || '').length % 3, 1);
    }

    const headP = trail[0];
    const ahead = trail[Math.min(stride, trail.length - 1)];
    this.head.visible = true;
    this.head.position.set(headP.x, r * 0.92, headP.y);
    this.head.rotation.y = Math.atan2(headP.x - ahead.x, headP.y - ahead.y);
    // Growth pulse (eat / evolution) briefly swells the head.
    const pulse = snake.growthPulse > 0 ? 1 + snake.growthPulse * 0.25 : 1;
    this.head.scale.setScalar(r * pulse);
  }

  dispose(scene) {
    scene.remove(this.mesh);
    scene.remove(this.head);
    this.geometry.dispose();
    this.material.dispose();
    this.texture.dispose();
    this.skull.geometry.dispose();
    for (const child of this.head.children) {
      if (child.geometry) child.geometry.dispose();
      if (child.material) child.material.dispose();
    }
  }
}

/* Pooled candy sparks: eat pops, boss hits, boost trail, death puffs. */
class Sparks {
  constructor(scene, count = 110) {
    this.items = [];
    this._geom = new THREE.SphereGeometry(1, 6, 5);
    for (let i = 0; i < count; i++) {
      const mat = new THREE.MeshBasicMaterial({
        color: '#ffd36e', transparent: true, opacity: 1, depthWrite: false,
      });
      const mesh = new THREE.Mesh(this._geom, mat);
      mesh.visible = false;
      scene.add(mesh);
      this.items.push({
        mesh, mat, vel: new THREE.Vector3(), life: 0, max: 1, base: 8,
      });
    }
  }

  burst(pos, color, n, speed, up = 0.55, base = 8) {
    let spawned = 0;
    for (const spark of this.items) {
      if (spawned >= n) break;
      if (spark.life > 0) continue;
      spawned++;
      spark.mesh.visible = true;
      spark.mesh.position.copy(pos);
      spark.mat.color.set(color);
      spark.mat.opacity = 1;
      const a = Math.random() * Math.PI * 2;
      const r = speed * (0.4 + Math.random() * 0.6);
      spark.vel.set(Math.cos(a) * r, speed * up * (0.5 + Math.random()), Math.sin(a) * r);
      spark.max = spark.life = 0.35 + Math.random() * 0.35;
      spark.base = base;
      spark.mesh.scale.setScalar(base);
    }
  }

  update(dt) {
    for (const spark of this.items) {
      if (spark.life <= 0) continue;
      spark.life -= dt;
      if (spark.life <= 0) {
        spark.mesh.visible = false;
        continue;
      }
      spark.vel.y -= 320 * dt;
      spark.mesh.position.x += spark.vel.x * dt;
      spark.mesh.position.y += spark.vel.y * dt;
      spark.mesh.position.z += spark.vel.z * dt;
      if (spark.mesh.position.y < 4) spark.mesh.position.y = 4;
      const k = spark.life / spark.max;
      spark.mesh.scale.setScalar(spark.base * k);
      spark.mat.opacity = k;
    }
  }

  dispose(scene) {
    for (const spark of this.items) scene.remove(spark.mesh);
    this.items.length = 0;
    this._geom.dispose();
  }
}

class Renderer3D {
  constructor(canvas) {
    if (!canvas) throw new Error('Renderer3D: overlay canvas missing');
    this.canvas = canvas;
    this._2dCanvas = null;
    this._2dVisibility = '';
    this._2dOpacity = '';
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.frames = 0;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(50, 1, 1, 8000);
    this.stageEnvironment = new StageEnvironment(this.scene, this.renderer);
    this.openWorldScene = null;
    this.candyMeadowRenderer = null;
    this._openWorldCameraInit = false;
    this._stageCameraInit = false;
    this._stageQuality = 1;
    this._stageSlowFrames = 0;
    this._stageLook = new THREE.Vector3();
    this._stageDesired = new THREE.Vector3();
    this._stageLookTarget = new THREE.Vector3();

    this.stripeTexture = makeStripeTexture();
    this.groundTexture = makeGroundTexture();
    this.skyCache = new Map();

    this.hemi = new THREE.HemisphereLight(0xffffff, 0xb8e9b8, 0.75);
    this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xfff2d0, 1.35);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    this.sun.shadow.normalBias = 1.6;
    this.sun.shadow.camera.near = 50;
    this.sun.shadow.camera.far = 5000;
    this.scene.add(this.sun);
    this.scene.add(this.sun.target);
    // Candy-pink fill from the opposite side for rounder forms.
    this.fill = new THREE.DirectionalLight(0xffd9e8, 0.35);
    this.scene.add(this.fill);
    this.scene.add(this.fill.target);

    this.ground = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshStandardMaterial({
        color: '#b8e9b8', roughness: 0.95, map: this.groundTexture,
      }),
    );
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.receiveShadow = true;
    this.scene.add(this.ground);

    this.rails = [];
    const railMat = new THREE.MeshStandardMaterial({ color: '#ffb3c1', roughness: 0.5 });
    for (let i = 0; i < 4; i++) {
      // Unit box: _layoutRails scales it into place each frame.
      const rail = new THREE.Mesh(new THREE.BoxGeometry(1, 1, 1), railMat);
      rail.castShadow = true;
      rail.receiveShadow = true;
      this.scene.add(rail);
      this.rails.push(rail);
    }
    this.railMat = railMat;

    this.snakes = new Map();      // Snake -> SnakeMesh

    // Food: berry body + leaf cap, squash-stretched for a candy look.
    this.foodPool = [];
    for (let i = 0; i < 40; i++) {
      const group = new THREE.Group();
      const body = new THREE.Mesh(
        new THREE.SphereGeometry(1, 18, 14),
        new THREE.MeshStandardMaterial({
          color: '#ff6b81', roughness: 0.26, metalness: 0.04,
          emissive: '#ff6b81', emissiveIntensity: 0.3,
        }),
      );
      body.scale.set(1, 0.92, 1);
      body.castShadow = true;
      group.add(body);
      const leaf = new THREE.Mesh(
        new THREE.ConeGeometry(0.34, 0.5, 8),
        new THREE.MeshStandardMaterial({ color: '#5fbf6a', roughness: 0.6 }),
      );
      leaf.position.y = 0.95;
      leaf.castShadow = true;
      group.add(leaf);
      group.visible = false;
      group.userData.body = body;
      this.scene.add(group);
      this.foodPool.push(group);
    }

    this.pickupPool = [];
    for (let i = 0; i < 24; i++) {
      const mesh = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1, 1),
        new THREE.MeshStandardMaterial({
          color: '#ffd36e', roughness: 0.32, emissive: '#ffd36e', emissiveIntensity: 0.4,
        }),
      );
      mesh.castShadow = true;
      mesh.visible = false;
      this.scene.add(mesh);
      this.pickupPool.push(mesh);
    }
    this.hazardPool = [];
    for (let i = 0; i < 16; i++) {
      const mesh = new THREE.Mesh(
        new THREE.CylinderGeometry(1, 1, 1, 18),
        new THREE.MeshStandardMaterial({
          color: '#8be4ff', transparent: true, opacity: 0.24, depthWrite: false,
          roughness: 0.4, emissive: '#4fb7d9', emissiveIntensity: 0.15, side: THREE.DoubleSide,
        }),
      );
      mesh.visible = false;
      this.scene.add(mesh);
      this.hazardPool.push(mesh);
    }
    this.boss = new THREE.Mesh(
      new THREE.SphereGeometry(1, 24, 18),
      new THREE.MeshStandardMaterial({
        color: '#7d4bbd', roughness: 0.45, emissive: '#7d4bbd', emissiveIntensity: 0.3,
      }),
    );
    this.boss.castShadow = true;
    this.boss.visible = false;
    this.scene.add(this.boss);

    // --- stage 4 feedback layers ---
    this.sparks = new Sparks(this.scene);
    this.ghosts = [];          // dying snakes fading out
    this.shieldBubble = new THREE.Mesh(
      new THREE.SphereGeometry(1, 20, 14),
      new THREE.MeshStandardMaterial({
        color: '#8be4ff', emissive: '#8be4ff', emissiveIntensity: 0.35,
        transparent: true, opacity: 0.18, depthWrite: false, roughness: 0.2,
      }),
    );
    this.shieldBubble.visible = false;
    this.scene.add(this.shieldBubble);
    this.growthRing = new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.09, 6, 40),
      new THREE.MeshBasicMaterial({
        color: '#fff8b9', transparent: true, opacity: 0.9, depthWrite: false,
      }),
    );
    this.growthRing.rotation.x = -Math.PI / 2;
    this.growthRing.visible = false;
    this.scene.add(this.growthRing);
    this.evoRing = new THREE.Mesh(
      new THREE.TorusGeometry(1, 0.12, 8, 44),
      new THREE.MeshBasicMaterial({
        color: '#ffd23e', transparent: true, opacity: 0.85, depthWrite: false,
      }),
    );
    this.evoRing.rotation.x = -Math.PI / 2;
    this.evoRing.visible = false;
    this.scene.add(this.evoRing);

    this._lastT = 0;
    this._lastScore = -1;
    this._lastBossHp = null;
    this._lastBossAlive = false;
    this._lastBossPos = new THREE.Vector3();

    this._target = new THREE.Vector3();
    this._size = { w: 0, h: 0, dpr: 0 };
    this._skyRegion = null;
    this.lastState = null;
  }

  _restore2dCanvas() {
    if (this._2dCanvas) {
      this._2dCanvas.style.visibility = this._2dVisibility;
      this._2dCanvas.style.opacity = this._2dOpacity;
    }
    this._2dCanvas = null;
    this._2dVisibility = '';
    this._2dOpacity = '';
  }

  _syncCanvasLayers(game, immersive) {
    const next = game.canvas;
    if (this._2dCanvas !== next) {
      this._restore2dCanvas();
      if (next) {
        this._2dCanvas = next;
        this._2dVisibility = next.style.visibility;
        this._2dOpacity = next.style.opacity;
      }
    }
    if (!this._2dCanvas) return;
    const stageImmersive = !!(game.activeStage && !game.online);
    if (immersive && !stageImmersive) {
      // Ordinary Adventure keeps the input canvas focusable but transparent.
      // This preserves mouse/touch tracking and modal focus restoration.
      this._2dCanvas.style.visibility = this._2dVisibility;
      this._2dCanvas.style.opacity = '0';
    } else {
      // Stages retain the cheaper fully hidden 2D composite.
      this._2dCanvas.style.visibility = immersive ? 'hidden' : this._2dVisibility;
      this._2dCanvas.style.opacity = this._2dOpacity;
    }
  }

  _syncSize(game) {
    const stage = game.activeStage && !game.online;
    const dpr = stage
      ? Math.min(1, window.devicePixelRatio || 1) * this._stageQuality * (game.lowQuality ? 0.8 : 1)
      : Math.min(game.lowQuality ? 1 : 2, window.devicePixelRatio || 1);
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    if (this._size.w === w && this._size.h === h && this._size.dpr === dpr) return;
    this._size = { w, h, dpr };
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();
  }

  _adventureEnvironment(game) {
    const options = game.runOptions || {};
    if (!options.adventure3d || game.online || options.online || game.challenge || game.atlasRun ||
        game.activeStage || !game.region) return null;
    const region = game.region;
    const zone = game.activeZone;
    const zoneId = zone && (zone.id || zone.key);
    const map = typeof game._conceptMap === 'function' ? game._conceptMap() : null;
    const chapters = {
      meadow: 'MEADOW', 'neon-city': 'CANDY GARDEN', desert: 'OCEAN',
      factory: 'JUNGLE', abyss: 'SKY',
    };
    const regionOrder = ['meadow', 'neon-city', 'desert', 'factory', 'abyss'];
    return {
      id: `adventure-${region.id}${zoneId ? `-${zoneId}` : ''}`,
      number: Math.max(1, regionOrder.indexOf(region.id) + 1),
      name: region.name,
      chapter: chapters[region.id] || 'MEADOW',
      regionId: region.id,
      zoneId: zoneId || null,
      mapNumber: map && map.number,
      adventure: true,
    };
  }

  _environmentFor(game) {
    // Open World owns a real scene graph. Never substitute the old painted
    // stage environment for it, even when the ordinary adventure flag is on.
    if (game.openWorld) return null;
    if (game.activeStage && !game.online) return game.activeStage;
    return this._adventureEnvironment(game);
  }

  _syncOpenWorld(game) {
    this._currentEnvironment = null;
    this._openWorldActive = true;
    if (this.stageEnvironment.stageId) this.stageEnvironment.clear();
    this._environmentId = null;
    this._stageCameraInit = false;
    this.renderer.shadowMap.enabled = true;
    this.sun.castShadow = true;
    this.ground.visible = true;
    for (const rail of this.rails) rail.visible = true;
    const size = (game.world && game.world.size) || 4200;
    const region = game.region || { id: 'meadow', base: '#b8e9b8', line: '#ffb3c1' };
    const span = game.view || 1200;
    const target = this._target.set(game.cam.x, 0, game.cam.y);
    if (this._skyRegion !== region.id) {
      this._skyRegion = region.id;
      let sky = this.skyCache.get(region.id);
      if (!sky) { sky = makeSkyTexture(region); this.skyCache.set(region.id, sky); }
      this.scene.background = sky;
      if (!this.scene.fog) this.scene.fog = new THREE.Fog(region.base, span * 1.4, span * 3.2);
      else this.scene.fog.color.set(region.base);
    }
    if (this.scene.fog) {
      this.scene.fog.color.set(region.base);
      this.scene.fog.near = span * 1.4;
      this.scene.fog.far = span * 3.2;
    }
    if (this.ground.userData.size !== size) {
      this.ground.userData.size = size;
      this.ground.geometry.dispose();
      this.ground.geometry = new THREE.PlaneGeometry(size, size);
      this.ground.position.set(size / 2, 0, size / 2);
    }
    this.ground.material.color.set(region.base);
    this.railMat.color.set(region.line || '#ffb3c1');
    this._layoutRails(size);
    const aspect = this.camera.aspect || 1;
    const portraitZoom = aspect < 1 ? Math.min(1.9, 1 / Math.max(0.45, aspect)) : 1;
    const height = span * 0.62 * portraitZoom;
    const distance = span * 0.52 * portraitZoom;
    const desired = this._stageDesired.set(target.x, height, target.z + distance);
    const look = this._stageLookTarget.set(target.x, 0, target.z);
    if (!this._openWorldCameraInit) {
      this.camera.position.copy(desired);
      this._stageLook.copy(look);
      this._openWorldCameraInit = true;
    } else {
      const ease = 1 - Math.exp(-0.016 * 5);
      this.camera.position.lerp(desired, ease);
      this._stageLook.lerp(look, ease);
    }
    this.camera.lookAt(this._stageLook);
    this.camera.far = size * 2.5;
    this.camera.updateProjectionMatrix();
    const shadowHalf = Math.max(500, span * 0.6);
    const sc = this.sun.shadow.camera;
    if (sc.left !== -shadowHalf) {
      sc.left = -shadowHalf; sc.right = shadowHalf; sc.top = shadowHalf; sc.bottom = -shadowHalf;
      sc.updateProjectionMatrix();
    }
    this.sun.position.set(target.x + span * 0.35, span * 0.9, target.z + span * 0.25);
    this.sun.target.position.copy(target);
    this.fill.position.set(target.x - span * 0.4, span * 0.35, target.z - span * 0.3);
    this.fill.target.position.copy(target);
    if (!this.openWorldScene) this.openWorldScene = new OpenWorldScene(this.scene, this.renderer);
    this.openWorldScene.sync(game);
    this._syncSnakes(game);
    this._syncFoods(game);
    this._syncPickups(game);
    this._syncBoss(game);
  }

  _syncStageScene(game, environment) {
    const size = (game.world && game.world.size) || 2100;
    const span = game.view || 1200;
    const t = this._target.set(game.cam.x, 0, game.cam.y);
    this._skyRegion = null;
    this.renderer.shadowMap.enabled = false;
    this.sun.castShadow = false;
    this.ground.visible = false;
    for (const rail of this.rails) rail.visible = false;
    const image = environment.adventure
      ? (window.Sprites && environment.mapNumber && Sprites.img(`concept-map-${environment.mapNumber}`))
      : (window.StageCatalog && window.StageCatalog.image(environment));
    this.stageEnvironment.setStage(environment, image, size);
    if (this._environmentId !== environment.id) {
      this._environmentId = environment.id;
      this._stageCameraInit = false;
    }

    const shadowHalf = Math.max(500, span * 0.6);
    const sc = this.sun.shadow.camera;
    if (sc.left !== -shadowHalf) {
      sc.left = -shadowHalf; sc.right = shadowHalf; sc.top = shadowHalf; sc.bottom = -shadowHalf;
      sc.updateProjectionMatrix();
    }
    this.sun.position.set(t.x + span * 0.35, span * 0.9, t.z + span * 0.25);
    this.sun.target.position.copy(t);
    this.fill.position.set(t.x - span * 0.4, span * 0.35, t.z - span * 0.3);
    this.fill.target.position.copy(t);
    this.camera.far = size * 3;
    this.camera.updateProjectionMatrix();

    if (!this._stageCameraInit && game.player) {
      const aspect = this.camera.aspect || 1;
      const distance = span * 0.52 * (aspect < 1 ? 1.15 : 1);
      this.camera.position.set(game.player.x, span * 0.27, game.player.y + distance);
      this._stageLook.set(game.player.x, 0, game.player.y - span * 0.18);
      this.camera.lookAt(this._stageLook);
      this._stageCameraInit = true;
    }
  }

  _syncStageCamera(game, dt) {
    const player = game.player;
    if (!player) return;
    const span = game.view || 1200;
    const aspect = this.camera.aspect || 1;
    const distance = span * 0.52 * (aspect < 1 ? 1.15 : 1);
    this._stageDesired.set(player.x, span * 0.27, player.y + distance);
    this._stageLookTarget.set(player.x, 0, player.y - span * 0.18);
    const ease = 1 - Math.exp(-Math.max(0.001, dt) * 5);
    this.camera.position.lerp(this._stageDesired, ease);
    this._stageLook.lerp(this._stageLookTarget, ease);
    this.camera.lookAt(this._stageLook);
    const targetFov = player.boosting && player.alive ? 56 : 50;
    if (Math.abs(this.camera.fov - targetFov) > 0.05) {
      this.camera.fov += (targetFov - this.camera.fov) * Math.min(1, dt * 7);
      this.camera.updateProjectionMatrix();
    }
  }

  _syncScene(game, environment = this._environmentFor(game)) {
    if (game.openWorld) {
      this._syncOpenWorld(game);
      return;
    }
    this._openWorldActive = false;
    this._openWorldCameraInit = false;
    if (this.openWorldScene) {
      // A renderer can be reused when the player leaves Open World for an
      // ordinary run. Never leave Candy Meadow's geometry in that scene.
      this.openWorldScene.dispose();
      this.openWorldScene = null;
    }
    this._currentEnvironment = environment;
    if (environment) {
      this._syncStageScene(game, environment);
      this._syncSnakes(game);
      this._syncFoods(game);
      this._syncPickups(game);
      this._syncBoss(game);
      return;
    }
    if (this.stageEnvironment.stageId) this.stageEnvironment.clear();
    this._environmentId = null;
    this._stageCameraInit = false;
    this.renderer.shadowMap.enabled = true;
    this.sun.castShadow = true;
    this.ground.visible = true;
    for (const rail of this.rails) rail.visible = true;
    const size = (game.world && game.world.size) || 2100;
    const region = game.region || { id: 'meadow', base: '#b8e9b8', line: '#d6f4c7' };
    const span = game.view || 1200;
    const t = this._target.set(game.cam.x, 0, game.cam.y);

    // Gradient sky tinted by the region (cached per region id).
    if (this._skyRegion !== region.id) {
      this._skyRegion = region.id;
      let sky = this.skyCache.get(region.id);
      if (!sky) {
        sky = makeSkyTexture(region);
        this.skyCache.set(region.id, sky);
      }
      this.scene.background = sky;
      if (!this.scene.fog) this.scene.fog = new THREE.Fog(region.base, span * 1.4, span * 3.2);
      else this.scene.fog.color.set(region.base);
    } else if (this.scene.fog) {
      this.scene.fog.color.set(region.base);
      this.scene.fog.near = span * 1.4;
      this.scene.fog.far = span * 3.2;
    }

    // Ground spans the world; rails hug its edges.
    if (this.ground.userData.size !== size) {
      this.ground.userData.size = size;
      this.ground.geometry.dispose();
      this.ground.geometry = new THREE.PlaneGeometry(size, size);
      this.ground.position.set(size / 2, 0, size / 2);
    }
    this.ground.material.color.set(region.base);
    this.railMat.color.set(region.line || '#ffb3c1');
    this._layoutRails(size);

    // Camera: the 2D view width maps to a matching 3D framing.
    const camY = span * 0.62;
    const camZ = span * 0.52;
    this.camera.position.set(t.x, camY, t.z + camZ);
    this.camera.lookAt(t.x, 0, t.z);
    this.camera.far = size * 2.5;
    this.camera.updateProjectionMatrix();

    // Sun tracks the target with a shadow box matched to the view span.
    const shadowHalf = Math.max(500, span * 0.6);
    const sc = this.sun.shadow.camera;
    if (sc.left !== -shadowHalf) {
      sc.left = -shadowHalf;
      sc.right = shadowHalf;
      sc.top = shadowHalf;
      sc.bottom = -shadowHalf;
      sc.updateProjectionMatrix();
    }
    this.sun.position.set(t.x + span * 0.35, span * 0.9, t.z + span * 0.25);
    this.sun.target.position.copy(t);
    this.fill.position.set(t.x - span * 0.4, span * 0.35, t.z - span * 0.3);
    this.fill.target.position.copy(t);

    this._syncSnakes(game);
    this._syncFoods(game);
    this._syncPickups(game);
    this._syncBoss(game);
  }

  _layoutRails(size) {
    const half = size / 2;
    const t = 30;
    const long = size + t * 2;
    // rails[i]:0 north (z=0), 1 south (z=size), 2 west (x=0), 3 east (x=size)
    const conf = [
      [half, -t / 2, long, t],
      [half, size + t / 2, long, t],
      [-t / 2, half, t, long],
      [size + t / 2, half, t, long],
    ];
    for (let i = 0; i < 4; i++) {
      const [x, z, w, d] = conf[i];
      const rail = this.rails[i];
      rail.position.set(x, 30, z);
      rail.scale.set(w, 60, d);
    }
  }

  _syncSnakes(game) {
    const live = new Set();
    const immersive = !!this._currentEnvironment;
    const cullDistance = (game.view || 1200) * 1.35;
    for (const snake of game.snakes || []) {
      if (!snake.alive) continue;
      live.add(snake);
      const near = !immersive || snake.isPlayer ||
        Math.hypot(snake.x - game.cam.x, snake.y - game.cam.y) < cullDistance;
      let mesh = this.snakes.get(snake);
      if (!near) {
        if (mesh) { mesh.mesh.visible = false; mesh.head.visible = false; }
        continue;
      }
      if (!mesh) {
        mesh = new SnakeMesh(this.scene, this.stripeTexture);
        this.snakes.set(snake, mesh);
      }
      mesh.update(snake);
    }
    for (const [snake, mesh] of this.snakes) {
      if (!live.has(snake)) {
        // Death dissolve: keep the mesh as a fading ghost instead of a pop.
        this.snakes.delete(snake);
        mesh.setFade(1);
        this.ghosts.push({ mesh, alpha: 1 });
        this.sparks.burst(
          new THREE.Vector3(snake.x, snake.radius || 13, snake.y),
          '#7d4bbd', 8, 120, 0.5, 7,
        );
      }
    }
  }

  _updateGhosts(dt) {
    for (let i = this.ghosts.length - 1; i >= 0; i--) {
      const ghost = this.ghosts[i];
      ghost.alpha -= dt * 2.2;
      if (ghost.alpha <= 0) {
        ghost.mesh.dispose(this.scene);
        this.ghosts.splice(i, 1);
        continue;
      }
      ghost.mesh.setFade(ghost.alpha);
      ghost.mesh.mesh.position.y -= 46 * dt;
      ghost.mesh.head.position.y -= 46 * dt;
    }
  }

  /* Stage 4 gameplay feedback: shields, growth, evolution, combat pops. */
  _syncFx(game, dt) {
    const player = game.player;
    const adv = game.adventure;

    // Shield bubble: gene charges or the Bubble Shield / Evolution Star.
    const shielded = !!player && player.alive && !!(
      (player.up && player.up.shield > 0) ||
      (adv && (adv.has('shield') || adv.has('evolution'))));
    this.shieldBubble.visible = shielded;
    if (shielded && player.trail && player.trail[0]) {
      const h = player.trail[0];
      this.shieldBubble.position.set(h.x, player.radius, h.y);
      const k = 1 + Math.sin(performance.now() / 240) * 0.05;
      this.shieldBubble.scale.setScalar(player.radius * 2.4 * k);
    }

    // Growth ring: brief expanding arc on eat (mirrors the 2D effect).
    const pulse = player && player.growthPulse > 0 ? player.growthPulse : 0;
    this.growthRing.visible = pulse > 0;
    if (pulse > 0 && player.trail && player.trail[0]) {
      const h = player.trail[0];
      this.growthRing.position.set(h.x, 8, h.y);
      this.growthRing.scale.setScalar(player.radius * (2.3 + (0.7 - pulse)));
      this.growthRing.material.opacity = Math.min(1, pulse * 1.4);
    }

    // Evolution Star aura: rotating gold ring under the player.
    const evolving = !!adv && adv.has('evolution') && !!player && player.alive;
    this.evoRing.visible = evolving;
    if (evolving && player.trail && player.trail[0]) {
      const h = player.trail[0];
      this.evoRing.position.set(h.x, 6, h.y);
      this.evoRing.scale.setScalar(player.radius * 3.1);
      this.evoRing.rotation.z += dt * 3;
    }

    // --- combat / pickup triggers ---
    const head = player && player.trail && player.trail[0]
      ? new THREE.Vector3(player.trail[0].x, player.radius, player.trail[0].y)
      : null;
    const score = player ? player.score : 0;
    if (this._lastScore >= 0 && score > this._lastScore && head) {
      this.sparks.burst(head, '#ffd36e', 8, 130);
    }
    this._lastScore = score;

    if (player && player.boosting && player.alive && head && this.frames % 3 === 0) {
      this.sparks.burst(head, '#ffb347', 1, 45, 0.2, 5);
    }

    const boss = game.boss;
    if (boss && boss.alive) {
      const bp = new THREE.Vector3(boss.x, (boss.radius || 120) * 0.9, boss.y);
      if (this._lastBossHp != null && boss.hp < this._lastBossHp) {
        this.sparks.burst(bp, '#ff5a4f', 10, 190, 0.5, 9);
        this.boss.material.emissiveIntensity = 1.4; // hit flash
      }
      this._lastBossHp = boss.hp;
      this._lastBossPos.copy(bp);
      this._lastBossAlive = true;
    } else {
      if (this._lastBossAlive) {
        // Boss finish: golden reward burst where it fell.
        this.sparks.burst(this._lastBossPos, '#ffd23e', 22, 240, 0.8, 11);
        this.sparks.burst(this._lastBossPos, '#ff5a4f', 14, 200, 0.6, 9);
      }
      this._lastBossHp = null;
      this._lastBossAlive = false;
    }
    if (this.boss.material.emissiveIntensity > 0.3) {
      this.boss.material.emissiveIntensity =
        Math.max(0.3, this.boss.material.emissiveIntensity - dt * 4);
    }
  }

  _syncFoods(game) {
    const foods = game.foods || [];
    // The open world is much larger than the old stage view. Show the nearest
    // edible food rather than only the first forty random world spawns.
    const orderedFoods = game.openWorld
      ? foods.slice().sort((a, b) =>
        Math.hypot(a.x - game.cam.x, a.y - game.cam.y) - Math.hypot(b.x - game.cam.x, b.y - game.cam.y))
        .slice(0, this.foodPool.length)
      : foods;
    const now = performance.now() / 1000;
    const immersive = !!this._currentEnvironment;
    const cullDistance = (game.view || 1200) * 1.35;
    for (let i = 0; i < this.foodPool.length; i++) {
      const group = this.foodPool[i];
      const food = orderedFoods[i];
      if (!food) { group.visible = false; continue; }
      if (immersive && Math.hypot(food.x - game.cam.x, food.y - game.cam.y) > cullDistance) {
        group.visible = false; continue;
      }
      group.visible = true;
      const r = food.r || 14;
      const bounce = Math.abs(Math.sin(now * 3 + (food.phase || 0))) * r * 0.35;
      group.position.set(food.x, r + bounce, food.y);
      group.scale.setScalar(r);
      group.rotation.y = now * 1.4 + (food.phase || 0);
      const color = FOOD_COLORS[(food.glow || 0) % FOOD_COLORS.length];
      const body = group.userData.body;
      if (body.userData.color !== color) {
        body.userData.color = color;
        body.material.color.set(color);
        body.material.emissive.set(color);
      }
    }
  }

  _syncPickups(game) {
    const adventure = game.adventure;
    const items = (adventure && adventure.items) || [];
    const hazards = (adventure && adventure.hazards) || [];
    const now = performance.now() / 1000;
    for (let i = 0; i < this.pickupPool.length; i++) {
      const mesh = this.pickupPool[i];
      const item = items[i];
      if (!item) { mesh.visible = false; continue; }
      mesh.visible = true;
      const def = typeof AdventureItem === 'function' ? AdventureItem(item.id) : null;
      const color = (def && def.color) || '#ffd36e';
      if (mesh.userData.color !== color) {
        mesh.userData.color = color;
        mesh.material.color.set(color);
        mesh.material.emissive.set(color);
      }
      const lift = 26 + Math.sin(now * 4 + (item.x || 0)) * 6;
      mesh.position.set(item.x, lift, item.y);
      mesh.scale.setScalar(22);
      mesh.rotation.y = now * 2;
    }
    for (let i = 0; i < this.hazardPool.length; i++) {
      const mesh = this.hazardPool[i];
      const hazard = hazards[i];
      if (!hazard) { mesh.visible = false; continue; }
      mesh.visible = true;
      const r = hazard.r || 40;
      mesh.position.set(hazard.x, 3, hazard.y);
      mesh.scale.set(r, 6, r);
    }
  }

  _syncBoss(game) {
    const boss = game.boss;
    if (!boss || !boss.alive) { this.boss.visible = false; return; }
    this.boss.visible = true;
    const r = boss.radius || boss.r || 120;
    this.boss.position.set(boss.x, r * 0.9, boss.y);
    this.boss.scale.setScalar(r);
    this.boss.rotation.y += 0.01;
  }

  /* Returns true when this layer painted the frame (skip the 2D draw). */
  render(game) {
    if (!this.renderer || !game || !game.cam) return false;
    try {
      const now = performance.now();
      const dt = Math.min(0.1, (now - (this._lastT || now)) / 1000) || 0.016;
      this._lastT = now;
      if (game.candyMeadowRun) {
        this._syncCanvasLayers(game, true);
        this._syncSize(game);
        // The older Open World scene lives in Renderer3D's scene, while the
        // rebuilt adventure owns its own scene. Release the inactive one so
        // repeated mode switches do not retain a second world graph.
        if (this.openWorldScene) {
          this.openWorldScene.dispose();
          this.openWorldScene = null;
        }
        this._openWorldActive = false;
        this._openWorldCameraInit = false;
        if (!this.candyMeadowRenderer) this.candyMeadowRenderer = new CandyMeadowRenderer(this.renderer, game);
        this.candyMeadowRenderer.render(game, dt);
        this.frames++;
        this.lastState = {
          frames: this.frames, snakes: 1, headX: game.player ? game.player.x : null,
          headY: game.player ? game.player.y : null, stageId: null,
          openWorld: true, immersive: true, candyMeadow3d: true,
          ...this.candyMeadowRenderer.stats(),
        };
        return true;
      }
      if (this.candyMeadowRenderer) {
        this.candyMeadowRenderer.dispose();
        this.candyMeadowRenderer = null;
      }
      const environment = this._environmentFor(game);
      const immersive = !!environment || !!game.openWorld;
      this._syncCanvasLayers(game, immersive);
      if (immersive) {
        this._stageSlowFrames = this.frames > 12 && dt > 0.045 ? this._stageSlowFrames + 1 : 0;
        if (this._stageSlowFrames >= 2 && this._stageQuality > 0.6) this._stageQuality = 0.6;
      } else {
        this._stageQuality = 1;
        this._stageSlowFrames = 0;
      }
      this._syncSize(game);
      this._syncScene(game, environment);
      if (environment) {
        this._syncStageCamera(game, dt);
        this.stageEnvironment.update(game, dt);
      }
      this._syncFx(game, dt);
      this.sparks.update(dt);
      this._updateGhosts(dt);
      this.renderer.render(this.scene, this.camera);
      this.frames++;
      const player = game.player;
      this.lastState = {
        frames: this.frames,
        snakes: this.snakes.size,
        headX: player ? player.x : null,
        headY: player ? player.y : null,
        stageId: environment ? environment.id : null,
        openWorld: !!game.openWorld,
        immersive: !!game.openWorld || !!(environment && this.stageEnvironment.group),
        environmentObjects: (this.stageEnvironment.group ? this.stageEnvironment.group.children.length : 0) +
          (this.openWorldScene ? this.openWorldScene.stats().objects : 0),
      };
      return true;
    } catch (error) {
      console.warn('3D renderer disabled after an error; keeping the 2D view.', error);
      this.dispose();
      return false;
    }
  }

  dispose() {
    this._restore2dCanvas();
    if (this.candyMeadowRenderer) {
      this.candyMeadowRenderer.dispose();
      this.candyMeadowRenderer = null;
    }
    if (this.openWorldScene) {
      this.openWorldScene.dispose();
      this.openWorldScene = null;
    }
    this._openWorldActive = false;
    this._openWorldCameraInit = false;
    for (const [, mesh] of this.snakes) mesh.dispose(this.scene);
    this.snakes.clear();
    for (const ghost of this.ghosts) ghost.mesh.dispose(this.scene);
    this.ghosts.length = 0;
    this.sparks.dispose(this.scene);
    for (const mesh of [this.shieldBubble, this.growthRing, this.evoRing]) {
      this.scene.remove(mesh);
      mesh.geometry.dispose();
      mesh.material.dispose();
    }
    const disposeAll = (list) => {
      for (const mesh of list) {
        if (mesh.geometry) mesh.geometry.dispose();
        if (mesh.material) mesh.material.dispose();
        if (mesh.children) {
          for (const child of mesh.children) {
            if (child.geometry) child.geometry.dispose();
            if (child.material) child.material.dispose();
          }
        }
      }
    };
    disposeAll(this.foodPool);
    disposeAll(this.pickupPool);
    disposeAll(this.hazardPool);
    this.boss.geometry.dispose();
    this.boss.material.dispose();
    this.ground.geometry.dispose();
    this.ground.material.dispose();
    for (const rail of this.rails) rail.geometry.dispose();
    this.railMat.dispose();
    this.stripeTexture.dispose();
    this.groundTexture.dispose();
    for (const tex of this.skyCache.values()) tex.dispose();
    this.skyCache.clear();
    if (this.stageEnvironment) this.stageEnvironment.dispose();
    this.renderer.dispose();
    if (this.renderer.forceContextLoss) this.renderer.forceContextLoss();
    this.renderer = null;
  }
}

/* Stage 5: the home lobby turntable — a small three-dimensional stage
   where the equipped skin parades on a candy platform while the camera
   slowly orbits. Static under performance mode / reduced motion; any
   construction failure throws so the UI can fall back to the mascot. */
class Lobby3D {
  constructor(canvas) {
    if (!canvas) throw new Error('Lobby3D: lobby canvas missing');
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.05;
    this.scene = new THREE.Scene();
    this.scene.background = makeSkyTexture({ base: '#bfe4ff' });
    this.camera = new THREE.PerspectiveCamera(45, 1, 1, 4000);

    this.hemi = new THREE.HemisphereLight(0xffffff, 0xcfeacb, 0.85);
    this.scene.add(this.hemi);
    this.key = new THREE.DirectionalLight(0xfff2d0, 1.4);
    this.key.castShadow = true;
    this.key.shadow.mapSize.set(1024, 1024);
    this.key.shadow.normalBias = 1.4;
    this.key.shadow.camera.near = 50;
    this.key.shadow.camera.far = 1200;
    this.key.shadow.camera.left = -230;
    this.key.shadow.camera.right = 230;
    this.key.shadow.camera.top = 230;
    this.key.shadow.camera.bottom = -230;
    this.scene.add(this.key);
    this.scene.add(this.key.target);

    // Cream turntable platform (top surface at y = 0) with a pink rim.
    this.platform = new THREE.Mesh(
      new THREE.CylinderGeometry(150, 165, 26, 48),
      new THREE.MeshStandardMaterial({ color: '#fff1da', roughness: 0.8 }),
    );
    this.platform.position.y = -13;
    this.platform.receiveShadow = true;
    this.scene.add(this.platform);
    this.rim = new THREE.Mesh(
      new THREE.TorusGeometry(150, 7, 12, 64),
      new THREE.MeshStandardMaterial({ color: '#ffb3c1', roughness: 0.45 }),
    );
    this.rim.rotation.x = Math.PI / 2;
    this.rim.position.y = -2;
    this.scene.add(this.rim);

    this.stripeTexture = makeStripeTexture();
    this.snake = new SnakeMesh(this.scene, this.stripeTexture);
    this.trail = [];
    this.pathRadius = 92;
    this.paradeAngle = 0;
    this.camAngle = 0.6;
    this.frames = 0;
    this._last = 0;
    this._resize();
  }

  /* Rebuild the parade circle: head first, body trailing behind it. */
  _updateTrail() {
    this.trail.length = 0;
    const step = 9 / this.pathRadius; // mirrors the in-game point spacing.
    for (let i = 0; i < 40; i++) {
      const a = this.paradeAngle + i * step;
      this.trail.push({ x: Math.cos(a) * this.pathRadius, y: Math.sin(a) * this.pathRadius });
    }
  }

  _resize() {
    const w = this.canvas.clientWidth || 480;
    const h = this.canvas.clientHeight || 360;
    if (w < 2 || h < 2) return;
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    this.camera.updateProjectionMatrix();
  }

  render(save) {
    const now = performance.now();
    const dt = this._last ? Math.min((now - this._last) / 1000, 0.1) : 0;
    this._last = now;
    const motionless = !!(save && save.perf) ||
      !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (!motionless && dt > 0) {
      this.paradeAngle -= dt * 0.5;
      this.camAngle += dt * 0.35;
    }
    this._resize();

    const defs = (window.Sprites && window.Sprites.skinDefs) || [];
    const def = defs.find((item) => item.id === (save && save.skin)) || defs[0];
    this._updateTrail();
    this.snake.update({
      trail: this.trail,
      alive: true,
      radius: 13,
      skin: def ? def.id : 'blue-snake',
      color: def ? def.hue : '#4fc9ff',
      growthPulse: 0,
    });

    this.camera.position.set(Math.cos(this.camAngle) * 360, 175, Math.sin(this.camAngle) * 360);
    this.camera.lookAt(0, 26, 0);
    this.renderer.render(this.scene, this.camera);
    this.frames++;
  }

  dispose() {
    this.snake.dispose(this.scene);
    this.stripeTexture.dispose();
    this.platform.geometry.dispose();
    this.platform.material.dispose();
    this.rim.geometry.dispose();
    this.rim.material.dispose();
    if (this.scene.background) this.scene.background.dispose();
    this.renderer.dispose();
    if (this.renderer.forceContextLoss) this.renderer.forceContextLoss();
    this.renderer = null;
  }
}

window.Renderer3D = Renderer3D;
window.Lobby3D = Lobby3D;
