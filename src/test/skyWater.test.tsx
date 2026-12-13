import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import SkyWater from "@/pages/SkyWater";
import EducationalGame from "@/pages/EducationalGame";
import SkyActivity from "@/components/games/sky-water/SkyActivities";
import { SKY_WATER_PATH, SKY_WATER_PROGRESS_KEY, atmosphereLayers, biomes, heatBeltAt, heatBelts, humidityFromBulbs, oceans, pressureAtAltitude, readSkyWaterProgress, skyWaterTopics } from "@/data/skyWater";
import { educationalGames, readCatalogGameProgress } from "@/data/educationalGames";
import { getIndexablePaths, getPageMetadata, getStaticPaths } from "@/lib/seo";
import { gameSocialImagePath } from "@/lib/socialImages";

beforeEach(()=>{localStorage.clear();vi.spyOn(window,"scrollTo").mockImplementation(()=>{});});
afterEach(()=>{cleanup();vi.restoreAllMocks();});
function choose(scope:Pick<typeof screen,"queryByRole"|"getByRole">,name:string|RegExp) {
  const button=scope.queryByRole("button",{name});
  if(button)return fireEvent.click(button);
  const radio=scope.queryByRole("radio",{name});
  if(radio)return fireEvent.click(radio);
  const option=scope.getByRole("option",{name}) as HTMLOptionElement;
  fireEvent.change(option.closest("select")!,{target:{value:option.value}});
}
const click=(name:string|RegExp)=>choose(screen,name);
const groupClick=(group:string,name:string)=>choose(within(screen.getByRole("group",{name:group})),name);
const slider=(name:string,value:number)=>fireEvent.change(screen.getByRole("slider",{name}),{target:{value:String(value)}});
const record=()=>screen.getByRole("button",{name:"Зачувај откритие"});
const jump=(id:string)=>fireEvent.change(screen.getByRole("combobox",{name:"Скокни во друг свет"}),{target:{value:id}});
function explain(assert:(dialog:ReturnType<typeof within>)=>void) {
  click("Дознај повеќе");assert(within(screen.getByRole("dialog",{name:"Што се случува во моделот?"})));click("Затвори");
}

