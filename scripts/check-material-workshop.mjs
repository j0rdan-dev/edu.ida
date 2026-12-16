// Start Vite first. WORKSHOP_TEST_URL selects another local development port.
import {chromium, expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir, writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';

const base=process.env.WORKSHOP_TEST_URL || 'http://127.0.0.1:8080';
const output=process.env.WORKSHOP_SCREENSHOT_DIR || join(tmpdir(),'edu-ida-workshop-previews');
const key='edu-ida-material-workshop-v1';
const sizes=[[320,568],[390,844],[768,1024],[844,390],[1366,768]], busySizes=[sizes[0],sizes[3]];
await mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true,channel:process.env.PLAYWRIGHT_CHANNEL || 'chrome'});
const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
page.setDefaultTimeout(6000);
const errors=[],failures=[],layouts=[];
page.on('pageerror',error=>errors.push(error.message));
page.on('response',response=>{if(response.url().startsWith(base)&&response.status()>=400)errors.push(`${response.status()} ${response.url()}`);});
page.on('requestfailed',request=>{if(request.url().startsWith(base)&&!request.failure()?.errorText.includes('ERR_ABORTED'))errors.push(`${request.failure()?.errorText} ${request.url()}`);});
const click=name=>page.getByRole('button',{name,exact:true}).click();
const open=id=>page.locator('#ws-topic-select').selectOption(id);
const choose=name=>page.getByRole('radio',{name,exact:true}).check();
const field=(name,value)=>page.getByRole('combobox',{name,exact:true}).selectOption(value);
const slide=(name,value)=>page.getByRole('slider',{name,exact:true}).fill(String(value));
const stored=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
const snapshot=()=>page.locator('.ws-experiment').evaluate(root=>({scene:root.querySelector('.ws-scene-viewport')?.innerHTML,inputs:[...root.querySelectorAll('.ws-controls input,.ws-controls select')].map(el=>({label:el.getAttribute('aria-label')||el.id,value:el.value,checked:el.checked})),toggles:[...root.querySelectorAll('.ws-controls button[aria-pressed]')].map(el=>({name:el.textContent,pressed:el.getAttribute('aria-pressed')})),feedback:root.querySelector('.ws-fact')?.textContent}));
const persist=async()=>{await writeFile(join(output,'layouts.json'),JSON.stringify(layouts,null,2));await writeFile(join(output,'failures.json'),JSON.stringify({errors,failures},null,2));};
async function pause(){const button=page.getByRole('button',{name:'Паузирај анимации',exact:true});if(await button.count())await button.click();await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));}
async function verify(context,task){
 try{await task();}catch(error){
  failures.push({context,error:error.stack||String(error)});
  await page.screenshot({path:join(output,`${context.replace(/[^a-z0-9-]/gi,'-')}-failure.png`),fullPage:true}).catch(()=>{});
  await page.keyboard.press('Escape').catch(()=>{});
 }finally{await persist();}
}

async function fit(context){
 await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 const layout=await page.evaluate(()=>{
  const root=document.querySelector('.ws-active'),scene=root.querySelector('.ws-scene-viewport').getBoundingClientRect(),nav=root.querySelector('.ws-pagination').getBoundingClientRect();
  const targets=[...root.querySelectorAll('button,input,select,[role=button]')].filter(el=>el.getClientRects().length).map(el=>({name:el.getAttribute('aria-label')||el.textContent.trim(),rect:el.getBoundingClientRect().toJSON()}));
  return {width:innerWidth,height:innerHeight,docWidth:document.documentElement.scrollWidth,docHeight:document.documentElement.scrollHeight,scene:scene.toJSON(),nav:nav.toJSON(),targets,clipped:[...root.querySelectorAll('.ws-fact,.ws-more span')].some(el=>el.scrollHeight>el.clientHeight+1),more:[...root.querySelectorAll('.ws-discovery .ws-more')].map(el=>({text:el.textContent.trim(),width:el.getBoundingClientRect().width}))};
 });
 const issues=[],budget=layout.width<=320||layout.height<=420?100:16,scroll=Math.max(0,layout.docHeight-layout.height);
 if(layout.docWidth>layout.width+1)issues.push(`horizontal overflow: ${layout.docWidth}`);
 if(scroll>budget)issues.push(`${scroll}px scroll exceeds ${budget}`);
 if(layout.clipped)issues.push('clipped explanation or more-info label');
 for(const target of layout.targets){
  if(target.rect.width<43.9||target.rect.height<43.9)issues.push(`small target ${target.name}: ${target.rect.width.toFixed(1)}×${target.rect.height.toFixed(1)}`);
  if(target.rect.left<-1||target.rect.right>layout.width+1)issues.push(`target outside width: ${target.name}`);
  if(target.rect.top<layout.nav.top&&target.rect.bottom>layout.nav.top+1&&!/Следна станица|Претходна станица/.test(target.name)&&target.rect.bottom-layout.nav.top>scroll+1)issues.push(`sticky footer permanently covers ${target.name}`);
 }
 if(layout.scene.top>=Math.min(225,layout.height*.37))issues.push('model starts too low');
 if(layout.scene.height<180)issues.push(`model height ${layout.scene.height} under 180px`);
 if(layout.scene.bottom>layout.nav.top+1)issues.push('navigation overlaps model');
 if(layout.more.length!==1||layout.more[0]?.text!=='Дознај повеќе')issues.push('more-info text missing');
 const result={context,width:layout.width,height:layout.height,docHeight:layout.docHeight,scene:layout.scene,nav:layout.nav,targets:layout.targets.length,scroll,issues};layouts.push(result);if(issues.length)failures.push(result);
}
async function inspect(context,all=false){
 await pause();for(const [width,height] of all?sizes:busySizes){await page.setViewportSize({width,height});await fit(`${context} ${width}×${height}`);await page.screenshot({path:join(output,`${context}-${width}.png`),fullPage:true});}
 await page.setViewportSize({width:390,height:844});
}
async function save(){
 const id=await page.locator('#ws-topic-select').inputValue(),button=page.locator('.ws-save');
 await expect(button).toBeEnabled();await button.click();assert.ok((await stored()).completed.includes(id));await expect(button).toBeDisabled();
}

