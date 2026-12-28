import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch({
  channel: "chrome",
  args: ["--enable-unsafe-swiftshader"],
});
try {
  for (const width of [1280, 390]) {
    const p = await browser.newPage({
      viewport: { width, height: width === 390 ? 844 : 720 },
      hasTouch: width === 390,
    });
    p.setDefaultTimeout(10000);
    const errors = [];
    p.on("response", (r) => {
      if (r.status() >= 400) console.log(r.url());
    });
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("console", (m) => {
      if (m.type() === "error") errors.push(m.text());
    });
    await p.route(/\/src\/main\.ts(?:\?.*)?$/, async (route) => {
      const response = await route.fetch();
      await route.fulfill({
        response,
        body: (await response.text()) + "\nwindow.testRun=()=>g;\n",
      });
    });
    await p.goto("http://127.0.0.1:5174");
    await p.waitForSelector("#boot.loading");
    await p.waitForSelector("#boot", { state: "hidden" });
    assert.equal(await p.locator("#bar").evaluate((el) => el.value), 100);
    await p.click("#settings");
    await p.click("#audio");
    await p.click("#quality");
    await p.click("#done");
    await p.click("#help");
    await p.click("#back");
    await p.click("#daily");
    await p.click("#classic");
    await p.waitForSelector("#start");
    await p.screenshot({ path: `/tmp/forest${width}.jpg` });
    await p.click("#daily");
    await p.click("#start");
    await p.waitForFunction(
      () => document.querySelector("#stats b").textContent !== "★ 0",
    );
    await p.click("#skills button");
    if (width === 390) {
      const client = await p.context().newCDPSession(p);
      const b = await p.locator("#joy").boundingBox();
      for (const [type, dx] of [
        ["touchStart", 0],
        ["touchMove", 36],
        ["touchEnd", 0],
      ]) {
        await client.send("Input.dispatchTouchEvent", {
          type,
          touchPoints:
            type === "touchEnd"
              ? []
              : [{ x: b.x + b.width / 2 + dx, y: b.y + b.height / 2 }],
        });
        if (dx)
          await p.waitForFunction(() =>
            document
              .querySelector("#joy div")
              .style.transform.includes("translate"),
          );
      }
    } else await p.keyboard.press("Space");
    await p.waitForFunction(() => document.querySelector("#scene").dataset.fps);
    await p.waitForFunction(
      () =>
        new Promise((resolve) => {
          let n = 0;
          function step() {
            if (++n >= 65) resolve(true);
            else requestAnimationFrame(step);
          }
          step();
        }),
    );
    console.log(
      width,
      await p.locator("#scene").evaluate((c) => ({ ...c.dataset })),
      await p.innerText("#stats"),
      errors,
    );
    await p.click("#pause");
    await p.click("#resume");
    await p.click("#pause");
    await p.click("#again");
    await p.click("#pause");
    await p.click("#back");
    await p.waitForSelector("#home");
    await p.click("#classic");
    await p.click("#quick");
    await p.click("#shortcut6");
    await p.click("#dismiss");
    await p.click("#start");
    await p.click("#mode0");
    await p.click("#hallPlay");
    const force = async (action) =>
      p.evaluate((action) => {
        const g = window.testRun();
        if (action === "death") {
          g.player.score += 500;
          g.life = 0;
        } else g.time = 60;
      }, action);
    await force("death");
    await p.click("#revive");
    await force("death");
    await p.waitForSelector("#panel.end[open]");
    assert.match(await p.innerText("#info"), /Score:/);
    await p.click("#again");
    await force("death");
    await p.waitForSelector("#giveup");
    if (width === 390) await p.click("#giveup");
    await p.waitForSelector("#panel.end[open]");
    await p.click("#back");
    for (const i of [1, 2, 3]) {
      await p.click("#start");
      await p.click("#mode" + i);
      await p.click("#hallPlay");
      if (i !== 3) {
        await force("time");
        await p.waitForSelector("#panel.end[open]");
      } else {
        await p.click("#pause");
        await p.click("#music");
      }
      await p.click("#back");
    }
    console.log("Phase 2 OK", width, errors);
    assert.equal(errors.length, 0);
    await p.click("#account");
    await p.fill("#nickname", "Sage");
    await p.click("[data-action=name]");
    await p.click('[data-action=avatar][data-i="1"]');
    const tab = (i) => p.click(`[data-action=tab][data-i="${i}"]`);
    await tab(2);
    await p.click('[data-action=title][data-i="3"]');
    await tab(3);
    assert.match(await p.innerText("#sheet"), /Classic Mode/);
    await tab(1);
    await p.click('[data-action=equip][data-i="1"]');
    await tab(6);
    await tab(4);
    await p.click("[data-action=try]");
    await p.waitForSelector("#trialTag");
    await p.click("#pause");
    const trial = await p.innerText("#trialTag");
    await p.evaluate(() => new Promise((r) => setTimeout(r, 1100)));
    assert.equal(await p.innerText("#trialTag"), trial);
    await p.click("#back");
    await p.reload();
    await p.waitForSelector("#boot", { state: "hidden" });
    assert.equal(await p.innerText("#who"), "Sage");
    assert.match(await p.innerText("#badgeTitle"), /First Steps/);
    await p.click("#wardrobe");
    await p.click('[data-action=equip][data-i="1"]');
    assert.match(await p.innerText("#sheet"), /Equipped: Berry Pink/);
    await p.click("#closeLocker");
    assert.equal(errors.length, 0);
    console.log("Phase 3 OK", width);
    await p.close();
  }
} finally {
  await browser.close();
}
