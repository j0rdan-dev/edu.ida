// Start npm run dev first. Uses installed Chrome; all model interactions work without animation.
import { chromium, expect } from "@playwright/test";
import assert from "node:assert/strict";
import { mkdir } from "node:fs/promises";
import { join } from "node:path";
import { tmpdir } from "node:os";

const base=process.env.SKY_WATER_TEST_URL||"http://127.0.0.1:8080";
const output=process.env.SKY_WATER_SCREENSHOT_DIR||join(tmpdir(),"edu-ida-sky-water-previews");
const storageKey="edu-ida-sky-water-v1";
const ids=["atmosphere","atmosphere-layers","instruments","wind","clouds","climate","belts","biomes","oceans","sea-motion","groundwater","rivers","lakes","panorama"];
const habitatNames=["Дождовна шума","Савана","Степа","Пустина","Листопадна шума","Тајга","Тундра"];
const habitatIds=["rainforest","savanna","steppe","desert","deciduous","taiga","tundra"];
const habitatSections=[
  {id:"characteristics",title:"Одлики на пределот",headings:["Одлики"]},
  {id:"wildlife",title:"Растенија и животни",headings:["Растенија","Животни"]},
  {id:"locations",title:"Каде во светот?",headings:["Примери во светот"]},
];
await mkdir(output,{recursive:true});
const browser=await chromium.launch({headless:true,channel:process.env.PLAYWRIGHT_CHANNEL||"chrome"});
try {
  const page=await browser.newPage({viewport:{width:1440,height:1000},reducedMotion:"no-preference",hasTouch:true});
  const errors=[],failed=[],layouts=[],habitatPanels=[];
  page.on("pageerror",error=>errors.push(error.message));
  page.on("response",response=>{if(response.url().startsWith(base)&&response.status()>=400)failed.push(`${response.status()} ${response.url()}`);});

  // Appearance choices are native radios; the long topic menu remains a select.
  async function activate(scope,name){
    const buttons=scope.getByRole("button",{name,exact:typeof name==="string"});
    for(const button of await buttons.all())if(await button.isVisible()){await button.click();return;}
    for(const radio of await scope.getByRole("radio",{name,exact:typeof name==="string"}).all())if(await radio.isVisible()){await radio.click();return;}
    for(const select of await scope.locator("select:visible").all()){
      const options=await select.locator("option").evaluateAll(items=>items.map(item=>({value:item.value,label:item.label})));
      const option=options.find(item=>typeof name==="string"?item.label===name:name.test(item.label));
      if(option){await select.selectOption(option.value);return;}
    }
    assert.fail(`No visible button or select option named ${String(name)}`);
  }
  const click=name=>activate(page,name);
  const choice=(group,name)=>activate(page.getByRole("group",{name:group,exact:true}),name);
  const slider=(name,value)=>page.getByRole("slider",{name,exact:true}).fill(String(value));
  const exploreHabitatWildlife=async()=>{
    await click("Растенија и животни");await click("Истражи растенија");await click("Пронајди животно");await click("Затвори");
  };
  const habitatState=()=>page.locator(".sw-visual-viewport [data-biome]").evaluate(element=>
    ["data-biome","data-biome-season","data-biome-plants","data-biome-animals"].map(name=>element.getAttribute(name)));

  // Every habitat has three independently reachable reading panels. Test both
  // the compact native controls and the illustrated touch/keyboard controls.
  async function checkHabitatPanel({width,height,biome,title,section,opener,diagram=false,method="tap",snapshot,progress}) {
    const context=`${width}×${height} ${biome} ${section} ${diagram?method:"native"}`;
    const targetBox=await opener.boundingBox();
    assert.ok(targetBox&&targetBox.width>=43.9&&targetBox.height>=43.9,`${context}: opener smaller than 44px`);
    if(diagram&&method!=="tap") {
      await opener.focus();await page.keyboard.press(method);
    } else await opener.tap();
    const dialog=page.getByRole("dialog",{name:`${biome} · ${title}`,exact:true});
    await expect(dialog).toBeVisible();
    for(const heading of habitatSections.find(item=>item.id===section).headings)
      await expect(dialog.getByRole("heading",{name:heading,exact:true})).toBeVisible();
    await expect(dialog.getByText(/Природни науки · V одделение · стр\. \d+(?:–\d+)?/)).toBeVisible();
    const box=await dialog.boundingBox();
    assert.ok(box&&box.x>=0&&box.y>=0&&box.x+box.width<=width+1&&box.y+box.height<=height+1,`${context}: dialog outside viewport`);
    const small=await dialog.locator("button:visible,[role='button']:visible").evaluateAll(elements=>elements
      .map(element=>({name:element.getAttribute("aria-label")||element.textContent,width:element.getBoundingClientRect().width,height:element.getBoundingClientRect().height}))
      .filter(element=>element.width<43.9||element.height<43.9));
    assert.deepEqual(small,[],`${context}: small dialog controls`);
    const body=dialog.locator(".sw-popup-body");
    await expect(body).toBeVisible();
    await body.evaluate(element=>{element.scrollTop=element.scrollHeight;});
    assert.ok(await body.evaluate(element=>element.scrollTop+element.clientHeight>=element.scrollHeight-2),`${context}: final reading is unreachable`);
    await page.keyboard.press("Tab");assert.ok(await dialog.evaluate(element=>element.contains(document.activeElement)),`${context}: focus escaped dialog`);
    if((width===390&&(!diagram||section==="wildlife"))||(width===844&&biome==="Листопадна шума"&&!diagram)) {
      const imageName=`habitat-${habitatIds[habitatNames.indexOf(biome)]}-${section}-${diagram?method:"native"}-${width}x${height}`;
      if(await body.evaluate(element=>element.scrollHeight>element.clientHeight+1))
        await page.screenshot({path:join(output,`${imageName}-end.png`),fullPage:true});
      await body.evaluate(element=>{element.scrollTop=0;});
      await page.screenshot({path:join(output,`${imageName}.png`),fullPage:true});
    }
    await page.keyboard.press("Escape");await expect(dialog).toBeHidden();await expect(opener).toBeFocused();
    assert.deepEqual(await habitatState(),snapshot,`${context}: reading altered experiment`);
    assert.equal(await page.evaluate(key=>localStorage.getItem(key),storageKey),progress,`${context}: reading altered saved progress`);
    habitatPanels.push(context);
  }
  const record=async()=>{
    const topic=await page.locator("#sw-topic-select").inputValue();
    assert.equal(await page.getByRole("button",{name:"Зачувај откритие",exact:true}).isEnabled(),true);
    await click("Зачувај откритие");
    await page.waitForFunction(({storageKey,topic})=>JSON.parse(localStorage.getItem(storageKey)).completed.includes(topic),{storageKey,topic});
  };
  async function open(topic){
    await page.locator("#sw-topic-select").selectOption(topic);
    await page.waitForFunction(topic=>document.querySelector("#sw-topic-select")?.value===topic,topic);
    await page.getByRole("heading",{level:1}).waitFor();
  }
  async function fit(context,{vertical=true}={}){
    await page.evaluate(()=>window.scrollTo({top:0,behavior:"instant"}));
    await page.evaluate(()=>new Promise(resolve=>requestAnimationFrame(()=>requestAnimationFrame(resolve))));
    const layout=await page.evaluate(()=>{
      const scene=document.querySelector(".sw-lab .sw-visual-viewport")?.getBoundingClientRect();
      const pagination=document.querySelector(".sw-pagination")?.getBoundingClientRect();
      return {
        width:innerWidth,height:innerHeight,docWidth:document.documentElement.scrollWidth,docHeight:document.documentElement.scrollHeight,
        scene:scene?{top:scene.top,bottom:scene.bottom,height:scene.height}:null,
        pagination:pagination?{top:pagination.top,bottom:pagination.bottom}:null,
        controls:[...document.querySelectorAll(".sw-lab button,.sw-lab select,.sw-lab input")]
          .filter(el=>el.getClientRects().length)
          .map(el=>({name:el.getAttribute("aria-label")||el.textContent,top:el.getBoundingClientRect().top,bottom:el.getBoundingClientRect().bottom})),
        small:[...document.querySelectorAll(".sky-water button,.sky-water select,.sky-water input")]
          .filter(el=>el.getClientRects().length)
          .map(el=>({name:el.textContent||el.getAttribute("aria-label"),width:el.getBoundingClientRect().width,height:el.getBoundingClientRect().height}))
          .filter(el=>el.width<43.9||el.height<43.9),
        radioRows:[...document.querySelectorAll(".sw-radio-choices")]
          .filter(element=>element.getClientRects().length&&element.scrollWidth>element.clientWidth+1)
          .map(element=>{
            const row=element.getBoundingClientRect(),selected=element.querySelector("input:checked")?.parentElement;
            const selectedBox=selected?.getBoundingClientRect(),cue=element.closest(".sw-choice-wrap")?.querySelector(".sw-radio-hint");
            const cueBox=cue?.getBoundingClientRect(),cueStyle=cue?getComputedStyle(cue):null;
            return {
              name:element.getAttribute("aria-label"),hasSelection:!!selected,selected:selected?.textContent,
              rowLeft:row.left,rowRight:row.right,selectedLeft:selectedBox?.left,selectedRight:selectedBox?.right,
              selectedVisible:!!selectedBox&&selectedBox.left>=row.left-1&&selectedBox.right<=row.right+1,
              swipeCueVisible:!!cueBox&&cueBox.width>0&&cueBox.height>0&&cueStyle?.visibility!=="hidden"&&cueStyle?.display!=="none"&&cueStyle?.opacity!=="0"&&/Лизгај/.test(cue.textContent),
            };
          }),
      };
    });
    assert.ok(layout.docWidth<=layout.width+1,`${context}: horizontal overflow ${JSON.stringify(layout)}`);
    assert.deepEqual(layout.small,[],`${context}: small controls`);
    assert.deepEqual(layout.radioRows.filter(row=>row.hasSelection&&!row.selectedVisible),[],`${context}: selected radio is clipped in its scrollable row`);
    assert.deepEqual(layout.radioRows.filter(row=>!row.swipeCueVisible),[],`${context}: scrollable radio row needs a visible swipe cue`);
    if(vertical){
      const allowance=layout.width<=320||layout.height<=420?100:16;
      layouts.push({context,overflow:Math.max(0,layout.docHeight-layout.height),radioRows:layout.radioRows});
      assert.ok(layout.docHeight<=layout.height+allowance,`${context}: exceeds vertical budget of ${allowance}px: ${JSON.stringify(layout)}`);
      assert.ok(layout.scene&&layout.scene.height>=120,`${context}: model is too small or missing: ${JSON.stringify(layout)}`);
      assert.ok(layout.scene.top<=Math.min(220,layout.height*.36),`${context}: model starts too far below the top: ${JSON.stringify(layout)}`);
      assert.ok(layout.scene.bottom<=layout.height-40,`${context}: complete model is outside first viewport: ${JSON.stringify(layout)}`);
      assert.ok(layout.pagination&&layout.pagination.bottom<=layout.height+1,`${context}: navigation requires scrolling: ${JSON.stringify(layout)}`);
      assert.deepEqual(layout.controls.filter(control=>control.top<0||control.bottom>layout.height+allowance),[],`${context}: model controls are clipped or outside vertical budget`);
    }
  }

  await page.goto(`${base}/games/sky-water/`);
  await page.getByRole("heading",{level:1,name:"Од облак до океан.",exact:true}).waitFor();
  await page.waitForFunction(()=>Number(document.querySelector("[data-scene-time]")?.getAttribute("data-scene-time"))>.15);
  await click("Пауза на анимации");const paused=await page.locator("[data-scene-time]").getAttribute("data-scene-time");
  await page.waitForTimeout(250);assert.equal(await page.locator("[data-scene-time]").getAttribute("data-scene-time"),paused);
  await page.screenshot({path:join(output,"overview-desktop.png"),fullPage:true});
  assert.equal(await page.locator(".sw-topic-card").count(),ids.length);
  await page.locator(".sw-topic-card").last().click();
  for(const topic of [...ids].reverse())await open(topic);
  assert.deepEqual(await page.evaluate(storageKey=>JSON.parse(localStorage.getItem(storageKey)).completed,storageKey),[]);

  for(const name of ["Азот · 78%","Кислород · 21%","Други гасови · 1%"])await click(name);
  await record();
  await open("atmosphere-layers");
  for(const name of ["Тропосфера","Стратосфера","Јоносфера","Егзосфера"])await choice("Слоеви на атмосферата",name);
  await click("Прикажи озонска заштита");await record();
  await open("instruments");await slider("Температура на воздухот",-5);await click("Барометар");await slider("Надморска височина",3000);await click("Психрометар");await slider("Влажен термометар",20);await click("Глобално затоплување");await slider("Зголемување на гасовите што задржуваат топлина",80);await record();
  await open("wind");await click("Ноќ · копнен ветер");await click("Ветроказ и правец");for(const name of ["Северен ветер","Источен ветер","Јужен ветер","Западен ветер"])await click(name);await record();
  await open("clouds");await slider("Ладење на влажниот воздух",80);await click("Собери 5 mm дожд");for(const name of ["Снег","Град","Магла"]){await click(name);await slider("Ладење на влажниот воздух",80);}await record();
  await click("Град");await slider("Ладење на влажниот воздух",80);await page.screenshot({path:join(output,"hail-desktop.png"),fullPage:true});
  await open("climate");await slider("Географска ширина",70);await click("Надморска височина");await slider("Искачи ја капката",2000);await click("Планинска препрека");await click("Без планинска препрека");await record();
  await open("belts");for(const name of ["Северен студен","Северен умерен","Жежок","Јужен умерен","Јужен студен"])await click(name);await record();
  await open("biomes");for(const name of habitatNames)await click(name);await exploreHabitatWildlife();await record();
  await click("Савана");await click("Сува сезона");await page.screenshot({path:join(output,"savanna-desktop.png"),fullPage:true});
  await open("oceans");for(const name of ["A · Тихи Океан","B · Атлантски Океан","C · Индиски Океан","D · Јужен Океан","E · Северен Леден Океан"])await click(name);await click("Колку е вода, а колку копно?");await click("Копно · 29 полиња");await record();
  await open("sea-motion");await slider("Ветер над морето",80);await click("Продолжи анимации");
  const parcel=page.locator("[data-water-parcel='oscillating']");const before=await parcel.getAttribute("transform");await page.waitForTimeout(300);assert.notEqual(await parcel.getAttribute("transform"),before);
  const coordinates=(await parcel.getAttribute("transform")).match(/translate\(([-\d.]+) ([-\d.]+)\)/).slice(1).map(Number);assert.ok(Math.abs(coordinates[0]-330)<9);assert.ok(Math.abs(coordinates[1]-220)<=24.1);
  await click("Пауза на анимации");const still=await parcel.getAttribute("transform");await page.waitForTimeout(180);assert.equal(await parcel.getAttribute("transform"),still);
  await click("Морски струи");await click("Студена Канарска струја");await click("Прилив и одлив");await click("Положба под прав агол");assert.equal(await page.locator("[data-tidal-bulges]").getAttribute("data-tidal-bulges"),"2");await record();
  await page.screenshot({path:join(output,"tides-desktop.png"),fullPage:true});
  await open("groundwater");await slider("Дожд над пределот",80);await slider("Длабочина на бунарот во моделот",170);await click("Глина · послабо процедување");await record();
  await choice("Поглед на водата","Кружно движење");
  for(const name of ["Испарување","Кондензација","Врнежи","Процедување и враќање"])await click(name);
  await page.screenshot({path:join(output,"water-cycle-desktop.png"),fullPage:true});
  await open("rivers");for(const name of ["Извор","Речен тек и корито","Влив","Притока","Речна мрежа"])await choice("Делови на речната мрежа",name);await click("Обои го речниот слив");for(const name of ["Меандри","Водопад","Понорница"])await choice("Патување по реката",name);await record();
  await open("lakes");await click("Набљудувај следен ден");assert.equal(await page.getByText("58 / 100",{exact:true}).count(),1);await slider("Дотек",0);await click("Набљудувај следен ден");assert.equal(await page.getByText("53 / 100",{exact:true}).count(),1);await click("Посети познати езера");for(const name of ["Касписко Езеро","Бајкалско Езеро","Титикака"])await click(name);await record();
  await open("panorama");await click("1 · Азија");assert.equal(await page.getByRole("status").filter({hasText:"Разгледај ја картата"}).count(),1);await click("2 · Африка");await choice("Што ќе истражуваш на картата?","Океани");await click("A · Тихи Океан");await choice("Што ќе истражуваш на картата?","Линии");await click("Екватор");await record();
  await click("Од почеток");assert.equal(await page.getByRole("button",{name:"Зачувај откритие",exact:true}).isDisabled(),true);
  await page.reload();await page.getByRole("button",{name:"Продолжи ја експедицијата",exact:true}).waitFor();await click("Продолжи ја експедицијата");assert.equal(await page.locator("#sw-topic-select").inputValue(),"panorama");assert.equal(await page.evaluate(storageKey=>JSON.parse(localStorage.getItem(storageKey)).completed.length,storageKey),ids.length);
  await click("Пауза на анимации");

  for(const [width,height]of [[320,568],[390,844],[768,1024],[1366,768],[844,390]]){
    console.log(`Checking ${width}×${height} models and controls.`);
    await page.setViewportSize({width,height});await click("Карта на патувањето");await fit(`${width} overview`,{vertical:false});await page.locator(".sw-topic-card").first().click();
    const check=name=>fit(`${width}×${height} ${name}`);
    for(const topic of ids){await open(topic);await check(topic);}

    await open("oceans");
    await page.getByRole("button",{name:"На картата: Индиски Океан",exact:true}).tap();
    await expect(page.getByRole("radio",{name:"C · Индиски Океан",exact:true})).toBeChecked();
    await page.getByRole("button",{name:"На картата: Атлантски Океан",exact:true}).focus();await page.keyboard.press("Enter");
    await expect(page.getByRole("radio",{name:"B · Атлантски Океан",exact:true})).toBeChecked();
    await check("ocean selection by touch and keyboard");

    await open("atmosphere-layers");
    const layerScene=page.locator(".sw-visual-viewport svg"),layerNames=["Тропосфера","Стратосфера","Јоносфера","Егзосфера"],layerIds=["troposphere","stratosphere","ionosphere","exosphere"];
    assert.deepEqual(await layerScene.locator("[data-atmosphere-layer]").evaluateAll(items=>items.map(item=>item.getAttribute("data-atmosphere-layer"))),layerIds);
    await expect(layerScene.locator("[data-atmosphere-layer='stratosphere'] [data-ozone-layer='stratosphere']")).toBeVisible();
    await expect(layerScene.getByText("Озоносфера",{exact:true})).toBeVisible();
    for(let i=0;i<layerNames.length;i++){
      await layerScene.getByRole("button",{name:`Во моделот: ${layerNames[i]}`,exact:true}).tap();
      await expect(page.getByRole("radio",{name:layerNames[i],exact:true})).toBeChecked();
      await expect(page.getByRole("slider",{name:"Лет на истражувачката капсула",exact:true})).toHaveValue(String(i));
      await expect(layerScene.locator("[data-atmosphere-capsule]")).toHaveAttribute("data-atmosphere-capsule",layerIds[i]);
      assert.ok(await page.locator(".sw-outcome>p").evaluate(element=>element.scrollHeight<=element.clientHeight+1),`${width}: ${layerIds[i]} essential feedback is clipped`);
      await check(`textbook layer ${layerIds[i]} by touch`);
      await page.screenshot({path:join(output,`layers-${layerIds[i]}-${width}x${height}.png`),fullPage:true});
    }
    await click("Прикажи озонска заштита");await expect(page.getByRole("radio",{name:"Стратосфера",exact:true})).toBeChecked();
    await expect(layerScene.locator("[data-ozone-protection]")).toBeVisible();await check("layers + ozone");
    await page.screenshot({path:join(output,`layers-ozone-${width}x${height}.png`),fullPage:true});
    const layerProgress=await page.evaluate(key=>localStorage.getItem(key),storageKey);
    const layerExplanation=page.getByRole("button",{name:"Дознај повеќе",exact:true});await layerExplanation.click();
    await page.getByRole("dialog").getByText("Обвивките според учебникот",{exact:true}).click();
    await expect(page.getByRole("dialog").getByText(/Од Земјата нагоре: тропосфера, стратосфера, јоносфера и егзосфера/)).toBeVisible();
    await page.keyboard.press("Escape");await expect(layerExplanation).toBeFocused();
    await expect(page.getByRole("radio",{name:"Стратосфера",exact:true})).toBeChecked();
    assert.equal(await page.evaluate(key=>localStorage.getItem(key),storageKey),layerProgress);
    await click("Скриј озонска заштита");await expect(layerScene.locator("[data-ozone-protection]")).toHaveCount(0);
    await expect(layerScene.getByText("Озоносфера",{exact:true})).toBeVisible();await check("ozone remains when protection rays are hidden");
    await open("instruments");for(const name of ["Барометар","Психрометар","Глобално затоплување"]){await click(name);await check(`instrument ${name}`);}
    await open("wind");await click("Ветроказ и правец");await click("Западен ветер");await check("wind compass");
    await open("clouds");await click("Магла");await slider("Ладење на влажниот воздух",80);await check("fog");
    await open("climate");await click("Планинска препрека");await click("Без планинска препрека");await check("climate relief");
    await open("biomes");await click("Листопадна шума");await exploreHabitatWildlife();await click("Зима");await check("deciduous biome with overlays");await click("Савана");await click("Сува сезона");await check("savanna dry season");
    for(const [index,biome] of habitatNames.entries()) {
      await choice("Природен предел",biome);
      if(biome==="Листопадна шума")await click("Зима");
      if(biome==="Савана")await click("Сува сезона");
      const snapshot=await habitatState(),progress=await page.evaluate(key=>localStorage.getItem(key),storageKey);
      assert.deepEqual(snapshot,[habitatIds[index],biome==="Листопадна шума"?"3":biome==="Савана"?"2":"1","true","true"]);
      for(const [sectionIndex,{id:section,title}] of habitatSections.entries()) {
        const native=page.getByRole("button",{name:title,exact:true});
        await checkHabitatPanel({width,height,biome,title,section,opener:native,snapshot,progress});
        const diagram=page.getByRole("button",{name:`Во пределот: ${title}`,exact:true});
        await expect(diagram).toHaveAttribute("data-biome-info-target",section);
        const method=["tap","Enter","Space"][(index+sectionIndex)%3];
        await checkHabitatPanel({width,height,biome,title,section,opener:diagram,diagram:true,method,snapshot,progress});
      }
      await check(`habitat ${habitatIds[index]} after closing information panels`);
      if(width===390||width===768||width===844&&biome==="Листопадна шума")
        await page.screenshot({path:join(output,`habitat-scene-${habitatIds[index]}-${width}x${height}.png`),fullPage:true});
    }
    await open("oceans");await click("Колку е вода, а колку копно?");await click("Копно · 29 полиња");await check("water and land share");
    await open("sea-motion");await click("Морски струи");await click("Студена Канарска струја");await check("cold current");await click("Прилив и одлив");await click("Положба под прав агол");await check("tides");
    await open("groundwater");await slider("Дожд над пределот",80);await slider("Длабочина на бунарот во моделот",170);await click("Глина · послабо процедување");await check("groundwater well");await choice("Поглед на водата","Кружно движење");for(const name of ["Испарување","Кондензација","Врнежи","Процедување и враќање"]){await click(name);await check(`water cycle ${name}`);}
    await open("rivers");await choice("Делови на речната мрежа","Речен тек и корито");await click("Обои го речниот слив");await check("river network and basin");await choice("Патување по реката","Водопад");await check("waterfall");
    await open("lakes");await slider("Дотек",0);await click("Набљудувај следен ден");await check("lake balance falling");await click("Посети познати езера");await click("Титикака");await check("lake destinations");
    await open("panorama");await click("1 · Азија");await check("panorama incorrect answer");await click("2 · Африка");await check("panorama correct answer");await choice("Што ќе истражуваш на картата?","Океани");await click("A · Тихи Океан");await check("panorama oceans");

    // Detailed explanations scroll inside the dialog and preserve the working model.
    await open("instruments");await slider("Температура на воздухот",27);
    const explanation=page.getByRole("button",{name:"Дознај повеќе",exact:true}).first();
    await explanation.click();const dialog=page.getByRole("dialog");await dialog.waitFor();
    const box=await dialog.boundingBox();assert.ok(box.x>=0&&box.y>=0&&box.x+box.width<=width+1&&box.y+box.height<=height+1,`${width}: explanation dialog outside viewport`);
    await page.keyboard.press("Tab");assert.equal(await dialog.evaluate(el=>el.contains(document.activeElement)),true);
    await page.keyboard.press("Escape");await dialog.waitFor({state:"hidden"});
    await expect(explanation).toBeFocused();
    assert.equal(await page.getByRole("slider",{name:"Температура на воздухот",exact:true}).inputValue(),"27");
    await check("instrument after closing explanation");

    if(width===390){
      await open("groundwater");await page.screenshot({path:join(output,"groundwater-mobile.png"),fullPage:true});
      await click("Зголеми приказ");const region=page.getByRole("region",{name:"Зголемен приказ со хоризонтално лизгање"});assert.ok(await region.evaluate(el=>el.scrollWidth>el.clientWidth));await region.focus();await page.keyboard.press("ArrowRight");await fit("390 enlarged groundwater",{vertical:false});await click("Намали приказ");
      await open("clouds");await click("Снег");await slider("Ладење на влажниот воздух",80);await page.screenshot({path:join(output,"snow-mobile.png"),fullPage:true});
      await open("atmosphere");await page.screenshot({path:join(output,"air-mobile.png"),fullPage:true});
      await open("atmosphere-layers");await page.screenshot({path:join(output,"atmosphere-layers-mobile.png"),fullPage:true});
    }
    if(width===768){await open("biomes");await click("Листопадна шума");await page.screenshot({path:join(output,"biome-tablet.png"),fullPage:true});}
    if(width===844){await open("lakes");await page.screenshot({path:join(output,"lake-landscape.png"),fullPage:true});}
  }
  await page.emulateMedia({reducedMotion:"reduce"});await page.getByRole("button",{name:"Рачен приказ",exact:true}).waitFor();assert.equal(await page.getByRole("button",{name:"Рачен приказ",exact:true}).isDisabled(),true);
  await open("instruments");await page.getByRole("slider",{name:"Температура на воздухот",exact:true}).focus();await page.keyboard.press("ArrowRight");assert.equal(await page.getByRole("slider",{name:"Температура на воздухот",exact:true}).inputValue(),"21");
  const reducedFrame=await page.locator("[data-scene-time]").getAttribute("data-scene-time");await page.waitForTimeout(220);assert.equal(await page.locator("[data-scene-time]").getAttribute("data-scene-time"),reducedFrame);
  await page.goto(`${base}/games/?grade=5`);const card=page.getByRole("link",{name:"Играј: Од облак до океан",exact:true});await card.waitFor();assert.equal(await card.getByText("Завршена",{exact:true}).count(),1);
  assert.deepEqual(errors,[]);assert.deepEqual(failed,[]);
  console.log(`All ${ids.length} worlds completed. Free navigation, pause/resume, wave motion, reduced motion, keyboard controls, persistence, catalog, explanations, ${habitatPanels.length} habitat information panel checks and ${layouts.length} vertical-fit checks passed. Maximum document overflow: ${Math.max(...layouts.map(item=>item.overflow))}px. Screenshots: ${output}`);
}finally{await browser.close();}
