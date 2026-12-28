import { player as career, paintColors } from "./progress.ts";
import * as T from "three";
import { Snake, colors, trees, tau, rng, type Point } from "./world.ts";
const sphere = new T.SphereGeometry(1, 24, 16),
  plastic = new T.MeshStandardMaterial({ roughness: 0.32 });
const obj = new T.Object3D();
export class Batch extends T.InstancedMesh {
  constructor(
    n: number,
    geo: T.BufferGeometry = sphere,
    mat: T.Material = plastic,
  ) {
    super(geo, mat, n);
    this.count = 0;
    this.frustumCulled = false;
  }
  put(
    x: number,
    y: number,
    z: number,
    w: number,
    h: number,
    d: number,
    color: string,
    angle = 0,
  ) {
    obj.position.set(x, y, z);
    obj.scale.set(w, h, d);
    obj.rotation.set(0, 0, angle);
    obj.updateMatrix();
    this.setMatrixAt(this.count, obj.matrix);
    this.setColorAt(this.count++, new T.Color(color));
  }
  flush() {
    this.instanceMatrix.needsUpdate = true;
    if (this.instanceColor) this.instanceColor.needsUpdate = true;
  }
}
export function paint(n: number, draw: (c: CanvasRenderingContext2D) => void) {
  const b = document.createElement("canvas");
  b.width = b.height = n;
  draw(b.getContext("2d")!);
  const t = new T.CanvasTexture(b);
  t.colorSpace = T.SRGBColorSpace;
  return t;
}
export const shade = new T.MeshBasicMaterial({
  transparent: true,
  depthWrite: false,
  map: paint(64, (c) => {
    const g = c.createRadialGradient(32, 32, 0, 32, 32, 32);
    g.addColorStop(0, "#51272799");
    g.addColorStop(1, "#51272700");
    c.fillStyle = g;
    c.fillRect(0, 0, 64, 64);
  }),
});
export const flat = new T.PlaneGeometry().rotateX(-Math.PI / 2);
export type Palette = { base: string; spots: [string, string]; paths: [string, string, string]; speck: [string, string]; shadow: string; trees: string[]; trunk: string; cap: string; capTop: string; flowers: [string, string]; flowerCore: string; bg: string; capEvery: number };
export const THEMES: Record<string, Palette> = {
  meadow: { base: "#91dc77", spots: ["#50bb6928", "#e0ff8f50"], paths: ["#e2f788", "#eba762", "#ffcf88"], speck: ["#ffffcc65", "#cb874320"], shadow: "#283920", trees: ["#fb5279", "#54c88c", "#ff89ac", "#fe9043", "#89cf3e"], trunk: "#bd6940", cap: "#fff6d2", capTop: "#fff6db", flowers: ["#fffef1", "#ff83ac"], flowerCore: "#ffab26", bg: "#9ddd80", capEvery: 3 },
  honey: { base: "#d9e26a", spots: ["#b7a83e2e", "#fff3a050"], paths: ["#f7e39a", "#e8b96a", "#ffdf9e"], speck: ["#fff8cc70", "#d9a03a26"], shadow: "#4a3a14", trees: ["#ffb61e", "#ffe27a", "#ff9d2e", "#ffd94d", "#fff3b0"], trunk: "#9a6a30", cap: "#fff8dc", capTop: "#fffbe8", flowers: ["#fffef1", "#ffb3d9"], flowerCore: "#ff8f15", bg: "#f2e39a", capEvery: 2 },
  moon: { base: "#69b08c", spots: ["#4d8a6e30", "#a8e6c850"], paths: ["#b8d8c8", "#7fae9c", "#d8e8dc"], speck: ["#e8ffe870", "#3f7a5c30"], shadow: "#14332a", trees: ["#b48ce8", "#7ad0e8", "#ff9ad5", "#8ce8b0", "#d0b8ff"], trunk: "#5a4a72", cap: "#e8f4ff", capTop: "#f4faff", flowers: ["#e8f8ff", "#ffb8e8"], flowerCore: "#ffe27a", bg: "#8fd0b0", capEvery: 4 },
  frost: { base: "#cfe9f2", spots: ["#ffffff30", "#a8d4e830"], paths: ["#ffffff", "#e8f4fa", "#ffffff"], speck: ["#ffffff70", "#b8d8e828"], shadow: "#5a7a8a", trees: ["#8fd8f2", "#ffffff", "#b8ecff", "#6fc4e8", "#d8f4ff"], trunk: "#7a9ab0", cap: "#ffffff", capTop: "#ffffff", flowers: ["#ffffff", "#ffd8f2"], flowerCore: "#ffb8d8", bg: "#cfeaf5", capEvery: 3 },
  dusk: { base: "#e8a86a", spots: ["#c97a4030", "#ffd8a050"], paths: ["#ffd88a", "#e88a5a", "#ffca7a"], speck: ["#ffe8b870", "#b85a3028"], shadow: "#4a2410", trees: ["#ff7a4d", "#ffb84d", "#ff5a7a", "#ffc46b", "#ff9a5a"], trunk: "#7a3a20", cap: "#ffe8c8", capTop: "#fff2dc", flowers: ["#fff0d8", "#ff9ab8"], flowerCore: "#ff7a3a", bg: "#f2b884", capEvery: 3 },
};
export function landscape(scene: T.Scene, list: Point[] = trees, pal: Palette = THEMES.meadow) {
  const group = new T.Group();
  const rand = rng(77),
    map = paint(2048, (c) => {
      c.translate(1024, 1024);
      c.scale(32, 32);
      c.fillStyle = pal.base;
      c.fillRect(-32, -32, 64, 64);
      for (let i = 0; i < 3000; i++) {
        c.fillStyle = i % 2 ? pal.spots[0] : pal.spots[1];
        c.beginPath();
        c.arc(rand() * 64 - 32, rand() * 64 - 32, rand() * 0.65, 0, tau);
        c.fill();
      }
      for (const [w, col] of [
        [5.45, pal.paths[0]],
        [5.2, pal.paths[1]],
        [5, pal.paths[2]],
      ] as const) {
        c.lineWidth = w;
        c.strokeStyle = col;
        c.beginPath();
        c.moveTo(-32, -3);
        c.bezierCurveTo(-7, 8, 6, -6, 32, 3);
        c.moveTo(-2, -32);
        c.bezierCurveTo(7, -11, -7, 12, 2, 32);
        c.stroke();
        c.beginPath();
        c.arc(0, 0, 18, 0, tau);
        c.stroke();
      }
      for (let i = 0; i < 16000; i++) {
        c.fillStyle = i % 2 ? pal.speck[0] : pal.speck[1];
        c.beginPath();
        c.ellipse(rand() * 64 - 32, rand() * 64 - 32, rand() * 0.13, 0.045, 0, 0, tau);
        c.fill();
      }
      for (const { x, z } of list) {
        const g = c.createRadialGradient(x, z, 0, x, z, 1.65);
        g.addColorStop(0, pal.shadow + "a0");
        g.addColorStop(1, pal.shadow + "00");
        c.fillStyle = g;
        c.fillRect(x - 2, z - 2, 4, 4);
      }
    });
  group.add(
    new T.Mesh(
      new T.PlaneGeometry(64, 64).rotateX(-Math.PI / 2),
      new T.MeshBasicMaterial({ map }),
    ),
  );
  const tiles = new Map<string, Batch>();
  function tile(x: number, z: number) {
    const key = Math.floor(x / 9) + ":" + Math.floor(z / 9);
    let b = tiles.get(key);
    if (!b) {
      b = new Batch(1700, new T.SphereGeometry(1, 10, 7));
      tiles.set(key, b);
      group.add(b);
    }
    return b;
  }
  list.forEach(({ x, z }, i) => {
    const b = tile(x, z),
      r = 0.78 + rand() * 0.47,
      cap = i % pal.capEvery === 0,
      col = pal.trees[i % pal.trees.length];
    b.put(x, 0.63, z, 0.31, 0.84, 0.31, cap ? pal.cap : pal.trunk);
    b.put(x, 1.35, z, r, cap ? 0.58 : r, r, col);
    for (let j = 0; j < 8; j++) {
      const a = (j * tau) / 8,
        u = x + Math.cos(a) * r * 0.69,
        v = z + Math.sin(a) * r * 0.69;
      b.put(u, cap ? 1.73 : 1.48, v, cap ? 0.15 : 0.56, cap ? 0.1 : 0.65, cap ? 0.15 : 0.56, cap ? pal.capTop : col);
    }
    if (!cap) b.put(x, 2.05, z, 0.75, 0.65, 0.78, col);
  });
  for (let i = 0; i < 540; i++) {
    const x = rand() * 58 - 29, z = rand() * 58 - 29;
    if (Math.abs(z) < 2 || Math.abs(x) < 2) continue;
    const b = tile(x, z);
    for (let j = 0; j < 5; j++)
      b.put(x + 0.12 * Math.sin((j * tau) / 5), 0.09, z + 0.12 * Math.cos((j * tau) / 5), 0.1, 0.06, 0.1, i % 3 ? pal.flowers[0] : pal.flowers[1]);
    b.put(x, 0.15, z, 0.093, 0.08, 0.093, pal.flowerCore);
  }
  for (const b of tiles.values()) {
    b.frustumCulled = true;
    b.computeBoundingSphere();
    b.flush();
  }
  scene.add(group);
  return group;
}

