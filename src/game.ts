import {
  Snake,
  trees,
  rng,
  distance,
  tau,
  size,
  forest,
  setSize,
  setForest,
  titles,
  type Point,
} from "./world.ts";
export const powers = [
  "Giant",
  "Star",
  "Fire",
  "Ice",
  "Bolt",
  "Rainbow",
  "Ghost",
  "Gold",
];
export const hues = [
  "#64ec73",
  "#ffde37",
  "#ff5b35",
  "#51d8ff",
  "#ffbd13",
  "#ff70cc",
  "#b690ff",
  "#ffa91a",
];
export const events = [
  "Candy Rain",
  "Golden Hour",
  "The Hunt",
  "Twilight Mist",
  "Chest Rush",
  "Magnet Storm",
];
export const mods = [
  "Feast · Extra candy",
  "Gale · Faster rivals",
  "Lucky · More gold candy",
];
export const day = () => {
  const d = new Date();
  return d.getFullYear() * 10000 + (d.getMonth() + 1) * 100 + d.getDate();
};
export type Drop = Point & { kind: number; wait: number };
const clamp = (v: number, a: number, b: number) => Math.min(b, Math.max(a, v));
const ahead = (p: Point, a: number, d: number) => ({
  x: p.x + Math.cos(a) * d,
  z: p.z + Math.sin(a) * d,
});
import { levels } from './levels.ts';
export class Game {
  levelIndex = -1;
  get goal() { return levels[this.levelIndex]; }
  get cleared() {
    return !!this.goal && this.life > 0 && this.player.eaten >= this.goal.candy;
  }
  get trailOver() {
    return !!this.goal && (this.cleared || !this.life || this.time >= this.goal.seconds - 1e-8);
  }
  get raceOver() { return this.race > 0 && this.snakes.some((s) => s.eaten >= this.race); }
  get raceWon() { return this.race > 0 && this.player.eaten >= this.race; }
  player = new Snake(0);
  snakes = [this.player];
  team = false;
  speedMul = 1;
  race = 0;
  boss = false;
  bossDown = false;
  portals: { x: number; z: number; r: number; color: string }[] = [];
  movers: { bx: number; bz: number; x: number; z: number; ax: number; az: number; range: number; speed: number; phase: number }[] = [];
  iceZones: { x: number; z: number; r: number }[] = [];
  frozenByBot = new Set<Snake>();
  bots = Array.from({ length: 9 }, () => ({ power: -1, left: 0, cd: 0, dash: 0, target: -1 }));
  friendly(a: Snake, b: Snake) {
    return a === b || (this.team && a.id % 3 === b.id % 3);
  }
  ally(s: Snake) {
    return this.friendly(this.player, s);
  }
  food: Drop[] = [];
  shots: (Point & { a: number; life: number; owner?: Snake })[] = [];
  time = 0;
  life = 3;
  combo = 0;
  maxCombo = 0;
  chain = 0;
  kills = 0;
  power = -1;
  left = 0;
  cd = [0, 0, 0, 0];
  active = [0, 0, 0];
  pack = 0;
  applyPack(pack:number) {
    this.pack = pack;
    if (pack & 1) this.active[2] = 6;
    if (pack & 2) this.active[0] = 15;
    if (pack & 4) this.active[1] = 12;
    if (pack & 16) for (const s of this.snakes) if (s.id && !this.ally(s)) s.ice = 6;
  }
  event = -1;
  timer = 14;
  hit = 0;
  msg = "Spawn shield · 5s";
  notice = 2;
  rand: () => number;
  mod = -1;
  seed: number;
  effects: (Point & { color: string; tone: number; kind: string; mine: boolean })[] = [];
  constructor(seed?: number, cfg?: { size?: number; grove?: Point[]; speed?: number; race?: number; boss?: boolean; portals?: boolean; movers?: number; ice?: boolean }) {
    setSize(cfg?.size ?? 29);
    setForest(cfg?.grove ?? forest());
    this.speedMul = cfg?.speed ?? 1;
    this.race = cfg?.race ?? 0;
    this.boss = cfg?.boss ?? false;
    this.seed = seed ?? Math.floor(Math.random() * 4294967296);
    this.rand = rng(this.seed);
    if (seed) this.mod = seed % 3;
    this.player.safe = 5;
    for (let i = 1; i <= 8; i++) {
      const p = this.spot(7);
      const s = new Snake(i, p.x, p.z);
      s.radius = 0.46;
      this.snakes.push(s);
    }
    if (this.boss) {
      const b = this.snakes[1];
      b.eaten = 55;
      b.radius = 1.05;
    }
    const farSpot = (min: number) => {
      let p = this.spot(min);
      for (let tries = 0; tries < 40 && this.portals.some((o) => distance(o, p) < 11); tries++)
        p = this.spot(min);
      return p;
    };
    if (cfg?.portals) {
      const cols = ["#22d3ee", "#f472b6"];
      for (let pair = 0; pair < 2; pair++)
        for (let k = 0; k < 2; k++) {
          const s2 = farSpot(6);
          this.portals.push({ x: s2.x, z: s2.z, r: 1.15, color: cols[pair] });
        }
    }
    for (let i = 0; i < (cfg?.movers ?? 0); i++) {
      const s2 = this.spot(7), ang = this.rand() * tau;
      this.movers.push({
        bx: s2.x, bz: s2.z, x: s2.x, z: s2.z,
        ax: Math.cos(ang), az: Math.sin(ang),
        range: 3 + this.rand() * 2.5,
        speed: 0.7 + this.rand() * 0.6,
        phase: this.rand() * tau,
      });
    }
    if (cfg?.ice) for (let i = 0; i < 2; i++) {
      const s2 = this.spot(7);
      this.iceZones.push({ x: s2.x, z: s2.z, r: 4.2 });
    }
    for (let i = 0; i < (this.mod === 0 ? 570 : 420); i++)
      this.food.push({
        ...(i < 6 ? { x: 1.3 + i * 0.93, z: 0.1 * Math.sin(i) } : this.spot(2)),
        kind: i < 6 ? i % 3 : this.candy(),
        wait: 0,
      });
    for (let i = 0; i < 32; i++)
      this.food.push({
        ...(i === 0
          ? { x: 7, z: 0 }
          : i === 1
            ? { x: -2, z: -2.4 }
            : this.spot(5)),
        kind: 4 + (i % 8),
        wait: 0,
      });
    for (let i = 0; i < 7; i++)
      this.food.push({
        ...(i ? this.spot(6) : { x: 3, z: 2.7 }),
        kind: 12,
        wait: 0,
      });
  }
  candy() {
    return this.rand() < (this.mod === 2 ? 0.18 : 0.1)
      ? 3
      : Math.floor(this.rand() * 3);
  }
  spot(min: number) {
    for (let k = 0; k < 150; k++) {
      const r = size - 1, p = { x: this.rand() * 2 * r - r, z: this.rand() * 2 * r - r };
      if (
        distance(p, this.player) > min &&
        !trees.some((o) => distance(o, p) < 1.2)
      )
        return p;
    }
    return { x: 0, z: 3 };
  }
  say(msg: string) {
    this.msg = msg;
    this.notice = 1.6;
  }
  fx(p: Point, color: string, tone: number, kind = 'fx', mine = false) {
    this.effects.push({ x: p.x, z: p.z, color, tone, kind, mine });
  }
  get magnet() {
    return Math.max(
      this.active[0] || this.event === 5 || this.power === 7 ? 5 : 0,
      [3, 5].includes(this.power) ? 3 : 0,
    );
  }
  get strong() {
    return (
      this.active[1] > 0 || this.active[2] > 0 || [0, 1, 7].includes(this.power)
    );
  }
  skill(i: number) {
    if (this.cd[i] > 0 || !this.life) return;
    if (i < 3) {
      this.active[i] = Math.max(this.active[i], [5, 5, 3][i]);
      this.cd[i] = [10, 13, 6][i];
      this.say(["Magnet on!", "Shield up!", "Dash!"][i]);
    } else if (this.power === 2) {
      this.cd[3] = 0.5;
      this.shots.push({
        x: this.player.x,
        z: this.player.z,
        a: this.player.angle,
        life: 1.4,
      });
    } else if (this.power === 3) {
      this.cd[3] = 2;
      for (const s of this.snakes.slice(1))
        if (!this.ally(s) && distance(s, this.player) < 6) {
          this.frozenByBot.delete(s);
          s.ice = 3;
        }
    } else return;
    this.fx(this.player, "#fff09e", 880, 'skill', true);
  }
  eat(s: Snake, f: Drop) {
    const k = f.kind;
    f.wait = k === 12 ? 26 : k >= 4 ? 16 : this.event === 0 ? 0.45 : 2;
    s.meal = 0;
    if (k >= 4) {
      if (s.id) {
        const bot = this.bots[s.id];
        bot.power = k === 12 ? Math.floor(this.rand() * 8) : k - 4;
        bot.left = 6;
        if (k === 12) s.score += this.event === 4 ? 150 : 100;
        this.fx(s, hues[bot.power], 650, 'power', false);
        return;
      }
      this.power = k === 12 ? Math.floor(this.rand() * 8) : k - 4;
      this.left = 12;
      this.cd[3] = 0;
      if (k === 12) s.score += this.event === 4 ? 150 : 100;
      this.say((k === 12 ? "Chest · " : "") + powers[this.power] + " mode");
      this.fx(s, hues[this.power], 950, k === 12 ? 'chest' : 'power', true);
      return;
    }
    const before = s.level;
    s.eaten++;
    if (s.id) {
      const power = this.bots[s.id].power;
      s.score += (k === 3 ? 50 : 10) * (power === 7 || power === 5 ? 2 : 1);
      return;
    }
    this.combo++;
    this.maxCombo = Math.max(this.combo, this.maxCombo);
    this.chain = 2.6;
    s.score +=
      (k === 3 ? 50 : 10) *
      (this.power === 7 ? 3 : this.power === 5 ? 2 : 1) *
      (this.event === 1 ? 3 : 1) *
      Math.min(5, 1 + Math.floor(this.combo / 5));
    this.fx(f, "#fff4a2", 490 + (this.combo % 12) * 40, 'eat', true);
    if (s.level > before) {
      s.safe = Math.max(s.safe, 2);
      this.say("Evolved · " + titles[s.level]);
      this.fx(s, "#ff76a7", 1200, 'evolve', true);
    }
  }
  defeat(s: Snake, winner = this.player) {
    this.frozenByBot.delete(s);
    if (this.boss && s.id === 1 && !this.bossDown) {
      this.bossDown = true;
      s.eaten = 0;
      winner.score += 300;
      if (!winner.id) this.say("Boss down! +300");
    }
    winner.score += winner.id ? 50 : 75;
    if (!winner.id) this.kills++;
    Object.assign(this.bots[s.id], { power: -1, left: 0, dash: 0, cd: 3, target: -1 });
    this.fx(s, "#ff879e", 230, 'ko', !winner.id);
    Object.assign(s, this.spot(9), {
      safe: 3,
      think: 0,
      ice: 0,
      score: Math.max(0, s.score - 50),
    });
    s.reset();
  }
  strength(s: Snake) {
    if (s.ice > 0) return -1;
    const boosted = s.id ? [0, 1, 7].includes(this.bots[s.id].power) : this.strong;
    return s.level + (boosted ? 6 : 0);
  }
  steer(s: Snake) {
    const bot = this.bots[s.id], strength = this.strength(s);
    let target: Snake | undefined, bestTarget = Infinity, flee = false;
    for (const other of this.snakes) {
      if (this.friendly(s, other) || other.safe > 0 ||
          (other.id ? this.bots[other.id].power : this.power) === 6) continue;
      const d = distance(s, other), advantage = strength - this.strength(other);
      const danger = advantage < 0 && d < 5;
      const hunt = !other.id && (this.event === 2 || (s.id % 3 === 0 && d < 7));
      if (!danger && !hunt && (d > 6 || (advantage <= 0 && bot.power !== 2 && bot.power !== 3))) continue;
      const cost = danger ? d - 10 : d;
      if (cost < bestTarget) {
        target = other;
        bestTarget = cost;
        flee = danger;
      }
    }
    let goal = s.angle;
    bot.target = target && !flee ? target.id : -1;
    if (target) {
      const d = distance(s, target);
      const speed = target.id ? 2.1 + target.id * 0.09 : 3.45;
      const lead = target.ice > 0 ? 0 : Math.min(2.4, speed * d * 0.14);
      let q = flee ? { x: 2*s.x-target.x, z: 2*s.z-target.z }
        : ahead(target, target.angle, lead);
      if (!flee && d > 1.4) {
        // Stable ID order reserves the center, then alternating flanks.
        let rank = 0;
        for (const peer of this.snakes) {
          if (!peer.id || peer.id >= s.id || peer.ice > 0 || peer.safe > 0 ||
              this.bots[peer.id].target !== target.id || distance(peer, target) > 8) continue;
          rank++;
        }
        if (rank) {
          const side = rank % 2 ? 1 : -1;
          const width = Math.min(2, Math.ceil(rank / 2) * 1.1, (d - 1.4) * 0.65);
          q = ahead(q, target.angle + side * Math.PI / 2, width);
        }
      }
      goal = Math.atan2(q.z - s.z, q.x - s.x);
      if (bot.cd <= 0 && s.safe <= 0 && d < 5) {
        if (bot.power === 3 && d < 3 && target.id && target.ice <= 0) {
          target.ice = 1;
          this.frozenByBot.add(target);
          bot.cd = 4;
        } else if (bot.power === 2 && Math.cos(s.angle - Math.atan2(target.z-s.z, target.x-s.x)) > 0.98) {
          this.shots.push({ x: s.x, z: s.z, a: s.angle, owner: s, life: 0.4 });
          bot.cd = 3;
        } else if ((flee || (d > 2 && bot.power !== 2 && bot.power !== 3)) && Math.cos(goal - s.angle) > 0.8) {
          bot.dash = 0.65;
          bot.cd = 7;
        }
      }
    } else {
      let best = Infinity;
      for (const f of this.food) {
        if (f.wait > 0) continue;
        const cost = distance(s, f) * (f.kind === 12 ? 0.35 : f.kind >= 4 && bot.left <= 0 ? 0.5 : f.kind === 3 ? 0.72 : 1);
        if (cost < best) {
          goal = Math.atan2(f.z - s.z, f.x - s.x);
          best = cost;
        }
      }
    }
    for (const turn of [0, 0.7, -0.7, 1.5, -1.5, Math.PI]) {
      const q = ahead(s, goal + turn, 1.25);
      if (
        Math.max(Math.abs(q.x), Math.abs(q.z)) < size - 0.3 &&
        !trees.some((o) => distance(q, o) < 1.13) &&
        !this.movers.some((o) => distance(q, o) < 1.7)
      ) {
        s.goal = goal + turn;
        break;
      }
    }
  }
  tick(dt: number) {
    if (!this.life || this.trailOver) return;
    const p = this.player;
    this.time += dt;
    for (const m of this.movers) {
      const off = Math.sin(this.time * m.speed + m.phase) * m.range;
      m.x = m.bx + m.ax * off;
      m.z = m.bz + m.az * off;
    }
    this.notice -= dt;
    this.hit -= dt;
    this.chain -= dt;
    if (this.chain <= 0) this.combo = 0;
    this.timer -= dt;
    if (this.timer <= 0) {
      if (this.event < 0) {
        this.event = Math.floor(this.rand() * 6);
        this.timer = 12;
        this.say(events[this.event]);
        if (this.event === 4)
          for (const f of this.food) if (f.kind === 12) f.wait = 0;
      } else {
        this.event = -1;
        this.timer = 16;
      }
    }
    this.left -= dt;
    if (this.left <= 0) this.power = -1;
    for (const arr of [this.cd, this.active])
      for (let i = 0; i < arr.length; i++) arr[i] = Math.max(0, arr[i] - dt);
    for (const bot of this.bots) {
      bot.cd -= dt;
      bot.dash -= dt;
      bot.left -= dt;
      if (bot.left <= 0) bot.power = -1;
    }
    for (const s of this.snakes) {
      const bot = this.bots[s.id];
      s.safe -= dt;
      s.meal += dt;
      s.ice -= dt;
      if (s.ice <= 0) this.frozenByBot.delete(s);
      s.think -= dt;
      if (s.ice > 0) continue;
      if (s.id && s.think <= 0) {
        this.steer(s);
        s.think = 0.18;
      }
      const diff = s.goal - s.angle,
        slip = !s.id && this.iceZones.some((z) => distance(s, z) < z.r) ? 0.32 : 1,
        turn = (s.id ? 4 : 8) * dt * slip;
      s.angle += clamp(Math.atan2(Math.sin(diff), Math.cos(diff)), -turn, turn);
      const speed = s.id
        ? (2.1 + s.id * 0.09) * this.speedMul * (this.boss && s.id === 1 ? 1.12 : 1) *
          (bot.dash > 0 || bot.power === 4 ? 1.35 : 1) *
          (this.event === 2 ? 1.5 : 1) *
          (this.mod === 1 ? 1.2 : 1)
        : 3.45 * this.speedMul * (this.active[2] ? 1.85 : 1) * (this.power === 4 ? 1.55 : 1);
      s.radius +=
        ((this.boss && s.id === 1 ? 1.05 : s.id ? 0.46 : 0.68 + s.level * 0.06) *
          (s === p && this.power === 0 ? 1.6 : 1) -
          s.radius) *
        dt *
        6;
      Object.assign(s, ahead(s, s.angle, speed * dt));
      if (s.id || this.power !== 6)
        for (const o of trees) {
          if (Math.abs(s.x - o.x) > 2) continue;
          const r = 0.38 + s.radius * 0.8;
          if (distance(s, o) < r)
            Object.assign(s, ahead(o, Math.atan2(s.z - o.z, s.x - o.x), r));
        }
      s.x = clamp(s.x, -size, size);
      s.z = clamp(s.z, -size, size);
      s.follow();
      for (const m of this.movers) {
        const r = 0.95 + s.radius * 0.7;
        if (Math.abs(s.x - m.x) < 2 && distance(s, m) < r)
          Object.assign(s, ahead(m, Math.atan2(s.z - m.z, s.x - m.x), r));
      }
      s.portalCd -= dt;
      if (this.portals.length && s.portalCd <= 0) {
        for (let pi = 0; pi < this.portals.length; pi++) {
          const po = this.portals[pi];
          if (Math.abs(s.x - po.x) < 2 && distance(s, po) < po.r + s.radius * 0.4) {
            const dest = this.portals[pi ^ 1];
            const np = ahead(dest, s.angle, 1.6);
            s.x = clamp(np.x, -size, size);
            s.z = clamp(np.z, -size, size);
            s.portalCd = 1.2;
            s.reset();
            this.fx({ x: po.x, z: po.z }, po.color, 700, 'portal', false);
            this.fx(s, dest.color, 700, 'portal', !s.id);
            break;
          }
        }
      }
    }
    for (const f of this.food) {
      if (f.wait > 0) {
        f.wait -= dt;
        if (f.wait <= 0 && f.kind !== 12) {
          Object.assign(f, this.spot(3));
          if (f.kind < 4) f.kind = this.candy();
        }
        continue;
      }
      if (f.kind < 4 && distance(f, p) < this.magnet)
        Object.assign(f, ahead(f, Math.atan2(p.z - f.z, p.x - f.x), dt * 11));
      for (const s of this.snakes) {
        if (s.id && s.ice > 0) continue;
        if (Math.abs(s.x - f.x) < 2 && distance(s, f) < s.radius + 0.15) {
          this.eat(s, f);
          break;
        }
      }
    }
    for (const b of this.shots) {
      Object.assign(b, ahead(b, b.a, 15 * dt));
      b.life -= dt;
      const owner = b.owner ?? p;
      for (const s of this.snakes)
        if (!this.friendly(owner, s) && s.safe <= 0 && distance(s, b) < 0.83 &&
            (s.id ? this.bots[s.id].power : this.power) !== 6) {
          if (s.id) this.defeat(s, owner);
          else if (!this.strong) this.hurt();
          b.life = 0;
          break;
        }
    }
    this.shots = this.shots.filter((b) => b.life > 0);
    for (const a of this.snakes) {
      if (!a.id || this.bots[a.id].power === 6) continue;
      for (const b of this.snakes) {
        if (a.safe > 0) break;
        if (b.id <= a.id || b.safe > 0 || this.friendly(a, b) || this.bots[b.id].power === 6) continue;
        if (distance(a, b) < a.radius + b.radius) {
          const diff = this.strength(a) - this.strength(b) || a.eaten - b.eaten;
          if (diff > 0) this.defeat(b, a);
          else if (diff < 0) this.defeat(a, b);
          else {
            a.goal = Math.atan2(a.z-b.z, a.x-b.x);
            b.goal = a.goal + Math.PI;
            a.think = b.think = 0.4;
          }
        } else if (b.path.some((v,i) => i > 5 && i < b.count && distance(a,v) < 0.61))
          this.defeat(a,b);
        else if (a.path.some((v,i) => i > 5 && i < a.count && distance(b,v) < 0.61))
          this.defeat(b,a);
      }
    }
    if (this.power === 6) return;
    for (const s of this.snakes) {
      if (!s.id || this.ally(s) || s.safe > 0 || this.bots[s.id].power === 6) continue;
      const head = distance(s, p) < s.radius + p.radius * 0.85;
      if (
        head ||
        s.path.some(
          (v, i) => i < s.count && distance(v, p) < p.radius * 0.8 + 0.24,
        )
      ) {
        if (this.strong || (s.ice > 0 && !this.frozenByBot.has(s))) this.defeat(s);
        else if (s.ice > 0) continue;
        else if (p.safe <= 0) this.hurt();
      } else if (
        p.path.some((v, i) => i > 5 && i < p.count && distance(s, v) < 0.68)
      )
        this.defeat(s);
    }
  }
  hurt() {
    this.life--;
    this.player.safe = 3;
    this.hit = 0.65;
    this.combo = 0;
    this.power = -1;
    this.say("Hit! Shield · 3s");
    this.fx(this.player, "#ff5155", 145, 'hurt', true);
  }
}
