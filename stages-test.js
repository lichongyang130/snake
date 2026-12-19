/* Forty-stage atlas: assets, progression, sharp rendering and responsive entry. */
'use strict';

const assert = require('node:assert/strict');
const fs = require('node:fs');
const path = require('node:path');
const { chromium } = require('playwright-core');
const chromiumPkg = require('@sparticuz/chromium').default;
const StageCatalog = require('./js/stages.js');

const BASE = process.env.SNAKE_TEST_URL || 'http://localhost:8000/';
const SCREENSHOTS = process.env.STAGES_SCREENSHOTS_DIR;
const SAVE_KEY = 'snake-evo-save-v1';

function checkData() {
  assert.equal(StageCatalog.STAGES.length, 40);
  assert.equal(new Set(StageCatalog.STAGES.map((stage) => stage.id)).size, 40);
  assert.equal(new Set(StageCatalog.STAGES.map((stage) => stage.src)).size, 40);
  for (const stage of StageCatalog.STAGES) {
    assert(fs.existsSync(stage.src), `missing stage art: ${stage.src}`);
    assert(fs.statSync(stage.src).size > 1000, `empty stage art: ${stage.src}`);
    assert(stage.target > 0 && stage.reward > 0);
    assert(['meadow', 'neon-city', 'desert', 'factory', 'abyss'].includes(stage.regionId));
  }
  assert.equal(StageCatalog.getStage('stage-01').number, 1);
  assert.equal(StageCatalog.getStage(40).id, 'stage-40');
  assert.equal(StageCatalog.getStage('not-a-stage'), null);

  const save = { stageProgress: StageCatalog.emptyState() };
  assert(StageCatalog.isUnlocked(save, StageCatalog.STAGES[0]));
  assert(!StageCatalog.isUnlocked(save, StageCatalog.STAGES[1]));
  const rejected = { stageProgress: StageCatalog.emptyState() };
  assert.equal(StageCatalog.recordRun(rejected, { stageId: 'stage-02', mode: 'solo', score: 70,
    objective: { type: 'score', complete: true } }).completed, false, 'stages cannot be skipped');
  assert.equal(StageCatalog.recordRun(rejected, { stageId: 'stage-01', mode: 'online', score: 60,
    objective: { type: 'score', complete: true } }).completed, false, 'online cannot unlock stages');
  assert.equal(StageCatalog.recordRun(rejected, { stageId: 'stage-01', mode: 'solo', score: 60,
    challenge: { id: 'daily' }, objective: { type: 'score', complete: true } }).completed, false);
  assert.equal(StageCatalog.recordRun(rejected, { stageId: 'stage-01', mode: 'solo', score: 60,
    objective: { id: 'stage-02', type: 'score', complete: true } }).completed, false,
  'a summary must match its stage objective');
  StageCatalog.recordRun(save, { stageId: 'stage-01', mode: 'solo', score: 0,
    objective: { type: 'score', complete: false } });
  assert(!StageCatalog.isUnlocked(save, StageCatalog.STAGES[1]), 'failed goal cannot unlock');
  StageCatalog.recordRun(save, { stageId: 'stage-01', mode: 'solo', score: 60,
    objective: { id: 'stage-01', type: 'score', target: 60, progress: 60, complete: true } });
  assert(StageCatalog.isUnlocked(save, StageCatalog.STAGES[1]));
  assert.equal(StageCatalog.progress(save).completed, 1);
  const normalized = StageCatalog.normalizeState({ completed: ['stage-01', 'bad', 'stage-01'] });
  assert.deepEqual(normalized.completed, ['stage-01']);

  const allStages = { stageProgress: StageCatalog.emptyState() };
  for (const stage of StageCatalog.STAGES) {
    const result = StageCatalog.recordRun(allStages, {
      stageId: stage.id, mode: 'solo', score: stage.target,
      objective: { id: stage.id, type: 'score', target: stage.target,
        progress: stage.target, complete: true },
    });
    assert.equal(result.completed, true, `valid goal should complete ${stage.id}`);
    assert.equal(result.newlyCompleted, true);
  }
  assert.equal(StageCatalog.progress(allStages).completed, 40);
  assert(StageCatalog.isUnlocked(allStages, StageCatalog.STAGES[39]));
  console.log('stages: 40 unique maps, assets and sequential score-goal progression passed');
}

async function waitReady(page) {
  await page.waitForFunction(() => window.__UI && __UI.save && Sprites.ready && window.StageCatalog);
}

async function openAtlas(browser, { viewport, touch = false }) {
  const context = await browser.newContext({ viewport, hasTouch: touch, isMobile: touch,
    deviceScaleFactor: 1, reducedMotion: 'reduce' });
  await context.addInitScript((key) => {
    localStorage.setItem(key, JSON.stringify({
      tutorialSeen: true, loginSeen: true, best: 10000, region: 'meadow', skin: 'blue-snake',
      // Keep this suite on the deterministic 2D fallback; stage3d-test.js
      // separately verifies the default immersive WebGL path with SwiftShader.
      stage3d: false, bought: ['blue-snake'], exploration: { visited: [], completed: [], chests: [] },
    }));
  }, SAVE_KEY);
  const page = await context.newPage();
  const errors = [], failedAssets = [];
  page.on('pageerror', (error) => errors.push(error.message));
  page.on('response', (response) => {
    if (response.url().includes('/assets/concepts/stages/') && response.status() >= 400) {
      failedAssets.push(`${response.status()} ${response.url()}`);
    }
  });
  await page.goto(BASE, { waitUntil: 'networkidle' });
  await waitReady(page);
  await (touch ? page.tap('#btnStageAtlasHome') : page.click('#btnStageAtlasHome'));
  return { context, page, errors, failedAssets };
}

