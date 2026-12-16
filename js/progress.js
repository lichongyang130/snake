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
};
