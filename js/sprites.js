/* ============ Sprite loading & draw helpers ============ */
window.Sprites = {
  images: {},
  ready: false,
  foodGlows: [],

  /* Skin catalog */
  skinDefs: [
    { id: 'blue-snake', name: 'Blue Snake', price: 0,   hue: '#4fc9ff' },
    { id: 'pink-cat',   name: 'Pink Cat',   price: 300, hue: '#ff66d9' },
    { id: 'tiger',      name: 'Tiger',      price: 600, hue: '#ff9838' },
    { id: 'snow-fox',   name: 'Snow Fox',   price: 900,  hue: '#bfe9ff' },
    { id: 'emerald-viper', name: 'Emerald Viper', price: 1200, hue: '#35e08a' },
    { id: 'golden-king',   name: 'Golden King',   price: 1500, hue: '#ffd23e' },
    { id: 'crimson-shark', name: 'Crimson Shark', price: 1800, hue: '#ff5a4f' },
    { id: 'frost-dragon',  name: 'Frost Dragon',  price: 2100, hue: '#9fd8ff' },
    { id: 'galaxy-worm',   name: 'Galaxy Worm',   price: 2400, hue: '#b06bff' },
    { id: 'lava-serpent',  name: 'Lava Serpent',  price: 2700, hue: '#ff8c3a' },
  ],

  manifest() {
    const m = {};
    for (const s of this.skinDefs) {
      m[`${s.id}-head`] = `assets/skins/${s.id}-head.png`;
      m[`${s.id}-body`] = `assets/skins/${s.id}-body.png`;
      m[`${s.id}-tail`] = `assets/skins/${s.id}-tail.png`;
    }
    for (const p of ['head', 'body', 'tail', 'projectile']) {
      m[`boss-${p}`] = `assets/boss/boss-${p}.png`;
    }
    for (const p of ['speed', 'defense', 'magnet', 'pause', 'lock', 'back', 'settings']) {
      m[`icon-${p}`] = `assets/ui/icon-${p}.png`;
    }
    m['effect-levelup'] = 'assets/ui/effect-levelup.png';
    m['effect-magnet'] = 'assets/ui/effect-magnet.png';
    m['loot-gene-fragment'] = 'assets/ui/loot-gene-fragment.png';
    return m;
  },

  load() {
    const entries = Object.entries(this.manifest());
    return Promise.all(entries.map(([key, src]) => new Promise((resolve) => {
      const img = new Image();
      img.onload = () => { this.images[key] = img; resolve(); };
      img.onerror = () => { console.warn('Asset failed to load:', src); resolve(); };
      img.src = src;
    }))).then(() => {
      this._buildFoodGlows();
      this.ready = true;
    });
  },

  img(key) { return this.images[key] || null; },

  /* ---- Food orbs: pre-rendered glowing dots (12 colors) ---- */
  _buildFoodGlows() {
    const colors = ['#ffd66a', '#ff719b', '#6adfff', '#91ff71', '#bf8cff',
                    '#ff9a56', '#6affca', '#ff79e7', '#ffe148', '#5ee0ff',
                    '#a4ff77', '#ff6a6a'];
    this.foodGlows = colors.map(c => {
      const size = 64;
      const cv = document.createElement('canvas');
      cv.width = cv.height = size;
      const g = cv.getContext('2d');
      const grad = g.createRadialGradient(size / 2, size / 2, 2, size / 2, size / 2, size / 2);
      grad.addColorStop(0, '#ffffff');
      grad.addColorStop(0.18, c);
      grad.addColorStop(0.55, c + 'aa');
      grad.addColorStop(1, c + '00');
      g.fillStyle = grad;
      g.fillRect(0, 0, size, size);
      return { canvas: cv, color: c };
    });
  },

  /* ---- Hexagon background pattern (bright arena texture) ---- */
  buildHexPattern(ctx, base, line, cell = 46) {
    const w = cell * Math.sqrt(3);
    const h = cell * 1.5;
    const tile = document.createElement('canvas');
    tile.width = Math.ceil(w);
    tile.height = Math.ceil(h);
    const g = tile.getContext('2d');
    g.fillStyle = base;
    g.fillRect(0, 0, tile.width, tile.height);
    g.strokeStyle = line;
    g.lineWidth = 2;
    const hex = (cx, cy) => {
      g.beginPath();
      for (let i = 0; i < 6; i++) {
        const a = Math.PI / 6 + i * Math.PI / 3;
        const x = cx + Math.cos(a) * cell * 0.92;
        const y = cy + Math.sin(a) * cell * 0.92;
        i ? g.lineTo(x, y) : g.moveTo(x, y);
      }
      g.closePath();
      g.stroke();
    };
    hex(0, 0); hex(w, 0); hex(0, h); hex(w, h);
    hex(w / 2, h / 2);
    return ctx.createPattern(tile, 'repeat');
  },
};
