/* Eight-world atlas: data, migration, systems and real Solo/UI integration. */
'use strict';

const assert = require('node:assert/strict');
const { chromium } = require('playwright-core');
const chromiumPkg = require('@sparticuz/chromium').default;
const Atlas = require('./js/world-atlas.js');
const Systems = require('./js/atlas-systems.js');

const BASE = process.env.SNAKE_TEST_URL || 'http://localhost:8000/';

function checkData() {
  assert.equal(Atlas.WORLDS.length, 8);
  assert.deepEqual(Atlas.WORLDS.map((world) => world.id),
    ['verdant', 'golden-desert', 'frost', 'ocean', 'volcano', 'magic', 'sky', 'crystal']);
  assert.deepEqual(Atlas.WORLDS.map((world) => world.cnName),
    ['绿野森林', '黄金沙漠', '冰雪王国', '海洋群岛', '熔岩火山', '魔法森林', '天空之城', '水晶秘境']);
  for (const world of Atlas.WORLDS) {
    assert.equal(world.zones.length, 3);
    assert.equal(world.zones.reduce((sum, zone) => sum + zone.levels.length, 0), 12);
    assert.equal(world.zones.reduce((sum, zone) => sum + zone.landmarks.length, 0), 9);
    assert.equal(world.zones.reduce((sum, zone) => sum + zone.resources.length, 0), 9);
    assert(world.zones.every((zone) => zone.connections.length > 0));
  }
  assert.equal(Atlas.WORLD_PROJECTS.length, 24);

  const oldSave = {
    best: 0, region: 'meadow',
    exploration: { visited: ['meadow:heart'], completed: ['factory:heart:normal'], chests: ['abyss:heart:chest'] },
  };
  Atlas.migrateSave(oldSave);
  assert.deepEqual(oldSave.worldAtlas.exploration, {
    visited: ['verdant:heart'], completed: ['magic:heart:normal'], chests: ['sky:heart:chest'],
  });
  assert.equal(Atlas.canEnterZone(oldSave.worldAtlas.exploration, 'verdant', 'wild'), true);
  assert.equal(Atlas.canEnterZone(oldSave.worldAtlas.exploration, 'verdant', 'secret'), false);
  assert.equal(Atlas.isWorldUnlocked(oldSave, 'verdant'), true);
  assert.equal(Atlas.isWorldUnlocked(oldSave, 'frost'), false);
  assert.equal(Atlas.normalizeExploration({ visited: ['meadow:heart', 'bad'], completed: 'bad' }).visited[0], 'verdant:heart');

  let state = Atlas.emptyState();
  state.resources = { wood: 50, stone: 50, crystal: 50 };
  state.exploration.visited = ['verdant:heart'];
  const facility = Atlas.build(state, 'resource-depot', 500);
  assert.equal(facility.ok, true);
  state = facility.state;
  assert.equal(state.base.buildings['resource-depot'], 1);
  assert.equal(Atlas.baseBonuses(state).resourceMul, 1.15);
  const project = Atlas.buildProject(state, 'verdant:village');
  assert.equal(project.ok, true);
  state = project.state;
  assert.equal(state.worldBuilds['verdant:village'], true);
  assert.equal(Atlas.projectBonuses(state, 'verdant').restored, 1);
  assert.equal(Atlas.projectStatus(state, 'verdant:village').built, true);

  // Optional cost keys are zero, not NaN, and never erase another resource.
  let costState = Atlas.emptyState();
  costState.resources = { wood: 50, stone: 50, crystal: 50 };
  costState.base.buildings['resource-depot'] = 2;
  costState.base.buildings['training-ground'] = 1;
  const workshop = Atlas.build(costState, 'workshop', 1000);
  assert.equal(workshop.ok, true);
  assert.equal(workshop.state.resources.wood, 50);
  costState = workshop.state;
  const watchtower = Atlas.build(costState, 'watchtower', workshop.coins);
  assert.equal(watchtower.ok, true);
  assert.equal(watchtower.state.resources.stone, 44);
  assert.equal(watchtower.state.resources.wood, 46);

  const a = Atlas.generateRegion('verdant', 'repeatable', state);
  const b = Atlas.generateRegion('verdant', 'repeatable', state);
  const c = Atlas.generateRegion('verdant', 'different', state);
  assert.equal(JSON.stringify(a.resources), JSON.stringify(b.resources));
  assert.notEqual(JSON.stringify(a.resources), JSON.stringify(c.resources));
  assert.equal(a.projects.length, 1);
  assert(a.resources.every((resource) => resource.zoneKey && resource.amount > 0));
  console.log('world atlas: eight worlds, migration, unlocks, construction and procedural generation passed');
}

