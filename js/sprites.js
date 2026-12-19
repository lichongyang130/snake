/* ============ Sprite loading & draw helpers ============ */
window.Sprites = {
  images: {},
  ready: false,
  foodGlows: [],

  /* Skin catalog */
  skinDefs: [
    { id: 'blue-snake', name: 'Blue Snake', price: 0, hue: '#4fc9ff', rarity: 'Common', description: 'A bright beginning for every explorer.', effect: 'Blue aura' },
    { id: 'pink-cat', name: 'Pink Cat', price: 300, hue: '#ff66d9', rarity: 'Rare', description: 'A playful hunter with a luminous look.', effect: 'Pink aura' },
    { id: 'tiger', name: 'Tiger', price: 600, hue: '#ff9838', rarity: 'Rare', description: 'Bold stripes for fearless runs.', effect: 'Amber aura' },
    { id: 'snow-fox', name: 'Snow Fox', price: 900, hue: '#bfe9ff', rarity: 'Rare', description: 'A cool companion for the arena.', effect: 'Frost aura' },
    { id: 'shadow-lynx', name: 'Shadow Lynx', price: 1200, hue: '#7d8cff', rarity: 'Rare', description: 'A dusk-grey hunter with a silent stride.', effect: 'Shadow aura' },
    { id: 'emerald-viper', name: 'Emerald Viper', price: 1500, hue: '#35e08a', rarity: 'Epic', description: 'A vivid viper with a brilliant glow.', effect: 'Emerald aura' },
    { id: 'golden-king', name: 'Golden King', price: 1800, hue: '#ffd23e', rarity: 'Epic', description: 'Rule the zone in golden style.', effect: 'Golden aura' },
    { id: 'crimson-shark', name: 'Crimson Shark', price: 2100, hue: '#ff5a4f', rarity: 'Epic', description: 'A sharp look for daring players.', effect: 'Crimson aura' },
    { id: 'frost-dragon', name: 'Frost Dragon', price: 2400, hue: '#9fd8ff', rarity: 'Epic', description: 'An icy dragon from the far reaches.', effect: 'Ice-blue aura' },
    { id: 'galaxy-worm', name: 'Galaxy Worm', price: 2700, hue: '#b06bff', rarity: 'Legendary', description: 'A cosmic traveler with starry style.', effect: 'Violet aura' },
    { id: 'lava-serpent', name: 'Lava Serpent', price: 3000, hue: '#ff8c3a', rarity: 'Legendary', description: 'Bring the heat to every arena.', effect: 'Lava-orange aura' },
    { id: 'aurora-phoenix', name: 'Aurora Phoenix', price: 3300, hue: '#5ef0d0', rarity: 'Legendary', description: 'Reborn in ribbons of polar light.', effect: 'Aurora aura' },
  ],

  // The approved Blue Snake art is split into moving parts, not a static
  // character pasted over the arena. Other equipped skins keep their own art.
  skinAsset(skinId, part) {
    if (skinId === 'blue-snake') {
      return `assets/cute/adventure-blue-${part === 'tail' ? 'body' : part}.webp`;
    }
    return `assets/skins/${skinId}-${part}.png`;
  },

  manifest() {
    const m = {};
    for (const s of this.skinDefs) {
      for (const part of ['head', 'body', 'tail']) {
        m[`${s.id}-${part}`] = this.skinAsset(s.id, part);
      }
    }
    m['meadow-floor'] = 'assets/cute/adventure-meadow-floor.webp';
    m['meadow-frame'] = 'assets/cute/adventure-meadow-frame.webp';
    m['meadow-daisy'] = 'assets/cute/adventure-daisy.webp';
    for (const color of ['pink', 'yellow', 'purple']) {
      for (const part of ['head', 'body']) {
        m[`rival-${color}-${part}`] = `assets/cute/adventure-rival-${color}-${part}.webp`;
      }
    }
    m['boss-head'] = 'assets/cute/adventure-boss-head.webp';
    m['boss-body'] = 'assets/cute/adventure-boss-body.webp';
    m['boss-tail'] = 'assets/cute/adventure-boss-body.webp';
    m['boss-projectile'] = 'assets/boss/boss-projectile.png';
    for (const p of ['speed', 'defense', 'magnet', 'pause', 'lock', 'back', 'settings']) {
      m[`icon-${p}`] = `assets/ui/icon-${p}.png`;
    }
    m['effect-levelup'] = 'assets/ui/effect-levelup.png';
    m['effect-magnet'] = 'assets/ui/effect-magnet.png';
    m['loot-gene-fragment'] = 'assets/ui/loot-gene-fragment.png';
    for (const name of ['meadow', 'candy', 'island', 'forest', 'sky']) {
      m[`arena-${name}`] = `assets/arenas/adventure-${name}.jpg`;
    }
    for (const item of window.AdventureCatalog || []) m[`power-${item.id}`] = `assets/powerups/${item.id}.svg`;
    m['power-chest'] = 'assets/powerups/chest.svg';
    // Concept paintings are loaded through the same fallback-aware loader as
    // the original arena and item assets. Artwork is optional at runtime.
    if (window.Artwork) Object.assign(m, Artwork.manifest());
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

  /* Draw the actual selected head, body and tail assets as one animated snake. */
  drawPreview(canvas, skinId, time = 0) {
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width, h = canvas.height;
    const head = this.img(`${skinId}-head`);
    const body = this.img(`${skinId}-body`);
    const tail = this.img(`${skinId}-tail`);
    ctx.clearRect(0, 0, w, h);
    if (!head || !body || !tail) return;
    const hx = w * 0.73, hy = h * 0.47;
    const phase = time * 0.0016;
    if (skinId === 'blue-snake') {
      // Match the parts used in play, including the softly tapered tail.
      const size = 205;
      const position = (i) => ({
        x: hx - 45 - i * 23,
        y: hy + Math.sin(i * 0.32 + phase) * 20 + i * 0.4,
      });
      for (let i = 11; i >= 0; i--) {
        const p = position(i), next = position(Math.max(0, i - 1));
        const taper = i > 8 ? Math.max(0.57, 1 - (i - 8) * 0.14) : 1;
        ctx.save();
        ctx.translate(p.x, p.y);
        ctx.rotate(i ? Math.atan2(next.y - p.y, next.x - p.x) : 0);
        ctx.drawImage(body, -size * taper / 2, -size * taper / 2, size * taper, size * taper);
        ctx.restore();
      }
      ctx.save();
      ctx.translate(hx, hy);
      ctx.rotate(Math.sin(phase) * 0.035);
      ctx.drawImage(head, -size / 2, -size / 2, size, size);
      ctx.restore();
      return;
    }
    const position = (i) => ({
      x: hx - 53 - i * 14.5,
      y: hy + Math.sin(i * 0.23 + phase) * 22 + i * 0.65,
    });
    for (let i = 18; i >= 0; i--) {
      const p = position(i), next = position(Math.max(0, i - 1));
      const angle = i ? Math.atan2(next.y - p.y, next.x - p.x) : 0;
      const size = i === 18 ? 70 : 82;
      ctx.save();
      ctx.translate(p.x, p.y);
      ctx.rotate(angle);
      ctx.drawImage(i === 18 ? tail : body, -size / 2, -size / 2, size, size);
      ctx.restore();
    }
    ctx.save();
    ctx.translate(hx, hy);
    ctx.rotate(Math.sin(phase) * 0.035);
    ctx.drawImage(head, -96, -96, 192, 192);
    ctx.restore();
  },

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
      grad.addColorStop(0.11, '#ffffff');
      grad.addColorStop(0.23, c);
      grad.addColorStop(0.45, c + 'bb');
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
