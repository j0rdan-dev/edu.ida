// Start npm run dev first. Chrome is used for real touch, keyboard and layout checks.
import { chromium, expect } from "@playwright/test";
import assert from "node:assert/strict";
import { mkdir, writeFile, readFile } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";

const base = process.env.BODY_TEST_URL || "http://127.0.0.1:8080";
const output = process.env.BODY_SCREENSHOT_DIR || join(tmpdir(), "edu-ida-body-previews");
const key = "edu-ida-body-explorer-v1";
const sizes = [[320,568],[390,844],[768,1024],[844,390],[1366,768]];
await mkdir(output,{recursive:true});
const browser = await chromium.launch({channel:process.env.PLAYWRIGHT_CHANNEL || "chrome",headless:true});
const page = await browser.newPage({viewport:{width:390,height:844},hasTouch:true});
const errors=[]; page.on("pageerror", e=>errors.push(e.message));
page.on("response", response=>{if(response.url().startsWith(base) && response.status()>=400) errors.push(`${response.status()} ${response.url()}`);});
const layouts=[];
const click=name=>page.getByRole("button",{name,exact:true}).click();
const open=id=>page.locator("#be-topic-select").selectOption(id);
const saved=()=>page.evaluate(key=>JSON.parse(localStorage.getItem(key)),key);
const slider=async(name,value)=>page.getByRole("slider",{name,exact:true}).fill(String(value));
async function fit(context){
  await page.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));
  await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
  const layout=await page.evaluate(()=>{
    const root=document.querySelector(".be-active"), scene=root.querySelector(".be-scene-viewport").getBoundingClientRect();
    const nav=root.querySelector(".be-pagination").getBoundingClientRect();
    return {width:innerWidth,height:innerHeight,docWidth:document.documentElement.scrollWidth,docHeight:document.documentElement.scrollHeight,scene:scene.toJSON(),nav:nav.toJSON(),
      targets:[...root.querySelectorAll("button,select,input")].filter(el=>el.getClientRects().length).map(el=>({name:el.getAttribute("aria-label")||el.textContent,rect:el.getBoundingClientRect().toJSON()})),
      clipped:[...root.querySelectorAll(".be-feedback p,.be-more span")].some(el=>el.scrollHeight>el.clientHeight+1)};
  });
  assert.ok(layout.docWidth<=layout.width+1,`${context}: horizontal overflow`);
  assert.equal(layout.clipped,false,`${context}: clipped text`);
  assert.deepEqual(layout.targets.filter(t=>t.rect.width<43.9||t.rect.height<43.9),[],`${context}: targets smaller than 44px`);
  const budget=layout.width<=320||layout.height<=420?100:16;
  assert.ok(layout.docHeight-layout.height<=budget,`${context}: scroll ${layout.docHeight-layout.height}px exceeds ${budget}px`);
  assert.ok(layout.scene.top<Math.min(225,layout.height*.37),`${context}: model too low`);
  assert.ok(layout.scene.height>=180,`${context}: model too small`);
  assert.ok(layout.scene.bottom<=layout.nav.top+1,`${context}: navigation overlaps model`);
  const essential=layout.targets.filter(t=>t.rect.bottom>layout.nav.top+1 && t.rect.top<layout.nav.top && !/Следно|Претходно/.test(t.name));
  // Any small-screen scrolling must bring the complete control clear of the sticky footer.
  for(const target of essential) assert.ok(target.rect.bottom-layout.nav.top<=layout.docHeight-layout.height+1,`${context}: control permanently hidden by footer`);
  layouts.push({context,scroll:Math.max(0,layout.docHeight-layout.height)});
}
async function record(){
  const id=await page.locator("#be-topic-select").inputValue();
  const button=page.getByRole("button",{name:"Зачувај откритие",exact:true});
  await button.scrollIntoViewIfNeeded(); await expect(button).toBeEnabled(); await button.click();
  assert.ok((await saved()).completed.includes(id));
}
async function sweepModes(context){
  const groups=await page.locator(".be-controls [role=radiogroup]").all();
  for(const group of groups){
    for(const radio of await group.getByRole("radio").all()){
      await radio.check();
      for(const [width,height] of sizes){await page.setViewportSize({width,height});await fit(`${context} ${await radio.getAttribute("value")} ${width}`);}
      await page.setViewportSize({width:390,height:844});
    }
  }
  for(const select of await page.locator(".be-controls select").all()){
    for(const value of await select.locator("option").evaluateAll(options=>options.map(option=>option.value))){
      await select.selectOption(value);
      for(const [width,height] of sizes){await page.setViewportSize({width,height});await fit(`${context} ${value} ${width}`);}
      await page.setViewportSize({width:390,height:844});
    }
  }
}
try{
  await page.goto(`${base}/games/body-explorer/`);
  const topics=await page.evaluate(async()=>(await import("/src/data/bodyExplorer.ts")).bodyTopics);
  await expect(page.locator(".be-topic-card")).toHaveCount(topics.length);
  await page.screenshot({path:join(output,"overview-phone.png"),fullPage:true});
  await page.setViewportSize({width:1366,height:768});
  await page.screenshot({path:join(output,"overview-desktop.png"),fullPage:true});
  // A late topic is reachable before starting the first activity.
  await page.getByRole("button",{name:/Мојот сликовен речник/}).click();
  assert.deepEqual((await saved()).completed,[]);
  for(const topic of topics){
    await open(topic.id);
    for(const [width,height] of sizes){
      await page.setViewportSize({width,height}); await fit(`${topic.id} initial ${width}`);
      await page.screenshot({path:join(output,`${topic.id}-${width}.png`),fullPage:true,animations:"disabled"});
    }
    await page.setViewportSize({width:390,height:844});
    const before=await saved();
    const more=page.getByRole("button",{name:"Дознај повеќе",exact:true});
    await more.scrollIntoViewIfNeeded(); await more.click();
    const dialog=page.getByRole("dialog");await expect(dialog).toBeVisible();
    assert.match(await dialog.textContent(),new RegExp(topic.name.replace(/[.*+?^${}()|[\]\\]/g,"\\$&")));
    await page.keyboard.press("Tab");
    assert.ok(await dialog.evaluate(el=>el.contains(document.activeElement)),`${topic.id}: dialog loses keyboard focus`);
    await page.keyboard.press("Escape");await expect(dialog).toBeHidden();await expect(more).toBeFocused();
    assert.deepEqual((await saved()).completed,before.completed);
    await click("Зголеми го моделот");await expect(page.getByRole("dialog").getByRole("img")).toBeVisible();
    await click("Затвори");
    await sweepModes(topic.id);
  }
  assert.deepEqual((await saved()).completed,[]);
  // Touch both the picture and its keyboard-accessible equivalent.
  await open("bones");await page.getByRole("button",{name:"Покажи: Ребра",exact:true}).tap();
  await expect(page.getByRole("combobox",{name:"Дел од скелетот"})).toHaveValue("ribs");
  await page.getByRole("combobox",{name:"Дел од скелетот"}).selectOption("spine");
  await expect(page.getByRole("button",{name:"Покажи: ’Рбет",exact:true})).toHaveAttribute("aria-pressed","true");
  await record(); assert.equal((await saved()).completed.length,1);
  await open("organs");await page.getByRole("button",{name:"Покажи: Бубрези",exact:true}).tap();
  await expect(page.getByRole("radio",{name:"Бубрези",exact:true})).toBeChecked();
  const heartRadio=page.getByRole("radio",{name:"Срце",exact:true});await heartRadio.check();await heartRadio.focus();await page.keyboard.press("ArrowRight");
  await expect(page.getByRole("radio",{name:"Желудник",exact:true})).toBeChecked();
  await expect(page.getByRole("button",{name:"Покажи: Желудник",exact:true})).toHaveAttribute("aria-pressed","true");
  await click("Зголеми го моделот");
  await page.getByRole("dialog").getByRole("button",{name:"Покажи: Срце",exact:true}).tap();await click("Затвори");
  await expect(heartRadio).toBeChecked();await record();
  await open("muscles");await slider("Свиткување на раката",90);
  const save=()=>page.getByRole("button",{name:"Зачувај откритие",exact:true});
  await expect(save()).toBeDisabled();await expect(page.getByRole("status")).toContainText("бицепсот се скратува");
  await slider("Свиткување на раката",10);await record();
  await open("heart");await click("Еден отчукувачки чекор");await click("Еден отчукувачки чекор");await record();
  await open("kidneys");await click("Следи го прочистувањето");await click("Следи го прочистувањето");await record();
  await open("measure");await page.getByRole("combobox",{name:"Пример и дел од телото"}).selectOption("child:palm");
  await slider("Должина на примерот",15);await record();
  await page.getByRole("combobox",{name:"Пример и дел од телото"}).selectOption("adult:thigh");await record();
  await click("Дознај повеќе");await expect(page.getByRole("dialog").getByRole("row")).toHaveCount(3);await click("Затвори");
  await open("lungs");await slider("Воздух во моделот",100);await record();
  await open("xray");await slider("Рендгенска лента",100);await record();
  await open("growth");await slider("Период на раст",2);await record();
  await open("stomach");await slider("Патот на залакот",3);await record();
  for(const id of ["animals","bones","compare","layers","organs","glossary"]){await open(id);if(await save().isEnabled()) await record();}
  await open("movement");await click("Направи чекор");await record();
  await click("Паузирај анимации");
  assert.equal(await page.locator(".be-game").getAttribute("data-motion"),"paused");
  await expect(page.locator(".be-movement")).toHaveAttribute("data-playing","false");
  await click("Продолжи анимации");
  await open("joints");await slider("Свиткување",80);await record();
  await open("brain");await click("Испрати порака");await record();
  await open("review");await click("Од почеток");
  const questions=await page.evaluate(async()=>(await import("/src/data/bodyExplorer.ts")).bodyQuestions);
  for(const question of questions){
    await page.getByRole("radio",{name:question.answer?"✕ Неточно":"✓ Точно",exact:true}).check();await expect(page.getByRole("status")).toContainText("Погледни повторно.");
    await page.getByRole("radio",{name:question.answer?"✓ Точно":"✕ Неточно",exact:true}).check();await expect(page.getByRole("status")).toContainText("Точно забележа!");
    for(const [width,height] of sizes){await page.setViewportSize({width,height});await fit(`review feedback ${width}`);}
    await page.setViewportSize({width:390,height:844});await click("Друга проверка");
  }
  await record();
  assert.equal((await saved()).completed.length,topics.length);
  // Reset is local. Visiting another topic restores its prior in-session experiment.
  await open("muscles");await expect(page.getByRole("slider")).toHaveValue("10");await click("Од почеток");await expect(page.getByRole("slider")).toHaveValue("0");
  assert.equal((await saved()).completed.length,topics.length);
  await page.reload();await page.getByRole("button",{name:"Продолжи ја експедицијата",exact:true}).click();
  assert.equal((await saved()).completed.length,topics.length);
  await page.emulateMedia({reducedMotion:"reduce"});await open("movement");
  await expect(page.getByRole("button",{name:"Намалено движење: рачни чекори",exact:true})).toBeDisabled();
  assert.equal(await page.locator(".be-game").getAttribute("data-motion"),"paused");
  const model=page.getByRole("img"), old=await model.getAttribute("aria-label");await click("Направи чекор");assert.notEqual(await model.getAttribute("aria-label"),old);
  await page.goto(`${base}/games/?grade=3`);await expect(page.getByRole("link",{name:"Играј: Тајните на телото",exact:true})).toBeVisible();
  await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
  const context=await browser.newContext({viewport:{width:320,height:568}});
  await context.addInitScript(()=>{Storage.prototype.getItem=()=>{throw Error("blocked")};Storage.prototype.setItem=()=>{throw Error("blocked")};});
  const blocked=await context.newPage();blocked.on("pageerror",e=>errors.push(e.message));
  await blocked.goto(`${base}/games/body-explorer/`);await blocked.getByRole("button",{name:"Стани детектив на телото",exact:true}).click();
  await blocked.locator("#be-topic-select").selectOption("lungs");await blocked.getByRole("slider").fill("100");
  await expect(blocked.getByText("Зачувувањето не е достапно. Продолжи слободно.",{exact:true})).toBeVisible();
  await context.close();
  // A contact sheet supports visual review of every activity at the smallest size.
  const thumbs=await Promise.all(topics.map(async topic=>`<figure><img src="data:image/png;base64,${(await readFile(join(output,`${topic.id}-320.png`))).toString("base64")}"><figcaption>${topic.id}</figcaption></figure>`));
  await page.setViewportSize({width:1710,height:900});
  await page.setContent(`<html><style>body{background:#dcd8c5;margin:15px;display:grid;grid-template-columns:repeat(5,320px);gap:15px;font:18px sans-serif}figure{margin:0}img{width:320px}figcaption{padding:7px}</style>${thumbs.join("")}</html>`);
  await page.screenshot({path:join(output,"all-topics.png"),fullPage:true});
  assert.deepEqual(errors,[]);
  await writeFile(join(output,"layout-report.json"),JSON.stringify(layouts,null,2));
  console.log(`PASS: ${topics.length} topics, ${sizes.length} viewports, ${layouts.length} layout checks; all choices, 10 review questions, diagram taps, radio keys, dialogs, progress, reset, reduced motion and unavailable storage.`);
  console.log(`Maximum scrolling: ${Math.max(...layouts.map(item=>item.scroll))}px. Screenshots: ${output}`);
}finally{await browser.close();}
