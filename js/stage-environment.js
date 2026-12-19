/* Immersive 3D dioramas for the forty Solo stage paintings.
   The painting is a texture on a real, camera-moving terrain mesh. Low-poly
   hills, trees, crystals, clouds, water and landmarks supply parallax and
   depth; no stage is just a static screen image. */
import * as THREE from '../vendor/three/three.module.js';

const THEMES = {
  MEADOW: { sky: '#bfe8ff', fog: '#d8efcf', ground: '#79b85c', outer: '#a8d58a', hill: '#5c9e58', trunk: '#795238', leaf: '#4b9f58', leaf2: '#8bca62', rock: '#899776', accent: '#fff1a8', cloud: '#ffffff', water: '#55c9dc' },
  'CANDY GARDEN': { sky: '#f7c8e5', fog: '#f8d8e8', ground: '#e9a6c5', outer: '#f4c6d9', hill: '#c77fae', trunk: '#a66d83', leaf: '#ff8fbd', leaf2: '#c58be8', rock: '#f4b1d0', accent: '#fff0a6', cloud: '#fff4fb', water: '#8ed8ef' },
  OCEAN: { sky: '#8edcf2', fog: '#b9edf0', ground: '#55b8c5', outer: '#79d1d2', hill: '#318b9c', trunk: '#8a6658', leaf: '#f28c9f', leaf2: '#ffc46b', rock: '#4b9fb0', accent: '#c8fbff', cloud: '#efffff', water: '#168fbd' },
  DESERT: { sky: '#f8d49a', fog: '#f5dfb5', ground: '#d9ad62', outer: '#ebc77e', hill: '#bd8748', trunk: '#8c6340', leaf: '#7fa35b', leaf2: '#b5bd6a', rock: '#b77b48', accent: '#fff0b0', cloud: '#fff0d2', water: '#55c5d0' },
  UNDERGROUND: { sky: '#172d49', fog: '#29465b', ground: '#315b67', outer: '#24434f', hill: '#233e51', trunk: '#4d5260', leaf: '#4ca6a0', leaf2: '#7bd4c2', rock: '#6564a5', accent: '#8ff5ff', cloud: '#9bb9cf', water: '#287ea0' },
  SKY: { sky: '#b9ddff', fog: '#e4efff', ground: '#b9d9b0', outer: '#d5e8d1', hill: '#93b9a5', trunk: '#8b7565', leaf: '#80c69a', leaf2: '#d0e6b0', rock: '#9ba9bd', accent: '#fff4c2', cloud: '#ffffff', water: '#8bdcf0' },
  SPACE: { sky: '#080d29', fog: '#17183e', ground: '#30345c', outer: '#171b3c', hill: '#24264d', trunk: '#504d72', leaf: '#6556a0', leaf2: '#9b6bc2', rock: '#6b5b9b', accent: '#fff0a6', cloud: '#77619b', water: '#344f91' },
  WINTER: { sky: '#c4e5f5', fog: '#e5f3fa', ground: '#d9edf1', outer: '#edf7f8', hill: '#a9c9d5', trunk: '#6c716c', leaf: '#6e9f91', leaf2: '#f4ffff', rock: '#9db9c7', accent: '#b9f4ff', cloud: '#ffffff', water: '#77c6df' },
  JUNGLE: { sky: '#9edfd0', fog: '#c8edce', ground: '#4c9b68', outer: '#75b77b', hill: '#357b59', trunk: '#705039', leaf: '#2f8b58', leaf2: '#8bc65d', rock: '#6e8065', accent: '#f5e97c', cloud: '#effff2', water: '#3db9ad' },
};

