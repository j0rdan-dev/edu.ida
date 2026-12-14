// Run against the Vite server. Uses a virtual clock to inspect complete replays on every screen.
import {chromium,expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';
const base=process.env.FORCE_TEST_URL||'http://127.0.0.1:8080';
const output=process.env.FORCE_ANIMATION_DIR||join(tmpdir(),'edu-ida-force-animations');
await mkdir(output,{recursive:true});
const browser=await chromium.launch({channel:'chrome',headless:true});
const page=await browser.newPage({viewport:{width:390,height:844}});
const errors=[],results=[];
page.on('pageerror',error=>errors.push(error.message));
const click=name=>page.getByRole('button',{name,exact:true}).click();
const snapshot=()=>page.locator('.fp-scene-viewport>svg').evaluate(el=>el.innerHTML);
const progress=()=>page.evaluate(()=>JSON.parse(localStorage.getItem('edu-ida-force-park-v1')));
try{
 await page.clock.install();
 await page.goto(`${base}/games/force-park/`);await click('Влези во паркот');await click('Паузирај анимации');
 const topics=await page.locator('#fp-topic-select option').evaluateAll(els=>els.map(el=>el.value));
 for(const id of topics){
  await page.locator('#fp-topic-select').selectOption(id);await click('Од почеток');
  await click('Продолжи анимации');await page.clock.runFor(400);const before=await snapshot();
  await page.clock.runFor(4700);const moving=await snapshot();
  if(id==='streamline'||id==='balance'){
   const flow=page.locator(id==='streamline'?'.fp-flow':'.fp-balance-forces .fp-force-arrow>path:first-child').first();
   assert.equal(await flow.evaluate(el=>getComputedStyle(el).animationPlayState),'running',`${id}: force/flow must demonstrate motion`);
  }else assert.notEqual(moving,before,`${id}: illustration must change during playback`);
  assert.deepEqual((await progress()).completed,[],`${id}: automatic play must not earn discoveries`);
  await page.screenshot({path:join(output,`${id}.png`),fullPage:true});
  await click('Паузирај анимации');const frozen=await snapshot();await page.clock.runFor(3000);assert.equal(await snapshot(),frozen,`${id}: pause must freeze the model`);
  // Both opening a panel and changing a control stop playback at the current example.
  await click('Продолжи анимации');await page.clock.runFor(1600);await click('Дознај повеќе');const reading=await snapshot();await page.clock.runFor(2000);assert.equal(await snapshot(),reading,`${id}: optional reading must preserve the experiment`);await page.keyboard.press('Escape');
  await expect(page.locator('.fp-game')).toHaveAttribute('data-motion','paused');
  results.push({id,animated:true,pause:true,readingPreservesState:true});
 }
 await page.locator('#fp-topic-select').selectOption('gears');await click('Од почеток');await click('Продолжи анимации');await page.clock.runFor(2200);
 await page.getByRole('slider',{name:'Вртење на првиот',exact:true}).fill('4');await expect(page.locator('.fp-game')).toHaveAttribute('data-motion','paused');const manual=await snapshot();await page.clock.runFor(2200);assert.equal(await snapshot(),manual);
 await page.emulateMedia({reducedMotion:'reduce'});await expect(page.getByRole('button',{name:'Намалено движење: рачни чекори',exact:true})).toBeDisabled();
 await page.getByRole('slider',{name:'Вртење на првиот',exact:true}).fill('6');const reduced=await snapshot();await page.clock.runFor(9000);assert.equal(await snapshot(),reduced);
 assert.equal(await page.locator('.fp-mechanism').first().evaluate(el=>getComputedStyle(el).transitionDuration),'0s');
 assert.deepEqual(errors,[]);await writeFile(join(output,'checks.json'),JSON.stringify(results,null,2));console.log(JSON.stringify({screens:results.length,checks:'animation, pause, panel preservation, manual override, reduced motion',errors,output},null,2));
}finally{await browser.close();}
