import {chromium} from 'playwright';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {homedir} from 'node:os';

const browser=await chromium.launch({channel:'chrome'});
try {
  const page=await browser.newPage({viewport:{width:1024,height:572},deviceScaleFactor:1});
  page.setDefaultTimeout(9000);
  await page.goto('http://localhost:5174');
  await page.locator('#guest').click();
  const open=()=>page.evaluate(()=>document.querySelector('#club').dispatchEvent(new CustomEvent('store',{detail:11})));
  await open();
  const box=page.getByRole('checkbox',{name:/协议勾选预览/});
  assert.equal(await box.isChecked(),false);
  await page.waitForLoadState('networkidle');
  const initial=await page.screenshot();
  await box.click();
  assert.equal(await box.isChecked(),true);
  const diff=Number(execFileSync('python3',['-c',`import io,sys
from PIL import Image,ImageChops
a=Image.open(io.BytesIO(sys.stdin.buffer.read())).convert('RGB')
b=Image.open(sys.argv[1]).convert('RGB')
assert a.size==b.size==(1024,572)
print(sum(p!=(0,0,0) for p in ImageChops.difference(a,b).getdata()))`,process.argv[2]??`${homedir()}/Downloads/snake-main/42-account-legal-alt.webp`],{input:await page.screenshot()}));
  console.log('1024x572 RGB diff:',diff);
  assert.equal(diff,0);
  await box.click();
  assert.equal(await box.isChecked(),false);
  assert.ok(initial.equals(await page.screenshot()));
  await page.keyboard.press('Tab');
  await page.keyboard.press('Shift+Tab');
  assert.ok(await box.evaluate(el=>el.matches(':focus-visible')));
  for(const checked of [true,false,true]){
    await page.keyboard.press('Space');
    assert.equal(await box.isChecked(),checked);
  }
  await open();
  assert.equal(await box.isChecked(),false);
  console.log('cancel, keyboard and reopen passed');
} finally {await browser.close()}