function themeFor(stage) { return THEMES[stage && stage.chapter] || THEMES.MEADOW; }
function seeded(seed) {
  let value = (Number(seed) || 1) * 2654435761 >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let n = value;
    n = Math.imul(n ^ (n >>> 15), n | 1);
    n ^= n + Math.imul(n ^ (n >>> 7), n | 61);
    return ((n ^ (n >>> 14)) >>> 0) / 4294967296;
  };
}
function gradientTexture(theme) {
  const canvas = document.createElement('canvas');
  canvas.width = 16; canvas.height = 256;
  const ctx = canvas.getContext('2d');
  const gradient = ctx.createLinearGradient(0, 0, 0, 256);
  gradient.addColorStop(0, theme.sky);
  gradient.addColorStop(0.62, theme.fog);
  gradient.addColorStop(1, theme.fog);
  ctx.fillStyle = gradient; ctx.fillRect(0, 0, 16, 256);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  return texture;
}
function disposeTree(root) {
  const geometries = new Set(), materials = new Set(), textures = new Set();
  root.traverse((object) => {
    if (object.geometry) geometries.add(object.geometry);
    const list = Array.isArray(object.material) ? object.material : object.material ? [object.material] : [];
    for (const material of list) {
      materials.add(material);
      for (const key of ['map', 'alphaMap', 'emissiveMap', 'normalMap']) {
        if (material[key]) textures.add(material[key]);
      }
    }
  });
  for (const geometry of geometries) geometry.dispose();
  for (const material of materials) material.dispose();
  for (const texture of textures) texture.dispose();
}

/* A stage owns its scene graph. Rebuilding only happens when the selected
   stage changes, not on every frame. */
export class StageEnvironment {
  constructor(scene, renderer) {
    this.scene = scene;
    this.renderer = renderer;
    this.group = null;
    this.stage = null;
    this.stageId = null;
    this.size = 2100;
    this.time = 0;
    this.disposed = false;
    this._loading = null;
    this._imageFailed = false;
    this._background = null;
    this._ownsFog = false;
    this.dummy = new THREE.Object3D();
  }

  setStage(stage, image, size = 2100) {
    if (this.disposed) return;
    if (!stage) { this.clear(); return; }
    if (this.stageId !== stage.id || (this.group && size !== this.size)) {
      this.clear();
      this.stage = stage;
      this.stageId = stage.id;
      this.size = size;
      this._build(stage, size);
    }
    const img = image || (window.StageCatalog && window.StageCatalog.image(stage));
    if (img) this._setImage(img);
    else if (!stage.adventure) this._requestImage(stage);
  }

  _requestImage(stage) {
    if (this._imageFailed || this._loading === stage.id || !window.StageCatalog || !window.StageCatalog.load) return;
    this._loading = stage.id;
    window.StageCatalog.load(stage).then((img) => {
      if (this.disposed || this.stageId !== stage.id) return;
      this._loading = null;
      if (img) this._setImage(img);
      else this._imageFailed = true;
    }).catch(() => {
      if (this.stageId === stage.id) { this._loading = null; this._imageFailed = true; }
    });
  }

  _setImage(image) {
    if (!this.groundMaterial || this.mapTexture) return;
    const texture = new THREE.Texture(image);
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.wrapS = texture.wrapT = THREE.ClampToEdgeWrapping;
    texture.anisotropy = Math.min(8, this.renderer.capabilities.getMaxAnisotropy());
    texture.needsUpdate = true;
    this.mapTexture = texture;
    this.groundMaterial.map = texture;
    this.groundMaterial.color.set(0xffffff);
    this.groundMaterial.needsUpdate = true;
  }

