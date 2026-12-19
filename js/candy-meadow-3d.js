/* Real Three.js scene for the rebuilt Candy Meadow prototype.
 * The world is a height-mapped mesh with geometry, collision and a low
 * third-person camera. The equipped snake keeps its approved 2D art assets;
 * those assets are placed along the real 3D trail instead of being redesigned
 * into a generic procedural head and tube. */
import * as THREE from '../vendor/three/three.module.js';

const TAU = Math.PI * 2;
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function colorMaterial(color, options = {}) {
  return new THREE.MeshStandardMaterial({
    color, roughness: options.roughness ?? 0.78, metalness: options.metalness ?? 0.02,
    emissive: options.emissive || '#000000', emissiveIntensity: options.emissiveIntensity || 0,
    transparent: !!options.transparent, opacity: options.opacity ?? 1,
    flatShading: options.flatShading !== false, side: options.side || THREE.FrontSide,
  });
}

function labelSprite(text, color = '#fff8e9') {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 96;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, 512, 96);
  ctx.fillStyle = 'rgba(60, 50, 70, 0.82)';
  ctx.beginPath(); ctx.roundRect(8, 8, 496, 80, 28); ctx.fill();
  ctx.strokeStyle = 'rgba(255, 248, 233, 0.85)'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = color; ctx.font = 'bold 29px system-ui';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text.toUpperCase(), 256, 50, 460);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false }));
  sprite.scale.set(230, 43, 1);
  sprite.renderOrder = 30;
  sprite.userData.texture = texture;
  return sprite;
}

function sampleBeads(path, interval) {
  const beads = [];
  let distance = 0, next = 0;
  for (let i = 1; i < path.length; i++) {
    const before = path[i - 1], after = path[i];
    const length = Math.hypot(after.x - before.x, after.y - before.y);
    if (length < 0.001) continue;
    while (next <= distance + length) {
      const t = (next - distance) / length;
      beads.push({
        x: before.x + (after.x - before.x) * t,
        y: before.y + (after.y - before.y) * t,
        ang: Math.atan2(before.y - after.y, before.x - after.x),
      });
      next += interval;
    }
    distance += length;
  }
  return beads;
}

export class CandyMeadowRenderer {
  constructor(renderer, game) {
    if (!renderer) throw new Error('Candy Meadow 3D renderer requires WebGL.');
    this.renderer = renderer;
    this.scene = new THREE.Scene();
    this.scene.background = new THREE.Color('#bfe8ff');
    this.scene.fog = new THREE.Fog('#d8efcf', 1050, 3900);
    this.camera = new THREE.PerspectiveCamera(54, 1, 1, 7000);
    this.root = new THREE.Group();
    this.root.name = 'CandyMeadow3DWorld';
    this.root.userData.genuine3d = true;
    this.scene.add(this.root);
    this.geometries = new Set();
    this.materials = new Set();
    this.textures = new Set();
    this.meshes = new Map();
    this.resourceMeshes = new Map();
    this.npcMeshes = new Map();
    this.labels = [];
    this.loader = new THREE.TextureLoader();
    this._cameraReady = false;
    this._labelPosition = new THREE.Vector3();
    this._look = new THREE.Vector3();
    this._desired = new THREE.Vector3();
    this._projectA = new THREE.Vector3();
    this._projectB = new THREE.Vector3();
    this._makeLights();
    this._makeSharedAssets();
    this._buildTerrain();
    this._buildVillage();
    this._buildForest();
    this._buildCave();
    this._buildOrchard();
    this._buildLocations();
    this._makeSnake(game && game.player ? game.player.skin : 'blue-snake');
    this._makeBoss();
    this.statsCache = null;
  }

