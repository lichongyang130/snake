/* Candy Meadow's real Three.js scene for Snake 2.0.
 * Coordinates intentionally match Game's x/y simulation plane: Three.js x = x,
 * Three.js z = y. No map image or painted backdrop is used for this level.
 */
import * as THREE from '../vendor/three/three.module.js';

const FALLBACK_LOCATIONS = [
  { id: 'mallow', kind: 'npc', name: 'Mallow', x: 2010, y: 1970, color: '#ff9fc6' },
  { id: 'luma', kind: 'npc', name: 'Luma', x: 3060, y: 2570, color: '#b9a3ff' },
  { id: 'forest', kind: 'landmark', name: 'Whisper Forest', x: 1660, y: 1770 },
  { id: 'cave', kind: 'landmark', name: 'Whisper Cave', x: 3100, y: 2700 },
  { id: 'home-plot', kind: 'build', name: 'Village Home Plot', x: 2350, y: 2250 },
  { id: 'crystal-gate', kind: 'portal', name: 'Crystal Gate', x: 3400, y: 1500 },
  { id: 'wood-1', kind: 'resource', resource: 'wood', name: 'Candywood', x: 1660, y: 1770, amount: 1 },
  { id: 'wood-2', kind: 'resource', resource: 'wood', name: 'Candywood', x: 1740, y: 1870, amount: 1 },
  { id: 'wood-3', kind: 'resource', resource: 'wood', name: 'Candywood', x: 1580, y: 1940, amount: 1 },
  { id: 'wood-4', kind: 'resource', resource: 'wood', name: 'Candywood', x: 1810, y: 1640, amount: 1 },
  { id: 'stone-1', kind: 'resource', resource: 'stone', name: 'Sugar Stone', x: 2450, y: 1800, amount: 1 },
  { id: 'stone-2', kind: 'resource', resource: 'stone', name: 'Sugar Stone', x: 2550, y: 1900, amount: 1 },
  { id: 'crystal-1', kind: 'resource', resource: 'crystal', name: 'Dream Crystal', x: 3000, y: 2600, amount: 1 },
  { id: 'crystal-2', kind: 'resource', resource: 'crystal', name: 'Dream Crystal', x: 3150, y: 2700, amount: 1 },
  { id: 'crystal-3', kind: 'resource', resource: 'crystal', name: 'Dream Crystal', x: 2920, y: 2750, amount: 1 },
];
// The classic rules module is loaded before this ES module in the main page.
// Reuse its catalog when available; the fallback keeps the renderer standalone.
const LOCATIONS = globalThis.OpenWorld && Array.isArray(globalThis.OpenWorld.LOCATIONS)
  ? globalThis.OpenWorld.LOCATIONS : FALLBACK_LOCATIONS;

const C = {
  grass: '#a9e6a6', grassLight: '#c9f2b6', road: '#f2d49b', roadEdge: '#d8a96f',
  trunk: '#9a6848', leaf: '#5fc47c', leafLight: '#8ddd8e', leafPink: '#f4a6c5',
  wall: '#fff0cf', wallPink: '#ffd0dc', roof: '#ef8fa9', roofPurple: '#a892df',
  door: '#8b5b46', window: '#8be4ff', stone: '#a9a4b7', dark: '#493b62',
  crystal: '#8be4ff', gold: '#ffd36e', white: '#fffdf4',
};

function material(color, options = {}) {
  return new THREE.MeshStandardMaterial({
    color, roughness: options.roughness ?? 0.72, metalness: options.metalness ?? 0.02,
    emissive: options.emissive || '#000000', emissiveIntensity: options.emissiveIntensity || 0,
    transparent: !!options.transparent, opacity: options.opacity ?? 1,
    flatShading: options.flatShading !== false,
  });
}

function labelSprite(text, color = '#fff8e9') {
  const canvas = document.createElement('canvas');
  canvas.width = 512; canvas.height = 96;
  const ctx = canvas.getContext('2d');
  ctx.clearRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = 'rgba(70, 50, 70, 0.82)';
  ctx.beginPath(); ctx.roundRect(8, 8, 496, 80, 28); ctx.fill();
  ctx.strokeStyle = 'rgba(255, 248, 233, 0.8)'; ctx.lineWidth = 4; ctx.stroke();
  ctx.fillStyle = color; ctx.font = 'bold 30px system-ui';
  ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
  ctx.fillText(text.toUpperCase(), 256, 50, 460);
  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  const sprite = new THREE.Sprite(new THREE.SpriteMaterial({ map: texture, transparent: true, depthTest: false }));
  sprite.scale.set(220, 42, 1);
  sprite.renderOrder = 20;
  sprite.userData.texture = texture;
  return sprite;
}