  _build(stage, size) {
    const theme = this.theme = themeFor(stage);
    const random = seeded(stage.number * 97 + 11);
    const center = size / 2;
    this.group = new THREE.Group();
    this.group.name = `immersive-stage-${stage.number}`;
    this.scene.add(this.group);
    this._background = gradientTexture(theme);
    this.scene.background = this._background;
    this.scene.fog = new THREE.Fog(theme.fog, size * 1.05, size * 3.4);
    this._ownsFog = true;

    // The painting lives on a subdivided, gently raised terrain mesh. Its
    // perspective changes as the player and camera move through the world.
    const geometry = new THREE.PlaneGeometry(size, size, 16, 16);
    const positions = geometry.attributes.position;
    for (let i = 0; i < positions.count; i++) {
      const x = positions.getX(i), y = positions.getY(i);
      const edge = Math.max(0, Math.max(Math.abs(x), Math.abs(y)) / (size / 2) - 0.48) / 0.52;
      const ripple = Math.sin(x * 0.013 + y * 0.009) * 10 + Math.cos(y * 0.017) * 7;
      positions.setZ(i, edge * edge * (34 + ripple));
    }
    geometry.computeVertexNormals();
    this.groundMaterial = new THREE.MeshLambertMaterial({ color: theme.ground });
    this.ground = new THREE.Mesh(geometry, this.groundMaterial);
    this.ground.name = 'stage-painting-terrain';
    this.ground.rotation.x = -Math.PI / 2;
    this.ground.position.set(center, -5, center);
    this.ground.receiveShadow = true;
    this.group.add(this.ground);

    this._makeHills(center, size, random);
    this._makeTrees(center, size, random, theme);
    this._makeRocks(center, size, random, theme);
    this._makeClouds(center, size, random, theme);
    if (['SKY', 'SPACE', 'UNDERGROUND'].includes(stage.chapter)) this._makeIslands(center, size, random, theme);
    if (['SPACE', 'UNDERGROUND'].includes(stage.chapter)) this._makeStars(center, size, random, theme);
    if (['OCEAN', 'MEADOW', 'JUNGLE'].includes(stage.chapter)) this._makeWater(center, size, theme);
    this._makeLandmark(center, size, stage.chapter, theme);
  }

  _instance(geometry, material, count, name) {
    const mesh = new THREE.InstancedMesh(geometry, material, count);
    mesh.name = name;
    mesh.frustumCulled = false;
    this.group.add(mesh);
    return mesh;
  }