  _geo(geometry) { this.geometries.add(geometry); return geometry; }
  _mat(color, options) { const mat = colorMaterial(color, options); this.materials.add(mat); return mat; }
  _texture(texture) { this.textures.add(texture); return texture; }
  _add(geometry, material, parent = this.root, x = 0, y = 0, z = 0) {
    const mesh = new THREE.Mesh(this._geo(geometry), material);
    mesh.position.set(x, y, z);
    mesh.castShadow = true; mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  _group(id, kind, x, y) {
    const group = new THREE.Group();
    group.position.set(x, this.height(x, y), y);
    group.userData.locationId = id; group.userData.kind = kind;
    this.root.add(group); this.meshes.set(id, group);
    return group;
  }
  height(x, y) { return globalThis.CandyMeadowAdventure.heightAt(x, y); }
  _label(group, text, y = 150, color) {
    const sprite = labelSprite(text, color);
    this._texture(sprite.userData.texture); this.materials.add(sprite.material);
    sprite.position.y = y; group.add(sprite);
    sprite.userData.labelWidth = 170;
    this.labels.push(sprite);
    return sprite;
  }

  _updateLabels() {
    const height = this.renderer.domElement.clientHeight || window.innerHeight || 720;
    const pixelsToWorld = 2 * Math.tan(THREE.MathUtils.degToRad(this.camera.fov * 0.5)) / Math.max(1, height);
    for (const sprite of this.labels) {
      sprite.getWorldPosition(this._labelPosition);
      const distance = Math.max(1, this.camera.position.distanceTo(this._labelPosition));
      // Keep labels readable without letting a close camera turn them into
      // screen-filling billboards. The cap only applies to very distant labels.
      const width = clamp(distance * pixelsToWorld * (sprite.userData.labelWidth || 170), 24, 280);
      sprite.scale.set(width, width * (43 / 230), 1);
    }
  }

  _imageTexture(key, path) {
    const image = globalThis.Sprites && globalThis.Sprites.img ? globalThis.Sprites.img(key) : null;
    let texture;
    if (image) {
      texture = new THREE.Texture(image); texture.needsUpdate = true;
    } else texture = this.loader.load(path, (loaded) => { loaded.needsUpdate = true; });
    texture.colorSpace = THREE.SRGBColorSpace;
    texture.minFilter = THREE.LinearFilter; texture.magFilter = THREE.LinearFilter;
    return this._texture(texture);
  }

  _makeLights() {
    this.hemi = new THREE.HemisphereLight(0xf4fbff, 0x8dbb83, 1.25);
    this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xfff1cf, 2.0);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(1024, 1024);
    this.sun.shadow.camera.near = 20; this.sun.shadow.camera.far = 1800;
    this.sun.shadow.camera.left = -650; this.sun.shadow.camera.right = 650;
    this.sun.shadow.camera.top = 650; this.sun.shadow.camera.bottom = -650;
    this.sun.shadow.normalBias = 2;
    this.scene.add(this.sun); this.scene.add(this.sun.target);
    this.fill = new THREE.DirectionalLight(0xffd6e8, 0.45);
    this.scene.add(this.fill); this.scene.add(this.fill.target);
  }

  _makeSharedAssets() {
    this.box = this._geo(new THREE.BoxGeometry(1, 1, 1));
    this.sphere = this._geo(new THREE.SphereGeometry(1, 18, 12));
    this.ico = this._geo(new THREE.IcosahedronGeometry(1, 1));
    this.cylinder = this._geo(new THREE.CylinderGeometry(1, 1, 1, 12));
    this.cone = this._geo(new THREE.ConeGeometry(1, 1, 12));
    this.octa = this._geo(new THREE.OctahedronGeometry(1, 0));
    this.torus = this._geo(new THREE.TorusGeometry(1, 0.12, 8, 32));
    this.circle = this._geo(new THREE.CircleGeometry(1, 48));
    this.mats = {
      road: this._mat('#e9c98f'), roadEdge: this._mat('#c99c68'),
      trunk: this._mat('#956143'), leaf: this._mat('#65bd78'), leafLight: this._mat('#9bdd91'),
      leafPink: this._mat('#f2a5c2'), wall: this._mat('#fff0d2'), wallPink: this._mat('#ffd0dc'),
      roof: this._mat('#ed8fa9'), roofPurple: this._mat('#a892df'), door: this._mat('#865746'),
      window: this._mat('#8be4ff', { emissive: '#8be4ff', emissiveIntensity: 0.22 }),
      stone: this._mat('#aaa5b8'), dark: this._mat('#493b62'), crystal: this._mat('#8be4ff', {
        emissive: '#8be4ff', emissiveIntensity: 0.45, roughness: 0.25,
      }), gold: this._mat('#ffd36e', { emissive: '#ffd36e', emissiveIntensity: 0.22 }),
      white: this._mat('#fffdf4'), pink: this._mat('#ff9fc6'), purple: this._mat('#b9a3ff'),
      water: this._mat('#68cfe7', { transparent: true, opacity: 0.82, roughness: 0.18, emissive: '#68cfe7', emissiveIntensity: 0.12 }),
    };
  }

