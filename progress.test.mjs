import test from "node:test";
import assert from "node:assert/strict";
import { Progress } from "./src/progress.ts";
test('Shop charges the selected wallet once and rolls back failed saves', () => {
  for (const [i, price] of [100,250,300,20,180,15].entries()) {
    const p = new Progress();
    const wallet = [3,5].includes(i) ? 'gems' : 'coins';
    p.coins = p.gems = 1000;
    p[wallet] = price - 1;
    p.save = () => true;
    assert.equal(p.order(i), false);
    p[wallet] = price * 2;
    p.save = () => false;
    assert.equal(p.order(i), false);
    assert.equal(p.queued, 0);
    assert.equal(p[wallet], price * 2);
    p.save = () => true;
    assert.equal(p.order(i), true);
    assert.equal(p.order(i), false);
    assert.equal(p.queued, 1 << i);
    assert.equal(p[wallet], price);
    assert.equal(p[wallet === 'coins' ? 'gems' : 'coins'], 1000);
  }
});
test('Lucky Star refunds the stake and adds a separate win bonus', () => {
  for (const win of [false,true]) {
    const p = new Progress();
    p.settle({at:Date.now(),mode:0,score:100,candy:20,kills:1,combo:1,seconds:60,win},40);
    assert.equal(p.gems, win ? 26 : 16);
    assert.equal(p.coins, 100);
  }
});
test('Settlement boosts stay queued until a run pays out', () => {
  const p = new Progress();
  p.queued = 8 | 32;
  const match = {at:Date.now(),mode:3,score:100,candy:20,kills:1,combo:1,seconds:60,win:false,result:'DONE'};
  p.settle(match);
  assert.equal(p.queued, 40);
  const coins = p.coins;
  p.settle({...match}, 40);
  assert.equal(p.queued, 0);
  assert.equal(p.coins - coins, 100);
});
test("Trial restores equipped skin after 3600 ticks", () => {
  const p = new Progress();
  p.owned.push(1);
  p.equip(1);
  p.trySkin(5);
  assert.equal(p.active, 5);
  assert.equal(p.remaining, 60);
  for (let i = 0; i < 2700; i++) p.tick(1 / 60);
  assert.equal(p.active, 5);
  assert.ok(Math.abs(p.remaining - 15) < 1e-8);
  for (let i = 2700; i < 3599; i++) p.tick(1 / 60);
  assert.equal(p.active, 5);
  p.tick(1 / 60);
  assert.equal(p.remaining, 0);
  assert.equal(p.active, 1);
  assert.equal(p.trial, -1);
});
test("Spend only once and only with enough balance", () => {
  const p = new Progress();
  assert.equal(p.buy(2), false);
  p.coins = 500;
  assert.equal(p.buy(2), true);
  assert.equal(p.buy(2), false);
  assert.equal(p.coins, 0);
  assert.equal(p.skin, 2);
  p.gems = 100;
  p.buy(4);
  assert.equal(p.gems, 0);
  assert.equal(p.skin, 4);
});
test("Aggregate score, unlocks, rewards and history limit", () => {
  const p = new Progress();
  for (let i = 0; i < 35; i++)
    p.settle({
      at: Date.now(),
      mode: 1,
      score: 20001,
      candy: 40,
      kills: 1,
      combo: 33,
      seconds: 60,
      win: true,
    });
  assert.equal(p.runs, 35);
  assert.equal(p.history.length, 30);
  assert.equal(p.candy, 1400);
  assert.equal(p.xp, 700);
  assert.equal(p.level, 6);
  assert.equal(p.coins, 3150 + 5 * 50);
  assert.equal(p.gems, 245);
  assert.equal(p.goals.filter(([v, n]) => v >= n).length, 5);
});
