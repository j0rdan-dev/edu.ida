// Start npm run dev first. Previews stay in the OS temporary directory.
import { chromium } from "@playwright/test";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

const base=process.env.SPARK_TEST_URL || "http://127.0.0.1:8080";
const output=process.env.SPARK_SCREENSHOT_DIR || join(tmpdir(),"edu-ida-spark-previews");
await mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true,channel:process.env.PLAYWRIGHT_CHANNEL || "chrome"});
try {
  const page=await browser.newPage({viewport:{width:1366,height:900},reducedMotion:"reduce"});
  const errors=[],failedAssets=[];
  page.on("pageerror",error=>errors.push(error.message));
  page.on("response",response=>{if(response.url().startsWith(base)&&response.status()>=400)failedAssets.push(`${response.status()} ${response.url()}`);});
  const button=name=>page.getByRole("button",{name,exact:true});
  const click=name=>button(name).click();
  const topics=["Запознај го тимот","Патеката што свети","Еден клик, голема промена","Колку ќе засвети?","Невидливиот сообраќај","Градот добива енергија","Детектив за безбедност","Привлекување или одбивање?","Магнетен детектив","Силата што поминува","Два пола, секојпат","Иглата го знае патот"];
  async function openTopic(index){await page.locator(".spark-map-button").click();await page.locator(".spark-station-card").nth(index).click();await page.getByRole("heading",{level:1,name:topics[index],exact:true}).waitFor();}
  async function fit(context){
    const layout=await page.evaluate(()=>({width:innerWidth,doc:document.documentElement.scrollWidth,small:[...document.querySelectorAll(".spark-workshop button,.spark-workshop input,.spark-workshop select,.spark-workshop a,.spark-workshop summary")].filter(el=>el.getClientRects().length).map(el=>({name:el.textContent||el.getAttribute("aria-label"),w:el.getBoundingClientRect().width,h:el.getBoundingClientRect().height})).filter(el=>el.w<43.9||el.h<43.9)}));
    assert.ok(layout.doc<=layout.width+1,`${context}: horizontal overflow ${JSON.stringify(layout)}`);assert.deepEqual(layout.small,[],`${context}: small touch controls`);
  }
  await page.goto(`${base}/games/spark-workshop/`);await page.locator(".spark-hero").waitFor();
  await page.screenshot({path:join(output,"overview-desktop.png"),fullPage:true});
  await openTopic(0);
  await click("Потрошувач");assert.equal(await button("Следна компонента").count(),0,"An incorrect answer cannot advance");
  for(const [index,answer] of ["Извор","Потрошувач","Контролира коло","Спроводник","Потрошувач"].entries()){await click(answer);if(index<4)await click("Следна компонента");}

  await openTopic(1);
  const terminals=page.locator(".spark-terminal-grid button");
  await terminals.nth(0).click();await terminals.nth(1).click();
  assert.equal(await page.locator(".spark-count").filter({hasText:"0 жици"}).count(),1,"A direct battery short is rejected");
  await terminals.nth(0).click();await terminals.nth(2).click();
  assert.equal(await button("Двата контакта се поврзани со двата пола во затворена патека").isDisabled(),true,"One wire cannot light the bulb");
  await terminals.nth(1).click();await terminals.nth(3).click();
  await page.screenshot({path:join(output,"builder-desktop.png"),fullPage:true});
  await button("Двата контакта се поврзани со двата пола во затворена патека").focus();await page.keyboard.press("Enter");

  await openTopic(2);
  await click("Провери го колото");
  await page.getByRole("switch",{name:"Отворен прекинувач"}).click();await click("Провери го колото");
  await page.getByRole("switch",{name:"Батерија со енергија"}).click();await click("Провери го колото");
  assert.equal(await page.locator(".spark-circuit.is-powered").count(),0,"A flat battery does not power a closed circuit");
  await page.getByRole("switch",{name:"Затворен прекинувач"}).click();await click("Провери го колото");
  await click("Затворена патека и извор со доволно енергија");

  await openTopic(3);
  await click("Спореди го светењето");
  await page.locator(".spark-counter-controls fieldset").nth(0).getByRole("button",{name:"3",exact:true}).click();await click("Спореди го светењето");
  await page.locator(".spark-counter-controls fieldset").nth(1).getByRole("button",{name:"3",exact:true}).click();await click("Спореди го светењето");
  await page.screenshot({path:join(output,"brightness-desktop.png"),fullPage:true});
  await click("Секоја светилка светеше послабо");

  await openTopic(4);
  for(let i=0;i<3;i++){
    await page.locator(".spark-tabs button").nth(i).click();await page.getByRole("switch",{name:"Отворено коло"}).click();
    await click("Набљудувај ја промената");
    if(i===0){
      assert.equal(await page.locator(".spark-flow.is-charges").evaluate(el=>getComputedStyle(el).animationName),"none");
      await page.emulateMedia({reducedMotion:"no-preference"});
      assert.equal(await page.locator(".spark-flow.is-charges").evaluate(el=>getComputedStyle(el).animationName),"spark-electrons");
      await page.emulateMedia({reducedMotion:"reduce"});
      await click("Електрична енергија");await click("Набљудувај ја промената");
    }
    if(i===1)await click("Слушни ја зујалката");
  }
  await page.screenshot({path:join(output,"energy-desktop.png"),fullPage:true});
  await click("Енергија; полнежите не исчезнуваат");

  await openTopic(5);
  await click("Поврзи ја електроцентралата");await click("Донеси енергија во домот");
  for(let i=0;i<4;i++){
    await page.locator(".spark-tabs button").nth(i).click();await click("Испробај го уредот");
    await page.getByRole("switch").click();await click("Испробај го уредот");await page.getByRole("switch").click();
  }
  await click("Преку електричната мрежа");

  await openTopic(6);
  const safeAnswers=["Не ја допираш и му кажуваш на возрасен","Не ракуваш со уредот со мокри раце","Не ставаш предмети во штекер","Не го допираш и повикуваш возрасен","Возрасен прво го исклучува од напојување"];
  for(const [i,answer] of safeAnswers.entries()){await click(answer);if(i<4)await click("Следна ситуација");}

  await openTopic(7);
  for(const action of [null,"Сврти лев магнет","Сврти десен магнет","Сврти лев магнет"]){if(action)await click(action);await click("Пушти ги магнетите");}
  await page.screenshot({path:join(output,"poles-desktop.png"),fullPage:true});
  await click("Се одбиваат");

  await openTopic(8);
  const magnetic=[true,false,true,false,false,false,false,true];
  for(const [i,attracted] of magnetic.entries()){await click("Приближи магнет");await click(attracted?"Се привлекува":"Не се привлекува");if(i<7)await click("Следен примерок");}

  await openTopic(9);
  for(let i=0;i<5;i++){await page.locator(".spark-tabs button").nth(i).click();await click("Пушти ја спојувалката");}
  await click("Посилен магнет");await click("Далеку");await click("Пушти ја спојувалката");
  await click("Поголемо растојание");

  await openTopic(10);
  await click("Подели го магнетот во моделот");await click("Подели го магнетот во моделот");
  await click("Два помали магнета, секој со N и S");

  await openTopic(11);
  for(const angle of [0,90,180,270])await click(`Куќиште ${angle}°`);
  await page.getByRole("switch",{name:"Приближи друг магнет"}).click();
  await page.screenshot({path:join(output,"compass-desktop.png"),fullPage:true});
  await page.getByRole("switch",{name:"Отстрани го блискиот магнет"}).click();
  for(const name of ["Звучник","Електромотор","Магнетен кран"])await page.locator(".spark-tabs").getByRole("button",{name:new RegExp(`^${name}`)}).click();
  await click("Ја отклони; по отстранување таа повторно се насочи север–југ");
  const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem("edu-ida-spark-workshop-v1")));
  assert.equal(saved.completed.length,12,"Every station earns a discovery");
  await page.reload();await click("Продолжи низ градот");assert.equal(await page.locator(".spark-discovery.is-earned").count(),1,"Discoveries survive reload");

  for(const [width,height] of [[320,568],[390,844],[768,1024],[1366,900],[844,390]]){
    await page.setViewportSize({width,height});await page.locator(".spark-map-button").click();await fit(`overview ${width}x${height}`);
    for(let i=0;i<12;i++){await openTopic(i);await fit(`${i+1} ${width}x${height}`);}
    await page.screenshot({path:join(output,`compass-${width}.png`),fullPage:true});
  }
  await page.getByRole("link",{name:"EDU.IDA · Сите игри"}).click();
  const card=page.getByRole("link",{name:"Играј: Градот на искрите"});await card.waitFor();
  assert.equal(await card.getByText("Завршена",{exact:true}).count(),1,"Catalog shows completion");
  assert.deepEqual(errors,[],"No application errors");assert.deepEqual(failedAssets,[],"All local assets load");
  console.log(`Passed: all 12 discoveries, circuit validation, retries, progress, keyboard, motion preferences and 5 responsive sizes. Previews: ${output}`);
}finally{await browser.close();}