  _makeHills(center, size, random) {
    const count = 20;
    const mesh = this._instance(
      new THREE.IcosahedronGeometry(1, 1),
      new THREE.MeshLambertMaterial({ color: this.theme.hill }),
      count, 'stage-hills',
    );
    for (let i = 0; i < count; i++) {
      const angle = random() * Math.PI * 2;
      const radius = size * (0.43 + random() * 0.22);
      const width = 70 + random() * 150, height = 45 + random() * 130;
      this.dummy.position.set(center + Math.cos(angle) * radius, height * 0.15 - 12, center + Math.sin(angle) * radius);
      this.dummy.rotation.set(0, random() * Math.PI, 0);
      this.dummy.scale.set(width, height, width);
      this.dummy.updateMatrix(); mesh.setMatrixAt(i, this.dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }

  _makeTrees(center, size, random, theme) {
    const count = 26;
    const pine = ['WINTER', 'UNDERGROUND'].includes(this.stage.chapter);
    const trunk = this._instance(
      new THREE.CylinderGeometry(1, 1, 1, 6),
      new THREE.MeshLambertMaterial({ color: theme.trunk }), count, 'stage-tree-trunks',
    );
    const leaves = this._instance(
      pine ? new THREE.ConeGeometry(1, 1, 7) : new THREE.IcosahedronGeometry(1, 1),
      new THREE.MeshLambertMaterial({ color: theme.leaf }), count, 'stage-tree-canopies',
    );
    const lower = this._instance(
      pine ? new THREE.ConeGeometry(1, 1, 7) : new THREE.IcosahedronGeometry(1, 1),
      new THREE.MeshLambertMaterial({ color: theme.leaf2 }), count, 'stage-tree-highlights',
    );
    for (let i = 0; i < count; i++) {
      const angle = random() * Math.PI * 2;
      const radius = size * (0.31 + random() * 0.19);
      const x = center + Math.cos(angle) * radius, z = center + Math.sin(angle) * radius;
      const height = 45 + random() * 75, trunkRadius = 5 + random() * 6;
      const leafRadius = 22 + random() * 30;
      this.dummy.rotation.set(0, random() * Math.PI, 0);
      this.dummy.position.set(x, height / 2, z);
      this.dummy.scale.set(trunkRadius, height, trunkRadius); this.dummy.updateMatrix(); trunk.setMatrixAt(i, this.dummy.matrix);
      this.dummy.position.set(x, height + leafRadius * 0.35, z);
      this.dummy.scale.set(leafRadius, pine ? leafRadius * 1.7 : leafRadius, leafRadius); this.dummy.updateMatrix(); leaves.setMatrixAt(i, this.dummy.matrix);
      this.dummy.position.set(x + leafRadius * 0.25, height + leafRadius * (pine ? 0.9 : 0.75), z - leafRadius * 0.15);
      this.dummy.scale.setScalar(leafRadius * 0.62); this.dummy.updateMatrix(); lower.setMatrixAt(i, this.dummy.matrix);
    }
    for (const mesh of [trunk, leaves, lower]) mesh.instanceMatrix.needsUpdate = true;
  }

  _makeRocks(center, size, random, theme) {
    const crystal = ['UNDERGROUND', 'SPACE', 'CANDY GARDEN'].includes(this.stage.chapter);
    const count = 22;
    const material = new THREE.MeshLambertMaterial({
      color: theme.rock,
      emissive: crystal ? theme.accent : '#000000', emissiveIntensity: crystal ? 0.28 : 0,
    });
    const mesh = this._instance(
      crystal ? new THREE.ConeGeometry(1, 1, 5) : new THREE.IcosahedronGeometry(1, 0),
      material, count, crystal ? 'stage-crystals' : 'stage-rocks',
    );
    for (let i = 0; i < count; i++) {
      const angle = random() * Math.PI * 2, radius = size * (0.27 + random() * 0.23);
      const r = 12 + random() * 30, h = crystal ? 45 + random() * 85 : 18 + random() * 45;
      this.dummy.position.set(center + Math.cos(angle) * radius, h * 0.42, center + Math.sin(angle) * radius);
      this.dummy.rotation.set(crystal ? (random() - 0.5) * 0.5 : random(), random() * Math.PI, crystal ? (random() - 0.5) * 0.5 : 0);
      this.dummy.scale.set(r, h, r); this.dummy.updateMatrix(); mesh.setMatrixAt(i, this.dummy.matrix);
    }
    mesh.instanceMatrix.needsUpdate = true;
  }

  _makeClouds(center, size, random, theme) {
    const count = 10;
    this.cloudData = [];
    const mesh = this._instance(
      new THREE.SphereGeometry(1, 10, 7),
      new THREE.MeshBasicMaterial({ color: theme.cloud, transparent: true, opacity: 0.72, depthWrite: false }),
      count * 3, 'stage-clouds',
    );
    this.cloudMesh = mesh;
    for (let i = 0; i < count; i++) {
      const angle = random() * Math.PI * 2, radius = size * (0.18 + random() * 0.5);
      this.cloudData.push({
        x: center + Math.cos(angle) * radius, y: 170 + random() * 260, z: center + Math.sin(angle) * radius,
        scale: 35 + random() * 55, phase: random() * Math.PI * 2, speed: 0.08 + random() * 0.12,
      });
    }
    this._updateClouds(0);
  }

  _updateClouds(dt) {
    if (!this.cloudMesh) return;
    for (let i = 0; i < this.cloudData.length; i++) {
      const cloud = this.cloudData[i];
      cloud.x += cloud.speed * dt * 18;
      if (cloud.x > this.size * 1.25) cloud.x = -this.size * 0.25;
      for (let j = 0; j < 3; j++) {
        this.dummy.position.set(cloud.x + (j - 1) * cloud.scale * 0.65, cloud.y + Math.sin(cloud.phase + j) * 8, cloud.z + (j % 2) * 12);
        this.dummy.rotation.set(0, 0, 0);
        this.dummy.scale.set(cloud.scale * (j === 1 ? 1.2 : 0.8), cloud.scale * 0.42, cloud.scale * 0.65);
        this.dummy.updateMatrix(); this.cloudMesh.setMatrixAt(i * 3 + j, this.dummy.matrix);
      }
    }
    this.cloudMesh.instanceMatrix.needsUpdate = true;
  }

  _makeIslands(center, size, random, theme) {
    const count = 7;
    this.islandData = [];
    const top = this._instance(new THREE.CylinderGeometry(1, 1, 1, 8),
      new THREE.MeshLambertMaterial({ color: theme.leaf }), count, 'stage-floating-islands');
    const bottom = this._instance(new THREE.ConeGeometry(1, 1, 8),
      new THREE.MeshLambertMaterial({ color: theme.rock }), count, 'stage-island-undersides');
    this.islandTop = top; this.islandBottom = bottom;
    for (let i = 0; i < count; i++) {
      const angle = random() * Math.PI * 2, radius = size * (0.3 + random() * 0.35);
      this.islandData.push({ x: center + Math.cos(angle) * radius, y: 130 + random() * 180,
        z: center + Math.sin(angle) * radius, scale: 35 + random() * 45, phase: random() * Math.PI * 2 });
    }
    this._updateIslands(0);
  }

  _updateIslands(dt) {
    if (!this.islandTop) return;
    for (let i = 0; i < this.islandData.length; i++) {
      const island = this.islandData[i];
      const y = island.y + Math.sin(this.time * 0.7 + island.phase) * 12;
      this.dummy.rotation.set(0, 0, 0);
      this.dummy.position.set(island.x, y, island.z);
      this.dummy.scale.set(island.scale, 18, island.scale); this.dummy.updateMatrix(); this.islandTop.setMatrixAt(i, this.dummy.matrix);
      this.dummy.rotation.set(Math.PI, 0, 0);
      this.dummy.position.set(island.x, y - island.scale * 0.65, island.z);
      this.dummy.scale.set(island.scale * 0.9, island.scale * 1.3, island.scale * 0.9); this.dummy.updateMatrix(); this.islandBottom.setMatrixAt(i, this.dummy.matrix);
    }
    this.islandTop.instanceMatrix.needsUpdate = true;
    this.islandBottom.instanceMatrix.needsUpdate = true;
  }

  _makeStars(center, size, random, theme) {
    const count = 180, positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      const angle = random() * Math.PI * 2, radius = size * (0.25 + random() * 0.8);
      positions[i * 3] = center + Math.cos(angle) * radius;
      positions[i * 3 + 1] = 180 + random() * 650;
      positions[i * 3 + 2] = center + Math.sin(angle) * radius;
    }
    const geometry = new THREE.BufferGeometry();
    geometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    this.starField = new THREE.Points(geometry, new THREE.PointsMaterial({
      color: theme.accent, size: 8, transparent: true, opacity: 0.85, depthWrite: false,
    }));
    this.starField.name = 'stage-stars';
    this.group.add(this.starField);
  }

  _makeWater(center, size, theme) {
    this.water = new THREE.Mesh(
      new THREE.PlaneGeometry(size * 0.72, size * 0.2),
      new THREE.MeshBasicMaterial({ color: theme.water, transparent: true, opacity: 0.42,
        depthWrite: false, side: THREE.DoubleSide }),
    );
    this.water.name = 'stage-water';
    this.water.rotation.x = -Math.PI / 2;
    this.water.position.set(center, 2, center + size * 0.29);
    this.group.add(this.water);
  }

  _makeLandmark(center, size, chapter, theme) {
    const group = new THREE.Group();
    group.name = `stage-landmark-${chapter.toLowerCase().replace(/ /g, '-')}`;
    group.position.set(center, 0, center - size * 0.43);
    this.group.add(group);
    this.landmark = group;
    const mat = (color, extra = {}) => new THREE.MeshLambertMaterial({ color, ...extra });
    const add = (geometry, material, x, y, z, sx = 1, sy = 1, sz = 1) => {
      const mesh = new THREE.Mesh(geometry, material); mesh.position.set(x, y, z); mesh.scale.set(sx, sy, sz); group.add(mesh); return mesh;
    };
    if (chapter === 'SPACE') {
      const planet = add(new THREE.SphereGeometry(1, 24, 16), mat('#8d68c5', { emissive: '#4b2c86', emissiveIntensity: 0.35 }), 0, 230, 0, 85, 85, 85);
      const ring = add(new THREE.TorusGeometry(1, 0.12, 8, 48), mat(theme.accent, { emissive: theme.accent, emissiveIntensity: 0.3 }), 0, 230, 0, 145, 145, 145);
      ring.rotation.x = Math.PI / 2.5; this.landmarkSpin = { planet, ring };
    } else if (chapter === 'SKY') {
      add(new THREE.CylinderGeometry(65, 85, 35, 12), mat('#f4e6c8'), 0, 100, 0);
      add(new THREE.ConeGeometry(75, 80, 12), mat(theme.leaf2), 0, 150, 0);
      const ring = add(new THREE.TorusGeometry(95, 5, 8, 40), mat(theme.accent), 0, 105, 0);
      ring.rotation.x = Math.PI / 2; this.landmarkSpin = { ring };
    } else if (chapter === 'CANDY GARDEN') {
      for (let i = -1; i <= 1; i++) {
        add(new THREE.CylinderGeometry(28, 35, 100 + Math.abs(i) * 25, 10), mat(i === 0 ? '#ff9fc5' : '#c58be8'), i * 55, 50, 0);
        add(new THREE.ConeGeometry(42, 65, 10), mat('#fff0a6'), i * 55, 130 + Math.abs(i) * 12, 0);
      }
    } else if (chapter === 'DESERT' || chapter === 'JUNGLE' || chapter === 'WINTER') {
      const stone = mat(chapter === 'WINTER' ? '#d9edf1' : chapter === 'JUNGLE' ? '#789b62' : '#c28b55');
      for (const x of [-70, 70]) add(new THREE.CylinderGeometry(18, 24, 145, 8), stone, x, 72, 0);
      add(new THREE.BoxGeometry(190, 28, 45), stone, 0, 155, 0);
      add(new THREE.ConeGeometry(115, 65, 4), mat(chapter === 'WINTER' ? '#f4ffff' : theme.leaf2), 0, 200, 0);
    } else if (chapter === 'UNDERGROUND') {
      for (let i = 0; i < 5; i++) add(new THREE.ConeGeometry(22 + i * 3, 100 + i * 18, 5), mat(theme.rock, { emissive: theme.accent, emissiveIntensity: 0.35 }), (i - 2) * 35, 60 + i * 8, 0);
    } else if (chapter === 'OCEAN') {
      for (let i = 0; i < 5; i++) add(new THREE.ConeGeometry(18, 100 + i * 15, 7), mat(i % 2 ? '#ff9bb5' : '#ffc46b'), (i - 2) * 32, 55, 0);
    } else {
      add(new THREE.BoxGeometry(115, 170, 20), mat(theme.water, { emissive: theme.water, emissiveIntensity: 0.18 }), 0, 85, 0);
      for (const x of [-85, 85]) add(new THREE.IcosahedronGeometry(55, 0), mat(theme.rock), x, 45, 0);
    }
  }

  update(game, dt) {
    if (!this.group || this.disposed) return;
    const reduced = game && (game.forceLow || game.lowQuality) ||
      !!(window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches);
    if (!reduced) this.time += dt;
    this._updateClouds(reduced ? 0 : dt);
    this._updateIslands(dt);
    if (this.starField && !reduced) this.starField.rotation.y += dt * 0.012;
    if (this.water && !reduced) this.water.material.opacity = 0.36 + Math.sin(this.time * 1.4) * 0.08;
    if (this.landmarkSpin && !reduced) {
      if (this.landmarkSpin.planet) this.landmarkSpin.planet.rotation.y += dt * 0.18;
      if (this.landmarkSpin.ring) this.landmarkSpin.ring.rotation.z += dt * 0.12;
    }
  }

  clear() {
    if (this.group) {
      this.scene.remove(this.group);
      disposeTree(this.group);
      this.group = null;
    }
    if (this._background) {
      if (this.scene.background === this._background) this.scene.background = null;
      this._background.dispose(); this._background = null;
    }
    if (this._ownsFog) { this.scene.fog = null; this._ownsFog = false; }
    this.ground = null; this.groundMaterial = null; this.mapTexture = null;
    this.cloudMesh = null; this.cloudData = null; this.islandTop = null; this.islandBottom = null; this.islandData = null;
    this.starField = null; this.water = null; this.landmark = null; this.landmarkSpin = null;
    this.stage = null; this.stageId = null; this._loading = null; this._imageFailed = false; this.time = 0;
  }

  dispose() {
    this.disposed = true;
    this.clear();
  }
}
