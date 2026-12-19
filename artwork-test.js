/* Concept artwork integration: data, loading, Solo rendering and UI hooks. */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const { chromium } = require('playwright-core');
const chromiumPkg = require('@sparticuz/chromium').default;
const Artwork = require('./js/artwork.js');
const Exploration = require('./js/world-exploration.js');

const BASE = process.env.SNAKE_TEST_URL || 'http://localhost:8000/';

function checkData() {
  assert.equal(Artwork.MAPS.length, 30);
  assert.equal(Artwork.WORLD_MAPS.length, 20);
  assert.equal(Artwork.EFFECTS.length, 10);
  assert.equal(Object.keys(Artwork.manifest()).length, 40);
  for (const asset of [...Artwork.MAPS, ...Artwork.EFFECTS]) {
    assert(fs.existsSync(asset.src), `missing concept asset: ${asset.src}`);
    if (asset.backgroundSrc) assert(fs.existsSync(asset.backgroundSrc), `missing arena derivative: ${asset.backgroundSrc}`);
  }
  assert.deepEqual(Exploration.WORLDS.map((world) => world.id),
    ['meadow', 'neon-city', 'desert', 'factory', 'abyss']);
  assert.equal(Artwork.mapFor('meadow', 'heart').id, 'snowy-peaks');
  assert.equal(Artwork.mapFor('neon-city', 'wild').id, 'space-nebula-galaxy');
  assert.equal(Artwork.mapFor('desert', 'wild').id, 'sea-coral-reef');
  assert.equal(Artwork.mapFor('factory', 'wild').id, 'space-orbital-station');
  assert.equal(Artwork.mapFor('factory', 'secret').id, 'space-black-hole');
  assert.equal(Artwork.mapFor('abyss', 'secret').id, 'sea-bioluminescent-abyss');
  const mappedWorldMaps = [...Object.values(Artwork.REGION_MAPS), ...Object.values(Artwork.ZONE_MAPS)];
  assert.equal(new Set(mappedWorldMaps).size, 20);
  for (const map of Artwork.WORLD_MAPS) assert(mappedWorldMaps.includes(map.id), `unmapped ${map.id}`);
  assert.equal(Artwork.mapFor('unknown', 'unknown').number, 1, 'unknown regions use the safe fallback');
  assert.equal(Artwork.effectForItem('shield').number, 12);
  assert.equal(Artwork.effectForItem('magnet').number, 13);
  assert.equal(Artwork.effectForItem('fire').number, 14);
  assert.equal(Artwork.effectForItem('lightning').number, 15);
  assert.equal(Artwork.effectForItem('ghost').number, 16);
  assert.equal(Artwork.effectForItem('giant').number, 17);
  assert.equal(Artwork.effectForItem('ice').number, 18);
  assert.equal(Artwork.effectForItem('lucky').number, 19);
  assert.equal(Artwork.effectForItem('coin'), null, 'unmapped items keep their SVG fallback');
  assert.equal(Artwork.effectByNumber(20).id, 'shadow-boss-evolution');
  console.log('artwork: 20 assets, stable region IDs, zone variants and item fallbacks passed');
}