function checkSystems() {
  const seed = 'system-seed';
  const schedule = Atlas.eventSchedule(seed, 'verdant');
  const first = Systems.sample('verdant', seed, schedule[0].start);
  const second = Systems.sample('verdant', seed, schedule[0].start);
  assert.deepEqual(first, second);
  assert.equal(first.event.type, 'resource-surge');
  assert.equal(first.resourceMul, 1.5);
  const director = Systems.createDirector('verdant', seed);
  assert.equal(director.update(schedule[0].start).started.id, schedule[0].id);
  assert.equal(director.update(schedule[0].start).started, null);
  assert(Systems.describe(first).includes('Resource Surge'));
  console.log('atlas systems: deterministic weather, event timeline and one-shot event starts passed');
}

async function checkBrowser(browser) {
  const context = await browser.newContext({ viewport: { width: 1376, height: 768 }, reducedMotion: 'reduce' });
  await context.addInitScript(() => {
    if (sessionStorage.getItem('atlas-test-seeded')) return;
    sessionStorage.setItem('atlas-test-seeded', 'yes');
    localStorage.setItem('snake-evo-save-v1', JSON.stringify({
      tutorialSeen: true, loginSeen: true, best: 0, coins: 1000, region: 'meadow',
      skin: 'blue-snake', bought: ['blue-snake'],
    }));
  });
  const page = await context.newPage();
  const errors = [];
  page.on('pageerror', (error) => errors.push(error.message));
  try {
    await page.goto(BASE, { waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__UI && __UI.save && Sprites.ready);
    assert.equal(await page.evaluate(() => __UI.startGame(null, null, { atlasWorldId: 'verdant', online: true })), false,
      'an atlas request must not enter an online run');
    assert.equal(await page.evaluate(() => __game.running), false);
    await page.click('#btnAtlasHome');
    assert.equal(await page.locator('#modalAtlas.show').count(), 1);
    assert.equal(await page.locator('[data-atlas-world]').count(), 8);
    assert.equal(await page.locator('[data-atlas-zone-card]').count(), 3);
    assert.equal(await page.locator('[data-atlas-world="verdant"]').isEnabled(), true);
    assert.equal(await page.locator('[data-atlas-world="frost"]').isDisabled(), true);

    await page.click('[data-atlas-level-id="verdant:heart:normal"]');
    await page.waitForFunction(() => __game.running && __game.atlasRun && __game.activeLevel);
    assert.equal(await page.evaluate(() => __game.atlasRun.atlas), true);
    assert.equal(await page.evaluate(() => __game.explorationRegionId), 'verdant');
    assert.equal(await page.evaluate(() => __game.region.id), 'meadow', 'atlas reuses the legacy simulation profile');
    assert.equal(await page.evaluate(() => __game.retentionAllowed), false, 'atlas checkpoints stay independent');

    await page.evaluate(() => {
      __game.paused = true;
      const chest = __game.explorationChests.find((item) => item.zoneKey === 'verdant:secret');
      chest.revealed = true;
      __game.player.x = chest.x; __game.player.y = chest.y;
      __game._updateExploration();
    });
    assert.equal(await page.evaluate(() => __game.explorationChests.find((item) => item.zoneKey === 'verdant:secret').opened), false,
      'reveal effects must not unlock a chest in a locked zone');
    await page.evaluate(() => {
      const node = __game.atlasResources.find((item) => item.zoneKey === 'verdant:heart');
      __game.player.x = node.x; __game.player.y = node.y;
      __game._updateExploration();
    });
    assert(await page.evaluate(() => Object.values(__UI.save.worldAtlas.resources).some((value) => value > 0)));
    await page.evaluate(() => {
      const chest = __game.explorationChests.find((item) => item.zoneKey === 'verdant:heart');
      __game.player.x = chest.x; __game.player.y = chest.y;
      __game._updateExploration();
    });
    assert.deepEqual(await page.evaluate(() => __UI.save.worldAtlas.exploration.chests), ['verdant:heart:chest']);

    await page.evaluate(() => {
      __game.explorationRun.picked.normal = __game.activeLevel.target;
      __game._updateExploration();
      __game.player.score = 5000;
      __game._deathSummary = { ...__game._summary(), reason: 'wall' };
      __game._finalizeDeath();
    });
    await page.waitForFunction(() => document.querySelector('#modalEnd').classList.contains('show'));
    assert(await page.evaluate(() => __UI.save.worldAtlas.exploration.completed.includes('verdant:heart:normal')));
    assert.equal(await page.evaluate(() => __UI.save.best), 0, 'atlas score must not change classic best');
    assert.equal(await page.evaluate(() => __UI.save.worldAtlas.best), 5000);
    assert.equal(await page.textContent('#endMode'), 'WORLD ATLAS · SOLO');
    assert((await page.textContent('#endWorld')).includes('Verdant Forest'));
    assert.equal(await page.locator('#btnFriendShare').isVisible(), false);
    assert.equal(await page.locator('#btnGhostShare').isVisible(), false);
    assert.equal(await page.locator('#btnAtlasBaseEnd').isVisible(), true);
    await page.click('#btnAtlasBaseEnd');
    await page.waitForFunction(() => document.querySelector('#modalAtlas').classList.contains('show'));
    assert.equal(await page.locator('#atlasBasePanel').isVisible(), true);

    await page.evaluate(() => {
      __UI.save.worldAtlas.resources = { wood: 100, stone: 100, crystal: 100 };
      __UI.persist(); AtlasUI.render();
    });
    await page.click('[data-atlas-build="resource-depot"]');
    assert.equal(await page.evaluate(() => __UI.save.worldAtlas.base.buildings['resource-depot']), 1);
    await page.click('[data-atlas-tab="projects"]');
    await page.click('[data-atlas-project="verdant:village"]');
    assert.equal(await page.evaluate(() => __UI.save.worldAtlas.worldBuilds['verdant:village']), true);

    // Upgraded facilities affect the next atlas run, including project yield.
    await page.evaluate(() => { __UI.showPage('home'); AtlasUI.open('verdant'); });
    await page.click('[data-atlas-explore-zone="heart"]');
    await page.waitForFunction(() => __game.running && __game.atlasRun);
    assert.equal(await page.evaluate(() => __game.atlasBonuses.resourceMul), 1.15);
    assert.equal(await page.evaluate(() => __game.atlasProjectBonuses.resourceMul), 1.1);
    assert.equal(await page.evaluate(() => __game.atlasGenerated.projects.length), 1,
      'restored projects must be present in the generated live map');
    await page.evaluate(() => __game.stop());

    // A normal Solo run must not inherit atlas state or bonuses.
    await page.evaluate(() => { __UI.showPage('home'); __UI.startGame(null, null, { regionId: 'meadow' }); });
    await page.waitForFunction(() => __game.running && __game.player);
    assert.equal(await page.evaluate(() => !!__game.atlasRun), false);
    assert.equal(await page.evaluate(() => __game.atlasBonuses), null);

    // Reload a genuine pre-atlas save: the injected empty defaults must not
    // prevent its legacy exploration records from being imported.
    await page.evaluate(() => {
      __game.stop();
      localStorage.setItem('snake-evo-save-v1', JSON.stringify({
        tutorialSeen: true, loginSeen: true, best: 0, region: 'meadow',
        exploration: { visited: ['meadow:heart'], completed: ['factory:heart:normal'], chests: ['abyss:heart:chest'] },
      }));
    });
    await page.reload({ waitUntil: 'networkidle' });
    await page.waitForFunction(() => window.__UI && __UI.save && Sprites.ready);
    assert.deepEqual(await page.evaluate(() => __UI.save.worldAtlas.exploration), {
      visited: ['verdant:heart'], completed: ['magic:heart:normal'], chests: ['sky:heart:chest'],
    });
    assert.deepEqual(errors, []);
    console.log('world atlas: browser travel, exploration, persistence, base/projects and isolation passed');
  } finally { await context.close(); }
}

(async () => {
  checkData();
  checkSystems();
  const args = chromiumPkg.args.filter((arg) => !['--use-gl=angle', '--use-angle=swiftshader',
    '--in-process-gpu', '--enable-unsafe-swiftshader'].includes(arg));
  args.push('--disable-gpu');
  const browser = await chromium.launch({ executablePath: await chromiumPkg.executablePath(), args, headless: true });
  try { await checkBrowser(browser); }
  finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
