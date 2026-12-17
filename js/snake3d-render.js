/* Stage 2: optional Three.js arena renderer.
   Consumes Game state (camera, snakes, foods, pickups, boss) and paints the
   #canvas3d overlay; the 2D canvas keeps ownership of input, screenshots and
   the default look. Enabled from Settings or ?render=3d, driven from
   Game._draw, disposed when the flag turns off. ES module: imports the
   vendored Three.js build and publishes window.Renderer3D for the classic
   scripts. */
import * as THREE from '../vendor/three/three.module.js';

const MAX_POINTS = 420;   // trail rings per snake (beyond this we subsample)
const RADIAL = 10;        // ring segments
const RING = RADIAL + 1;
const FOOD_COLORS = ['#ff6b81', '#ffd36e', '#b39ddb', '#8fd98f', '#f6bd57', '#6ec6ff'];

/* One snake: a tapered tube rebuilt from the trail plus a sphere head.
   Buffers are preallocated; each frame only updates counts and contents. */
class SnakeMesh {
  constructor(scene) {
    this.positions = new Float32Array(MAX_POINTS * RING * 3);
    this.normals = new Float32Array(MAX_POINTS * RING * 3);
    const indices = new Uint32Array((MAX_POINTS - 1) * RADIAL * 6);
    let k = 0;
    for (let i = 0; i < MAX_POINTS - 1; i++) {
      for (let j = 0; j < RADIAL; j++) {
        const a = i * RING + j;
        const b = a + RING;
        indices[k++] = a; indices[k++] = b; indices[k++] = a + 1;
        indices[k++] = b; indices[k++] = b + 1; indices[k++] = a + 1;
      }
    }
    this.geometry = new THREE.BufferGeometry();
    this.geometry.setAttribute('position', new THREE.BufferAttribute(this.positions, 3));
    this.geometry.setAttribute('normal', new THREE.BufferAttribute(this.normals, 3));
    this.geometry.setIndex(new THREE.BufferAttribute(indices, 1));
    this.geometry.setDrawRange(0, 0);
    this.material = new THREE.MeshStandardMaterial({
      color: '#4fc9ff', roughness: 0.45, metalness: 0.06,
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
    const eyeWhite = new THREE.MeshStandardMaterial({ color: '#ffffff', roughness: 0.25 });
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
    this._side = new THREE.Vector3();
    this._dir = new THREE.Vector3();
    this._center = new THREE.Vector3();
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
    let v = 0;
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
        v++;
      }
    }
    this.geometry.setDrawRange(0, (n - 1) * RADIAL * 6);
    this.geometry.attributes.position.needsUpdate = true;
    this.geometry.attributes.normal.needsUpdate = true;
    this.mesh.visible = true;
    this.material.color.set(snake.color || '#4fc9ff');

    const headP = trail[0];
    const ahead = trail[Math.min(stride, trail.length - 1)];
    this.head.visible = true;
    this.head.position.set(headP.x, r * 0.92, headP.y);
    this.head.rotation.y = Math.atan2(headP.x - ahead.x, headP.y - ahead.y);
    this.head.scale.setScalar(r);
  }

  dispose(scene) {
    scene.remove(this.mesh);
    scene.remove(this.head);
    this.geometry.dispose();
    this.material.dispose();
    this.skull.geometry.dispose();
    for (const child of this.head.children) {
      if (child.geometry) child.geometry.dispose();
      if (child.material) child.material.dispose();
    }
  }
}

class Renderer3D {
  constructor(canvas) {
    if (!canvas) throw new Error('Renderer3D: overlay canvas missing');
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.frames = 0;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(50, 1, 1, 8000);

    this.hemi = new THREE.HemisphereLight(0xffffff, 0xb8e9b8, 0.85);
    this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xfff2d0, 1.15);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    this.sun.shadow.camera.left = -900;
    this.sun.shadow.camera.right = 900;
    this.sun.shadow.camera.top = 900;
    this.sun.shadow.camera.bottom = -900;
    this.sun.shadow.camera.far = 4000;
    this.sun.shadow.bias = -0.0008;
    this.scene.add(this.sun);
    this.scene.add(this.sun.target);

    this.ground = new THREE.Mesh(
      new THREE.PlaneGeometry(1, 1),
      new THREE.MeshStandardMaterial({ color: '#b8e9b8', roughness: 0.95 }),
    );
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.receiveShadow = true;
    this.scene.add(this.ground);

    this.rails = [];
    const railMat = new THREE.MeshStandardMaterial({ color: '#ffb3c1', roughness: 0.55 });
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
    this.foodPool = [];
    for (let i = 0; i < 40; i++) {
      const mesh = new THREE.Mesh(
        new THREE.SphereGeometry(1, 16, 12),
        new THREE.MeshStandardMaterial({ color: '#ff6b81', roughness: 0.3, emissive: '#ff6b81', emissiveIntensity: 0.25 }),
      );
      mesh.castShadow = true;
      mesh.visible = false;
      this.scene.add(mesh);
      this.foodPool.push(mesh);
    }
    this.pickupPool = [];
    for (let i = 0; i < 24; i++) {
      const mesh = new THREE.Mesh(
        new THREE.IcosahedronGeometry(1, 1),
        new THREE.MeshStandardMaterial({ color: '#ffd36e', roughness: 0.4, emissive: '#ffd36e', emissiveIntensity: 0.3 }),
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
        new THREE.MeshStandardMaterial({ color: '#ff5a4f', roughness: 0.6, emissive: '#ff5a4f', emissiveIntensity: 0.2 }),
      );
      mesh.visible = false;
      this.scene.add(mesh);
      this.hazardPool.push(mesh);
    }
    this.boss = new THREE.Mesh(
      new THREE.SphereGeometry(1, 24, 18),
      new THREE.MeshStandardMaterial({ color: '#7d4bbd', roughness: 0.5, emissive: '#7d4bbd', emissiveIntensity: 0.25 }),
    );
    this.boss.castShadow = true;
    this.boss.visible = false;
    this.scene.add(this.boss);

