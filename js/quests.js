/* Daily missions and weekly challenges on this device.
 * Progress and rewards live in the main save, so a claim and its coins are
 * written together. The old snake-quests-v1 state is imported once.
 */
window.Quests = {
  KEY: 'snake-quests-v1', // legacy import/reset key; never overwrite it
  POOL: [
    { type: 'eat', mode: 'sum', target: 120, reward: 25, title: 'Snack Time', desc: 'Eat 120 light points in solo' },
    { type: 'eat', mode: 'sum', target: 200, reward: 40, title: 'Feast', desc: 'Eat 200 light points in solo' },
    { type: 'ko', mode: 'sum', target: 3, reward: 35, title: 'Head Hunter', desc: 'Knock out 3 snakes in solo' },
    { type: 'grow', mode: 'max', target: 45, reward: 30, title: 'Long Haul', desc: 'Reach length 45 in one finished run' },
    { type: 'grow', mode: 'max', target: 60, reward: 50, title: 'Colossus', desc: 'Reach length 60 in one finished run' },
    { type: 'score', mode: 'max', target: 800, reward: 40, title: 'High Roller', desc: 'Score 800 points in one finished run' },
    { type: 'boss', mode: 'sum', target: 1, reward: 30, title: 'Big Game', desc: 'Summon the Shadow Serpent in solo' },
    { type: 'evolve', mode: 'sum', target: 4, reward: 25, title: 'Adaptation', desc: 'Choose 4 Gene Evolution upgrades in solo' },
    { type: 'play', mode: 'sum', target: 3, reward: 20, title: 'Warm Up', desc: 'Finish 3 solo or online runs' },
    { type: 'skill', mode: 'sum', target: 4, reward: 30, title: 'Magic Practice', desc: 'Activate 4 adventure skills in solo' },
    { type: 'collect', mode: 'sum', target: 6, reward: 30, title: 'Treasure Finder', desc: 'Collect 6 adventure items in solo' },
  ],
  WEEKLY: [
    { type: 'play', mode: 'sum', target: 5, reward: 100, title: 'Keep Exploring', desc: 'Finish 5 solo or online runs this week' },
    { type: 'skill', mode: 'sum', target: 12, reward: 120, title: 'Skill Showcase', desc: 'Activate 12 adventure skills in solo' },
    { type: 'bossDefeat', mode: 'sum', target: 1, reward: 150, title: 'Shadow Breaker', desc: 'Defeat the Shadow Serpent in solo' },
  ],
  state: null,
  owner: null,
  saveKey: '',
  _cbs: [],

  _today(now = Date.now()) { return new Date(now).toISOString().slice(0, 10); },
  _week(now = Date.now()) {
    const date = new Date(now);
    const midnight = Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate());
    return new Date(midnight - ((date.getUTCDay() + 6) % 7) * 86400000).toISOString().slice(0, 10);
  },

  bind(save, saveKey) {
    this.owner = save;
    this.saveKey = saveKey;
    if (!save.missions || typeof save.missions !== 'object' || Array.isArray(save.missions)) {
      let old = null;
      try { old = JSON.parse(localStorage.getItem(this.KEY)); } catch (e) { /* no legacy state */ }
      save.missions = old && typeof old.date === 'string' && Array.isArray(old.items) && old.items.length === 3
        ? { date: old.date, items: old.items } : { date: '', items: [] };
    }
    this.state = save.missions;
    return this.load();
  },

  // Reattach after rolling back an unsuccessful local-storage write.
  rebind(save) { this.owner = save; this.state = save.missions; },

  load(now = Date.now()) {
    if (!this.owner || !this.state) return null;
    const date = this._today(now), week = this._week(now);
    let changed = false;
    if (typeof this.state.date !== 'string' || !Array.isArray(this.state.items) ||
        this.state.items.length !== 3 || this.state.date < date) {
      this.state.date = date;
      this.state.items = this._roll(date);
      changed = true;
    }
    let weekly = this.state.weekly;
    if (!weekly || typeof weekly !== 'object' || typeof weekly.start !== 'string' ||
        !Array.isArray(weekly.items) || weekly.items.length !== this.WEEKLY.length || weekly.start < week) {
      weekly = this.state.weekly = {
        start: week,
        items: this.WEEKLY.map((def) => ({ ...def, id: `week-${week}-${def.type}`, progress: 0, claimed: false })),
      };
      changed = true;
    }
    if (changed) this.save();
    return this.state;
  },

  save() {
    if (!this.owner || !this.saveKey) return false;
    try { localStorage.setItem(this.saveKey, JSON.stringify(this.owner)); return true; } catch (e) { return false; }
  },

  _roll(date) {
    let seed = 2166136261;
    for (const char of date) seed = Math.imul(seed ^ char.charCodeAt(0), 16777619) >>> 0;
    const pool = this.POOL.slice(), out = [], used = new Set();
    while (out.length < 3 && pool.length) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      const def = pool.splice(seed % pool.length, 1)[0];
      if (used.has(def.type)) continue;
      used.add(def.type);
      out.push({ ...def, id: `day-${date}-${def.type}`, progress: 0, claimed: false });
    }
    return out;
  },

  blocked(kind = 'daily', now = Date.now()) {
    if (!this.load(now)) return true;
    return kind === 'weekly' ? this.state.weekly.start > this._week(now) : this.state.date > this._today(now);
  },

  list(kind = 'daily') {
    if (!this.load()) return [];
    return kind === 'weekly' ? this.state.weekly.items : this.state.items;
  },

  event(type, value) {
    const now = Date.now();
    if (!Number.isFinite(value) || value <= 0 || !this.load(now)) return;
    let changed = false;
    const groups = [], completed = [];
    if (this.state.date === this._today(now)) groups.push({ kind: 'daily', items: this.state.items });
    if (this.state.weekly.start === this._week(now)) groups.push({ kind: 'weekly', items: this.state.weekly.items });
    for (const group of groups) for (const q of group.items) {
      if (q.type !== type || q.claimed || !Number.isFinite(q.target) || q.target <= 0) continue;
      const before = Number.isFinite(q.progress) ? Math.max(0, q.progress) : 0;
      const next = q.mode === 'max' ? Math.max(before, value) : before + value;
      q.progress = Math.min(q.target, next);
      if (q.progress !== before) changed = true;
      if (before < q.target && q.progress >= q.target) completed.push({ period: group.kind, type: q.type });
    }
    if (changed) {
      const saved = this.save();
      if (saved && window.Analytics) for (const item of completed) Analytics.track('mission_complete', item);
      this._emit();
    }
  },

  // Atomically commits both the claim flag and its coins to the same save key.
  claim(id) {
    const now = Date.now();
    if (!this.load(now)) return 0;
    const daily = this.state.items.find((item) => item.id === id);
    const weekly = this.state.weekly.items.find((item) => item.id === id);
    const q = daily || weekly;
    if (!q || (daily && this.state.date !== this._today(now)) ||
        (weekly && this.state.weekly.start !== this._week(now)) || q.claimed ||
        !Number.isFinite(q.reward) || q.reward <= 0 || !Number.isFinite(q.target) ||
        !Number.isFinite(q.progress) || q.progress < q.target) return 0;
    const oldCoins = this.owner.coins;
    q.claimed = true;
    this.owner.coins += q.reward;
    if (!this.save()) { q.claimed = false; this.owner.coins = oldCoins; return 0; }
    this._emit();
    return q.reward;
  },

  onChange(fn) { this._cbs.push(fn); },
  _emit() {
    for (const fn of this._cbs) {
      try { fn(); } catch (e) { /* keep game running */ }
    }
  },
};
