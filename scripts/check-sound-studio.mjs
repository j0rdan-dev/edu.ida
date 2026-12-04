// Start npm run dev first. Previews are saved outside the source tree.
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const base = process.env.SOUND_TEST_URL || "http://127.0.0.1:8080";
const output = process.env.SOUND_SCREENSHOT_DIR || join(tmpdir(),"edu-ida-sound-previews");
await mkdir(output,{recursive:true});
const browser = await chromium.launch({headless:true,channel:process.env.PLAYWRIGHT_CHANNEL || "chrome"});
try {
  const page = await browser.newPage({viewport:{width:1366,height:900},reducedMotion:"reduce"});
  await page.addInitScript(()=>{
    window.__soundContexts = [];
    window.__soundPlays = [];
    const Native = window.AudioContext;
    if (Native) window.AudioContext = class extends Native {constructor(...args){
      super(...args);window.__soundContexts.push(this);
      const createSource=this.createBufferSource.bind(this);
      this.createBufferSource=()=>{
        const source=createSource(),start=source.start.bind(source);
        source.start=(...parameters)=>{
          const samples=source.buffer.getChannelData(0);
          const rms=data=>Math.sqrt(data.reduce((sum,value)=>sum+value*value,0)/data.length);
          const segment=Math.round((samples.length-source.buffer.sampleRate*.3)/2);
          window.__soundPlays.push({duration:source.buffer.duration,loop:source.loop,rms:rms(samples),bounded:samples.every(value=>Number.isFinite(value)&&Math.abs(value)<=.9),first:rms(samples.slice(0,segment)),second:rms(samples.slice(segment+Math.round(source.buffer.sampleRate*.3)))});
          return start(...parameters);
        };
        return source;
      };
    }};
  });
  const errors = [],failedAssets = [];
  page.on("pageerror",error=>errors.push(error.message));
  page.on("response",response=>{if(response.url().startsWith(base) && response.status()>=400)failedAssets.push(`${response.status()} ${response.url()}`);});
  const button = name => page.getByRole("button",{name,exact:true});
  const click = name => button(name).click();
  const topicNames = ["Разбуди го звукот","Види го треперењето","Патеката до увото","Низ што патува?","Таен разговор по конец","Собата што стишува","Карта на бучавата","Високо или ниско?","Гласно или тивко?","Твојот мал оркестар"];
  async function openTopic(index) {
    await page.locator(".sound-overview-button").click();
    await page.locator(".sound-station-card").nth(index).click();
    await page.getByRole("heading",{level:1,name:topicNames[index],exact:true}).waitFor();
  }
  async function fit(context) {
    const layout = await page.evaluate(()=>({
      width:innerWidth,doc:document.documentElement.scrollWidth,
      small:[...document.querySelectorAll(".sound-studio button,.sound-studio select,.sound-studio summary,.sound-studio a")].filter(el=>el.getClientRects().length).map(el=>({name:el.textContent || el.getAttribute("aria-label"),w:el.getBoundingClientRect().width,h:el.getBoundingClientRect().height})).filter(el=>el.w<43.9 || el.h<43.9),
    }));
    assert.ok(layout.doc<=layout.width+1,`${context}: horizontal overflow ${JSON.stringify(layout)}`);
    assert.deepEqual(layout.small,[],`${context}: small touch controls`);
  }
  await page.goto(`${base}/games/sound-studio/`);
  await page.locator(".sound-hero").waitFor();
  assert.equal(await page.evaluate(()=>window.__soundContexts.length),0,"Loading the page is silent");
  await page.screenshot({path:join(output,"overview-desktop.png"),fullPage:true});
  assert.equal(await button("Исклучи звук").getAttribute("aria-pressed"),"true","Exercise sounds are enabled initially");

  await openTopic(0);
  assert.equal(await button("Треперење на изворот").isDisabled(),true);
  for (const name of ["Тапан","Гитара","Звучник"]) {
    await page.locator(".sound-tabs").getByRole("button",{name:new RegExp(`^${name}`)}).click();
    const before=await page.evaluate(()=>window.__soundPlays.length);
    await click("Создај треперење");
    await page.waitForFunction(count=>window.__soundPlays.length>count,before);
    assert.equal(await page.evaluate(()=>window.__soundPlays.at(-1).loop),true,"Source demonstrations repeat until stopped");
    await click("Запри го треперењето");
  }
  assert.equal(await page.evaluate(()=>window.__soundContexts.length),1,"Exercise actions reuse one audio context");
  const beforeMute=await page.evaluate(()=>window.__soundPlays.length);
  await click("Исклучи звук");await click("Создај треперење");await click("Запри го треперењето");
  assert.equal(await page.evaluate(()=>window.__soundPlays.length),beforeMute,"Muted exercises remain visual and produce no audio");
  await click("Вклучи звук");
  await click("Само бојата на предметот");
  assert.equal(await page.locator(".sound-discovery.is-earned").count(),0);
  await button("Треперење на изворот").focus();await page.keyboard.press("Enter");

  await openTopic(1);
  for (const [index,action] of ["Удри ја мембраната","Повлечи и пушти","Допри ја водата"].entries()) {
    await page.locator(".sound-tabs button").nth(index).click();await click(action);
  }
  await page.screenshot({path:join(output,"experiments-desktop.png"),fullPage:true});
  await click("Осцилации / треперење");

  await openTopic(2);
  for(let i=0;i<3;i++)await click("Следи ја енергијата");
  assert.equal(await page.locator(".sound-air-particle").count(),24);
  assert.equal(await page.locator(".sound-air-particle").first().evaluate(el=>getComputedStyle(el).animationName),"none","Reduced motion respected");
  await page.emulateMedia({reducedMotion:"no-preference"});
  assert.equal(await page.locator(".sound-air-particle").first().evaluate(el=>getComputedStyle(el).animationName),"sound-air-particle");
  await page.emulateMedia({reducedMotion:"reduce"});
  await page.screenshot({path:join(output,"hearing-desktop.png"),fullPage:true});
  await click("Звучната енергија преку треперење");

  await openTopic(3);
  for (const [index,steps] of [3,2,1,1].entries()) {
    await page.locator(".sound-tabs button").nth(index).click();
    const before=await page.evaluate(()=>window.__soundPlays.length);
    for(let i=0;i<steps;i++)await click("Испрати сигнал");
    if(index === 3) {
      assert.equal(await page.locator(".sound-air-particle").count(),0,"Vacuum has no medium particles");
      assert.equal(await page.evaluate(()=>window.__soundPlays.length),before,"Vacuum is silent");
    }
  }
  await click("Во безвоздушен простор без материја");

  await openTopic(4);
  for(let i=0;i<3;i++){
    await page.locator(".sound-tabs button").nth(i).click();
    const before=await page.evaluate(()=>window.__soundPlays.length);
    await click("Испрати порака");
    if(i===2)assert.equal(await page.evaluate(()=>window.__soundPlays.length),before,"The cut string path is silent");
  }
  await click("Преку треперењето на конецот");

  await openTopic(5);
  for(let i=0;i<5;i++){await page.locator(".sound-material-tabs button").nth(i).click();await click("Спореди го сигналот");}
  const comparison=await page.evaluate(()=>window.__soundPlays.at(-1));
  assert.ok(comparison.duration>2.5 && comparison.second<comparison.first,"Barrier comparison includes a quieter received signal after the reference");
  const sealed = Number(await page.getByRole("meter").getAttribute("value"));
  await page.getByRole("switch").click();await click("Спореди го сигналот");
  assert.ok(Number(await page.getByRole("meter").getAttribute("value"))>sealed,"An opening admits more sound");
  await click("Низ отворот поминува повеќе звук");

  await openTopic(6);
  for(let i=0;i<4;i++)await page.locator(".sound-place-tabs button").nth(i).click();
  await click("Слушни го местото");
  await page.screenshot({path:join(output,"noise-desktop.png"),fullPage:true});
  await click("Библиотеката");

  await openTopic(7);
  for(let i=0;i<3;i++){await page.locator(".sound-length-presets button").nth(i).click();await click("Повлечи ја жицата");}
  await click("Кратката: трепери побрзо");

  await openTopic(8);
  for(let high=0;high<2;high++)for(let loud=0;loud<2;loud++) {
    await page.locator(".sound-mixer fieldset").nth(0).locator("button").nth(high).click();
    await page.locator(".sound-mixer fieldset").nth(1).locator("button").nth(loud).click();
    await click("Испробај ја комбинацијата");
  }
  await page.screenshot({path:join(output,"mixer-desktop.png"),fullPage:true});
  await click("Да, висината и гласноста се различни особини");

  await openTopic(9);
  await click("Испробај го инструментот");await click("Провери ја задачата");
  assert.equal(await button("Следен инструмент").count(),0,"Incorrect instrument setup cannot advance");
  for(const [index,choice] of ["Повеќе вода · 80%","Дебела ластика","Нежен удар"].entries()) {
    await click(choice);await click("Испробај го инструментот");await click("Провери ја задачата");
    if(index<2)await click("Следен инструмент");
  }
  const saved = await page.evaluate(()=>JSON.parse(localStorage.getItem("edu-ida-sound-studio-v1")));
  assert.equal(saved.completed.length,10,"All stations complete");
  await click("Исклучи звук");await click("Вклучи звук");
  assert.equal(await page.evaluate(()=>window.__soundContexts.length),1,"Toggling reuses the context");
  await page.getByRole("link",{name:"EDU.IDA · Сите игри"}).click();
  await page.getByRole("heading",{level:1,name:"Време е за игра!"}).waitFor();
  assert.equal(await page.evaluate(()=>window.__soundContexts[0].state),"closed","Leaving the studio closes audio");
  const card=page.getByRole("link",{name:"Играј: Студио за звуци"});
  assert.equal(await card.getByText("Завршена",{exact:true}).count(),1);
  await card.click();await click("Продолжи во студиото");
  assert.equal(await page.locator(".sound-discovery.is-earned").count(),1,"Discoveries survive route changes");
  const playedExamples=await page.evaluate(()=>window.__soundPlays);
  assert.ok(playedExamples.length>=30,"The playthrough produced exercise audio across the stations");
  assert.equal(playedExamples.every(sound=>sound.bounded && sound.rms>0),true,"Every played example contains bounded, nonzero samples");
  await page.reload();await click("Продолжи во студиото");
  assert.equal(await page.locator(".sound-discovery.is-earned").count(),1,"Discoveries survive reload");

  for(const [width,height] of [[320,568],[390,844],[768,1024],[1366,900],[844,390]]) {
    await page.setViewportSize({width,height});await page.locator(".sound-overview-button").click();await fit(`overview ${width}x${height}`);
    for(let i=0;i<10;i++){await openTopic(i);await fit(`${i+1} ${width}x${height}`);}
    await openTopic(8);await page.screenshot({path:join(output,`mixer-${width}.png`),fullPage:true});
  }
  assert.deepEqual(errors,[],"No application errors");assert.deepEqual(failedAssets,[],"All local assets load");
  console.log(`Passed: all 10 stations, distinct exercise sounds, mute, silent paths, comparisons, cleanup, keyboard and 5 responsive sizes. Previews: ${output}`);
} finally {await browser.close();}