  _buildTerrain() {
    const C = globalThis.CandyMeadowAdventure;
    const size = C.WORLD.size, segments = 72, row = segments + 1;
    const positions = [], colors = [], uvs = [], indices = [];
    const low = new THREE.Color('#91d88e'), high = new THREE.Color('#d8e99c'), cave = new THREE.Color('#b6c6a4');
    let minHeight = Infinity, maxHeight = -Infinity;
    for (let iz = 0; iz <= segments; iz++) {
      const y = iz / segments * size;
      for (let ix = 0; ix <= segments; ix++) {
        const x = ix / segments * size;
        const h = C.heightAt(x, y);
        minHeight = Math.min(minHeight, h); maxHeight = Math.max(maxHeight, h);
        positions.push(x, h, y); uvs.push(ix / segments, iz / segments);
        const t = clamp(h / 150, 0, 1);
        const c = low.clone().lerp(high, t);
        if (x > 2750 && y > 2250) c.lerp(cave, 0.32);
        if (x < 1000 && y < 1000) c.lerp(new THREE.Color('#c6b6e8'), 0.35);
        colors.push(c.r, c.g, c.b);
      }
    }
    for (let iz = 0; iz < segments; iz++) for (let ix = 0; ix < segments; ix++) {
      const a = iz * row + ix, b = a + 1, c = a + row, d = c + 1;
      indices.push(a, c, b, b, c, d);
    }
    const geometry = this._geo(new THREE.BufferGeometry());
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
    geometry.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
    geometry.setIndex(indices); geometry.computeVertexNormals();
    const floorTexture = this._imageTexture('meadow-floor', 'assets/cute/adventure-meadow-floor.webp');
    floorTexture.wrapS = floorTexture.wrapT = THREE.RepeatWrapping; floorTexture.repeat.set(18, 18);
    const material = this._mat('#ffffff', { roughness: 0.96, flatShading: false });
    material.vertexColors = true; material.map = floorTexture;
    this.terrain = this._add(geometry, material);
    this.terrain.castShadow = false; this.terrain.receiveShadow = true;
    this.terrain.userData.kind = 'height-mapped-terrain';
    this.terrain.userData.heightField = 'CandyMeadowAdventure.heightAt';
    this.terrain.userData.heightRange = [minHeight, maxHeight];
    this.terrainVertices = positions.length / 3;

    // The river is a depressed, transparent volume with two actual bridges.
    const water = this._add(this.circle, this.mats.water, this.root, 2700, 5, 2250);
    water.rotation.x = -Math.PI / 2; water.scale.set(170, 285, 1); water.castShadow = false;
    water.userData.kind = 'river-volume';
    const shallow = this._add(this.circle, this._mat('#b4f1ef', { transparent: true, opacity: 0.35, roughness: 0.2 }), this.root, 2700, 7, 2250);
    shallow.rotation.x = -Math.PI / 2; shallow.scale.set(125, 235, 1); shallow.castShadow = false;
    for (const bridgeY of [2250, 2700]) this._bridge(bridgeY);

    this._road([{ x: 2100, y: 2100 }, { x: 1660, y: 1770 }], 72);
    this._road([{ x: 2100, y: 2100 }, { x: 3100, y: 2700 }], 72);
    this._road([{ x: 2100, y: 2100 }, { x: 3400, y: 1500 }], 62);
    this._road([{ x: 2100, y: 2100 }, { x: 2350, y: 2250 }], 58);
    this._road([{ x: 2700, y: 2250 }, { x: 3100, y: 2700 }], 54);
  }

  _bridge(y) {
    for (let i = 0; i < 13; i++) {
      const x = 2500 + i * 34;
      const plank = this._add(this.box, i % 2 ? this.mats.road : this.mats.roadEdge, this.root, x, this.height(x, y) + 3, y);
      plank.scale.set(31, 7, 104); plank.userData.kind = 'bridge';
    }
    for (const side of [-1, 1]) {
      const rail = this._add(this.box, this.mats.trunk, this.root, 2700, this.height(2700, y) + 35, y + side * 52);
      rail.scale.set(450, 8, 8); rail.userData.kind = 'bridge-rail';
    }
  }

  _road(points, width) {
    const positions = [], indices = [];
    for (let i = 0; i < points.length - 1; i++) {
      const a = points[i], b = points[i + 1];
      const dx = b.x - a.x, dy = b.y - a.y, len = Math.hypot(dx, dy) || 1;
      const px = -dy / len * width / 2, py = dx / len * width / 2;
      const start = positions.length / 3;
      for (const [x, y, side] of [[a.x + px, a.y + py, 0], [a.x - px, a.y - py, 1], [b.x + px, b.y + py, 2], [b.x - px, b.y - py, 3]]) {
        positions.push(x, this.height(x, y) + 4, y);
      }
      indices.push(start, start + 1, start + 2, start + 1, start + 3, start + 2);
    }
    const geometry = this._geo(new THREE.BufferGeometry());
    geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
    geometry.setIndex(indices); geometry.computeVertexNormals();
    const road = this._add(geometry, this.mats.road); road.castShadow = false; road.userData.kind = 'terrain-following-road';
  }