// Exercise outcomes as well as selecting their labels: long feedback often needs more room.
async function outcome(id,context){
 if(id==='warm-materials'){await slide('Загревање на моделот',100);await inspect(`${context}-melted`);}
 if(id==='investigation'){await page.locator('.ws-controls .ws-action').first().click();await inspect(`${context}-changed`);}
 if(id==='reversible'){await click('Промени');await inspect(`${context}-changed`);await click('Врати назад');await inspect(`${context}-return`);}
 if(id==='camp'){await choose('Може да гори');await inspect(`${context}-material`);}
 if(id==='home'||id==='outdoors'){await click('Што правам јас?');await inspect(`${context}-safe-action`);}
 if(id==='equipment'){await click('Набљудувај ја улогата');await inspect(`${context}-role`);}
 if(id==='words'){await click('Пример во реченица');await inspect(`${context}-sentence`);}
}

try{
 await page.goto(`${base}/games/material-workshop/`);await expect(page.locator('.ws-topic-card')).toHaveCount(16);
 for(const [width,height] of sizes){await page.setViewportSize({width,height});await page.screenshot({path:join(output,`overview-${width}.png`),fullPage:true});}
 await page.setViewportSize({width:390,height:844});await click('Отвори ја работилницата');await pause();
 const topics=await page.locator('#ws-topic-select option').evaluateAll(els=>els.map(el=>({id:el.value,name:el.textContent})));
 for(const topic of topics)await verify(`${topic.id}-baseline`,async()=>{
  await open(topic.id);await expect(page.locator('.ws-experiment')).toHaveAttribute('data-topic',topic.id);await inspect(`${topic.id}-initial`,true);
  const before=await snapshot(),more=page.getByRole('button',{name:'Дознај повеќе',exact:true});
  await more.click();await expect(page.getByRole('dialog')).toBeVisible();await page.keyboard.press('Escape');await expect(more).toBeFocused();assert.deepEqual(await snapshot(),before);assert.deepEqual((await stored()).completed,[]);await persist();
 });
 // All samples, radio choices, glossary entries and slider endpoints remain usable.
 for(const topic of topics)await verify(`${topic.id}-all-controls`,async()=>{
  await open(topic.id);let mode=0;
  const selects=await page.locator('.ws-controls select').evaluateAll(els=>els.map(el=>({name:el.getAttribute('aria-label')||el.labels?.[0]?.textContent.trim(),id:el.id,values:[...el.options].map(option=>option.value)})));
  for(const select of selects)for(const value of select.values){
   const locator=select.id?page.locator(`[id="${select.id}"]`):page.getByRole('combobox',{name:select.name,exact:true});
   await locator.selectOption(value);await inspect(`${topic.id}-sample-${mode}`);await outcome(topic.id,`${topic.id}-sample-${mode++}`);
  }
  const groups=await page.locator('.ws-controls [role=radiogroup]').evaluateAll(els=>els.map(el=>({label:el.getAttribute('aria-label'),values:[...el.querySelectorAll('input')].map(input=>({value:input.value,name:input.parentElement.textContent.trim()}))})));
  for(const group of groups)for(const item of group.values){
   const radio=page.getByRole('radiogroup',{name:group.label,exact:true}).getByRole('radio',{name:item.name,exact:true});if(!await radio.count())continue;
   await radio.check();await inspect(`${topic.id}-choice-${mode}`);
   if(['home','equipment'].includes(topic.id))await outcome(topic.id,`${topic.id}-choice-${mode}`);mode++;
  }
  for(const slider of await page.locator('.ws-controls input[type=range]').all())for(const endpoint of ['min','max']){await slider.fill(await slider.getAttribute(endpoint));await inspect(`${topic.id}-range-${mode++}`);}
  if(topic.id==='poster'){for(const name of ['Без чкорчиња','Подалеку од топлина','Возрасен за свеќи']){await click(name);await inspect(`poster-selected-${mode++}`);}}
  await persist();
 });
 // Direct diagram taps and native choices update the same model, including both axe parts.
 await verify('materials-diagram-sync',async()=>{await open('materials');await click('На моделот: Стакло');await expect(page.getByRole('combobox',{name:'Избери материјал',exact:true})).toHaveValue('glass');await field('Избери материјал','wood');await expect(page.getByRole('button',{name:'На моделот: Дрво',exact:true})).toHaveAttribute('aria-pressed','true');});
 await verify('camp-diagram-sync',async()=>{await open('camp');await click('На моделот: Метална глава');await expect(page.getByRole('combobox',{name:'Предмет или дел',exact:true})).toHaveValue('axe-head');await field('Предмет или дел','axe-handle');await expect(page.getByRole('button',{name:'На моделот: Дрвена рачка',exact:true})).toHaveAttribute('aria-pressed','true');});
 await verify('home-diagram-sync',async()=>{await open('home');await click('На моделот: Оштетен кабел');await expect(page.getByRole('radio',{name:'Кабел',exact:true})).toBeChecked();await choose('Свеќа');await expect(page.getByRole('button',{name:'На моделот: Свеќа',exact:true})).toHaveAttribute('aria-pressed','true');});
 await verify('outdoors-diagram-sync',async()=>{await open('outdoors');await click('На моделот: Далновод');await expect(page.getByRole('combobox',{name:'Опасност во околината',exact:true})).toHaveValue('line');await field('Опасност во околината','waste');await expect(page.getByRole('button',{name:'На моделот: Отпад',exact:true})).toHaveAttribute('aria-pressed','true');});
 await verify('equipment-diagram-sync',async()=>{await open('equipment');await click('На моделот: Апарат');await expect(page.getByRole('radio',{name:'Апарат',exact:true})).toBeChecked();await choose('Излез');await expect(page.getByRole('button',{name:'На моделот: Излез',exact:true})).toHaveAttribute('aria-pressed','true');});
 await verify('poster-diagram-sync',async()=>{await open('poster');await click('Од почеток');await click('Без чкорчиња');await click('На моделот: Отстрани: Без чкорчиња');await expect(page.getByRole('button',{name:'Без чкорчиња',exact:true})).toHaveAttribute('aria-pressed','false');});
 // Space/Enter and native arrow-key navigation work without pointer input.
 await verify('keyboard-controls',async()=>{await open('home');const candle=page.getByRole('button',{name:'На моделот: Свеќа',exact:true});await candle.focus();await page.keyboard.press('Space');await expect(page.getByRole('radio',{name:'Свеќа',exact:true})).toBeChecked();await page.getByRole('button',{name:'На моделот: Готвење',exact:true}).focus();await page.keyboard.press('Enter');await expect(page.getByRole('radio',{name:'Готвење',exact:true})).toBeChecked();await page.getByRole('radio',{name:'Завеса',exact:true}).focus();await page.keyboard.press('ArrowRight');await expect(page.getByRole('radio',{name:'Готвење',exact:true})).toBeChecked();});
 // Complete each station through its public controls and replay without erasing other records.
 for(const topic of topics)await verify(`${topic.id}-discovery-reset`,async()=>{
  await open(topic.id);await click('Од почеток');
  if(topic.id==='materials')await field('Избери материјал','glass');
  else if(topic.id==='same-mass')await slide('Преобликувај го пластелинот',100);
  else if(topic.id==='ice'||topic.id==='warm-materials')await slide('Загревање на моделот',100);
  else if(topic.id==='butter'){await choose('Топла бања');await choose('Ладна бања');}
  else if(topic.id==='investigation')await page.locator('.ws-controls .ws-action').first().click();
  else if(topic.id==='reversible'){await click('Промени');await click('Врати назад');}
  else if(topic.id==='sugar'){await slide('Растворање на шеќерот',100);await slide('Испарена вода',100);}
  else if(topic.id==='burning')await slide('Тек на прикажаната промена',100);
  else if(topic.id==='camp')for(const sample of ['wood','paper','glass']){await field('Предмет или дел',sample);await choose(sample==='glass'?'Не гори лесно':'Може да гори');}
  else if(topic.id==='home')for(const name of ['Завеса','Готвење','Кабел']){await choose(name);await click('Што правам јас?');}
  else if(topic.id==='outdoors')for(const sample of ['matches','butts','campfire']){await field('Опасност во околината',sample);await click('Што правам јас?');}
  else if(topic.id==='escape'){await click('Излези по чистиот пат');await click('Остани кај собирното место');await click('Вежба: јави се на 112');assert.equal(await page.locator('a[href^="tel:"]').count(),0);}
  else if(topic.id==='equipment')for(const name of ['Детектор','Апарат','Излез']){await choose(name);await click('Набљудувај ја улогата');}
  else if(topic.id==='poster')for(const name of ['Без чкорчиња','Подалеку од топлина','Возрасен за свеќи'])await click(name);
  else if(topic.id==='words'){const values=await page.getByRole('combobox',{name:'Збор од речникот',exact:true}).locator('option').evaluateAll(els=>els.map(el=>el.value));for(const value of values.slice(0,3))await field('Збор од речникот',value);}
  await save();await inspect(`${topic.id}-completed`);const before=(await stored()).completed;await click('Од почеток');assert.deepEqual((await stored()).completed,before);await inspect(`${topic.id}-reset`);await persist();
 });
 await open('same-mass');await slide('Преобликувај го пластелинот',62);await pause();const before=await snapshot();
 const zoom=page.getByRole('button',{name:'Зголеми го моделот',exact:true});await zoom.click();await expect(page.getByRole('dialog')).toBeVisible();for(let i=0;i<7;i++){await page.keyboard.press('Tab');assert.ok(await page.getByRole('dialog').evaluate(el=>el.contains(document.activeElement)));}await page.keyboard.press('Escape');await expect(zoom).toBeFocused();assert.deepEqual(await snapshot(),before);
 // Ongoing model time freezes at pause; reduced motion retains manual experiments.
 await open('butter');await choose('Топла бања');await click('Промешај со стапчето');await click('Продолжи анимации');const moving=await snapshot();await page.waitForTimeout(220);assert.notDeepEqual(await snapshot(),moving);await pause();const frozen=await snapshot();await page.waitForTimeout(220);assert.deepEqual(await snapshot(),frozen);
 await page.emulateMedia({reducedMotion:'reduce'});await expect(page.getByRole('button',{name:'Намалено движење: рачни чекори',exact:true})).toBeDisabled();await expect(page.locator('.ws-game')).toHaveAttribute('data-motion','paused');await open('same-mass');await slide('Преобликувај го пластелинот',100);await expect(page.getByRole('slider')).toHaveValue('100');
 const progress=await stored();await page.reload();await expect(page.getByRole('button',{name:'Продолжи во работилницата',exact:true})).toBeVisible();assert.deepEqual(await stored(),progress);assert.equal(progress.completed.length,topics.length);
 const blocked=await browser.newPage({viewport:{width:390,height:844},reducedMotion:'reduce'});await blocked.addInitScript(()=>{Storage.prototype.getItem=()=>{throw new Error('blocked')};Storage.prototype.setItem=()=>{throw new Error('blocked')};});await blocked.goto(`${base}/games/material-workshop/`);await blocked.getByRole('button',{name:'Отвори ја работилницата',exact:true}).click();await blocked.locator('#ws-topic-select').selectOption('same-mass');await blocked.getByRole('slider').fill('100');await blocked.locator('.ws-save').click();await expect(blocked.locator('.ws-storage')).toBeVisible();await blocked.locator('#ws-topic-select').selectOption('escape');await expect(blocked.locator('.ws-experiment')).toHaveAttribute('data-topic','escape');await blocked.close();
 await persist();console.log(JSON.stringify({topics:topics.length,layoutStates:layouts.length,maxScroll:Math.max(...layouts.map(layout=>layout.scroll)),failures:failures.length,errors,screenshots:output},null,2));assert.deepEqual(errors,[],'browser/network errors');assert.deepEqual(failures,[],'viewport failures; inspect failures.json');
}finally{await persist();await browser.close();}
