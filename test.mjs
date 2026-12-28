import test from "node:test";
import assert from "node:assert/strict";
import { Game } from "./src/game.ts";
test("每日布局可复现", () =>
  assert.deepEqual(new Game(123).food, new Game(123).food));
test("吃糖成长与 6 阶进化", () => {
  const g = new Game();
  for (let i = 0; i < 110; i++) g.eat(g.player, g.food[i]);
  assert.equal(g.player.level, 5);
  assert.equal(g.maxCombo, 110);
});
test("形态、攻击与冷却", () => {
  const g = new Game();
  for (let i = 0; i < 8; i++) {
    g.eat(
      g.player,
      g.food.find((f) => f.kind === 4 + i),
    );
    assert.equal(g.power, i);
    if (i === 2) {
      g.skill(3);
      g.skill(3);
      assert.equal(g.shots.length, 1);
    }
  }
});
test("碰撞与重生保护", () => {
  const g = new Game();
  g.player.safe = 0;
  Object.assign(g.snakes[1], { x: 0, z: 0 });
  g.tick(1 / 60);
  g.tick(1 / 60);
  assert.equal(g.life, 2);
  g.skill(1);
  g.tick(1 / 60);
  assert.equal(g.kills, 1);
});
test("一万帧边界与事件", () => {
  const g = new Game();
  for (let i = 0; i < 10000; i++) {
    g.player.safe = 1;
    g.player.goal = i / 100;
    g.tick(1 / 60);
    g.effects.length = 0;
  }
  assert.ok(g.time > 160);
  for (const s of g.snakes)
    assert.ok(
      Math.abs(s.x) <= 29 &&
        Math.abs(s.z) <= 29 &&
        s.path.every((v) => Number.isFinite(v.x + v.z)),
    );
});