    this._target = new THREE.Vector3();
    this._size = { w: 0, h: 0, dpr: 0 };
    this.lastState = null;
  }

  _syncSize(game) {
    const dpr = Math.min(game.lowQuality ? 1 : 2, window.devicePixelRatio || 1);
    const w = this.canvas.clientWidth || window.innerWidth;
    const h = this.canvas.clientHeight || window.innerHeight;
    if (this._size.w === w && this._size.h === h && this._size.dpr === dpr) return;
    this._size = { w, h, dpr };
    this.renderer.setPixelRatio(dpr);
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / Math.max(1, h);
    this.camera.updateProjectionMatrix();
  }

  _syncScene(game) {
    const size = (game.world && game.world.size) || 2100;
    const region = game.region || { base: '#b8e9b8', line: '#d6f4c7' };
    const span = game.view || 1200;
    const t = this._target.set(game.cam.x, 0, game.cam.y);

    this.scene.background = this.scene.background || new THREE.Color();
    this.scene.background.set(region.base);
    if (!this.scene.fog) this.scene.fog = new THREE.Fog(region.base, span * 1.4, span * 3.2);
    else this.scene.fog.color.set(region.base);

    // Ground spans the world; rails hug its edges.
    if (this.ground.userData.size !== size) {
      this.ground.userData.size = size;
      this.ground.geometry.dispose();
      this.ground.geometry = new THREE.PlaneGeometry(size, size);
      this.ground.position.set(size / 2, 0, size / 2);
    }
    this.ground.material.color.set(region.base);
    this.railMat.color.set(region.line || '#ffb3c1');
    if (this.scene.fog) {
      this.scene.fog.near = span * 1.4;
      this.scene.fog.far = span * 3.2;
    }
    this._layoutRails(size);

    // Camera: the 2D view width maps to a matching 3D framing.
    const camY = span * 0.62;
    const camZ = span * 0.52;
    this.camera.position.set(t.x, camY, t.z + camZ);
    this.camera.lookAt(t.x, 0, t.z);
    this.camera.far = size * 2.5;
    this.camera.updateProjectionMatrix();

    this.sun.position.set(t.x + span * 0.35, span * 0.9, t.z + span * 0.25);
    this.sun.target.position.copy(t);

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
    for (const snake of game.snakes || []) {
      if (!snake.alive) continue;
      live.add(snake);
      let mesh = this.snakes.get(snake);
      if (!mesh) {
        mesh = new SnakeMesh(this.scene);
        this.snakes.set(snake, mesh);
      }
      mesh.update(snake);
    }
    for (const [snake, mesh] of this.snakes) {
      if (!live.has(snake)) {
        mesh.dispose(this.scene);
        this.snakes.delete(snake);
      }
    }
  }

  _syncFoods(game) {
    const foods = game.foods || [];
    const now = performance.now() / 1000;
    for (let i = 0; i < this.foodPool.length; i++) {
      const mesh = this.foodPool[i];
      const food = foods[i];
      if (!food) { mesh.visible = false; continue; }
      mesh.visible = true;
      const bounce = Math.abs(Math.sin(now * 3 + (food.phase || 0))) * (food.r || 14) * 0.35;
      mesh.position.set(food.x, (food.r || 14) + bounce, food.y);
      mesh.scale.setScalar(food.r || 14);
      mesh.rotation.y = now * 1.4 + (food.phase || 0);
      const color = FOOD_COLORS[(food.glow || 0) % FOOD_COLORS.length];
      if (mesh.userData.color !== color) {
        mesh.userData.color = color;
        mesh.material.color.set(color);
        mesh.material.emissive.set(color);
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
      mesh.position.set(hazard.x, 24, hazard.y);
      mesh.scale.set(r, 48, r);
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
      this._syncSize(game);
      this._syncScene(game);
      this.renderer.render(this.scene, this.camera);
      this.frames++;
      const player = game.player;
      this.lastState = {
        frames: this.frames,
        snakes: this.snakes.size,
        headX: player ? player.x : null,
        headY: player ? player.y : null,
      };
      return true;
    } catch (error) {
      console.warn('3D renderer disabled after an error; keeping the 2D view.', error);
      this.dispose();
      return false;
    }
  }

  dispose() {
    for (const [, mesh] of this.snakes) mesh.dispose(this.scene);
    this.snakes.clear();
    const disposeAll = (list) => {
      for (const mesh of list) {
        mesh.geometry.dispose();
        mesh.material.dispose();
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
    this.renderer.dispose();
    if (this.renderer.forceContextLoss) this.renderer.forceContextLoss();
    this.renderer = null;
  }
}

window.Renderer3D = Renderer3D;
