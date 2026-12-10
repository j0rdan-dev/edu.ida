// Start npm run dev first. Uses installed Chrome; all model interactions work without animation.
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";

const base=process.env.SKY_WATER_TEST_URL||"http://127.0.0.1:8080";
const output=process.env.SKY_WATER_SCREENSHOT_DIR||join(tmpdir(),"edu-ida-sky-water-previews");
await mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true,channel:process.env.PLAYWRIGHT_CHANNEL||"chrome"});
try {
  const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:"no-preference"});
  const errors=[],failed=[];
  page.on("pageerror",error=>errors.push(error.message));
  page.on("response",response=>{if(response.url().startsWith(base)&&response.status()>=400)failed.push(`${response.status()} ${response.url()}`);});
  const ids=["atmosphere","instruments","wind","clouds","climate","belts","biomes","oceans","sea-motion","groundwater","rivers","lakes","panorama"];
  const titles=["Воздушниот океан","Метео-работилница","Фабрика за ветер","Патувањето на облачето","Зошто тука е постудено?","Пет појаси, една Земја","Кој живее во овој предел?","Синиот дел на планетата","Морето никогаш не мирува","Тајната под нашите нозе","Следи ја реката","Огледала на копното","Светот на една карта"];
  const click=name=>page.getByRole("button",{name,exact:typeof name==="string"}).click();
  const choice=(group,name)=>page.getByRole("group",{name:group,exact:true}).getByRole("button",{name,exact:true}).click();
  const slider=(name,value)=>page.getByRole("slider",{name,exact:true}).fill(String(value));
  const record=async()=>{assert.equal(await page.getByRole("button",{name:"Зачувај откритие"}).isEnabled(),true);await click("Зачувај откритие");await page.locator(".sw-earned").waitFor();};
  async function open(index){await page.locator("#sw-topic-select").selectOption(ids[index]);await page.getByRole("heading",{level:1,name:titles[index],exact:true}).waitFor();}
  async function fit(context){
    const layout=await page.evaluate(()=>({width:innerWidth,doc:document.documentElement.scrollWidth,small:[...document.querySelectorAll(".sky-water button,.sky-water select,.sky-water input")].filter(el=>el.getClientRects().length).map(el=>({name:el.textContent||el.getAttribute("aria-label"),width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height})).filter(el=>el.width<43.9||el.height<43.9)}));
    assert.ok(layout.doc<=layout.width+1,`${context}: horizontal overflow ${JSON.stringify(layout)}`);assert.deepEqual(layout.small,[],`${context}: small controls`);
  }
  await page.goto(`${base}/games/sky-water/`);await page.getByRole("heading",{level:1,name:"Од облак до океан.",exact:true}).waitFor();
  await page.waitForFunction(()=>Number(document.querySelector("[data-scene-time]")?.getAttribute("data-scene-time"))>.15);
  await click("Пауза на анимации");const paused=await page.locator("[data-scene-time]").getAttribute("data-scene-time");
  await page.waitForTimeout(250);assert.equal(await page.locator("[data-scene-time]").getAttribute("data-scene-time"),paused);
  await page.screenshot({path:join(output,"overview-desktop.png"),fullPage:true});
  await page.locator(".sw-topic-card").nth(12).click();
  for(let i=12;i>=0;i--)await open(i);
  assert.deepEqual(await page.evaluate(()=>JSON.parse(localStorage.getItem("edu-ida-sky-water-v1")).completed),[]);

  for(const name of ["Азот · 78%","Кислород · 21%","Други гасови · 1%"])await click(name);
  for(const name of ["Тропосфера","Стратосфера","Мезосфера","Термосфера","Егзосфера"])await choice("Слоеви на атмосферата",name);
  await click("Вклучи озонска заштита");await record();
  await open(1);await slider("Температура на воздухот",-5);await click("Барометар");await slider("Надморска височина",3000);await click("Психрометар");await slider("Влажен термометар",20);await click("Глобално затоплување");await slider("Зголемување на гасовите што задржуваат топлина",80);await record();
  await open(2);await click("Ноќ · копнен ветер");await click("Ветроказ и правец");for(const name of ["Северен ветер","Источен ветер","Јужен ветер","Западен ветер"])await click(name);await record();
  await open(3);await slider("Ладење на влажниот воздух",80);await click("Собери 5 mm дожд");for(const name of ["Снег","Град","Магла"]){await click(name);await slider("Ладење на влажниот воздух",80);}await record();
  await click("Град");await slider("Ладење на влажниот воздух",80);await page.screenshot({path:join(output,"hail-desktop.png"),fullPage:true});
  await open(4);await slider("Географска ширина",70);await click("Надморска височина");await slider("Искачи ја капката",2000);await click("Планинска препрека");await click("Без планинска препрека");await record();
  await open(5);for(const name of ["Северен студен","Северен умерен","Жежок","Јужен умерен","Јужен студен"])await click(name);await record();
  await open(6);for(const name of ["Дождовна шума","Савана","Степа","Пустина","Листопадна шума","Тајга","Тундра"])await click(name);await click("Истражи растенија");await click("Пронајди животно");await record();
  await click("Савана");await click("Сува сезона");await page.screenshot({path:join(output,"savanna-desktop.png"),fullPage:true});
  await open(7);for(const name of ["A · Тихи Океан","B · Атлантски Океан","C · Индиски Океан","D · Јужен Океан","E · Северен Леден Океан"])await click(name);await click("Колку е вода, а колку копно?");await click("Копно · 29 полиња");await record();
  await open(8);await slider("Ветер над морето",80);await click("Продолжи анимации");
  const parcel=page.locator("[data-water-parcel='oscillating']");const before=await parcel.getAttribute("transform");await page.waitForTimeout(300);assert.notEqual(await parcel.getAttribute("transform"),before);
  const coordinates=(await parcel.getAttribute("transform")).match(/translate\(([-\d.]+) ([-\d.]+)\)/).slice(1).map(Number);assert.ok(Math.abs(coordinates[0]-330)<9);assert.ok(Math.abs(coordinates[1]-220)<=24.1);
  await click("Пауза на анимации");const still=await parcel.getAttribute("transform");await page.waitForTimeout(180);assert.equal(await parcel.getAttribute("transform"),still);
  await click("Морски струи");await click("Студена Канарска струја");await click("Прилив и одлив");await click("Положба под прав агол");assert.equal(await page.locator("[data-tidal-bulges]").getAttribute("data-tidal-bulges"),"2");await record();
  await page.screenshot({path:join(output,"tides-desktop.png"),fullPage:true});
  await open(9);await slider("Дожд над пределот",80);await slider("Длабочина на бунарот во моделот",170);await click("Глина · послабо процедување");await record();
  for(const name of ["Испарување","Кондензација","Врнежи","Процедување и враќање"])await click(name);
  await page.screenshot({path:join(output,"groundwater-desktop.png"),fullPage:true});
  await open(10);for(const name of ["Извор","Речен тек и корито","Влив","Притока","Речна мрежа"])await choice("Делови на речната мрежа",name);await click("Обои го речниот слив");for(const name of ["Меандри","Водопад","Понорница"])await choice("Патување по реката",name);await record();
  await open(11);await click("Набљудувај следен ден");assert.equal(await page.getByText("58 / 100",{exact:true}).count(),1);await slider("Дотек",0);await click("Набљудувај следен ден");assert.equal(await page.getByText("53 / 100",{exact:true}).count(),1);await click("Посети познати езера");for(const name of ["Касписко Езеро","Бајкалско Езеро","Титикака"])await click(name);await record();
  await open(12);await click("1 · Азија");assert.equal(await page.getByRole("status").filter({hasText:"Разгледај ја картата"}).count(),1);await click("2 · Африка");await choice("Што ќе истражуваш на картата?","Океани");await click("A · Тихи Океан");await choice("Што ќе истражуваш на картата?","Замислени линии");await click("Екватор");await record();
  await click("Од почеток");assert.equal(await page.getByRole("button",{name:"Зачувај откритие"}).isDisabled(),true);
  await page.reload();await click("Продолжи ја експедицијата");await page.getByRole("heading",{level:1,name:titles[12],exact:true}).waitFor();assert.equal(await page.evaluate(()=>JSON.parse(localStorage.getItem("edu-ida-sky-water-v1")).completed.length),13);
  await click("Пауза на анимации");
  for(const [width,height]of [[320,568],[390,844],[768,1024],[1366,768],[844,390]]){
    await page.setViewportSize({width,height});await click("Карта на патувањето");await fit(`${width} overview`);await page.locator(".sw-topic-card").first().click();
    for(let i=0;i<13;i++){
      await open(i);await fit(`${width} ${ids[i]}`);
      if(width===390&&i===9){await click("Зголеми приказ");const region=page.getByRole("region",{name:"Зголемен приказ со хоризонтално лизгање"});assert.ok(await region.evaluate(el=>el.scrollWidth>el.clientWidth));await region.focus();await page.keyboard.press("ArrowRight");await fit("390 enlarged groundwater");await page.screenshot({path:join(output,"groundwater-mobile.png"),fullPage:true});await click("Намали приказ");}
      if(width===390&&i===3){await click("Снег");await slider("Ладење на влажниот воздух",80);await page.screenshot({path:join(output,"snow-mobile.png"),fullPage:true});}
    }
  }
  await page.emulateMedia({reducedMotion:"reduce"});await page.getByRole("button",{name:"Рачен приказ"}).waitFor();assert.equal(await page.getByRole("button",{name:"Рачен приказ"}).isDisabled(),true);
  await open(1);await page.getByRole("slider",{name:"Температура на воздухот"}).focus();await page.keyboard.press("ArrowRight");assert.equal(await page.getByRole("slider",{name:"Температура на воздухот"}).inputValue(),"21");
  const reducedFrame=await page.locator("[data-scene-time]").getAttribute("data-scene-time");await page.waitForTimeout(220);assert.equal(await page.locator("[data-scene-time]").getAttribute("data-scene-time"),reducedFrame);
  await page.goto(`${base}/games/?grade=5`);const card=page.getByRole("link",{name:"Играј: Од облак до океан",exact:true});await card.waitFor();assert.equal(await card.getByText("Завршена",{exact:true}).count(),1);
  assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
  console.log(`All 13 worlds completed. Free navigation, pause/resume, wave motion, reduced motion, keyboard controls, persistence, catalog and five responsive layouts passed. Screenshots: ${output}`);
}finally{await browser.close();}
