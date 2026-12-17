/* Local player XP and collection foundation. No combat stats are granted. */
window.LocalProgress = {
  titles: [
    { level: 1, name: 'Curious Hatchling' },
    { level: 3, name: 'Candy Explorer' },
    { level: 5, name: 'Star Collector' },
    { level: 10, name: 'Sky Wanderer' },
  ],

  ensure(save) {
    if (!save.progress || typeof save.progress !== 'object' || Array.isArray(save.progress)) save.progress = {};
    if (!Number.isFinite(save.progress.xp) || save.progress.xp < 0) save.progress.xp = 0;
    save.progress.xp = Math.min(Number.MAX_SAFE_INTEGER, Math.floor(save.progress.xp));
    if (!save.collection || typeof save.collection !== 'object' || Array.isArray(save.collection)) save.collection = {};
    if (!save.collection.items || typeof save.collection.items !== 'object' || Array.isArray(save.collection.items)) save.collection.items = {};
    if (!save.collection.bosses || typeof save.collection.bosses !== 'object' || Array.isArray(save.collection.bosses)) save.collection.bosses = {};
    // Claimed milestone ids: an array so save-merge unions it and a claim
    // can never be rolled back by an older snapshot.
    if (!Array.isArray(save.collection.claims)) save.collection.claims = [];
    return save.progress;
  },

  // Completing n levels takes 80n + 20n(n-1) XP.
  status(save) {
    const xp = this.ensure(save).xp;
    const completed = Math.max(0, Math.floor((Math.sqrt(3600 + 80 * xp) - 60) / 40));
    const level = completed + 1;
    const start = 20 * completed * completed + 60 * completed;
    const next = 20 * (completed + 1) * (completed + 1) + 60 * (completed + 1);
    const title = [...this.titles].reverse().find((item) => item.level <= level);
    const nextTitle = this.titles.find((item) => item.level > level) || null;
    return { level, xp, inLevel: xp - start, needed: next - start, title: title.name, nextTitle };
  },

  addRun(save, score, bossKills = 0) {
    const safeScore = Number.isFinite(score) ? Math.max(0, Math.floor(score)) : 0;
    const safeBosses = Number.isFinite(bossKills) ? Math.max(0, Math.floor(bossKills)) : 0;
    const gain = 10 + Math.floor(safeScore / 50) + safeBosses * 10;
    const progress = this.ensure(save);
    progress.xp = Math.min(Number.MAX_SAFE_INTEGER, progress.xp + gain);
    return gain;
  },

  recordItem(save, id, action, instant = false) {
    if (!AdventureItem(id)) return;
    this.ensure(save);
    const items = save.collection.items;
    const old = items[id] && typeof items[id] === 'object' ? items[id] : {};
    const count = (value) => Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
    const entry = items[id] = { ...old, collected: count(old.collected), used: count(old.used) };
    if (action === 'collect') { entry.collected++; if (instant) entry.used++; }
    if (action === 'use') entry.used++;
  },

  recordBoss(save, action, type = 'shadow-serpent') {
    this.ensure(save);
    // One collection bucket per boss; unknown types stay on the original.
    const key = type === 'storm-hawk' ? 'hawk' : 'shadow';
    const old = save.collection.bosses[key] && typeof save.collection.bosses[key] === 'object'
      ? save.collection.bosses[key] : {};
    const count = (value) => Number.isFinite(value) && value > 0 ? Math.floor(value) : 0;
    const boss = save.collection.bosses[key] = { ...old, encountered: count(old.encountered), defeated: count(old.defeated) };
    if (action === 'encounter') boss.encountered++;
    if (action === 'defeat') boss.defeated++;
  },

  /* Growth badges: usage tiers for items and medal tiers for bosses. */
  ITEM_TIERS: [
    { id: 'NOVICE', min: 3 },
    { id: 'ADEPT', min: 10 },
    { id: 'MASTERY', min: 25 },
  ],
  BOSS_TIERS: [
    { id: 'BRONZE', min: 1 },
    { id: 'SILVER', min: 3 },
    { id: 'GOLD', min: 10 },
  ],

  itemTier(used) {
    const count = Number.isFinite(used) ? Math.max(0, Math.floor(used)) : 0;
    let best = null;
    for (const tier of this.ITEM_TIERS) if (count >= tier.min) best = tier.id;
    return best;
  },

  bossTier(defeated) {
    const count = Number.isFinite(defeated) ? Math.max(0, Math.floor(defeated)) : 0;
    let best = null;
    for (const tier of this.BOSS_TIERS) if (count >= tier.min) best = tier.id;
    return best;
  },

  /* Collection milestones: one-time coin rewards for discovery, item-use
     and boss-defeat totals. The label text is static English. */
  MILESTONES: [
    { id: 'find-3', label: 'Discover 3 items', kind: 'discovered', target: 3, coins: 100 },
    { id: 'find-10', label: 'Discover 10 items', kind: 'discovered', target: 10, coins: 300 },
    { id: 'use-25', label: 'Use items 25 times', kind: 'uses', target: 25, coins: 150 },
    { id: 'use-100', label: 'Use items 100 times', kind: 'uses', target: 100, coins: 400 },
    { id: 'boss-1', label: 'Defeat a boss', kind: 'defeats', target: 1, coins: 150 },
    { id: 'boss-5', label: 'Defeat bosses 5 times', kind: 'defeats', target: 5, coins: 350 },
  ],

  totals(save) {
    this.ensure(save);
    const items = Object.values(save.collection.items);
    let discovered = 0;
    let uses = 0;
    for (const entry of items) {
      if (!entry || typeof entry !== 'object') continue;
      const collected = Number.isFinite(entry.collected) ? Math.max(0, Math.floor(entry.collected)) : 0;
      const used = Number.isFinite(entry.used) ? Math.max(0, Math.floor(entry.used)) : 0;
      if (collected > 0 || used > 0) discovered++;
      uses += used;
    }
    let defeats = 0;
    for (const entry of Object.values(save.collection.bosses)) {
      if (entry && typeof entry === 'object' && Number.isFinite(entry.defeated)) {
        defeats += Math.max(0, Math.floor(entry.defeated));
      }
    }
    return { discovered, uses, defeats };
  },

  milestones(save) {
    const totals = this.totals(save);
    const claims = save.collection.claims;
    return this.MILESTONES.map((def) => {
      const current = totals[def.kind] || 0;
      return {
        ...def,
        current,
        ready: current >= def.target,
        claimed: claims.includes(def.id),
      };
    });
  },

  /* Pays out a ready, unclaimed milestone once. Returns the coins granted
     or 0 when the claim is invalid, so callers can branch on the result. */
  claimMilestone(save, id) {
    this.ensure(save);
    const def = this.MILESTONES.find((item) => item.id === id);
    if (!def) return 0;
    const status = this.milestones(save).find((item) => item.id === id);
    if (!status || !status.ready || status.claimed) return 0;
    save.collection.claims.push(def.id);
    save.coins = (Number.isFinite(save.coins) ? save.coins : 0) + def.coins;
    return def.coins;
  },
};