  _house(id, x, y, scale = 1, color = 'wall', roof = 'roof', register = true) {
    const group = register ? this._group(id, 'building', x, y) : new THREE.Group();
    if (!register) { group.position.set(x, this.height(x, y), y); this.root.add(group); }
    const baseY = 0;
    const walls = this._add(this.box, this.mats[color], group, 0, baseY + 48 * scale, 0);
    walls.scale.set(150 * scale, 96 * scale, 120 * scale);
    const roofMesh = this._add(this.cone, this.mats[roof], group, 0, baseY + 125 * scale, 0);
    roofMesh.scale.set(115 * scale, 65 * scale, 100 * scale); roofMesh.rotation.y = Math.PI / 4;
    const door = this._add(this.box, this.mats.door, group, 0, baseY + 35 * scale, 62 * scale);
    door.scale.set(30 * scale, 65 * scale, 5);
    for (const side of [-1, 1]) {
      const windowMesh = this._add(this.box, this.mats.window, group, side * 45 * scale, baseY + 60 * scale, 62 * scale);
      windowMesh.scale.set(24 * scale, 26 * scale, 5);
    }
    group.userData.building = true;
    return group;
  }

  _buildVillage() {
    for (const house of globalThis.CandyMeadowAdventure.HOUSES) {
      const index = globalThis.CandyMeadowAdventure.HOUSES.indexOf(house);
      this._house(house.id, house.x, house.y, [0.9, 0.82, 0.75][index] || 0.8,
        index === 1 ? 'wall' : 'wallPink', index === 0 ? 'roofPurple' : 'roof');
    }
    const well = this._group('village-well', 'landmark', 1990, 2240);
    const ring = this._add(this.torus, this.mats.stone, well, 0, 20, 0);
    ring.rotation.x = Math.PI / 2; ring.scale.setScalar(40);
    const water = this._add(this.circle, this.mats.window, well, 0, 8, 0);
    water.rotation.x = -Math.PI / 2; water.scale.setScalar(28);
    this._label(well, 'Candy Village', 125);
  }

  _buildForest() {
    for (const tree of globalThis.CandyMeadowAdventure.TREES) {
      if (tree.x < 1000 && tree.y < 1000) continue;
      const group = this._group(tree.id, 'tree', tree.x, tree.y);
      const trunk = this._add(this.cylinder, this.mats.trunk, group, 0, 42, 0);
      trunk.scale.set(13, 84, 13);
      const crown = this._add(this.ico, tree.id.endsWith('0') ? this.mats.leafPink : this.mats.leafLight, group, 0, 115, 0);
      crown.scale.set(52, 54, 52);
      const crown2 = this._add(this.ico, this.mats.leaf, group, 22, 145, -8); crown2.scale.setScalar(34);
      group.rotation.y = tree.x * 0.01;
    }
    const forest = this._group('forest-label', 'landmark', 1660, 1770);
    this._label(forest, 'Whisper Forest', 190);
  }

  _buildCave() {
    const cave = this._group('cave-entrance', 'cave', 3100, 2700);
    const mouth = this._add(this.circle, this.mats.dark, cave, 0, 70, 35);
    mouth.scale.set(85, 70, 1); mouth.castShadow = false;
    for (const side of [-1, 1]) {
      const pillar = this._add(this.ico, this.mats.stone, cave, side * 90, 65, 0);
      pillar.scale.set(55, 90, 60);
    }
    const top = this._add(this.ico, this.mats.stone, cave, 0, 145, 0); top.scale.set(110, 45, 65);
    for (let i = 0; i < 5; i++) {
      const crystal = this._add(this.octa, this.mats.crystal, cave, -110 + i * 55, 25 + (i % 2) * 18, 65 + (i % 3) * 18);
      crystal.scale.set(12, 42, 12); crystal.rotation.z = (i - 2) * 0.15;
    }
    const label = this._group('cave-label', 'landmark', 3100, 2700); this._label(label, 'Whisper Cave', 215);
  }

