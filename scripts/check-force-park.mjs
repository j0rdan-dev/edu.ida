// Start Vite first; FORCE_TEST_URL can point to a different local port.
import {chromium, expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';

const base=process.env.FORCE_TEST_URL || 'http://127.0.0.1:8080';
const output=process.env.FORCE_SCREENSHOT_DIR || join(tmpdir(),'edu-ida-force-previews');
const key='edu-ida-force-park-v1';
const sizes=[[320,568],[390,844],[768,1024],[844,390],[1366,768]];
await mkdir(output,{recursive:true});
const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL || 'chrome',headless:true});
const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
const errors=[],layouts=[],failures=[];
page.on('pageerror',error=>errors.push(error.message));
page.on('response',response=>{if(response.url().startsWith(base)&&response.status()>=400)errors.push(`${response.status()} ${response.url()}`);});
const click=name=>page.getByRole('button',{name,exact:true}).click();
const open=id=>page.locator('#fp-topic-select').selectOption(id);
const saved=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
const state=()=>page.locator('.fp-experiment').evaluate(root=>({model:root.querySelector('.fp-scene-viewport')?.innerHTML,controls:[...root.querySelectorAll('.fp-controls input,.fp-controls select')].map(el=>({value:el.value,checked:el.checked})),feedback:root.querySelector('.fp-feedback')?.textContent}));

async function fit(context){
 await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 const layout=await page.evaluate(()=>{
  const root=document.querySelector('.fp-active'),scene=root.querySelector('.fp-scene-viewport').getBoundingClientRect(),nav=root.querySelector('.fp-pagination').getBoundingClientRect();
  return {width:innerWidth,height:innerHeight,docWidth:document.documentElement.scrollWidth,docHeight:document.documentElement.scrollHeight,scene:scene.toJSON(),nav:nav.toJSON(),targets:[...root.querySelectorAll('button,select,input,[role=button]')].filter(el=>el.getClientRects().length).map(el=>({name:el.getAttribute('aria-label')||el.textContent,rect:el.getBoundingClientRect().toJSON()})),clipped:[...root.querySelectorAll('.fp-feedback p,.fp-more span')].some(el=>el.scrollHeight>el.clientHeight+1)};
 });
 const checks=[];
 if(layout.docWidth>layout.width+1)checks.push('horizontal overflow');
 if(layout.clipped)checks.push('clipped text');
 const small=layout.targets.filter(t=>t.rect.width<43.9||t.rect.height<43.9);
 if(small.length)checks.push(`targets under 44px: ${small.map(t=>`${t.name} (${t.rect.width.toFixed(1)}×${t.rect.height.toFixed(1)})`).join(', ')}`);
 const budget=layout.width<=320||layout.height<=420?100:16;
 if(layout.docHeight-layout.height>budget)checks.push(`${layout.docHeight-layout.height}px scrolling exceeds ${budget}`);
 if(layout.scene.top>=Math.min(225,layout.height*.37))checks.push('model too low');
 if(layout.scene.height<180)checks.push('model too small');
 if(layout.scene.bottom>layout.nav.top+1)checks.push('navigation overlaps model');
 const covered=layout.targets.filter(t=>t.rect.bottom>layout.nav.top+1&&t.rect.top<layout.nav.top&&!/Следно|Претходно|Следна станица|Претходна станица/.test(t.name));
 for(const target of covered)if(target.rect.bottom-layout.nav.top>layout.docHeight-layout.height+1)checks.push(`sticky navigation permanently covers ${target.name}`);
 const record={context,scroll:Math.max(0,layout.docHeight-layout.height),failures:checks};layouts.push(record);
 if(checks.length)failures.push(record);
}
async function checkSizes(context,screenshot=false){
 for(const [width,height] of sizes){
  await page.setViewportSize({width,height});await fit(`${context} ${width}×${height}`);
  if(screenshot||width===320)await page.screenshot({path:join(output,`${context}-${width}.png`),fullPage:true});
 }
 await page.setViewportSize({width:390,height:844});
}
async function record(){
 const id=await page.locator('#fp-topic-select').inputValue();
 const button=page.getByRole('button',{name:'Зачувај откритие',exact:true});
 await expect(button).toBeEnabled();await button.click();assert.ok((await saved()).completed.includes(id));
}
async function checkNativeDiagram(topic,diagram,native){
 await open(topic);await click('Од почеток');await click(`Покажи: ${diagram}`);
 const control=page.getByRole('radio',{name:native,exact:true});
 await expect(control).toBeChecked();
 const group=control.locator('xpath=ancestor::*[@role="radiogroup"]');
 const all=await group.getByRole('radio').all();
 if(all.length>1){await all[0].check();await control.check();}
 await expect(page.getByRole('button',{name:`Покажи: ${diagram}`,exact:true})).toHaveAttribute('aria-pressed','true');
 assert.ok((await page.locator('.fp-feedback').textContent()).trim());
}

