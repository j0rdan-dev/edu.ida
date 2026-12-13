// Start the Vite dev server first. Run HEALTH_TEST_URL against another port if needed.
import {chromium, expect} from '@playwright/test';
import assert from 'node:assert/strict';
import {mkdir,writeFile} from 'node:fs/promises';
import {join} from 'node:path';
import {tmpdir} from 'node:os';

const base=process.env.HEALTH_TEST_URL || 'http://127.0.0.1:8080';
const output=process.env.HEALTH_SCREENSHOT_DIR || join(tmpdir(),'edu-ida-health-previews');
const key='edu-ida-healthy-habits-v1';
const sizes=[[320,568],[390,844],[768,1024],[844,390],[1366,768]];
await mkdir(output,{recursive:true});
const browser=await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL || 'chrome',headless:true});
const page=await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
const errors=[],layouts=[];
page.on('pageerror',error=>errors.push(error.message));
page.on('response',response=>{if(response.url().startsWith(base)&&response.status()>=400) errors.push(`${response.status()} ${response.url()}`);});
const click=name=>page.getByRole('button',{name,exact:true}).click();
const open=id=>page.locator('#hh-topic-select').selectOption(id);
const saved=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
const slide=(name,value)=>page.getByRole('slider',{name,exact:true}).fill(String(value));
async function fit(context){
 await page.evaluate(()=>window.scrollTo({top:0,behavior:'instant'}));
 await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
 const layout=await page.evaluate(()=>{
  const root=document.querySelector('.hh-active'),scene=root.querySelector('.hh-scene-viewport').getBoundingClientRect(),nav=root.querySelector('.hh-pagination').getBoundingClientRect();
  return {width:innerWidth,height:innerHeight,docWidth:document.documentElement.scrollWidth,docHeight:document.documentElement.scrollHeight,scene:scene.toJSON(),nav:nav.toJSON(),targets:[...root.querySelectorAll('button,select,input,[role=button]')].filter(el=>el.getClientRects().length).map(el=>({name:el.getAttribute('aria-label')||el.textContent,rect:el.getBoundingClientRect().toJSON()})),clipped:[...root.querySelectorAll('.hh-feedback p,.hh-more span')].some(el=>el.scrollHeight>el.clientHeight+1)};
 });
 assert.ok(layout.docWidth<=layout.width+1,`${context}: horizontal overflow`);
 assert.equal(layout.clipped,false,`${context}: clipped text`);
 assert.deepEqual(layout.targets.filter(t=>t.rect.width<43.9||t.rect.height<43.9),[],`${context}: target under 44px`);
 const budget=layout.width<=320||layout.height<=420?100:16;
 assert.ok(layout.docHeight-layout.height<=budget,`${context}: ${layout.docHeight-layout.height}px scrolling exceeds ${budget}`);
 assert.ok(layout.scene.top<Math.min(225,layout.height*.37),`${context}: model too low`);
 assert.ok(layout.scene.height>=180,`${context}: model too small`);
 assert.ok(layout.scene.bottom<=layout.nav.top+1,`${context}: navigation overlaps model`);
 const covered=layout.targets.filter(t=>t.rect.bottom>layout.nav.top+1&&t.rect.top<layout.nav.top&&!/Следно|Претходно/.test(t.name));
 for(const target of covered)assert.ok(target.rect.bottom-layout.nav.top<=layout.docHeight-layout.height+1,`${context}: sticky navigation permanently covers a control`);
 layouts.push({context,scroll:Math.max(0,layout.docHeight-layout.height)});
}
async function checkSizes(context,screenshot=false){
 for(const [width,height] of sizes){
  await page.setViewportSize({width,height});await fit(`${context} ${width}`);
  if(screenshot || width===320)await page.screenshot({path:join(output,`${context}-${width}.png`),fullPage:true});
 }
 await page.setViewportSize({width:390,height:844});
}
async function record(){
 const id=await page.locator('#hh-topic-select').inputValue();
 const button=page.getByRole('button',{name:'Зачувај откритие',exact:true});
 await expect(button).toBeEnabled();await button.click();assert.ok((await saved()).completed.includes(id));
}
try{
 await page.goto(`${base}/games/healthy-habits/`);
 await expect(page.locator('.hh-topic-card')).toHaveCount(23);
 await page.screenshot({path:join(output,'overview.png'),fullPage:true});
 await click('Влези во градот');
 const topics=await page.locator('#hh-topic-select option').evaluateAll(els=>els.map(el=>({id:el.value,name:el.textContent})));
 for(const topic of topics){
  await open(topic.id);assert.equal(await page.locator('.hh-experiment').getAttribute('data-topic'),topic.id);
  await checkSizes(topic.id,true);
  const more=page.getByRole('button',{name:'Дознај повеќе',exact:true});await expect(more).toHaveText('Дознај повеќе');
  const before=await page.locator('.hh-scene-viewport svg').getAttribute('aria-label');
  await more.click();await expect(page.getByRole('dialog')).toBeVisible();
  await page.keyboard.press('Escape');await expect(more).toBeFocused();
  assert.equal(await page.locator('.hh-scene-viewport svg').getAttribute('aria-label'),before);
  assert.deepEqual((await saved()).completed,[]);
 }
 // Native radios, all long-list options, and slider endpoints must fit in every layout.
 for(const topic of topics){
  await open(topic.id);let mode=0;
  for(const group of await page.locator('.hh-controls [role=radiogroup]').all())for(const radio of await group.getByRole('radio').all()){
   await radio.check();await checkSizes(`${topic.id}-mode-${mode++}`);
  }
  for(const select of await page.locator('.hh-controls select').all())for(const value of await select.locator('option').evaluateAll(els=>els.map(el=>el.value))){
   await select.selectOption(value);await checkSizes(`${topic.id}-mode-${mode++}`);
  }
  for(const slider of await page.getByRole('slider').all())for(const endpoint of ['min','max']){
   await slider.fill(await slider.getAttribute(endpoint));await checkSizes(`${topic.id}-mode-${mode++}`);
  }
  if(topic.id==='review')for(let i=0;i<12;i++){
   await page.getByRole('radio',{name:'✓ Точно',exact:true}).check();await checkSizes(`review-answer-${i}`);await click('Друга проверка');
  }
 }
 await open('habits');await page.getByRole('button',{name:'Покажи: Вода',exact:true}).focus();await page.keyboard.press('Space');await expect(page.getByRole('button',{name:'Вода',exact:true})).toHaveAttribute('aria-pressed','true');
 await open('hands');await click('Од почеток');await click('Покажи: Меѓу прсти');
 await expect(page.getByRole('combobox',{name:'Чекор при миење'})).toHaveValue('3');
 await page.getByRole('combobox',{name:'Чекор при миење'}).selectOption('4');await expect(page.getByRole('button',{name:'Покажи: Нокти',exact:true})).toHaveAttribute('aria-pressed','true');
 await record();await click('Од почеток');assert.deepEqual((await saved()).completed,['hands']);
 await open('room');await click('Покажи: Прозорец');await expect(page.getByRole('button',{name:'Проветри',exact:true})).toHaveAttribute('aria-pressed','true');
 await click('Избриши');await expect(page.getByRole('button',{name:'Покажи: Клупа',exact:true})).toHaveAttribute('aria-pressed','true');await click('Собери отпад');await record();await checkSizes('room-completed');
 await open('plate');await click('Покажи: Овошје');await click('Зеленчук');
 await expect(page.getByRole('button',{name:'Овошје',exact:true})).toHaveAttribute('aria-pressed','true');await expect(page.getByRole('button',{name:'Покажи: Зеленчук',exact:true})).toHaveAttribute('aria-pressed','true');await record();await checkSizes('plate-completed');
 await open('teeth');await click('Од почеток');await click('Помини со четката');await click('Покажи: Внатре');
 await expect(page.getByRole('radio',{name:'Внатре',exact:true})).toBeChecked();await click('Помини со четката');
 await page.getByRole('radio',{name:'Џвакање',exact:true}).check();await expect(page.getByRole('button',{name:'Покажи: Џвакање',exact:true})).toHaveAttribute('aria-pressed','true');await click('Помини со четката');await record();await checkSizes('teeth-completed');
 await open('air');await page.getByRole('radio',{name:'Свиткан лакт',exact:true}).focus();await page.keyboard.press('ArrowRight');await expect(page.getByRole('radio',{name:'Проветрување',exact:true})).toBeChecked();
 await click('Пушти честички');await click('Паузирај анимации');
 assert.equal(await page.locator('.hh-particle').first().evaluate(el=>getComputedStyle(el).animationPlayState),'paused');await click('Продолжи анимации');
 await open('pepper');await slide('Додавање сапун во моделот',75);const pepper=await page.locator('.hh-pepper-grain').first().getAttribute('transform');
 await click('Зголеми го моделот');await expect(page.getByRole('dialog')).toBeVisible();
 for(let i=0;i<8;i++){await page.keyboard.press('Tab');assert.ok(await page.getByRole('dialog').evaluate(el=>el.contains(document.activeElement)));}
 await page.keyboard.press('Escape');await expect(page.getByRole('button',{name:'Зголеми го моделот',exact:true})).toBeFocused();
 assert.equal(await page.locator('.hh-pepper-grain').first().getAttribute('transform'),pepper);
 await page.emulateMedia({reducedMotion:'reduce'});await expect(page.locator('.hh-game')).toHaveAttribute('data-motion','paused');await slide('Додавање сапун во моделот',25);await expect(page.getByRole('slider')).toHaveValue('25');
 assert.equal(await page.locator('.hh-pepper-grain').first().evaluate(el=>getComputedStyle(el).transitionDuration),'0s');
 const progress=await saved();await page.reload();await expect(page.getByRole('button',{name:'Продолжи низ градот',exact:true})).toBeVisible();assert.deepEqual(await saved(),progress);
 const blocked=await browser.newPage({viewport:{width:390,height:844}});
 await blocked.addInitScript(()=>{Storage.prototype.getItem=()=>{throw new Error('blocked')};Storage.prototype.setItem=()=>{throw new Error('blocked')};});
 await blocked.goto(`${base}/games/healthy-habits/`);await blocked.getByRole('button',{name:'Влези во градот',exact:true}).click();await blocked.locator('#hh-topic-select').selectOption('hands');await blocked.getByRole('button',{name:'Следен чекор',exact:true}).click();await blocked.getByRole('button',{name:'Зачувај откритие',exact:true}).click();await expect(blocked.locator('.hh-storage')).toBeVisible();await blocked.close();
 assert.deepEqual(errors,[]);await writeFile(join(output,'layouts.json'),JSON.stringify(layouts,null,2));
 console.log(JSON.stringify({topics:topics.length,layoutStates:layouts.length,maxScroll:Math.max(...layouts.map(l=>l.scroll)),screenshots:output,errors},null,2));
}finally{await browser.close();}