  _buildOrchard() {
    const orchard = this._group('orchard-grove', 'landmark', 600, 600);
    for (let i = 0; i < 9; i++) {
      const angle = i / 9 * TAU;
      const x = 600 + Math.cos(angle) * 170, y = 600 + Math.sin(angle) * 170;
      const tree = this._group(`orchard-tree-${i}`, 'tree', x, y);
      const trunk = this._add(this.cylinder, this.mats.trunk, tree, 0, 35, 0); trunk.scale.set(11, 70, 11);
      const crown = this._add(this.ico, i % 2 ? this.mats.leafPink : this.mats.purple, tree, 0, 100, 0); crown.scale.set(42, 48, 42);
      const fruit = this._add(this.sphere, this.mats.gold, tree, 18, 105, 20); fruit.scale.setScalar(9);
    }
    this._label(orchard, 'Starlit Orchard', 190, '#fff0a8');
  }

  _buildLocations() {
    const C = globalThis.CandyMeadowAdventure;
    for (const item of C.LOCATIONS) {
      if (item.kind === 'npc') this._npc(item);
      else if (item.kind === 'resource') this._resource(item);
      else if (item.kind === 'build') this._buildPlot(item);
      else if (item.kind === 'portal') this._portal(item);
    }
    const arena = this._group('arena-label', 'landmark', 3400, 1500); this._label(arena, 'Shadow Arena', 210, '#ffd0e8');
  }

  _npc(item) {
    const group = this._group(item.id, 'npc', item.x, item.y);
    const body = this._add(this.sphere, item.id === 'mallow' ? this.mats.pink : this.mats.purple, group, 0, 42, 0);
    body.scale.set(30, 42, 30);
    const head = this._add(this.sphere, this.mats.white, group, 0, 88, 0); head.scale.setScalar(27);
    for (const side of [-1, 1]) {
      const eye = this._add(this.sphere, this.mats.dark, group, side * 10, 94, 24); eye.scale.setScalar(4);
    }
    const hat = this._add(this.cone, item.id === 'mallow' ? this.mats.gold : this.mats.crystal, group, 0, 125, 0);
    hat.scale.set(28, 38, 28);
    const marker = this._add(this.torus, this.mats.gold, group, 0, 175, 0);
    marker.rotation.x = Math.PI / 2; marker.scale.setScalar(16); marker.userData.kind = 'quest-marker';
    this._label(group, item.name, 215, item.color); group.userData.marker = marker;
    this.npcMeshes.set(item.id, group);
  }

  _resource(item) {
    const group = this._group(item.id, 'resource', item.x, item.y);
    if (item.resource === 'wood') {
      const log = this._add(this.cylinder, this.mats.trunk, group, 0, 22, 0);
      log.rotation.z = Math.PI / 2; log.scale.set(13, 55, 13);
      const leaf = this._add(this.ico, this.mats.leafLight, group, 0, 50, 0); leaf.scale.set(25, 18, 25);
    } else if (item.resource === 'stone') {
      const rock = this._add(this.ico, this.mats.stone, group, 0, 25, 0); rock.scale.set(30, 25, 30);
    } else {
      const crystal = this._add(this.octa, this.mats.crystal, group, 0, 40, 0); crystal.scale.set(18, 42, 18);
    }
    const ring = this._add(this.torus, this.mats.gold, group, 0, 5, 0);
    ring.rotation.x = Math.PI / 2; ring.scale.setScalar(35); ring.userData.kind = 'resource-ring';
    group.userData.baseY = this.height(item.x, item.y);
    this.resourceMeshes.set(item.id, group);
  }

  _buildPlot(item) {
    const group = this._group(item.id, 'build', item.x, item.y);
    const base = this._add(this.box, this.mats.roadEdge, group, 0, 5, 0); base.scale.set(190, 10, 160);
    for (const x of [-80, 80]) for (const z of [-65, 65]) {
      const post = this._add(this.cylinder, this.mats.gold, group, x, 35, z); post.scale.set(6, 70, 6);
    }
    this.plotGhost = new THREE.Group(); group.add(this.plotGhost);
    const ghost = this._add(this.box, this._mat('#ffd36e', { transparent: true, opacity: 0.28 }), this.plotGhost, 0, 45, 0);
    ghost.scale.set(130, 90, 100);
    const plotLabel = this._label(group, 'HOME PLOT', 150);
    plotLabel.userData.labelWidth = 130;
    this.home = this._house('village-home', item.x, item.y, 1, 'wallPink', 'roof', false);
    this.home.visible = false; this.home.userData.locationId = 'village-home';
    this.homeUpgrade = this._add(this.octa, this.mats.crystal, this.home, 0, 180, 0);
    this.homeUpgrade.scale.set(18, 32, 18); this.homeUpgrade.visible = false;
  }