export class OpenWorldScene {
  constructor(scene, renderer) {
    this.scene = scene;
    this.renderer = renderer;
    this.group = new THREE.Group();
    this.group.name = 'CandyMeadowOpenWorld';
    this.group.userData.openWorld = true;
    scene.add(this.group);
    this.geometries = new Set();
    this.materials = new Set();
    this.textures = new Set();
    this.meshes = new Map();
    this.resourceMeshes = new Map();
    this.npcMeshes = new Map();
    this._built = false;
    this._makeSharedAssets();
    this._buildTerrain();
    this._buildVillage();
    this._buildForest();
    this._buildCave();
    this._buildLocations();
    this._built = true;
  }

  _geo(geometry) { this.geometries.add(geometry); return geometry; }
  _mat(color, options) {
    const mat = material(color, options);
    this.materials.add(mat);
    return mat;
  }
  _add(geometry, mat, parent = this.group, x = 0, y = 0, z = 0) {
    const mesh = new THREE.Mesh(this._geo(geometry), mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    parent.add(mesh);
    return mesh;
  }
  _group(id, kind, x, y) {
    const group = new THREE.Group();
    group.position.set(x, 0, y);
    group.userData.locationId = id;
    group.userData.kind = kind;
    this.group.add(group);
    this.meshes.set(id, group);
    return group;
  }
  _label(group, text, y = 110, color) {
    const sprite = labelSprite(text, color);
    this.textures.add(sprite.userData.texture);
    this.materials.add(sprite.material);
    sprite.position.y = y;
    group.add(sprite);
    return sprite;
  }

  _makeSharedAssets() {
    this.box = new THREE.BoxGeometry(1, 1, 1);
    this.sphere = new THREE.SphereGeometry(1, 18, 12);
    this.ico = new THREE.IcosahedronGeometry(1, 1);
    this.cylinder = new THREE.CylinderGeometry(1, 1, 1, 12);
    this.cone = new THREE.ConeGeometry(1, 1, 12);
    this.octa = new THREE.OctahedronGeometry(1, 0);
    this.torus = new THREE.TorusGeometry(1, 0.12, 8, 32);
    this.plane = new THREE.PlaneGeometry(1, 1);
    this.mats = {
      grass: this._mat(C.grass), grassLight: this._mat(C.grassLight), road: this._mat(C.road),
      roadEdge: this._mat(C.roadEdge), trunk: this._mat(C.trunk), leaf: this._mat(C.leaf),
      leafLight: this._mat(C.leafLight), leafPink: this._mat(C.leafPink), wall: this._mat(C.wall),
      wallPink: this._mat(C.wallPink), roof: this._mat(C.roof), roofPurple: this._mat(C.roofPurple),
      door: this._mat(C.door), window: this._mat(C.window, { emissive: C.window, emissiveIntensity: 0.18 }),
      stone: this._mat(C.stone), dark: this._mat(C.dark), crystal: this._mat(C.crystal, {
        emissive: C.crystal, emissiveIntensity: 0.45, roughness: 0.25,
      }), gold: this._mat(C.gold, { emissive: C.gold, emissiveIntensity: 0.22 }),
      white: this._mat(C.white), pink: this._mat('#ff9fc6'), purple: this._mat('#b9a3ff'),
    };
  }

  _road(a, b, width = 64) {
    const dx = b.x - a.x, dy = b.y - a.y;
    const length = Math.hypot(dx, dy);
    const road = this._add(this.box, this.mats.roadEdge, this.group, (a.x + b.x) / 2, 2, (a.y + b.y) / 2);
    road.scale.set(length + width, 3, width + 16);
    road.rotation.y = -Math.atan2(dy, dx);
    const top = this._add(this.box, this.mats.road, this.group, (a.x + b.x) / 2, 4, (a.y + b.y) / 2);
    top.scale.set(length + width, 3, width);
    top.rotation.y = road.rotation.y;
    top.userData.kind = 'road';
  }

  _buildTerrain() {
    const patches = [
      [2100, 2100, 510, this.mats.grassLight], [1660, 1770, 430, this.mats.grass],
      [3100, 2700, 390, this.mats.grass], [3400, 1500, 280, this.mats.grassLight],
    ];
    for (const [x, y, radius, mat] of patches) {
      const patch = this._add(new THREE.CircleGeometry(radius, 48), mat, this.group, x, 1, y);
      patch.rotation.x = -Math.PI / 2;
      patch.castShadow = false;
      patch.userData.kind = 'terrain';
    }
    // A river is geometry too, not a painted map feature.
    const river = this._add(this.box, this._mat('#78d5e8', { roughness: 0.25, emissive: '#78d5e8', emissiveIntensity: 0.08 }), this.group, 2660, 3, 2380);
    river.scale.set(920, 5, 150); river.rotation.y = -0.42; river.userData.kind = 'river';
    this._road({ x: 2100, y: 2100 }, { x: 1660, y: 1770 }, 72);
    this._road({ x: 2100, y: 2100 }, { x: 3100, y: 2700 }, 72);
    this._road({ x: 2100, y: 2100 }, { x: 3400, y: 1500 }, 58);
    this._road({ x: 2100, y: 2100 }, { x: 2350, y: 2250 }, 58);
  }

  _house(id, x, y, scale = 1, color = 'wall', roof = 'roof') {
    const group = this._group(id, 'building', x, y);
    const walls = this._add(this.box, this.mats[color], group, 0, 48 * scale, 0);
    walls.scale.set(150 * scale, 96 * scale, 120 * scale);
    const roofMesh = this._add(new THREE.ConeGeometry(1, 1, 4), this.mats[roof], group, 0, 125 * scale, 0);
    roofMesh.scale.set(115 * scale, 65 * scale, 100 * scale);
    roofMesh.rotation.y = Math.PI / 4;
    const door = this._add(this.box, this.mats.door, group, 0, 35 * scale, 62 * scale);
    door.scale.set( thirtyScale(scale), 65 * scale, 5);
    for (const side of [-1, 1]) {
      const windowMesh = this._add(this.box, this.mats.window, group, side * 45 * scale,  sixtyScale(scale), 62 * scale);
      windowMesh.scale.set(24 * scale, 26 * scale, 5);
    }
    group.userData.building = true;
    return group;
  }

  _buildVillage() {
    this._house('village-house-west', 1860, 2180, 0.9, 'wallPink', 'roofPurple');
    this._house('village-house-north', 2240, 1880, 0.82, 'wall', 'roof');
    this._house('village-house-east', 2450, 2070, 0.75, 'wallPink', 'roof');
    // A small well and market stall make the village a place, not just props.
    const well = this._group('village-well', 'landmark', 1990, 2240);
    const ring = this._add(new THREE.TorusGeometry(1, 0.18, 8, 24), this.mats.stone, well, 0, 20, 0);
    ring.rotation.x = Math.PI / 2; ring.scale.setScalar( fortyScale());
    const water = this._add(new THREE.CircleGeometry(1, 24), this.mats.window, well, 0, 8, 0);
    water.rotation.x = -Math.PI / 2; water.scale.setScalar(28);
    this._label(well, 'Candy Village', 125);
  }

  _buildForest() {
    const landmark = this._group('forest', 'landmark', 1660, 1770);
    this._label(landmark, 'Whisper Forest', 190);
    const trees = [
      [1470, 1600], [1540, 1510], [1660, 1480], [1810, 1510], [1910, 1630],
      [1450, 1780], [1510, 1950], [1640, 2070], [1810, 2010], [1940, 1830],
      [1570, 1690], [1740, 1740], [1870, 1910], [1510, 1840], [1700, 1900],
    ];
    trees.forEach(([x, y], index) => {
      const tree = this._group(`tree-${index}`, 'tree', x, y);
      const trunk = this._add(this.cylinder, this.mats.trunk, tree, 0, 42, 0);
      trunk.scale.set(13, 84, 13);
      const crown = this._add(this.ico, index % 3 === 0 ? this.mats.leafPink : index % 2 ? this.mats.leafLight : this.mats.leaf, tree, 0, 115, 0);
      crown.scale.set(52,  sixtyScale(0.9), 52);
      const crown2 = this._add(this.ico, this.mats.leaf, tree, 22, 145, -8);
      crown2.scale.setScalar(34);
      tree.rotation.y = index * 1.7;
    });
  }

  _buildCave() {
    const landmark = this._group('cave', 'landmark', 3100, 2700);
    this._label(landmark, 'Whisper Cave', 215);
    const cave = this._group('cave-entrance', 'cave', 3100, 2700);
    const mouth = this._add(new THREE.CircleGeometry(1, 32), this.mats.dark, cave, 0, 70, 35);
    mouth.scale.set(85, seventyScale(), 1);
    for (const side of [-1, 1]) {
      const pillar = this._add(this.ico, this.mats.stone, cave, side *  ninetyScale(), 65, 0);
      pillar.scale.set(55, 90, 60);
    }
    const top = this._add(this.ico, this.mats.stone, cave, 0, 145, 0);
    top.scale.set(110, 45, 65);
    for (let i = 0; i < 5; i++) {
      const crystal = this._add(this.octa, this.mats.crystal, cave, -110 + i * 55, 25 + (i % 2) * 18, 65 + (i % 3) * 18);
      crystal.scale.set(12,  thirtyScale(1.4), 12); crystal.rotation.z = (i - 2) * 0.15;
    }
  }

  _buildLocations() {
    for (const item of LOCATIONS) {
      if (item.kind === 'npc') this._npc(item);
      else if (item.kind === 'resource') this._resource(item);
      else if (item.kind === 'build') this._buildPlot(item);
      else if (item.kind === 'portal') this._portal(item);
    }
    // The landmark groups created by terrain builders carry their labels.
    for (const id of ['forest', 'cave']) {
      const group = this.meshes.get(id);
      if (group && !group.children.some((child) => child.isSprite)) this._label(group, id === 'forest' ? 'Whisper Forest' : 'Whisper Cave', 190);
    }
  }

  _npc(item) {
    const group = this._group(item.id, 'npc', item.x, item.y);
    const body = this._add(this.sphere, item.id === 'mallow' ? this.mats.pink : this.mats.purple, group, 0,  thirtyScale(1.4), 0);
    body.scale.set( thirtyScale(), 42,  thirtyScale());
    const head = this._add(this.sphere, this.mats.white, group, 0, 88, 0);
    head.scale.setScalar( thirtyScale(0.9));
    for (const side of [-1, 1]) {
      const eye = this._add(this.sphere, this.mats.dark, group, side * 10, 94, 24);
      eye.scale.setScalar(4);
    }
    const hat = this._add(this.cone, item.id === 'mallow' ? this.mats.gold : this.mats.crystal, group, 0, 125, 0);
    hat.scale.set(28, 38, 28);
    const marker = this._add(this.torus, this.mats.gold, group, 0, 175, 0);
    marker.rotation.x = Math.PI / 2; marker.scale.setScalar(16); marker.userData.kind = 'quest-marker';
    this._label(group, item.name, 215, item.color);
    group.userData.marker = marker;
    this.npcMeshes.set(item.id, group);
  }

  _resource(item) {
    const group = this._group(item.id, 'resource', item.x, item.y);
    if (item.resource === 'wood') {
      const log = this._add(this.cylinder, this.mats.trunk, group, 0, 22, 0);
      log.rotation.z = Math.PI / 2; log.scale.set(13, 55, 13);
      const leaf = this._add(this.ico, this.mats.leafLight, group, 0,  fiftyScale(), 0);
      leaf.scale.set(25, 18, 25);
    } else if (item.resource === 'stone') {
      const rock = this._add(this.ico, this.mats.stone, group, 0, 25, 0);
      rock.scale.set(30, 25, 30);
    } else {
      const crystal = this._add(this.octa, this.mats.crystal, group, 0,  fortyScale(), 0);
      crystal.scale.set(18, 42, 18);
    }
    const ring = this._add(this.torus, this.mats.gold, group, 0, 5, 0);
    ring.rotation.x = Math.PI / 2; ring.scale.setScalar(35); ring.userData.kind = 'resource-ring';
    this.resourceMeshes.set(item.id, group);
  }

  _buildPlot(item) {
    const group = this._group(item.id, 'build', item.x, item.y);
    const base = this._add(this.box, this.mats.roadEdge, group, 0, 5, 0);
    base.scale.set(190, 10, 160);
    for (const x of [-80, 80]) for (const z of [-65, 65]) {
      const post = this._add(this.cylinder, this.mats.gold, group, x, 35, z);
      post.scale.set(6, 70, 6);
    }
    this.plotGhost = new THREE.Group();
    group.add(this.plotGhost);
    const ghost = this._add(this.box, this._mat(C.gold, { transparent: true, opacity: 0.28 }), this.plotGhost, 0, 45, 0);
    ghost.scale.set(130, 90, 100);
    this._label(group, 'HOME PLOT', 150);
    this.home = this._house('village-home', item.x, item.y, 1, 'wallPink', 'roof');
    // _house registers a second location with the same plot's world position;
    // keep the interactive plot as the canonical location id.
    this.home.userData.locationId = 'village-home';
    this.home.visible = false;
    this.homeLevel = 0;
    this.homeUpgrade = this._add(this.octa, this.mats.crystal, this.home, 0, 180, 0);
    this.homeUpgrade.scale.set(18, 32, 18); this.homeUpgrade.visible = false;
  }

  _portal(item) {
    const group = this._group(item.id, 'portal', item.x, item.y);
    this.portalRing = this._add(this.torus, this.mats.purple, group, 0,  ninetyScale(), 0);
    this.portalRing.scale.set( seventyScale(), seventyScale(), seventyScale());
    for (const side of [-1, 1]) {
      const pillar = this._add(this.cylinder, this.mats.stone, group, side * 95, 60, 0);
      pillar.scale.set(18, 120, 18);
    }
    this.portalLight = new THREE.PointLight(C.crystal, 0, 360, 2);
    this.portalLight.position.set(0, 90, 0); group.add(this.portalLight);
    this._label(group, 'CRYSTAL GATE', 220);
    group.userData.unlocked = false;
  }

  sync(game, dt = 0.016) {
    const controller = game && game.openWorld;
    this.group.visible = !!controller;
    if (!controller) return;
    const elapsed = Number.isFinite(game.elapsed) ? game.elapsed : 0;
    for (const [id, group] of this.resourceMeshes) {
      group.visible = controller.isResourceVisible(id, elapsed);
      group.rotation.y = elapsed * 0.7 + id.length;
      group.position.y = Math.sin(elapsed * 2 + id.length) * 5;
    }
    for (const [id, group] of this.npcMeshes) {
      group.position.y = Math.sin(elapsed * 1.8 + (id === 'mallow' ? 0 : 2)) * 3;
      const questId = id === 'mallow' ? 'gather-wood' : 'cave-crystal';
      const quest = controller.state.quests[questId];
      const marker = group.userData.marker;
      if (marker) marker.visible = quest.status === 'available' ||
        (quest.status === 'active' && controller.canTurnIn(questId));
    }
    const level = controller.state.buildings['village-home'] || 0;
    if (this.homeLevel !== level) {
      this.homeLevel = level;
      this.home.visible = level > 0;
      this.plotGhost.visible = level === 0;
      this.home.scale.set(1, 0.75 + level * 0.12, 1);
      this.homeUpgrade.visible = level >= 2;
      this.home.userData.level = level;
    }
    if (this.portalRing) {
      const unlocked = !!controller.state.portalUnlocked;
      this.portalRing.material = unlocked ? this.mats.crystal : this.mats.purple;
      this.portalRing.rotation.z = elapsed * (unlocked ? 0.7 : 0.15);
      this.portalLight.intensity = unlocked ? 2.2 : 0;
      const group = this.meshes.get('crystal-gate');
      if (group) group.userData.unlocked = unlocked;
    }
  }

  stats() {
    let objects = 0, vertices = 0;
    const geometries = new Set();
    this.group.traverse((object) => {
      objects++;
      if (object.geometry && !geometries.has(object.geometry)) {
        geometries.add(object.geometry);
        vertices += object.geometry.attributes.position ? object.geometry.attributes.position.count : 0;
      }
    });
    return { objects, vertices, openWorld: true, worldId: 'candy-meadow' };
  }

  dispose() {
    this.scene.remove(this.group);
    for (const geometry of this.geometries) geometry.dispose();
    for (const mat of this.materials) mat.dispose();
    for (const texture of this.textures) texture.dispose();
    this.geometries.clear(); this.materials.clear(); this.textures.clear();
    this.meshes.clear(); this.resourceMeshes.clear(); this.npcMeshes.clear();
    this.group.clear();
  }
}

// Small scale helpers keep the procedural geometry readable without changing
// the simulation's world-unit scale.
function thirtyScale(value = 1) { return 30 * value; }
function fortyScale(value = 1) { return 40 * value; }
function fiftyScale(value = 1) { return 50 * value; }
function sixtyScale(value = 1) { return 60 * value; }
function seventyScale(value = 1) { return 70 * value; }
function ninetyScale(value = 1) { return 90 * value; }
