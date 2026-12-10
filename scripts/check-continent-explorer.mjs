// Start npm run dev first. Checks the actual models, free navigation and responsive controls.
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";

const base = process.env.CONTINENT_TEST_URL || "http://127.0.0.1:8080";
const output = process.env.CONTINENT_SCREENSHOT_DIR || join(tmpdir(),"edu-ida-continent-previews");
await mkdir(output,{recursive:true});
const browser = await chromium.launch({headless:true,channel:process.env.PLAYWRIGHT_CHANNEL || "chrome"});
try {
  const page = await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:"reduce"});
  const errors = [], failedAssets = [];
  page.on("pageerror",error => errors.push(error.message));
  page.on("response",response => {if(response.url().startsWith(base) && response.status() >= 400) failedAssets.push(`${response.status()} ${response.url()}`);});
  const click = name => page.getByRole("button",{name,exact:typeof name === "string"}).click();
  const topics = ["Адреса на планетата","Седум големи соседи","Земја во движење","Под вулканската купа","Каде почнува потресот?","Вајарите на природата","Пределот ја чува трагата","Лабораторија за карпи"];
  const record = () => click("Запиши го откритието");
  const slide = async (value=100) => {await page.getByRole("slider").fill(String(value));};
  async function open(index) {
    if(await page.locator(".atlas-sidebar").isVisible()) await page.locator(".atlas-sidebar nav button").nth(index).click();
    else if(await page.locator("#atlas-topic-select").count()) await page.locator("#atlas-topic-select").selectOption({index});
    else await page.locator(".atlas-destination").nth(index).click();
    await page.getByRole("heading",{level:1,name:topics[index],exact:true}).waitFor();
  }
  async function fit(context) {
    const layout = await page.evaluate(() => ({width:innerWidth,doc:document.documentElement.scrollWidth,small:[...document.querySelectorAll(".continent-explorer button,.continent-explorer select,.continent-explorer input")].filter(el => el.getClientRects().length).map(el => ({name:el.textContent || el.getAttribute("aria-label"),width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height})).filter(el => el.width < 43.9 || el.height < 43.9)}));
    assert.ok(layout.doc <= layout.width+1,`${context}: overflow ${JSON.stringify(layout)}`);
    assert.deepEqual(layout.small,[],`${context}: small controls`);
  }
  await page.goto(`${base}/games/continent-explorer/`);
  await page.getByRole("heading",{name:"Атлас на промените."}).waitFor();
  await page.screenshot({path:join(output,"overview-desktop.png"),fullPage:true});
  // Every topic must open before any discovery is earned.
  for(let i=7;i>=0;i--) await open(i);
  assert.deepEqual(await page.evaluate(() => JSON.parse(localStorage.getItem("edu-ida-continent-explorer-v1")).completed),[]);
  await page.getByRole("slider",{name:"Географска должина"}).focus();
  const before = await page.getByRole("slider",{name:"Географска должина"}).inputValue();await page.keyboard.press("ArrowRight");
  assert.equal(Number(await page.getByRole("slider",{name:"Географска должина"}).inputValue()),Number(before)+1);
  for(const city of ["Њујорк","Сиднеј","Буенос Аирес"]) await click(city);
  await record();
  await open(1);
  await page.getByRole("button",{name:"На картата: Африка",exact:true}).focus();await page.keyboard.press("Enter");
  await page.getByRole("heading",{level:2,name:"Африка",exact:true}).waitFor();
  for(let i=0;i<7;i++) await page.locator(".atlas-continent-choices button").nth(i).click();
  await record();
  await open(2);await slide();await click("Спушти котлина");await slide();await record();
  await open(3);
  for(const part of ["Лежиште на магма","Вулкански канал","Кратер","Вулканска купа"]) await click(part);
  await click("Ерупција");await page.screenshot({path:join(output,"volcano-desktop.png"),fullPage:true});
  await click("Ладење");await click("Спореди со гејзер");await click("Исфрлање млаз");await record();
  await open(4);await slide();await click("Ослободи сеизмички бранови");await click("Под море · поместување на дното");await click("Ослободи сеизмички бранови");
  await page.locator(".atlas-details summary").click();await record();
  await open(5);for(const name of ["Речна вода","Ветер","Вода и мраз","Топло и студено"]) {await click(name);await slide();}await record();
  await open(6);for(let i=0;i<7;i++) {await page.locator(".atlas-relief-choices button").nth(i).click();await slide();}await record();
  await open(7);for(const name of ["Вулкански карпи","Напластени карпи","Изменети карпи"]) {await click(name);await click("Нова карпа");}await record();
  await click("Гранит → гнајс");await click("Нова карпа");await page.getByText("Гнајс од гранит",{exact:true}).waitFor();
  await click("Од почеток");assert.equal(await page.getByRole("button",{name:"Запиши го откритието"}).isDisabled(),true);
  await page.reload();await click("Продолжи да истражуваш");await page.getByRole("heading",{name:topics[7],exact:true}).waitFor();
  assert.equal(await page.evaluate(() => JSON.parse(localStorage.getItem("edu-ida-continent-explorer-v1")).completed.length),8);
  for(const [width,height] of [[320,568],[390,844],[768,1024],[1366,768],[844,390]]) {
    await page.setViewportSize({width,height});
    await click("Мојот атлас");await fit(`${width} overview`);
    for(let i=0;i<8;i++) {
      await open(i);await fit(`${width} ${topics[i]}`);
      if(width === 390 && i === 3) {
        await click("Зголеми го приказот");
        const region = page.getByRole("region",{name:"Зголемен модел, лизгај хоризонтално за детали"});
        assert.ok(await region.evaluate(el => el.scrollWidth > el.clientWidth));
        await region.focus();await page.keyboard.press("ArrowRight");
        await fit("390 enlarged volcano");
        await page.screenshot({path:join(output,"volcano-mobile-enlarged.png"),fullPage:true});
        await click("Намали го приказот");
      }
    }
    if(width === 390) await page.screenshot({path:join(output,"rocks-mobile.png"),fullPage:true});
  }
  await page.goto(`${base}/games/?grade=5`);await page.getByRole("link",{name:"Играј: Атлас на промените"}).waitFor();
  assert.equal(await page.getByRole("link",{name:"Играј: Атлас на промените"}).getByText("Завршена").count(),1);
  assert.deepEqual(errors,[]);assert.deepEqual(failedAssets,[]);
  console.log(`All eight explorations completed; navigation, keyboard, persistence, catalog and five responsive sizes passed. Screenshots: ${output}`);
} finally {await browser.close();}