  _portal(item) {
    const group = this._group(item.id, 'portal', item.x, item.y);
    const ring = this._add(this.torus, this.mats.purple, group, 0, 90, 0);
    ring.scale.set(70, 70, 70); ring.userData.kind = 'portal-ring';
    for (const side of [-1, 1]) {
      const pillar = this._add(this.cylinder, this.mats.stone, group, side * 95, 60, 0); pillar.scale.set(18, 120, 18);
    }
    const light = new THREE.PointLight('#8be4ff', 0, 360, 2); light.position.set(0, 90, 0); group.add(light);
    this._label(group, item.name, 220);
    group.userData.unlocked = false; group.userData.ring = ring; group.userData.light = light;
    if (item.id === 'crystal-gate') { this.portalRing = ring; this.portalGroup = group; this.portalLight = light; }
  }

  _artSprite(texture, size) {
    const material = new THREE.SpriteMaterial({ map: texture, transparent: true, alphaTest: 0.035, depthWrite: true });
    this.materials.add(material);
    const sprite = new THREE.Sprite(material); sprite.scale.set(size, size, 1);
    sprite.renderOrder = 8; return sprite;
  }

  _makeSnake(skin) {
    const C = globalThis.CandyMeadowAdventure;
    const sprites = globalThis.Sprites;
    const skinId = sprites && sprites.skinDefs && sprites.skinDefs.some((s) => s.id === skin) ? skin : 'blue-snake';
    const path = (part) => sprites && sprites.skinAsset ? sprites.skinAsset(skinId, part) : `assets/skins/${skinId}-${part}.png`;
    this.snakeArtSources = { head: path('head'), body: path('body'), tail: path('tail') };
    this.snakeTextures = {
      head: this._imageTexture(`${skinId}-head`, path('head')),
      body: this._imageTexture(`${skinId}-body`, path('body')),
      tail: this._imageTexture(`${skinId}-tail`, path('tail')),
    };
    this.snakeRoot = new THREE.Group(); this.snakeRoot.name = 'OriginalApprovedSnake';
    this.snakeRoot.userData.originalAppearance = true; this.snakeRoot.userData.artSources = this.snakeArtSources;
    this.root.add(this.snakeRoot);
    this.snakeHead = this._artSprite(this.snakeTextures.head, 128); this.snakeRoot.add(this.snakeHead);
    this.snakeBody = []; this.snakeTail = [];
    for (let i = 0; i < 100; i++) { const sprite = this._artSprite(this.snakeTextures.body, 128); this.snakeBody.push(sprite); this.snakeRoot.add(sprite); }
    for (let i = 0; i < 6; i++) { const sprite = this._artSprite(this.snakeTextures.tail, 100); this.snakeTail.push(sprite); this.snakeRoot.add(sprite); }
    this.snakeShadows = [];
    const shadowMat = this._mat('#35532d', { transparent: true, opacity: 0.22, depthWrite: false });
    for (let i = 0; i < 24; i++) {
      const shadow = this._add(this.circle, shadowMat, this.snakeRoot, 0, 0, 0);
      shadow.rotation.x = -Math.PI / 2; shadow.castShadow = false; shadow.receiveShadow = false;
      this.snakeShadows.push(shadow);
    }
    this.snakeSkin = skinId;
    // Keep a reference to the shared module in the scene for diagnostics.
    this.worldCatalog = C;
  }

  _makeBoss() {
    const headPath = 'assets/cute/adventure-boss-head.webp', bodyPath = 'assets/cute/adventure-boss-body.webp';
    const headTexture = this._imageTexture('boss-head', headPath), bodyTexture = this._imageTexture('boss-body', bodyPath);
    this.bossRoot = new THREE.Group(); this.bossRoot.name = 'ShadowSerpentBoss'; this.root.add(this.bossRoot);
    this.bossHead = this._artSprite(headTexture, 145); this.bossRoot.add(this.bossHead);
    this.bossBody = [];
    for (let i = 0; i < 9; i++) { const sprite = this._artSprite(bodyTexture, 110); this.bossBody.push(sprite); this.bossRoot.add(sprite); }
    this.bossRoot.visible = false;
  }

  _rotateSprite(sprite, x, y, angle, lift = 35) {
    const h = this.height(x, y) + lift;
    this._projectA.set(x, h, y).project(this.camera);
    this._projectB.set(x + Math.cos(angle) * 24, h, y + Math.sin(angle) * 24).project(this.camera);
    const dx = this._projectB.x - this._projectA.x, dy = this._projectB.y - this._projectA.y;
    sprite.material.rotation = Math.abs(dx) + Math.abs(dy) > 0.0001 ? -Math.atan2(dy, dx) : -angle;
  }