try{
 await page.goto(`${base}/games/force-park/`);
 await expect(page.locator('.fp-topic-card')).toHaveCount(31);
 for(const [width,height] of sizes){await page.setViewportSize({width,height});await page.screenshot({path:join(output,`overview-${width}.png`),fullPage:true});}
 await page.setViewportSize({width:390,height:844});await click('Влези во паркот');await click('Паузирај анимации');
 const topics=await page.locator('#fp-topic-select option').evaluateAll(els=>els.map(el=>({id:el.value,name:el.textContent})));
 for(const topic of topics){
  await open(topic.id);assert.equal(await page.locator('.fp-experiment').getAttribute('data-topic'),topic.id);
  await checkSizes(topic.id,true);
  const more=page.getByRole('button',{name:'Дознај повеќе',exact:true});await expect(more).toHaveText('Дознај повеќе');
  const before=await state();await more.click();await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');await expect(more).toBeFocused();assert.deepEqual(await state(),before);
  assert.deepEqual((await saved()).completed,[]);
  await writeFile(join(output,'layouts.json'),JSON.stringify(layouts,null,2));
  await writeFile(join(output,'failures.json'),JSON.stringify({errors,failures},null,2));
 }
 // Traverse every discovered native option without a full Cartesian product.
 // Repeated passes also find controls revealed by changing a main mode.
 for(const topic of topics){
  await open(topic.id);const visited=new Set();let mode=0;
  for(let pass=0;pass<4;pass++){
   let changes=0;
   const groups=await page.locator('.fp-controls [role=radiogroup]').evaluateAll(els=>els.map(el=>({label:el.getAttribute('aria-label'),options:[...el.querySelectorAll('input[type=radio]')].map(input=>({value:input.value,name:input.parentElement.textContent.trim()}))})));
   for(const group of groups)for(const option of group.options){
    const signature=`radio:${group.label}:${option.value}:${option.name}`;if(visited.has(signature))continue;visited.add(signature);
    const radio=page.getByRole('radiogroup',{name:group.label,exact:true}).getByRole('radio',{name:option.name,exact:true});
    if(!await radio.count())continue;await radio.check();await checkSizes(`${topic.id}-mode-${mode++}`);changes++;
   }
   const selects=await page.locator('.fp-controls select').evaluateAll(els=>els.map(el=>({id:el.id,options:[...el.options].map(option=>({value:option.value,name:option.textContent}))})));
   for(const select of selects)for(const option of select.options){
    const signature=`select:${select.id}:${option.value}:${option.name}`;if(visited.has(signature))continue;visited.add(signature);
    const field=page.locator(`[id="${select.id}"]`);if(!await field.count()||!await field.locator('option').evaluateAll((els,value)=>els.some(el=>el.value===value),option.value))continue;
    await field.selectOption(option.value);await checkSizes(`${topic.id}-mode-${mode++}`);changes++;
   }
   const sliders=await page.locator('.fp-controls input[type=range]').evaluateAll(els=>els.map(el=>({name:el.getAttribute('aria-label'),min:el.min,max:el.max})));
   for(const slider of sliders)for(const value of [slider.min,slider.max]){
    const signature=`slider:${slider.name}:${value}`;if(visited.has(signature))continue;visited.add(signature);
    await page.getByRole('slider',{name:slider.name,exact:true}).fill(value);await checkSizes(`${topic.id}-mode-${mode++}`);changes++;
   }
   if(!changes)break;
  }
  if(topic.id==='review')for(let i=0;i<12;i++){
   const radios=page.locator('.fp-controls').getByRole('radio');await radios.first().check();await checkSizes(`review-answer-${i}`);
   await click('Друга проверка');
  }
  // These stations replace their second set of choices when the context changes.
  // Visit each child choice under each parent, including crane and garden parts.
  if(topic.id==='compound'||topic.id==='everyday'){
   const primary=page.locator('.fp-controls [role=radiogroup]').first();
   const primaryNames=await primary.getByRole('radio').evaluateAll(els=>els.map(el=>el.parentElement.textContent.trim()));
   for(const name of primaryNames){
    await primary.getByRole('radio',{name,exact:true}).check();
    const secondary=page.locator('.fp-controls [role=radiogroup]').nth(1);
    const secondaryNames=await secondary.getByRole('radio').evaluateAll(els=>els.map(el=>el.parentElement.textContent.trim()));
    for(const part of secondaryNames){await secondary.getByRole('radio',{name:part,exact:true}).check();await checkSizes(`${topic.id}-nested-${mode++}`);}
   }
  }
  await writeFile(join(output,'layouts.json'),JSON.stringify(layouts,null,2));
  await writeFile(join(output,'failures.json'),JSON.stringify({errors,failures},null,2));
 }
 await checkNativeDiagram('position','десно','Десно');
 await checkNativeDiagram('direction','лево','Лево');
 await checkNativeDiagram('gravity','десно','Десно');
 await checkNativeDiagram('wheel','Оска','Оска');
 await checkNativeDiagram('compound','Запчаници','Запчаници');
 // The diagram has the same usable keyboard choices as the native radios.
 await open('position');await click('Од почеток');const target=page.getByRole('button',{name:'Покажи: десно',exact:true});await target.focus();await page.keyboard.press('Space');await expect(page.getByRole('radio',{name:'Десно',exact:true})).toBeChecked();
 await page.getByRole('radio',{name:'Лево',exact:true}).focus();await page.keyboard.press('ArrowRight');await expect(page.getByRole('radio',{name:'Десно',exact:true})).toBeChecked();
 await record();await click('Од почеток');assert.deepEqual((await saved()).completed,['position']);await checkSizes('position-completed');
 await open('measure');await page.getByRole('slider').first().fill('4');const measured=await state();
 await click('Зголеми го моделот');await expect(page.getByRole('dialog')).toBeVisible();
 for(let i=0;i<8;i++){await page.keyboard.press('Tab');assert.ok(await page.getByRole('dialog').evaluate(el=>el.contains(document.activeElement)));}
 await page.keyboard.press('Escape');await expect(page.getByRole('button',{name:'Зголеми го моделот',exact:true})).toBeFocused();assert.deepEqual(await state(),measured);
 if(await page.getByRole('button',{name:'Паузирај анимации',exact:true}).isVisible())await click('Паузирај анимации');await expect(page.locator('.fp-game')).toHaveAttribute('data-motion','paused');
 await page.getByRole('slider').first().fill('6');await expect(page.getByRole('slider').first()).toHaveValue('6');
 await open('streamline');assert.equal(await page.locator('.fp-flow').first().evaluate(el=>getComputedStyle(el).animationPlayState),'paused');
 await click('Продолжи анимации');assert.equal(await page.locator('.fp-flow').first().evaluate(el=>getComputedStyle(el).animationPlayState),'running');
 await page.emulateMedia({reducedMotion:'reduce'});await expect(page.locator('.fp-game')).toHaveAttribute('data-motion','paused');await expect(page.getByRole('button',{name:'Намалено движење: рачни чекори',exact:true})).toBeDisabled();
 assert.equal(await page.locator('.fp-flow').first().evaluate(el=>getComputedStyle(el).animationName),'none');
 await open('wheel');assert.equal(await page.locator('.fp-mechanism').first().evaluate(el=>getComputedStyle(el).transitionDuration),'0s');
 await open('measure');await page.getByRole('slider').first().fill('2');await expect(page.getByRole('slider').first()).toHaveValue('2');
 const progress=await saved();await page.reload();await expect(page.getByRole('button',{name:'Продолжи низ паркот',exact:true})).toBeVisible();assert.deepEqual(await saved(),progress);
 const blocked=await browser.newPage({viewport:{width:390,height:844}});
 await blocked.addInitScript(()=>{Storage.prototype.getItem=()=>{throw new Error('blocked')};Storage.prototype.setItem=()=>{throw new Error('blocked')};});
 await blocked.goto(`${base}/games/force-park/`);await blocked.getByRole('button',{name:'Влези во паркот',exact:true}).click();await blocked.locator('#fp-topic-select').selectOption('measure');await blocked.getByRole('slider').first().fill('4');await blocked.getByRole('button',{name:'Зачувај откритие',exact:true}).click();await expect(blocked.locator('.fp-storage')).toBeVisible();await blocked.locator('#fp-topic-select').selectOption('glossary');await expect(blocked.locator('.fp-experiment')).toHaveAttribute('data-topic','glossary');await blocked.close();
 await writeFile(join(output,'layouts.json'),JSON.stringify(layouts,null,2));
 await writeFile(join(output,'failures.json'),JSON.stringify({errors,failures},null,2));
 console.log(JSON.stringify({topics:topics.length,layoutStates:layouts.length,maxScroll:Math.max(...layouts.map(layout=>layout.scroll)),screenshots:output,errors,failures:failures.length},null,2));
 assert.deepEqual(errors,[],'browser console/network errors');assert.deepEqual(failures,[],'viewport failures; see failures.json');
}finally{
 await writeFile(join(output,'layouts.json'),JSON.stringify(layouts,null,2));
 await writeFile(join(output,'failures.json'),JSON.stringify({errors,failures},null,2));
 await browser.close();
}
