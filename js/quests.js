/* ============ Quests: rotating daily missions with coin rewards ============ */
/* Three missions per day. Progress is stored locally (single-player runs):
 *   event('eat', n)    - light points eaten        (cumulative)
 *   event('ko', n)     - snakes knocked out        (cumulative)
 *   event('evolve', n) - evolution upgrades taken  (cumulative)
 *   event('boss', n)   - boss summons              (cumulative)
 *   event('play', n)   - finished runs             (cumulative)
 *   event('score', n)  - best score in one run     (max)
 *   event('grow', n)   - longest length in one run (max)
 */
window.Quests = {
  KEY: 'snake-quests-v1',
  POOL: [
    { type: 'eat',    mode: 'sum', target: 120, reward: 25, title: 'Snack Time',  desc: 'Eat 120 light points' },
    { type: 'eat',    mode: 'sum', target: 200, reward: 40, title: 'Feast',       desc: 'Eat 200 light points' },
    { type: 'ko',     mode: 'sum', target: 3,   reward: 35, title: 'Head Hunter', desc: 'Knock out 3 snakes' },
    { type: 'grow',   mode: 'max', target: 45,  reward: 30, title: 'Long Haul',   desc: 'Reach length 45 in one run' },
    { type: 'grow',   mode: 'max', target: 60,  reward: 50, title: 'Colossus',    desc: 'Reach length 60 in one run' },
    { type: 'score',  mode: 'max', target: 800, reward: 40, title: 'High Roller', desc: 'Score 800 points in one run' },
    { type: 'boss',   mode: 'sum', target: 1,   reward: 30, title: 'Big Game',    desc: 'Summon the Shadow Serpent' },
    { type: 'evolve', mode: 'sum', target: 4,   reward: 25, title: 'Adaptation',  desc: 'Take 4 Gene Evolution upgrades' },
    { type: 'play',   mode: 'sum', target: 3,   reward: 20, title: 'Warm Up',     desc: 'Finish 3 runs' },
  ],
  state: null,
  _cbs: [],

  _today() { return new Date().toISOString().slice(0, 10); },

  load() {
    try { this.state = JSON.parse(localStorage.getItem(this.KEY)); } catch (e) { this.state = null; }
    if (!this.state || this.state.date !== this._today() ||
        !Array.isArray(this.state.items) || this.state.items.length !== 3) {
      this.state = { date: this._today(), items: this._roll() };
      this.save();
    }
    return this.state;
  },

  save() {
    try { localStorage.setItem(this.KEY, JSON.stringify(this.state)); } catch (e) {}
  },

  /* Pick 3 distinct quest types from the pool */
  _roll() {
    const pool = this.POOL.slice();
    const out = [];
    const used = {};
    while (out.length < 3 && pool.length) {
      const def = pool.splice(Math.floor(Math.random() * pool.length), 1)[0];
      if (used[def.type]) continue;
      used[def.type] = true;
      out.push({
        id: def.type + '-' + Math.random().toString(36).slice(2, 7),
        type: def.type, mode: def.mode, target: def.target, reward: def.reward,
        title: def.title, desc: def.desc, progress: 0, claimed: false,
      });
    }
    return out;
  },

  list() {
    this.load();
    return this.state.items;
  },

  event(type, value) {
    this.load();
    let changed = false;
    for (const q of this.state.items) {
      if (q.type !== type || q.claimed) continue;
      const before = q.progress;
      const next = q.mode === 'max' ? Math.max(q.progress, value) : q.progress + value;
      q.progress = Math.min(q.target, next);
      if (q.progress !== before) changed = true;
    }
    if (changed) {
      this.save();
      this._emit();
    }
  },

  /* Returns the coin reward (0 when not claimable) */
  claim(id) {
    this.load();
    const q = this.state.items.find((x) => x.id === id);
    if (!q || q.claimed || q.progress < q.target) return 0;
    q.claimed = true;
    this.save();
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