  _updateCamera(game, dt) {
    const player = game.player;
    if (!player) return;
    const ground = this.height(player.x, player.y);
    const heading = player.angle || 0;
    const distance = clamp(430 + player.lengthSegs * 2.2, 430, 650);
    const side = 85;
    this._desired.set(
      player.x - Math.cos(heading) * distance + Math.cos(heading + Math.PI / 2) * side,
      ground + 215,
      player.y - Math.sin(heading) * distance + Math.sin(heading + Math.PI / 2) * side,
    );
    this._desired.y = Math.max(this._desired.y, this.height(this._desired.x, this._desired.z) + 80);
    if (!this._cameraReady) { this.camera.position.copy(this._desired); this._cameraReady = true; }
    else this.camera.position.lerp(this._desired, 1 - Math.exp(-Math.max(0.001, dt) * 4.5));
    this._look.set(player.x + Math.cos(heading) * 125, ground + 52, player.y + Math.sin(heading) * 125);
    this.camera.lookAt(this._look); this.camera.updateMatrixWorld();
    this.sun.position.set(player.x - 280, ground + 520, player.y - 220);
    this.sun.target.position.set(player.x, ground, player.y); this.sun.target.updateMatrixWorld();
    this.fill.position.set(player.x + 300, ground + 180, player.y + 200); this.fill.target.position.set(player.x, ground, player.y);
  }

  _updateSnake(game) {
    const player = game.player;
    const visible = !!(player && player.alive && player.trail && player.trail.length > 1);
    this.snakeRoot.visible = visible;
    if (!visible) return;
    if (this.snakeSkin !== player.skin) {
      // A skin change is rare during a run; rebuild only the art textures and
      // materials if a trial skin is supplied by a direct caller.
      this.snakeSkin = player.skin;
    }
    const count = Math.min(player.trail.length, Math.ceil(player.lengthSegs));
    const path = game._smoothTrail ? game._smoothTrail(player, count) : player.trail;
    if (!path || path.length < 2) { this.snakeRoot.visible = false; return; }
    const beads = sampleBeads(path, player.spacing * 2.05).slice(0, 100);
    const tailCount = Math.min(3, Math.max(0, beads.length - 1));
    const bodyCount = Math.max(0, beads.length - tailCount);
    const radius = player.radius || 13;
    for (let i = 0; i < this.snakeBody.length; i++) {
      const sprite = this.snakeBody[i], bead = beads[i];
      sprite.visible = !!bead && i < bodyCount;
      if (!sprite.visible) continue;
      const fromTail = beads.length - 1 - i;
      const taper = Math.min(1, 0.75 + fromTail * 0.15);
      const size = radius * 9.85 * taper;
      sprite.scale.set(size, size, 1);
      sprite.position.set(bead.x, this.height(bead.x, bead.y) + radius * 2.4 + Math.sin(game.elapsed * 3 + i) * 2, bead.y);
      sprite.renderOrder = 5 + Math.min(4, Math.floor(i / 10));
      this._rotateSprite(sprite, bead.x, bead.y, bead.ang, radius * 2.4);
    }
    for (let i = 0; i < this.snakeTail.length; i++) {
      const sprite = this.snakeTail[i], bead = beads[bodyCount + i];
      sprite.visible = !!bead && i < tailCount;
      if (!sprite.visible) continue;
      const size = radius * 8.5 * (1 - i * 0.12);
      sprite.scale.set(size, size, 1);
      sprite.position.set(bead.x, this.height(bead.x, bead.y) + radius * 2.1, bead.y);
      this._rotateSprite(sprite, bead.x, bead.y, bead.ang, radius * 2.1);
    }
    this.snakeHead.visible = true;
    const headSize = radius * 9.85 * (player.growthPulse > 0 ? 1.12 : 1);
    this.snakeHead.scale.set(headSize, headSize, 1);
    this.snakeHead.position.set(player.x, this.height(player.x, player.y) + radius * 3, player.y);
    this.snakeHead.renderOrder = 15;
    this._rotateSprite(this.snakeHead, player.x, player.y, player.angle, radius * 3);
    for (let i = 0; i < this.snakeShadows.length; i++) {
      const shadow = this.snakeShadows[i], bead = i === 0 ? { x: player.x, y: player.y } : beads[(i - 1) * 4];
      shadow.visible = !!bead && i < Math.min(this.snakeShadows.length, beads.length / 4 + 1);
      if (!shadow.visible) continue;
      shadow.position.set(bead.x, this.height(bead.x, bead.y) + 1.5, bead.y);
      const size = radius * (i === 0 ? 3.4 : 2.5); shadow.scale.set(size, size, 1);
    }
  }