async function checkBrowser(browser) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 720 }, reducedMotion: 'reduce' });
  await context.addInitScript(() => {
    localStorage.setItem('snake-evo-save-v1', JSON.stringify({
      tutorialSeen: true, loginSeen: true, best: 10000, region: 'meadow', skin: 'blue-snake',
      bought: ['blue-snake'], exploration: { visited: [], completed: [], chests: [] },
    }));
  });
  const page = await context.newPage();
  const errors = [];
  const failedAssets = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    if (response.url().includes('/assets/concepts/') && response.status() >= 400) {
      failedAssets.push(`${response.status()} ${response.url()}`);
    }
  });
  try {
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__UI && __UI.save && Sprites.ready && window.Artwork);
    const loaded = await page.evaluate(() => {
      const missing = Object.entries(Sprites.manifest()).filter(([key, src]) =>
        key.startsWith('concept-') && (!Sprites.img(key) || !Sprites.img(key).naturalWidth));
      return { missing: missing.map(([key]) => key), count: Object.keys(Sprites.images).filter((key) => key.startsWith('concept-')).length };
    });
    assert.deepEqual(loaded.missing, [], 'all concept images must load through Sprites');
    assert.equal(loaded.count, 40);

    await page.evaluate(() => __UI.showPage('regions'));
    const regionCards = await page.locator('#regionGrid .tile').evaluateAll((tiles) => tiles.map((tile) => ({
      world: tile.dataset.world,
      map: tile.dataset.mapId,
      src: tile.querySelector('.thumb').getAttribute('src'),
    })));
    assert.deepEqual(regionCards.map((card) => card.map), ['jungle-temple', 'sky-aurora-palace', 'desert-oasis', 'underground-crystal-caverns', 'sky-floating-islands']);
    assert(regionCards.every((card) => card.src.includes('assets/concepts/world-maps/')),
      'all five region cards use the new atlas paintings');
    await page.screenshot({ path: 'test-artwork-regions.png' });
    const zoneCards = await page.evaluate(() => {
      const cards = [];
      for (const world of WorldExploration.WORLDS) {
        __UI.renderExploration(world.id);
        cards.push(...Array.from(document.querySelectorAll('.exploration-zone')).map((zone) => ({
          map: zone.dataset.mapId,
          src: zone.querySelector('.exploration-zone-art').getAttribute('src'),
        })));
      }
      return cards;
    });
    assert.equal(zoneCards.length, 15);
    assert.equal(new Set(zoneCards.map((card) => card.map)).size, 15);
    assert(zoneCards.every((card) => card.src.includes('assets/concepts/world-maps/')));
    assert.equal(new Set([...regionCards.map((card) => card.map), ...zoneCards.map((card) => card.map)]).size, 20,
      'the five region cards and fifteen zone cards use all twenty new maps');

    await page.evaluate(() => __UI.openExploration('meadow'));
    assert.equal(await page.locator('.exploration-zone-art').count(), 3);
    assert.equal(await page.locator('[data-zone="meadow:heart"]').getAttribute('data-map-id'), 'snowy-peaks');
    await page.screenshot({ path: 'test-artwork-exploration.png' });
    await page.evaluate(() => document.querySelector('#modalExploration').classList.remove('show'));

    await page.evaluate(() => {
      __UI.showPage('game');
      __game.start(REGIONS[0], 'blue-snake');
      __game._update(0.016);
      __game.pause();
      cancelAnimationFrame(__game.raf);
      __game._draw();
    });
    assert.equal(await page.evaluate(() => __game.currentConceptMap), 'jungle-temple');
    await page.screenshot({ path: 'test-artwork-game.png' });
    const alternate = await page.evaluate(() => {
      __game.region = REGIONS.find((region) => region.id === 'factory');
      __game.activeZone = WorldExploration.getZone('factory', 'wild');
      __game._draw();
      const selected = __game.currentConceptMap;
      __game.online = true;
      __game._draw();
      const online = __game.currentConceptMap;
      __game.online = false;
      return { selected, online };
    });
    assert.equal(alternate.selected, 'space-orbital-station');
    assert.equal(alternate.online, null, 'online rendering must not use Solo concept backdrops');
    const explorationBackdrop = await page.evaluate(() => {
      const zone = WorldExploration.getZone('factory', 'wild');
      __game.activeZone = zone;
      __game.activeLevel = zone.levels[0];
      __game.explorationRun = { levelId: __game.activeLevel.id };
      __game._draw();
      const selected = __game.currentConceptMap;
      __game.activeLevel = null;
      __game.explorationRun = null;
      __game.activeZone = null;
      __game.region = REGIONS[0];
      return selected;
    });
    assert.equal(explorationBackdrop, 'space-orbital-station',
      'an exploration level uses its zone painting');

    await page.evaluate(() => __UI.openGuide());
    assert.match(await page.getAttribute('[data-guide-item="shield"] img', 'src'), /12-shield-bubble\.webp$/);
    assert.match(await page.getAttribute('[data-guide-item="coin"] img', 'src'), /coin\.svg$/);
    assert.equal(await page.locator('#guideDetailArt').isVisible(), true);
    const fallback = await page.evaluate(() => {
      const img = document.querySelector('[data-guide-item="shield"] img');
      img.dispatchEvent(new Event('error'));
      return img.getAttribute('src');
    });
    assert.match(fallback, /assets\/powerups\/shield\.svg$/, 'failed concept icons use the original SVG');
    await page.evaluate(() => {
      document.querySelector('[data-guide-item="shield"] img').src = Artwork.effectForItem('shield').src;
      __UI.selectGuideItem('coin');
    });
    assert.equal(await page.locator('#guideDetailArt').isVisible(), false);
    await page.evaluate(() => document.querySelector('#modalGuide').classList.remove('show'));

    const chip = await page.evaluate(() => {
      __game.adventure.effects.shield = { remaining: 12, duration: 12 };
      __UI.renderAdventureHud(__game);
      return document.querySelector('[data-effect="shield"] img').getAttribute('src');
    });
    assert.match(chip, /12-shield-bubble\.webp$/);

    await page.evaluate(() => __UI.showUpgrade());
    assert.match(await page.getAttribute('#upgradeArt', 'src'), /11-level-up-starburst\.webp$/);
    assert.equal(await page.locator('#upgradeArt').isVisible(), true);
    await page.screenshot({ path: 'test-artwork-upgrade.png' });
    await page.evaluate(() => __UI.showUpgrade(true));
    assert.match(await page.getAttribute('#upgradeArt', 'src'), /20-shadow-boss-evolution\.webp$/);
    assert.equal(await page.locator('#modalUpgrade').evaluate((el) => el.classList.contains('boss-evolution')), true);
    assert.deepEqual(failedAssets, []);
    assert.deepEqual(errors, []);
    console.log('artwork: loading, exploration cards, Solo/online separation, guide, HUD and evolution scenes passed');
  } finally { await context.close(); }
}

(async () => {
  checkData();
  const args = chromiumPkg.args.filter((arg) => !['--use-gl=angle', '--use-angle=swiftshader',
    '--in-process-gpu', '--enable-unsafe-swiftshader'].includes(arg));
  args.push('--disable-gpu');
  const browser = await chromium.launch({ executablePath: await chromiumPkg.executablePath(), args, headless: true });
  try { await checkBrowser(browser); }
  finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
