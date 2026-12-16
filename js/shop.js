/* ============ Virtual currency design: coins, gems, packs, shop rotation ============
 * Coins are earned in play; gems are the premium currency bought through the
 * platform store (purchase itself is an [EXTERNAL] integration). This module
 * owns the catalog, pricing and deterministic rotation so the storefront is
 * data-driven and auditable — see docs/ECONOMY.md for the rules.
 *
 * Anti-pay-to-win rule enforced by auditPayToWin(): every entry purchasable
 * with gems is cosmetic-only, and no catalog entry may alter combat stats.
 * Works as a browser global (window.Shop) and as a CommonJS module.
 */
(function (root, factory) {
  if (typeof module === 'object' && module.exports) module.exports = factory();
  else root.Shop = factory();
})(typeof self !== 'undefined' ? self : this, function () {
  'use strict';

  const CURRENCIES = {
    coin: { id: 'coin', earned: true, premium: false },
    gem: { id: 'gem', earned: false, premium: true },
  };

  /* Combat-stat field names that must never appear on a catalog entry. */
  const COMBAT_FIELDS = [
    'speed', 'boost', 'boostSpeed', 'turnRate', 'shield', 'magnet', 'efficiency',
    'damage', 'hp', 'extraSegs', 'spawnGuard', 'scoreMul', 'coinMul',
  ];

  /* Featured catalog. Everything here is presentation-only: skins change how
   * the snake looks, trails and emotes add flourish, neither touches the
   * simulation. */
  const CATALOG = [
    { id: 'skin-galaxy-worm', kind: 'skin', ref: 'galaxy-worm', name: 'Galaxy Worm', category: 'cosmetic', currency: 'gem', price: 120 },
    { id: 'skin-lava-serpent', kind: 'skin', ref: 'lava-serpent', name: 'Lava Serpent', category: 'cosmetic', currency: 'gem', price: 120 },
    { id: 'trail-starlight', kind: 'trail', ref: 'starlight', name: 'Starlight Trail', category: 'cosmetic', currency: 'gem', price: 60 },
    { id: 'trail-bubbles', kind: 'trail', ref: 'bubbles', name: 'Bubble Trail', category: 'cosmetic', currency: 'coin', price: 400 },
    { id: 'emote-hello', kind: 'emote', ref: 'hello', name: 'Hello! Emote', category: 'cosmetic', currency: 'coin', price: 250 },
    { id: 'emote-gg', kind: 'emote', ref: 'gg', name: 'Good Game Emote', category: 'cosmetic', currency: 'gem', price: 40 },
    { id: 'frame-gold', kind: 'frame', ref: 'gold', name: 'Golden Frame', category: 'cosmetic', currency: 'gem', price: 90 },
    { id: 'frame-candy', kind: 'frame', ref: 'candy', name: 'Candy Frame', category: 'cosmetic', currency: 'coin', price: 600 },
  ];

  /* Starter packs: gem bundles with a bonus on top of the base amount. */
  const PACKS = [
    { id: 'pouch', name: 'Gem Pouch', gems: 120, bonusGems: 0 },
    { id: 'chest', name: 'Gem Chest', gems: 500, bonusGems: 60 },
    { id: 'vault', name: 'Gem Vault', gems: 1200, bonusGems: 240 },
  ];

  const FIRST_PURCHASE_BONUS = { gems: 100 };

  function packs() { return PACKS.map((pack) => ({ ...pack })); }

  function firstPurchaseBonus() { return { ...FIRST_PURCHASE_BONUS }; }

  function catalog() { return CATALOG.map((entry) => ({ ...entry })); }

  /* Deterministic featured rotation: same UTC date everywhere, no server. */
  function rotation(date, size = 4) {
    const day = /^\d{4}-\d{2}-\d{2}$/.test(String(date || ''))
      ? String(date)
      : new Date().toISOString().slice(0, 10);
    let hash = 2166136261;
    for (const char of day) hash = Math.imul(hash ^ char.charCodeAt(0), 16777619) >>> 0;
    const picked = [];
    const pool = CATALOG.slice();
    let seed = hash;
    while (picked.length < Math.min(size, pool.length)) {
      seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0;
      picked.push(pool.splice(seed % pool.length, 1)[0]);
    }
    return picked.map((entry) => ({ ...entry }));
  }

  /* Returns a list of rule violations; empty means the storefront is
   * pay-to-win free. Used by unit-test.js and CI. */
  function auditPayToWin() {
    const problems = [];
    for (const entry of CATALOG) {
      if (!CURRENCIES[entry.currency]) problems.push(`${entry.id}: unknown currency "${entry.currency}"`);
      if (entry.category !== 'cosmetic') problems.push(`${entry.id}: category "${entry.category}" is not cosmetic`);
      if (entry.currency === 'gem' && entry.category !== 'cosmetic') {
        problems.push(`${entry.id}: premium currency sold outside cosmetics`);
      }
      for (const field of COMBAT_FIELDS) {
        if (Object.prototype.hasOwnProperty.call(entry, field)) {
          problems.push(`${entry.id}: exposes combat field "${field}"`);
        }
      }
      if (!Number.isFinite(entry.price) || entry.price <= 0) problems.push(`${entry.id}: invalid price`);
    }
    return problems;
  }

  return {
    CURRENCIES,
    CATALOG,
    catalog,
    packs,
    firstPurchaseBonus,
    rotation,
    auditPayToWin,
  };
});