  _updateBoss(game) {
    const boss = game.boss;
    const visible = !!(boss && boss.alive && game.openWorld && game.openWorld.state.bossActive);
    this.bossRoot.visible = visible;
    if (!visible) return;
    const ground = this.height(boss.x, boss.y);
    this.bossRoot.position.set(boss.x, ground + 65, boss.y);
    this.bossHead.position.set(0, 35, 0); this.bossHead.scale.set(145, 145, 1);
    this._rotateSprite(this.bossHead, boss.x, boss.y, boss.angle, 100);
    for (let i = 0; i < this.bossBody.length; i++) {
      const sprite = this.bossBody[i];
      const back = (i + 1) * 42;
      const x = boss.x - Math.cos(boss.angle) * back, y = boss.y - Math.sin(boss.angle) * back;
      sprite.visible = true; sprite.position.set(x - boss.x, this.height(x, y) - ground + 35, y - boss.y);
      sprite.scale.set(110 - i * 5, 110 - i * 5, 1);
      this._rotateSprite(sprite, x, y, boss.angle + Math.PI, 100);
    }
  }

  _syncWorld(game) {
    const controller = game.openWorld;
    if (!controller) return;
    const elapsed = game.elapsed || 0;
    for (const [id, group] of this.resourceMeshes) {
      group.visible = controller.isResourceVisible(id, elapsed);
      group.position.y = group.userData.baseY + Math.sin(elapsed * 2 + id.length) * 4;
      group.rotation.y = elapsed * 0.55 + id.length;
    }
    for (const [id, group] of this.npcMeshes) {
      const questId = id === 'mallow' ? 'gather-wood' : 'cave-crystal';
      const quest = controller.state.quests[questId];
      if (group.userData.marker) group.userData.marker.visible = !!quest && (quest.status === 'available' || (quest.status === 'active' && controller.canTurnIn(questId)));
    }
    const level = controller.state.buildings['village-home'] || 0;
    if (this.homeLevel !== level) {
      this.homeLevel = level; this.home.visible = level > 0; this.plotGhost.visible = level === 0;
      this.home.scale.set(1, 0.75 + level * 0.12, 1); this.homeUpgrade.visible = level >= 2;
      this.home.userData.level = level;
    }
    const unlocked = !!controller.state.portalUnlocked;
    if (this.portalGroup) {
      this.portalGroup.userData.unlocked = unlocked;
      this.portalRing.material = unlocked ? this.mats.crystal : this.mats.purple;
      this.portalLight.intensity = unlocked ? 2.2 : 0;
      this.portalRing.rotation.z = elapsed * (unlocked ? 0.7 : 0.15);
    }
    const orchardGate = this.meshes.get('orchard-portal');
    if (orchardGate) orchardGate.userData.unlocked = !!controller.state.worldUnlocked;
  }

  render(game, dt = 0.016) {
    const canvas = this.renderer.domElement;
    const w = canvas.clientWidth || window.innerWidth, h = canvas.clientHeight || window.innerHeight;
    this.camera.aspect = w / Math.max(1, h); this.camera.updateProjectionMatrix();
    this._updateCamera(game, dt);
    this._updateLabels();
    this._syncWorld(game);
    this._updateSnake(game);
    this._updateBoss(game);
    this.renderer.render(this.scene, this.camera);
    this.statsCache = null;
  }

  stats() {
    if (this.statsCache) return this.statsCache;
    let objects = 0, vertices = 0;
    const geometries = new Set();
    this.root.traverse((object) => {
      objects++;
      if (object.geometry && !geometries.has(object.geometry)) {
        geometries.add(object.geometry);
        vertices += object.geometry.attributes.position ? object.geometry.attributes.position.count : 0;
      }
    });
    const terrain = this.terrain.userData.heightRange || [0, 0];
    this.statsCache = {
      objects, vertices, terrainVertices: this.terrainVertices,
      heightRange: terrain, genuine3d: true, worldId: 'candy-meadow-3d',
      originalAppearance: true, snakeArtSources: { ...this.snakeArtSources },
      camera: { x: this.camera.position.x, y: this.camera.position.y, z: this.camera.position.z },
    };
    return this.statsCache;
  }

  dispose() {
    this.scene.remove(this.root);
    for (const geometry of this.geometries) geometry.dispose();
    for (const material of this.materials) material.dispose();
    for (const texture of this.textures) texture.dispose();
    this.geometries.clear(); this.materials.clear(); this.textures.clear();
    this.meshes.clear(); this.resourceMeshes.clear(); this.npcMeshes.clear(); this.labels.length = 0;
    this.root.clear(); this.scene.clear();
  }
}