async function screenshot(page, label) {
  if (!SCREENSHOTS) return;
  fs.mkdirSync(SCREENSHOTS, { recursive: true });
  await page.screenshot({ path: path.join(SCREENSHOTS, `${label}.png`) });
}

async function checkAtlasLayout(browser, { label, viewport, touch }) {
  const { context, page, errors, failedAssets } = await openAtlas(browser, { viewport, touch });
  try {
    assert.equal(await page.locator('#modalStages.show').count(), 1);
    assert.equal(await page.locator('#stageGrid .stage-card').count(), 40);
    assert.equal(await page.locator('#stageGrid .stage-card:not(:disabled)').count(), 1);
    assert.equal(await page.locator('[data-stage-id="stage-02"]').isDisabled(), true);
    assert((await page.textContent('#stageAtlasSummary')).includes('0 / 40'));
    const layout = await page.evaluate(() => ({
      overflow: document.querySelector('.stage-dialog').scrollWidth > innerWidth + 1,
      images: [...document.querySelectorAll('#stageGrid .stage-art img')].every((img) => img.src.includes('/assets/concepts/stages/')),
    }));
    assert.equal(layout.overflow, false, `${label} atlas must not overflow horizontally`);
    assert(layout.images, `${label} cards must use the new stage assets`);
    await page.waitForFunction(() => {
      const img = document.querySelector('[data-stage-id="stage-01"] img');
      return img && img.complete && img.naturalWidth > 0;
    });
    await screenshot(page, `atlas-${label}`);
    await (touch ? page.tap('[data-stage-id="stage-01"]') : page.click('[data-stage-id="stage-01"]'));
    await page.waitForFunction(() => __game.running && __game.activeStage?.id === 'stage-01' &&
      __game.currentConceptMap === 'stage-01' && StageCatalog.image(__game.activeStage));
    assert.equal(await page.evaluate(() => __game.runObjective.type), 'score');
    assert.equal(await page.evaluate(() => __game.runObjective.target), 60);
    assert.equal(await page.evaluate(() => __game.explorationRun), null);
    assert.equal(await page.evaluate(() => {
      __game.online = true; __game._draw(); const map = __game.currentConceptMap; __game.online = false; return map;
    }), null, 'online rendering must never use a Solo stage painting');
    assert.deepEqual(errors, []);
    assert.deepEqual(failedAssets, []);
    console.log(`stages: ${label} atlas and sharp Solo stage launch passed`);
  } finally { await context.close(); }
}

async function checkCompletion(browser) {
  const { context, page, errors } = await openAtlas(browser, { viewport: { width: 1280, height: 720 } });
  try {
    await page.click('[data-stage-id="stage-01"]');
    await page.waitForFunction(() => __game.running && __game.activeStage?.id === 'stage-01');
    const immediateCompletion = await page.evaluate(() => {
      __game.player.score = 60;
      __game._stageScore = 0;
      // No alive update between reaching the goal and taking the snapshot.
      return __game._summary().objective.complete;
    });
    assert.equal(immediateCompletion, true, 'a same-tick death must not lose stage completion');
    const result = await page.evaluate(() => {
      __game._update(0.016);
      const summary = __game._summary();
      __game.pause();
      __UI.showEnd(summary);
      return { objective: summary.objective, stageId: summary.stageId,
        progress: __UI.save.stageProgress, end: document.querySelector('#modalEnd').classList.contains('show') };
    });
    assert.equal(result.stageId, 'stage-01');
    assert.equal(result.objective.complete, true);
    assert.deepEqual(result.progress.completed, ['stage-01']);
    assert.equal(result.end, true);
    await page.evaluate(() => { closeModal('modalEnd'); __UI.openStageAtlas(); });
    assert.equal(await page.locator('[data-stage-id="stage-02"]').isDisabled(), false);
    assert.equal(await page.locator('[data-stage-id="stage-01"]').evaluate((el) => el.classList.contains('is-complete')), true);
    assert.equal(await page.evaluate(() => __UI._launchStage(StageCatalog.getStage('stage-40'))), false);
    assert.deepEqual(errors, []);
    console.log('stages: score completion persists and unlocks exactly the next stage');
  } finally { await context.close(); }
}

(async () => {
  checkData();
  const args = chromiumPkg.args.filter((arg) => !['--use-gl=angle', '--use-angle=swiftshader',
    '--in-process-gpu', '--enable-unsafe-swiftshader'].includes(arg));
  args.push('--disable-gpu');
  const browser = await chromium.launch({ executablePath: await chromiumPkg.executablePath(), args, headless: true });
  try {
    await checkAtlasLayout(browser, { label: 'desktop', viewport: { width: 1280, height: 720 } });
    await checkAtlasLayout(browser, { label: 'phone', viewport: { width: 390, height: 844 }, touch: true });
    await checkAtlasLayout(browser, { label: 'landscape', viewport: { width: 568, height: 320 }, touch: true });
    await checkCompletion(browser);
  } finally { await browser.close(); }
})().catch((error) => { console.error(error); process.exitCode = 1; });
