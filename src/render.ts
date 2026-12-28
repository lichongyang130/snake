import { player as career, paintColors } from "./progress.ts";
import * as T from "three";
import { Batch, flat, shade, Jelly, landscape, paint, colors, THEMES } from "./art.ts";
import { Game, hues, powers } from "./game.ts";
import { tau, distance, trees, type Point } from "./world.ts";
const sweets = ["#ff3e83", "#ffb501", "#458aff", "#ffce00"];
export type Quality = "Low" | "Medium" | "High";
export class View {
  quality: Quality = "Medium";
  renderer = new T.WebGLRenderer({
    antialias: true,
    canvas: document.querySelector("canvas")!,
  });
  scene = new T.Scene();
  world!: T.Group;
  worldKey = "";
  mechSrc: Game | null = null;
  mechGroup = new T.Group();
  mechPortals: T.Group[] = [];
  mechMovers: T.Mesh[] = [];
  camera = new T.OrthographicCamera(-1, 1, 1, -1, 0.1, 180);
  models: Jelly[] = [];
  drops = new Batch(3000, new T.SphereGeometry(1, 14, 10));
  blocks = new Batch(100, new T.BoxGeometry());
  shadows = new Batch(1200, flat, shade);
  bits = new Batch(420, new T.OctahedronGeometry(), new T.MeshBasicMaterial());
  particles: { x: number; z: number; color: string; a: number; t: number }[] =
    [];
  shield = new T.Mesh(
    new T.SphereGeometry(1, 32, 20),
    new T.MeshBasicMaterial({
      transparent: true,
      opacity: 0.2,
      color: "#adffff",
      depthWrite: false,
    }),
  );
  ring = new T.Mesh(
    new T.RingGeometry(0.98, 1, 64).rotateX(-Math.PI / 2),
    new T.MeshBasicMaterial({
      color: "#ffffc2",
      transparent: true,
      opacity: 0.65,
    }),
  );
  zoom = 1;
  cx = 0;
  cz = 0;
  scale = 1;
  labels: T.Sprite[] = [];
  post = new T.Scene();
  screenCamera = new T.OrthographicCamera(-1, 1, 1, -1, 0, 2);
  target = new T.WebGLRenderTarget(1, 1, { samples: 2 });
  constructor() {
    this.post.add(
      new T.Mesh(
        new T.PlaneGeometry(2, 2),
        new T.ShaderMaterial({
          depthTest: false,
          depthWrite: false,
          uniforms: { frame: { value: this.target.texture } },
          vertexShader: `varying vec2 v;void main(){v=uv;gl_Position=vec4(position.xy,0.,1.);}`,
          fragmentShader: `uniform sampler2D frame;varying vec2 v;
 void main(){vec3 c=texture2D(frame,v).rgb;vec3 glow=vec3(0.);
 for(int i=0;i<6;i++){float a=float(i)*1.0472;glow+=max(texture2D(frame,v+vec2(cos(a),sin(a))*.004).rgb-.77,vec3(0.));}
 vec2 q=v-.5;gl_FragColor=vec4((c+glow*.065)*(1.-.32*dot(q,q)),1.);
 #include <colorspace_fragment>
 }`,
        }),
      ),
    );
    const light = new T.DirectionalLight("#fff4dd", 2.1);
    light.position.set(-4, 8, 4);
    this.scene.add(
      light,
      new T.HemisphereLight(0xfffaff, 0xffd6ba, 1.8),
      this.drops,
      this.blocks,
      this.shadows,
      this.bits,
      this.shield,
      this.ring,
    );
    this.world = landscape(this.scene, trees, THEMES.meadow);
    this.scene.add(this.mechGroup);
    for (let i = 0; i < 9; i++) this.models.push(new Jelly(this.scene));
    this.scene.background = new T.Color("#9ddd80");
    for (let i = 0; i < 32; i++) {
      const map = paint(128, (c) => {
        c.fillStyle = "white";
        c.beginPath();
        c.arc(64, 64, 58, 0, tau);
        c.fill();
        c.fillStyle = hues[i % 8];
        c.beginPath();
        c.arc(64, 64, 52, 0, tau);
        c.fill();
        c.fillStyle = "#422044";
        c.font = "bold 34px sans-serif";
        c.textAlign = "center";
        c.textBaseline = "middle";
        c.fillText(powers[i % 8], 64, 66, 94);
      });
      const m = new T.Sprite(new T.SpriteMaterial({ map }));
      this.labels.push(m);
      this.scene.add(m);
    }
    this.resize();
    addEventListener("resize", () => this.resize());
  }
  setQuality(quality: Quality) {
    if (quality === this.quality) return;
    this.quality = quality;
    this.resize();
  }
  setWorld(list: Point[], themeId: string) {
    const key = themeId + ":" + list.length + ":" + list.slice(0, 5).map((p) => p.x.toFixed(1) + "," + p.z.toFixed(1)).join(";");
    if (key === this.worldKey) return;
    this.worldKey = key;
    const pal = THEMES[themeId] ?? THEMES.meadow;
    this.scene.remove(this.world);
    this.world.traverse((o) => {
      const m = o as T.Mesh;
      m.geometry?.dispose();
      const mat = m.material as (T.Material & { map?: T.Texture }) | undefined;
      mat?.map?.dispose();
      mat?.dispose();
    });
    this.world = landscape(this.scene, list, pal);
    this.scene.background = new T.Color(pal.bg);
  }
  resize() {
    const cap = { Low: 1, Medium: innerWidth < 750 ? 1.3 : 1.65, High: 2.5 };
    this.renderer.setPixelRatio(Math.min(devicePixelRatio, cap[this.quality]));
    this.renderer.setSize(innerWidth, innerHeight);
  }
  syncMechanics(g: Game) {
    if (this.mechSrc === g) return;
    this.mechSrc = g;
    for (const child of [...this.mechGroup.children]) {
      this.mechGroup.remove(child);
      child.traverse((o) => {
        const m = o as T.Mesh;
        m.geometry?.dispose();
        const mat = m.material as (T.Material & { map?: T.Texture }) | undefined;
        mat?.map?.dispose();
        mat?.dispose();
      });
    }
    this.mechPortals = [];
    this.mechMovers = [];
    for (const p of g.portals) {
      const grp = new T.Group();
      const ring = new T.Mesh(new T.TorusGeometry(p.r, 0.16, 10, 28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: p.color }));
      ring.position.y = 0.3;
      const disc = new T.Mesh(new T.CircleGeometry(p.r * 0.92, 24).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: p.color, transparent: true, opacity: 0.28, depthWrite: false }));
      disc.position.y = 0.06;
      grp.add(ring, disc);
      grp.position.set(p.x, 0, p.z);
      this.mechGroup.add(grp);
      this.mechPortals.push(grp);
    }
    for (const _m of g.movers) {
      const rock = new T.Mesh(new T.IcosahedronGeometry(0.95, 0), new T.MeshLambertMaterial({ color: "#8a7a68" }));
      rock.position.y = 0.95;
      this.mechGroup.add(rock);
      this.mechMovers.push(rock);
    }
    for (const z of g.iceZones) {
      const ice = new T.Mesh(new T.CircleGeometry(z.r, 28).rotateX(-Math.PI / 2), new T.MeshBasicMaterial({ color: "#bfe9ff", transparent: true, opacity: 0.32, depthWrite: false }));
      ice.position.set(z.x, 0.04, z.z);
      this.mechGroup.add(ice);
    }
  }
  draw(g: Game, t: number, home: boolean, dt: number) {
    const p = g.player,
      c = this.camera,
      portrait = innerWidth < innerHeight * 0.95,
      aspect = innerWidth / innerHeight;
    this.syncMechanics(g);
    this.mechPortals.forEach((grp, i) => {
      const s = 1 + 0.07 * Math.sin(t * 3 + i * 1.7);
      grp.scale.set(s, 1, s);
    });
    g.movers.forEach((m, i) => {
      const rock = this.mechMovers[i];
      if (!rock) return;
      rock.position.set(m.x, 0.95, m.z);
      rock.rotation.y = t * m.speed + m.phase;
      rock.rotation.x = (Math.sin(g.time * m.speed + m.phase) * m.range) / 0.95;
    });
    const w = home
        ? portrait
          ? 6.6
          : Math.min(15, (9.7 * aspect) / 1.55 + 2)
        : Math.max(11, aspect * 10) *
          this.zoom *
          (g.event === 3 ? 0.81 : 1) *
          (1 + p.level * 0.048),
      h = w / aspect;
    this.scale = innerWidth / w;
    const k = home ? 1 : 1 - Math.exp(-dt * 8);
    this.cx += ((home ? (portrait ? -0.35 : -w * 0.2) : p.x) - this.cx) * k;
    this.cz += ((home ? (portrait ? h * 0.21 : 0) : p.z) - this.cz) * k;
    c.left = -w / 2;
    c.right = w / 2;
    c.top = h / 2;
    c.bottom = -h / 2;
    c.updateProjectionMatrix();
    c.position.set(this.cx, 42, this.cz + 39);
    c.lookAt(this.cx, 0, this.cz);
    c.updateMatrixWorld();
    const b = this.drops,
      q = this.blocks,
      s = this.shadows,
      j = this.bits;
    b.count = q.count = s.count = j.count = 0;
    let index = 0;
    for (const f of g.food) {
      const { x, z, kind: m } = f,
        label = m >= 4 && m < 12 ? this.labels[index++] : null;
      if (label) label.visible = false;
      if (
        f.wait > 0 ||
        Math.abs(x - this.cx) > w / 2 + 1 ||
        Math.abs(z - this.cz) > h * 0.7 + 2 ||
        (home && distance(f, p) < 1.8)
      )
        continue;
      const y = 0.31 + 0.065 * Math.sin(t * 3 + x * 7);
      s.put(x, 0.01, z, 0.95, 1, 0.78, "white");
      if (m < 4) {
        const r = m === 3 ? 0.23 : 0.16;
        b.put(x, y, z, r, r, r, sweets[m]);
        b.put(
          x - 0.05,
          y + r * 0.85,
          z + 0.045,
          0.053,
          0.033,
          0.047,
          "#ffffff",
        );
        if (m === 3)
          for (const a of [-1, 1])
            b.put(x + 0.27 * a, y, z, 0.105, 0.16, 0.13, "#ff8f15", a * 0.4);
      } else if (label) {
        label.visible = true;
        label.position.set(x, y + 0.25, z);
        label.scale.setScalar(0.83 + 0.05 * Math.sin(t * 4 + x));
      } else {
        q.put(x, 0.34, z, 1, 0.61, 0.65, "#e94954");
        for (const a of [-0.36, 0.36])
          q.put(x + a, 0.34, z, 0.1, 0.67, 0.7, "#ffbb16");
        q.put(x, 0.36, z, 1.04, 0.1, 0.72, "#ffce35");
        q.put(x, 0.31, z + 0.39, 0.21, 0.26, 0.07, "#ffe944");
      }
    }
    for (const snake of g.snakes) {
      const m = this.models[snake.id];
      m.head.visible = m.tube.visible =
        !snake.id ||
        (!home &&
          Math.abs(snake.x - p.x) < w * 0.5 + 19 &&
          Math.abs(snake.z - p.z) < h + 19);
      if (!m.head.visible) continue;
      if (home) {
        p.radius = portrait ? 1 : 1.25;
        for (let i = 0; i < p.path.length; i++) {
          p.path[i].x = -i * 0.18;
          p.path[i].z = 0.39 * Math.sin(i * 0.24 + t * 1.7) + i * 0.045;
        }
      }
      const skin = career.active;
      const tone =
        skin === 5
          ? `hsl(${Math.floor(t * 100) % 360},85%,60%)`
          : paintColors[skin];
      if (
        !snake.id &&
        !home &&
        this.particles.length < 380 &&
        Math.floor(t * 24) !== Math.floor((t - dt) * 24)
      ) {
        const tail = snake.path[snake.count - 2];
        this.particles.push({
          x: tail.x,
          z: tail.z,
          color: tone,
          a: t * 13,
          t: 0,
        });
      }
      m.draw(
        snake,
        t,
        !snake.id && g.power >= 0
          ? hues[g.power]
          : !snake.id
            ? tone
            : colors[g.team ? [0, 1, 4][snake.id % 3] : snake.id],
        s,
        !snake.id && g.hit > 0,
      );
    }
    this.shield.visible = !home && (p.safe > 0 || g.active[1] > 0);
    this.shield.position.set(p.x, p.radius, p.z);
    this.shield.scale.setScalar(p.radius * 1.42);
    this.ring.visible = g.magnet > 0;
    this.ring.position.set(p.x, 0.05, p.z);
    this.ring.scale.setScalar(g.magnet);
    for (const shot of g.shots)
      b.put(shot.x, 0.55, shot.z, 0.27, 0.27, 0.27, "#ff4c12");
    for (const e of g.effects)
      for (let a = 0; a < 12 && this.particles.length < 410; a++)
        this.particles.push({ ...e, a: (a * tau) / 12, t: 0 });
    g.effects.length = 0;
    this.particles = this.particles.filter((e) => (e.t += dt) < 0.55);
    for (const e of this.particles) {
      const r = 0.09 * (1 - e.t / 0.55);
      j.put(
        e.x + Math.cos(e.a) * e.t * 2,
        0.4 + 4 * e.t - 7 * e.t ** 2,
        e.z + Math.sin(e.a) * e.t * 2,
        r,
        r * 1.7,
        r,
        e.color,
        e.t * 8,
      );
    }
    for (const batch of [b, q, s, j]) batch.flush();
    const r = this.renderer;
    r.info.autoReset = false;
    r.info.reset();
    const post = innerWidth > 760 && this.quality !== "Low";
    if (post) {
      this.target.setSize(r.domElement.width, r.domElement.height);
      r.setRenderTarget(this.target);
    }
    r.render(this.scene, c);
    if (post) {
      r.setRenderTarget(null);
      r.render(this.post, this.screenCamera);
    }
  }
}