describe("sky and water expedition",()=>{
  it("opens all fourteen worlds and permits next/previous before earning anything",()=>{
    const view=render(<MemoryRouter><SkyWater/></MemoryRouter>);
    const cards=view.container.querySelectorAll<HTMLButtonElement>(".sw-topic-card");
    expect(cards).toHaveLength(14);fireEvent.click(cards[13]);
    expect(screen.getByRole("heading",{level:1,name:"Светот на една карта"})).toHaveFocus();
    expect(record()).toBeDisabled();click("Претходен свет");
    expect(screen.getByRole("heading",{level:1,name:"Огледала на копното"})).toHaveFocus();
    for(const topic of skyWaterTopics){jump(topic.id);expect(screen.getByRole("heading",{level:1,name:topic.title})).toBeVisible();}
    expect(readSkyWaterProgress().completed).toEqual([]);expect(screen.getByRole("button",{name:"Претходен свет"})).toBeEnabled();
  },20000);

  it("explores dry-air proportions independently of atmospheric layers",()=>{
    const earned=vi.fn(),view=render(<SkyActivity topic="atmosphere" onDiscover={earned}/>);
    expect(view.container.querySelectorAll("[data-air-particle='nitrogen']")).toHaveLength(78);
    expect(view.container.querySelectorAll("[data-air-particle='oxygen']")).toHaveLength(21);
    expect(view.container.querySelectorAll("[data-air-particle='other']")).toHaveLength(1);
    expect(screen.queryByRole("slider",{name:"Лет на истражувачката капсула"})).not.toBeInTheDocument();
    expect(record()).toBeDisabled();
    for(const gas of ["Азот · 78%","Кислород · 21%","Други гасови · 1%"])click(gas);
    expect(record()).toBeEnabled();fireEvent.click(record());expect(earned).toHaveBeenCalledTimes(1);
    explain(dialog=>expect(dialog.getByText(/водната пареа има променлив удел/i)).toBeVisible());
  });

  it("uses the textbook's four atmospheric wrappers with ozone inside the stratosphere",()=>{
    expect(atmosphereLayers.map(({id,name})=>({id,name}))).toEqual([
      {id:"troposphere",name:"Тропосфера"},
      {id:"stratosphere",name:"Стратосфера"},
      {id:"ionosphere",name:"Јоносфера"},
      {id:"exosphere",name:"Егзосфера"},
    ]);
    const earned=vi.fn(),view=render(<SkyActivity topic="atmosphere-layers" onDiscover={earned}/>);
    expect(screen.queryByRole("group",{name:"Гасови во сув воздух"})).not.toBeInTheDocument();
    expect(within(screen.getByRole("group",{name:"Слоеви на атмосферата"})).getAllByRole("radio")).toHaveLength(4);
    expect(screen.getByRole("slider",{name:"Лет на истражувачката капсула"})).toHaveAttribute("max","3");
    expect(view.container.querySelectorAll("[data-atmosphere-layer]")).toHaveLength(4);
    expect(screen.getByText("Озоносфера",{selector:"text"})).toBeVisible();
    expect(view.container.querySelector("[data-atmosphere-layer='stratosphere'] [data-ozone-layer='stratosphere']")).toBeInTheDocument();
    expect(screen.queryByRole("radio",{name:"Мезосфера"})).not.toBeInTheDocument();
    expect(screen.queryByRole("button",{name:"Во моделот: Термосфера"})).not.toBeInTheDocument();
    expect(record()).toBeDisabled();click("Прикажи озонска заштита");
    expect(screen.getByRole("radio",{name:"Стратосфера"})).toBeChecked();
    expect(screen.getByRole("slider",{name:"Лет на истражувачката капсула"})).toHaveValue("1");
    expect(screen.getByRole("group",{name:/Прикажана озонска заштита/})).toBeVisible();
    for(const name of ["Стратосфера","Јоносфера"])groupClick("Слоеви на атмосферата",name);
    expect(record()).toBeDisabled();
    groupClick("Слоеви на атмосферата","Егзосфера");expect(record()).toBeEnabled();
    explain(dialog=>{
      expect(dialog.getByText(/Височините и капсулата се шематски/)).toBeVisible();
      expect(dialog.queryByText("А јоносферата од учебникот?")).not.toBeInTheDocument();
    });
    expect(screen.getByRole("radio",{name:"Егзосфера"})).toBeChecked();
    click("Скриј озонска заштита");expect(record()).toBeEnabled();
    click(/^Дневник/);expect(screen.getByRole("dialog",{name:"Твојот патнички дневник"})).toHaveTextContent("5 / 5");click("Затвори");
    fireEvent.click(record());expect(earned).toHaveBeenCalledTimes(1);
  });

  it("decreases pressure with altitude and gives saturated humidity for equal bulbs",()=>{
    expect(pressureAtAltitude(0)).toBe(101325);
    expect(pressureAtAltitude(3000)).toBeLessThan(pressureAtAltitude(1000));
    expect(pressureAtAltitude(-50)).toBe(pressureAtAltitude(0));
    expect(humidityFromBulbs(20,20)).toBe(100);
    expect(humidityFromBulbs(20,21)).toBe(100);
    expect(humidityFromBulbs(20,12)).toBeLessThan(humidityFromBulbs(20,18));
    render(<SkyActivity topic="instruments" onDiscover={vi.fn()}/>);
    slider("Температура на воздухот",-5);expect(screen.getByRole("img",{name:"Термометар: -5 Целзиусови степени"})).toBeVisible();
    click("Барометар");slider("Надморска височина",3000);
    expect(screen.getByRole("img",{name:new RegExp(`Барометар на 3000 m: ${pressureAtAltitude(3000)} Pa`)})).toBeVisible();
    click("Психрометар");slider("Влажен термометар",20);explain(dialog=>expect(dialog.getByText(/воздухот во моделот е заситен/)).toBeVisible());
    click("Глобално затоплување");slider("Зголемување на гасовите што задржуваат топлина",80);expect(record()).toBeEnabled();
  });

  it("reverses the breeze at night and distinguishes the wind source from its destination",()=>{
    const view=render(<SkyActivity topic="wind" onDiscover={vi.fn()}/>);
    const before=view.container.querySelector("[data-wind-path]")!.getAttribute("d");
    click("Ноќ · копнен ветер");expect(screen.getByRole("img",{name:/Ноќен копнен ветер/})).toBeVisible();
    expect(view.container.querySelector("[data-wind-path]")!.getAttribute("d")).not.toBe(before);
    click("Ветроказ и правец");for(const name of ["Северен ветер","Источен ветер","Јужен ветер","Западен ветер"])click(name);
    explain(dialog=>expect(dialog.getByText(/Западниот ветер дува од запад кон исток/)).toBeVisible());expect(record()).toBeEnabled();
    slider("Јачина на ветерот во моделот",0);expect(screen.getByText("Без ветер")).toBeVisible();
  });

  it("requires cooling for visible condensation and measures only collected rain",()=>{
    render(<SkyActivity topic="clouds" onDiscover={vi.fn()}/>);
    expect(screen.getByRole("button",{name:"Собери 5 mm дожд"})).toBeDisabled();
    slider("Ладење на влажниот воздух",80);click("Собери 5 mm дожд");click("Собери 5 mm дожд");
    expect(screen.getByRole("img",{name:/дождомер 10 mm/})).toBeVisible();
    for(const name of ["Снег","Град","Магла"]){click(name);slider("Ладење на влажниот воздух",80);}
    expect(record()).toBeEnabled();explain(dialog=>expect(dialog.getByText(/ситните капки создаваат магла/)).toBeVisible());
    expect(screen.getByRole("button",{name:"Собери 5 mm дожд"})).toBeDisabled();
  });

  it("changes sunlight spread, elevation and rain-shadow geometry",()=>{
    const view=render(<SkyActivity topic="climate" onDiscover={vi.fn()}/>);
    slider("Географска ширина",70);click("Надморска височина");slider("Искачи ја капката",2000);
    expect(screen.getByText("11.0 °C")).toBeVisible();click("Планинска препрека");
    const before=view.container.querySelector(".sw-scene")!.innerHTML;click("Без планинска препрека");
    expect(view.container.querySelector(".sw-scene")!.innerHTML).not.toBe(before);expect(record()).toBeEnabled();
    explain(dialog=>expect(dialog.getByRole("heading",{name:"Клима"})).toBeVisible());
  });

  it("classifies both hemispheres and correctly handles tropical and polar boundaries",()=>{
    expect(heatBeltAt(23.5)).toBe("hot");expect(heatBeltAt(-23.5)).toBe("hot");
    expect(heatBeltAt(24)).toBe("north-temperate");expect(heatBeltAt(-24)).toBe("south-temperate");
    expect(heatBeltAt(66.5)).toBe("north-cold");expect(heatBeltAt(-66.5)).toBe("south-cold");
    render(<SkyActivity topic="belts" onDiscover={vi.fn()}/>);
    for(const belt of heatBelts)click(belt.name);expect(record()).toBeEnabled();
    explain(dialog=>expect(dialog.getByText(/исто така има сезонски промени/)).toBeVisible());
  });

  it("links all seven living landscapes to their plants, animals and climate",()=>{
    const view=render(<SkyActivity topic="biomes" onDiscover={vi.fn()}/>);
    for(const biome of biomes)click(biome.name);expect(record()).toBeDisabled();
    click("Растенија и животни");click("Истражи растенија");click("Пронајди животно");click("Затвори");expect(record()).toBeEnabled();
    click("Листопадна шума");const before=view.container.querySelector(".sw-scene")!.innerHTML;click("Зима");
    expect(view.container.querySelector(".sw-scene")!.innerHTML).not.toBe(before);
    click("Савана");const wet=view.container.querySelector(".sw-scene")!.innerHTML;click("Сува сезона");
    expect(view.container.querySelector(".sw-scene")!.innerHTML).not.toBe(wet);
    click("Пустина");explain(dialog=>expect(dialog.getByText(/Има и студени пустини/)).toBeVisible());
  });

  it("shows five connected oceans and a 71/29 surface comparison",()=>{
    const view=render(<SkyActivity topic="oceans" onDiscover={vi.fn()}/>);
    for(const [i,ocean]of oceans.entries())click(`${String.fromCharCode(65+i)} · ${ocean.name}`);
    click("Колку е вода, а колку копно?");expect(record()).toBeEnabled();
    const cells=view.container.querySelectorAll(".sw-scene rect[width='31']");expect(cells).toHaveLength(100);
    expect([...cells].filter(cell=>cell.getAttribute("opacity")==="1")).toHaveLength(71);
    click("Копно · 29 полиња");expect([...view.container.querySelectorAll(".sw-scene rect[width='31']")].filter(cell=>cell.getAttribute("opacity")==="1")).toHaveLength(29);
  });

  it("selects oceans directly on the map with pointer or keyboard and synchronizes the radios",()=>{
    render(<SkyActivity topic="oceans" onDiscover={vi.fn()}/>);
    expect(screen.queryByRole("combobox")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("button",{name:"На картата: Индиски Океан"}));
    expect(screen.getByRole("radio",{name:"C · Индиски Океан"})).toBeChecked();
    expect(screen.getByRole("button",{name:"На картата: Индиски Океан"})).toHaveAttribute("aria-pressed","true");
    fireEvent.keyDown(screen.getByRole("button",{name:"На картата: Атлантски Океан"}),{key:"Enter"});
    expect(screen.getByRole("radio",{name:"B · Атлантски Океан"})).toBeChecked();
    click("D · Јужен Океан");
    expect(screen.getByRole("button",{name:"На картата: Јужен Океан"})).toHaveAttribute("aria-pressed","true");
  });

  it("selects atmospheric bands directly while keeping layer progress and controls in sync",()=>{
    render(<SkyActivity topic="atmosphere-layers" onDiscover={vi.fn()}/>);
    fireEvent.click(screen.getByRole("button",{name:"Во моделот: Стратосфера"}));
    expect(screen.getByRole("radio",{name:"Стратосфера"})).toBeChecked();
    expect(screen.getByRole("slider",{name:"Лет на истражувачката капсула"})).toHaveValue("1");
    fireEvent.click(screen.getByRole("button",{name:"Во моделот: Јоносфера"}));
    expect(screen.getByRole("radio",{name:"Јоносфера"})).toBeChecked();
    expect(screen.getByRole("slider",{name:"Лет на истражувачката капсула"})).toHaveValue("2");
    fireEvent.keyDown(screen.getByRole("button",{name:"Во моделот: Егзосфера"}),{key:" "});
    expect(screen.getByRole("radio",{name:"Егзосфера"})).toBeChecked();
    expect(screen.getByRole("slider",{name:"Лет на истражувачката капсула"})).toHaveValue("3");
    fireEvent.keyDown(screen.getByRole("button",{name:"Во моделот: Јоносфера"}),{key:"Enter"});
    expect(screen.getByRole("radio",{name:"Јоносфера"})).toBeChecked();
    groupClick("Слоеви на атмосферата","Тропосфера");
    expect(screen.getByRole("button",{name:"Во моделот: Тропосфера"})).toHaveAttribute("aria-pressed","true");
    slider("Лет на истражувачката капсула",2);
    expect(screen.getByRole("radio",{name:"Јоносфера"})).toBeChecked();
    expect(screen.getByRole("button",{name:"Во моделот: Јоносфера"})).toHaveAttribute("aria-pressed","true");
  });

  it("accepts optional cartography answers through the illustration",()=>{
    render(<SkyActivity topic="panorama" onDiscover={vi.fn()}/>);
    fireEvent.click(screen.getByRole("button",{name:"На картата: Африка"}));
    expect(screen.getByRole("radio",{name:"2 · Африка"})).toBeChecked();
    groupClick("Што ќе истражуваш на картата?","Океани");
    fireEvent.click(screen.getByRole("button",{name:"На картата: Тихи Океан"}));
    groupClick("Што ќе истражуваш на картата?","Линии");
    fireEvent.keyDown(screen.getByRole("button",{name:"На картата: Екватор"}),{key:"Enter"});
    expect(record()).toBeEnabled();
  });

  it("distinguishes oscillating waves, transporting currents and two-sided tides",()=>{
    const view=render(<SkyActivity topic="sea-motion" onDiscover={vi.fn()}/>);
    slider("Ветер над морето",80);expect(view.container.querySelector("[data-water-parcel='oscillating']")).toBeInTheDocument();
    click("Морски струи");click("Студена Канарска струја");
    expect(screen.getByRole("img",{name:/студена Канарска струја/})).toBeVisible();
    click("Прилив и одлив");const before=view.container.querySelector("[data-tidal-bulges]")!.getAttribute("transform");
    click("Положба под прав агол");expect(view.container.querySelector("[data-tidal-bulges]")).toHaveAttribute("data-tidal-bulges","2");
    expect(view.container.querySelector("[data-tidal-bulges]")!.getAttribute("transform")).not.toBe(before);expect(record()).toBeEnabled();
  });

  it("changes groundwater recharge, reaches the aquifer and illustrates the water cycle",()=>{
    render(<SkyActivity topic="groundwater" onDiscover={vi.fn()}/>);
    slider("Дожд над пределот",80);slider("Длабочина на бунарот во моделот",170);
    explain(dialog=>expect(dialog.getByText(/Бунарот допира до заситениот слој/)).toBeVisible());
    click("Глина · послабо процедување");expect(record()).toBeEnabled();
    click("Кружно движење");expect(screen.queryByRole("slider",{name:"Дожд над пределот"})).not.toBeInTheDocument();
    click("Испарување");expect(screen.getByRole("img",{name:/Кружно движење на водата, фаза: испарување/})).toBeVisible();
    click("Кондензација");expect(screen.getByRole("img",{name:/Кружно движење на водата, фаза: кондензација/})).toBeVisible();
    click("Процедување и враќање");expect(screen.getByRole("img",{name:/Подземна вода во пори/})).toBeVisible();
  });

  it("keeps river network and basin distinct and follows water underground",()=>{
    render(<SkyActivity topic="rivers" onDiscover={vi.fn()}/>);
    for(const name of ["Извор","Речен тек и корито","Влив","Притока","Речна мрежа"])groupClick("Делови на речната мрежа",name);
    click("Обои го речниот слив");explain(dialog=>expect(dialog.getByText(/Не е исто што и самите водни текови/)).toBeVisible());
    for(const name of ["Меандри","Водопад","Понорница"])groupClick("Патување по реката",name);
    expect(record()).toBeEnabled();explain(dialog=>expect(dialog.getByText(/Водата не исчезнува: продолжува/)).toBeVisible());
  });

  it("conserves the lake balance within capacity and avoids inaccurate lake superlatives",()=>{
    render(<SkyActivity topic="lakes" onDiscover={vi.fn()}/>);
    click("Набљудувај следен ден");expect(screen.getByText("58 / 100")).toBeVisible();
    slider("Дотек",0);click("Набљудувај следен ден");expect(screen.getByText("53 / 100")).toBeVisible();
    slider("Дотек",12);slider("Истек",0);slider("Испарување",0);
    for(let i=0;i<10;i++)click("Набљудувај следен ден");expect(screen.getByText("100 / 100")).toBeVisible();
    slider("Дотек",0);slider("Истек",12);slider("Испарување",6);
    for(let i=0;i<10;i++)click("Набљудувај следен ден");expect(screen.getByText("0 / 100")).toBeVisible();
    click("Посети познати езера");for(const name of ["Касписко Езеро","Бајкалско Езеро","Титикака"])click(name);
    expect(record()).toBeEnabled();explain(dialog=>expect(dialog.getByText(/Титикака не е највисокото езеро/)).toBeVisible());
  });

  it("allows retries and free category changes in the optional map review",()=>{
    const earned=vi.fn(),view=render(<SkyActivity topic="panorama" onDiscover={earned}/>);
    click("1 · Азија");expect(view.container.querySelector(".sw-answer")).toHaveTextContent(/Разгледај ја картата/);expect(earned).not.toHaveBeenCalled();
    click("2 · Африка");groupClick("Што ќе истражуваш на картата?","Океани");click("A · Тихи Океан");
    groupClick("Што ќе истражуваш на картата?","Линии");click("Екватор");expect(record()).toBeEnabled();
    fireEvent.click(record());expect(earned).toHaveBeenCalledTimes(1);
  });

  it("saves discoveries independently and restores the last world after a retry",()=>{
    localStorage.setItem("edu-ida-continent-explorer-v1","independent");
    const view=render(<MemoryRouter><SkyWater/></MemoryRouter>);click("Ајде на експедиција!");
    jump("belts");
    for(const belt of heatBelts)click(belt.name);fireEvent.click(record());fireEvent.click(record());
    expect(readSkyWaterProgress().completed).toEqual(["belts"]);click("Од почеток");expect(record()).toBeDisabled();
    expect(localStorage.getItem("edu-ida-continent-explorer-v1")).toBe("independent");view.unmount();
    render(<MemoryRouter><SkyWater/></MemoryRouter>);click("Продолжи ја експедицијата");
    expect(screen.getByRole("heading",{level:1,name:"Пет појаси, една Земја"})).toBeVisible();
  },15000);

  it("validates stored progress and stays playable without storage",()=>{
    localStorage.setItem(SKY_WATER_PROGRESS_KEY,JSON.stringify({completed:["wind","wind",null,4,"unknown","lakes"],active:"wrong"}));
    expect(readSkyWaterProgress()).toEqual({version:2,completed:["wind","lakes"],active:null});
    localStorage.setItem(SKY_WATER_PROGRESS_KEY,"{");expect(readSkyWaterProgress().completed).toEqual([]);
    vi.spyOn(Storage.prototype,"getItem").mockImplementation(()=>{throw Error("blocked");});
    vi.spyOn(Storage.prototype,"setItem").mockImplementation(()=>{throw Error("blocked");});
    render(<MemoryRouter><SkyWater/></MemoryRouter>);expect(screen.getByText(/Зачувувањето не е достапно/)).toBeVisible();
    click("Ајде на експедиција!");click("Следен свет");expect(screen.getByRole("heading",{level:1,name:"По слоевите на небото"})).toBeVisible();
  });

  it("migrates the original combined discovery once while keeping new gas discoveries independent",()=>{
    localStorage.setItem(SKY_WATER_PROGRESS_KEY,JSON.stringify({completed:["atmosphere","wind"],active:"atmosphere"}));
    const migrated=readSkyWaterProgress();
    expect(migrated).toEqual({version:2,completed:["atmosphere","wind","atmosphere-layers"],active:"atmosphere"});
    localStorage.setItem(SKY_WATER_PROGRESS_KEY,JSON.stringify(migrated));expect(readSkyWaterProgress()).toEqual(migrated);
    localStorage.setItem(SKY_WATER_PROGRESS_KEY,JSON.stringify({version:2,completed:["atmosphere"],active:"atmosphere"}));
    expect(readSkyWaterProgress().completed).toEqual(["atmosphere"]);
    const savedLayers={version:2,completed:["atmosphere-layers","wind"],active:"atmosphere-layers"};
    localStorage.setItem(SKY_WATER_PROGRESS_KEY,JSON.stringify(savedLayers));
    expect(readSkyWaterProgress()).toEqual(savedLayers);
  });

  it("opens optional reading without resetting the experiment or saving a discovery",async()=>{
    const earned=vi.fn();render(<SkyActivity topic="lakes" onDiscover={earned}/>);
    click("Набљудувај следен ден");expect(screen.getByText("58 / 100")).toBeVisible();slider("Дотек",12);
    const trigger=screen.getByRole("button",{name:"Дознај повеќе"});fireEvent.click(trigger);
    const dialog=screen.getByRole("dialog",{name:"Што се случува во моделот?"});
    expect(within(dialog).getByText(/Пристигнува повеќе вода отколку што заминува/)).toBeVisible();
    expect(screen.queryByRole("slider",{name:"Дотек"})).not.toBeInTheDocument();
    click("Затвори");await waitFor(()=>expect(trigger).toHaveFocus());
    expect(screen.getByRole("slider",{name:"Дотек"})).toHaveValue("12");
    expect(screen.getByText("58 / 100")).toBeVisible();click("Набљудувај следен ден");
    expect(screen.getByText("65 / 100")).toBeVisible();expect(earned).not.toHaveBeenCalled();
  });

  it("honors reduced motion and provides a focusable enlarged scene",()=>{
    const media=window.matchMedia("(prefers-reduced-motion: reduce)");vi.spyOn(window,"matchMedia").mockReturnValue({...media,matches:true});
    render(<MemoryRouter><SkyWater/></MemoryRouter>);expect(screen.getByRole("button",{name:"Рачен приказ"})).toBeDisabled();
    click("Ајде на експедиција!");click("Зголеми приказ");expect(screen.getByRole("region",{name:"Зголемен приказ со хоризонтално лизгање"})).toHaveAttribute("tabindex","0");
    click("Намали приказ");expect(screen.queryByRole("region",{name:"Зголемен приказ со хоризонтално лизгање"})).not.toBeInTheDocument();
  });

  it("integrates the route, catalog progress, metadata and static sitemap",async()=>{
    render(<MemoryRouter initialEntries={[SKY_WATER_PATH]}><Routes><Route path="/games/:slug/" element={<EducationalGame/>}/></Routes></MemoryRouter>);
    expect(await screen.findByRole("heading",{level:1,name:"Од облак до океан."})).toBeVisible();
    const game=educationalGames.find(item=>item.id==="sky-water")!;expect(game.gradeLevels).toEqual([5]);
    expect(getIndexablePaths()).toContain(SKY_WATER_PATH);expect(getStaticPaths()).toContain(SKY_WATER_PATH);
    expect(getPageMetadata(SKY_WATER_PATH).imagePath).toBe(gameSocialImagePath(game));expect(readCatalogGameProgress(game)).toEqual({active:false,completed:false});
    localStorage.setItem(SKY_WATER_PROGRESS_KEY,JSON.stringify({active:"lakes",completed:skyWaterTopics.map(t=>t.id)}));
    expect(readCatalogGameProgress(game)).toEqual({active:false,completed:true});
  });
});