const faces = Array.from({ length: 4 }, (_, i) =>
  paint(256, (c) => {
    function dot(x: number, y: number, w: number, h: number, color: string) {
      c.fillStyle = color;
      c.beginPath();
      c.ellipse(x, y, w, h, 0, 0, tau);
      c.fill();
    }
    c.strokeStyle = "#362032";
    c.lineWidth = 7;
    c.lineCap = "round";
    for (const s of [-1, 1]) {
      const x = 128 + s * 51;
      dot(x + s * 24, 154, 19, 10, "#ff889d");
      if (i === 1 || i === 3) {
        c.beginPath();
        c.moveTo(x - 16, 117);
        c.quadraticCurveTo(x, 98, x + 16, 117);
        c.stroke();
      } else {
        dot(x, 107, 28, 36, "#fffdf6");
        dot(x + 4, 110, 23, 31, "#35203b");
        dot(x + 3, 128, 14, 8, "#844265");
        dot(x - 3, 97, 8, 9, "white");
        dot(x + 12, 116, 4, 4, "white");
      }
    }
    if (i >= 2) {
      dot(128, 157, 21, 24, "#4f2038");
      dot(128, 169, 15, 9, "#ff7183");
    } else {
      c.beginPath();
      c.moveTo(109, 151);
      c.quadraticCurveTo(128, 175, 147, 151);
      c.stroke();
    }
  }),
);
export class Jelly {
  head = new T.Group();
  mat = new T.MeshPhysicalMaterial({ roughness: 0.27, clearcoat: 0.6 });
  ball = new T.Mesh(sphere, this.mat);
  face = new T.Sprite(
    new T.SpriteMaterial({ map: faces[0], depthWrite: false }),
  );
  geo = new T.BufferGeometry();
  pos = new T.BufferAttribute(new Float32Array(110 * 12 * 3), 3);
  tube = new T.Mesh(this.geo, this.mat);
  hat = new Batch(20);
  normal = this.pos.clone();
  constructor(scene: T.Scene) {
    this.geo.setAttribute("position", this.pos);
    this.geo.setAttribute("normal", this.normal);
    const indices: number[] = [];
    for (let i = 0; i < 109; i++)
      for (let j = 0; j < 12; j++) {
        const a = i * 12 + j,
          b = i * 12 + ((j + 1) % 12);
        indices.push(a, a + 12, b, b, a + 12, b + 12);
      }
    this.geo.setIndex(indices);
    this.mat.side = T.DoubleSide;
    this.tube.frustumCulled = false;
    this.head.add(this.ball, this.face, this.hat);
    this.head.rotation.x = -0.82;
    this.face.position.z = 1.02;
    this.face.scale.setScalar(1.94);
    scene.add(this.head, this.tube);
  }
  draw(s: Snake, t: number, color: string, shadows: Batch, hit: boolean) {
    const r = s.radius,
      p = s.path,
      n = s.count;
    this.mat.color.set(s.ice > 0 ? "#adfaff" : color);
    this.head.position.set(s.x, r, s.z);
    this.head.scale.setScalar(r);
    this.ball.scale.set(
      1.08,
      0.96 + Math.sin(t * 4) * 0.025 + (s.meal < 0.18 ? 0.08 : 0),
      1,
    );
    this.face.material.map =
      faces[hit ? 3 : s.meal < 0.22 ? 2 : (t + s.id) % 3.7 < 0.14 ? 1 : 0];
    this.face.position.x = Math.cos(s.angle) * 0.11;
    const h = this.hat;
    h.count = 0;
    if (!s.id) {
      if (s.level < 3) {
        h.put(-0.19, 1.08, 0, 0.33, 0.14, 0.18, "#80d725", -0.5);
        h.put(0.16, 1.14, 0, 0.17, 0.35, 0.17, "#b3f62f", -0.6);
      } else {
        h.put(0, 0.98, 0, 0.52, 0.16, 0.4, "#ffb31b");
        for (let i = -1; i <= 1; i++)
          h.put(
            i * 0.32,
            1.13,
            0,
            0.14,
            i ? 0.24 : 0.35,
            0.15,
            s.level === 3 ? "#ff6aa4" : "#ffdc33",
          );
      }
      const skin = career.active;
      if (skin) {
        const col = paintColors[skin];
        const petals = skin === 1 ? 5 : skin === 6 ? 6 : skin + 2;
        for (let a = 0; a < petals; a++) {
          const u = (2 * Math.PI * a) / petals;
          h.put(
            0.42 + 0.15 * Math.cos(u),
            0.87 + 0.15 * Math.sin(u),
            0.43,
            0.12,
            0.065,
            0.09,
            skin === 5 ? paintColors[a % 8] : col,
            u,
          );
        }
        h.put(
          0.42,
          0.87,
          0.53,
          0.1,
          0.1,
          0.09,
          skin === 4 ? "#fff5b1" : "#ffe355",
        );
      }
      h.flush();
    }
    shadows.put(s.x, 0.015, s.z, 3 * r, 1, 2.8 * r, "white");
    for (let i = 0; i <= n; i++) {
      const a = p[Math.max(0, i - 1)],
        b = p[i],
        d = p[Math.min(n, i + 1)],
        ang = Math.atan2(d.z - a.z, d.x - a.x),
        w =
          r *
          0.69 *
          Math.sqrt(1 - (i / n) ** 4) *
          (1 + 0.25 * Math.exp(-((s.meal * 26 - i) ** 2) / 5));
      if (i % 3 === 0)
        shadows.put(b.x, 0.01, b.z, w * 2.6, 1, w * 2.6, "white");
      for (let j = 0; j < 12; j++) {
        const u = (j * tau) / 12,
          X = -Math.sin(ang) * Math.cos(u),
          Y = Math.sin(u),
          Z = Math.cos(ang) * Math.cos(u);
        this.pos.setXYZ(
          i * 12 + j,
          b.x + w * X,
          0.05 + w * (1 + Y),
          b.z + w * Z,
        );
        this.normal.setXYZ(i * 12 + j, X, Y, Z);
      }
    }
    this.geo.setDrawRange(0, n * 72);
    this.pos.needsUpdate = this.normal.needsUpdate = true;
  }
}
export { colors };
