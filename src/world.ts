export type Point = { x: number; z: number };
export let size = 29;
export const tau = 2 * Math.PI;
export function setSize(v: number) { size = v; }
export const distance = (a: Point, b: Point) =>
  Math.hypot(a.x - b.x, a.z - b.z);
export function rng(seed: number) {
  return () =>
    (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
}
export const colors = [
  "#16d6b7",
  "#ff6699",
  "#ad89ff",
  "#ff963c",
  "#5aa4ff",
  "#ff6380",
  "#f8bf20",
  "#7ece43",
  "#766eff",
];
export const names = [
  "You",
  "Peach",
  "Violet",
  "Citrus",
  "Bubbles",
  "Berry",
  "Sunny",
  "Bud",
  "Stardust",
];
export const stages = [0, 10, 24, 44, 72, 110],
  titles = ["Sprout", "Scout", "Sprite", "Bloom", "Royal", "Dragon"];
export function forest(seed = 456, sz: number = size, count = 145) {
  const rand = rng(seed),
    list: Point[] = [],
    b = sz + 1;
  for (let i = -b; i <= b; i += 2)
    for (const s of [-b, b]) list.push({ x: i, z: s }, { x: s, z: i });
  for (const [x, z] of [
    [-5, -2],
    [5.6, -2.6],
    [6, 3.4],
    [-6, 4],
    [-3.8, -5],
    [3.8, -5],
    [-8, 0],
    [8, 0],
  ])
    list.push({ x, z });
  const r = sz - 2;
  for (let i = 0; i < count; i++) {
    const p = { x: rand() * 2 * r - r, z: rand() * 2 * r - r };
    if (
      (Math.abs(p.x) < 8 && Math.abs(p.z) < 6) ||
      list.some((o) => distance(p, o) < 2.7)
    )
      continue;
    list.push(p);
  }
  return list;
}
export let trees = forest();
export function setForest(list: Point[]) { trees = list; }
export class Snake {
  id: number;
  x: number;
  z: number;
  angle = 0;
  goal = 0;
  score = 0;
  eaten = 0;
  safe = 0;
  ice = 0;
  meal = 10;
  think = 0;
  portalCd = 0;
  radius = 0.68;
  path: Point[] = [];
  constructor(id: number, x = 0, z = 0) {
    this.id = id;
    this.x = x;
    this.z = z;
    this.reset();
  }
  get level() {
    return stages.filter((v) => v <= this.eaten).length - 1;
  }
  reset() {
    this.path = Array.from({ length: 110 }, (_, i) => ({
      x: this.x - 0.17 * i * Math.cos(this.angle),
      z: this.z - 0.17 * i * Math.sin(this.angle),
    }));
  }
  get count() {
    return Math.min(109, 18 + this.eaten);
  }
  follow() {
    let prev: Point = this;
    for (let i = 0; i < 109; i++) {
      const p = this.path[i],
        d = distance(p, prev);
      if (d < 0.001) break;
      const k = 0.17 / d;
      p.x = prev.x + (p.x - prev.x) * k;
      p.z = prev.z + (p.z - prev.z) * k;
      prev = p;
    }
  }
}
