import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import ContinentExplorer from "@/pages/ContinentExplorer";
import EducationalGame from "@/pages/EducationalGame";
import ContinentActivity from "@/components/games/continents/ContinentActivities";
import { atlasContinents, CONTINENT_EXPLORER_PATH, CONTINENT_PROGRESS_KEY, continentTopics, readContinentProgress, reliefTypes } from "@/data/continentExplorer";
import { educationalGames, readCatalogGameProgress } from "@/data/educationalGames";
import { getIndexablePaths, getPageMetadata, getStaticPaths } from "@/lib/seo";
import { gameSocialImagePath } from "@/lib/socialImages";

beforeEach(() => {localStorage.clear();vi.spyOn(window,"scrollTo").mockImplementation(() => {});});
afterEach(() => {cleanup();vi.restoreAllMocks();});
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole("button",{name}));
const finish = () => screen.getByRole("button",{name:"Запиши го откритието"});
const slide = (value: number) => fireEvent.change(screen.getByRole("slider"),{target:{value:String(value)}});

describe("continent explorer",() => {
  it("opens every lesson immediately and keeps next/previous independent of discoveries",() => {
    const view = render(<MemoryRouter><ContinentExplorer /></MemoryRouter>);
    const cards = [...view.container.querySelectorAll<HTMLButtonElement>(".atlas-destination")];
    expect(cards).toHaveLength(8);
    for (const [i,topic] of continentTopics.entries()) expect(cards[i]).toHaveTextContent(topic.title);
    fireEvent.click(cards[7]);
    expect(screen.getByRole("heading",{level:1,name:"Лабораторија за карпи"})).toHaveFocus();
    expect(finish()).toBeDisabled();
    click("Претходно истражување");
    expect(screen.getByRole("heading",{level:1,name:"Пределот ја чува трагата"})).toHaveFocus();
    const nav = screen.getByRole("complementary",{name:"Навигација низ атласот"});
    for (const topic of continentTopics) {
      fireEvent.click(within(nav).getByRole("button",{name:new RegExp(topic.title.replace("?","\\?"))}));
      expect(screen.getByRole("heading",{level:1,name:topic.title})).toBeVisible();
    }
    expect(readContinentProgress().completed).toEqual([]);
    expect(screen.getByRole("button",{name:"Претходно истражување"})).toBeEnabled();
  },15000);

  it("handles coordinates on both sides of zero and the meridian at 180 degrees",() => {
    render(<ContinentActivity topic="coordinates" onDiscover={vi.fn()} />);
    click("Буенос Аирес");
    expect(screen.getByText("Јужна полутопка")).toBeVisible();
    expect(screen.getByText("Западна полутопка")).toBeVisible();
    click("Пресекот на двете линии");
    expect(screen.getByText("На екваторот")).toBeVisible();
    expect(screen.getByText("На почетниот меридијан")).toBeVisible();
    fireEvent.change(screen.getByRole("slider",{name:"Географска должина"}),{target:{value:"180"}});
    expect(screen.getByText("На меридијанот 180°")).toBeVisible();
    for(const city of ["Скопје","Њујорк","Сиднеј","Буенос Аирес"]) click(city);
    expect(finish()).toBeEnabled();
  });

  it("compares the textbook's rounded areas on one consistent scale",() => {
    const view = render(<ContinentActivity topic="continents" onDiscover={vi.fn()} />);
    expect(atlasContinents.map(c => c.area)).toEqual([44,30,24,18,14,10,9]);
    const bars = [...view.container.querySelectorAll<HTMLElement>(".atlas-area-row i")];
    expect(bars[0].style.width).toBe("100%");
    expect(parseFloat(bars[5].style.width)).toBeCloseTo(10/44*100);
    for(const c of atlasContinents) click(c.name);
    expect(screen.getByRole("heading",{name:"Австралија со Океанија"})).toBeVisible();
    expect(finish()).toBeEnabled();
  });

  it("changes rock layers in both internal-force models before recording",() => {
    const view = render(<ContinentActivity topic="plates" onDiscover={vi.fn()} />);
    const before = view.container.querySelector(".atlas-diagram path")!.getAttribute("d");
    slide(100);
    expect(view.container.querySelector(".atlas-diagram path")!.getAttribute("d")).not.toBe(before);
    expect(finish()).toBeDisabled();
    click("Спушти котлина");slide(100);
    expect(finish()).toBeEnabled();
    expect(screen.getByText(/Средишниот блок се спушта/)).toBeVisible();
  });

  it("offers an enlarged diagram with a keyboard-focusable scrolling region",() => {
    render(<ContinentActivity topic="volcano" onDiscover={vi.fn()} />);
    click("Зголеми го приказот");
    expect(screen.getByRole("region",{name:"Зголемен модел, лизгај хоризонтално за детали"})).toHaveAttribute("tabindex","0");
    click("Намали го приказот");
    expect(screen.queryByRole("region")).not.toBeInTheDocument();
  });

  it("distinguishes magma, lava and hot water and requires inspecting the volcano",() => {
    render(<ContinentActivity topic="volcano" onDiscover={vi.fn()} />);
    for(const part of ["Лежиште на магма","Вулкански канал","Кратер","Вулканска купа"]) click(part);
    click("Ерупција");
    expect(screen.getByText(/Магмата што излегла над површината е лава/)).toBeVisible();
    click("Ладење");
    expect(finish()).toBeDisabled();
    click("Спореди со гејзер");
    expect(screen.getByText(/не се претвора во лава/)).toBeVisible();
    expect(finish()).toBeEnabled();
  });

  it("selects volcano anatomy directly on the diagram with touch and keyboard",()=>{
    render(<ContinentActivity topic="volcano" onDiscover={vi.fn()}/>);
    fireEvent.click(screen.getByRole("button",{name:"На моделот: Лежиште на магма"}));
    expect(screen.getByRole("button",{name:"Лежиште на магма"})).toHaveAttribute("aria-pressed","true");
    expect(screen.getByText(/Жешката растопена карпеста материја/)).toBeVisible();
    fireEvent.keyDown(screen.getByRole("button",{name:"На моделот: Кратер"}),{key:"Enter"});
    expect(screen.getByRole("button",{name:"Кратер"})).toHaveAttribute("aria-pressed","true");
    expect(screen.getByText(/Отворот низ кој/)).toBeVisible();
    click("Вулкански канал");
    expect(screen.getByRole("button",{name:"На моделот: Вулкански канал"})).toHaveAttribute("aria-pressed","true");
  });

  it("keeps the epicenter above the focus at every depth and qualifies tsunami formation",() => {
    const view = render(<ContinentActivity topic="earthquake" onDiscover={vi.fn()} />);
    slide(100);
    const svg = screen.getByRole("img",{name:/Земјотрес:/});
    const circles = svg.querySelectorAll("circle");
    expect(circles[0].getAttribute("cx")).toBe(circles[1].getAttribute("cx"));
    expect(Number(circles[0].getAttribute("cy"))).toBeGreaterThan(Number(circles[1].getAttribute("cy")));
    click("Ослободи сеизмички бранови");
    expect(svg.querySelectorAll("circle")).toHaveLength(6);
    click("Под море · поместување на дното");click("Ослободи сеизмички бранови");
    expect(screen.getByText(/Не секој подморски земјотрес/)).toBeVisible();
    const details = view.container.querySelector("details")!;
    details.open = true;fireEvent(details,new Event("toggle"));
    expect(finish()).toBeEnabled();
  });

  it("visibly changes every external-force and relief model",() => {
    const view = render(<ContinentActivity topic="erosion" onDiscover={vi.fn()} />);
    for(const name of ["Речна вода","Ветер","Вода и мраз","Топло и студено"]) {click(name);slide(100);}
    expect(finish()).toBeEnabled();
    view.unmount();
    render(<ContinentActivity topic="landscapes" onDiscover={vi.fn()} />);
    for(const relief of reliefTypes) {
      click(new RegExp(`^${relief.name}`));
      const before = screen.getByRole("img",{name:new RegExp(`^${relief.name} релјеф`)}).innerHTML;
      slide(100);
      expect(screen.getByRole("img",{name:new RegExp(`^${relief.name} релјеф`)}).innerHTML).not.toBe(before);
    }
    expect(finish()).toBeEnabled();
  });

  it("shows all rock formation paths and both metamorphic examples without melting",() => {
    render(<ContinentActivity topic="rocks" onDiscover={vi.fn()} />);
    for(const name of ["Вулкански карпи","Напластени карпи","Изменети карпи"]) {click(name);click("Нова карпа");}
    expect(finish()).toBeEnabled();
    expect(screen.getByText(/без да ја стопат/)).toBeVisible();
    expect(screen.getByText("Мермер од варовник")).toBeVisible();
    click("Гранит → гнајс");click("Нова карпа");
    expect(screen.getByText("Гнајс од гранит")).toBeVisible();
  });

  it("saves discoveries independently, restores the last topic and allows retries",() => {
    localStorage.setItem("edu-ida-living-world-v1","unrelated");
    const view = render(<MemoryRouter><ContinentExplorer /></MemoryRouter>);
    click("Отвори го атласот");
    for(const city of ["Њујорк","Сиднеј","Буенос Аирес"]) click(city);
    fireEvent.click(finish());fireEvent.click(finish());
    expect(readContinentProgress().completed).toEqual(["coordinates"]);
    click("Од почеток");expect(finish()).toBeDisabled();
    expect(readContinentProgress().completed).toEqual(["coordinates"]);
    expect(localStorage.getItem("edu-ida-living-world-v1")).toBe("unrelated");
    click("Следно истражување");view.unmount();
    render(<MemoryRouter><ContinentExplorer /></MemoryRouter>);click("Продолжи да истражуваш");
    expect(screen.getByRole("heading",{level:1,name:"Седум големи соседи"})).toBeVisible();
  });

  it("validates saved data and remains playable with storage blocked",() => {
    localStorage.setItem(CONTINENT_PROGRESS_KEY,JSON.stringify({completed:["rocks","rocks",null,"unknown",42,"plates"],active:"invalid"}));
    expect(readContinentProgress()).toEqual({completed:["rocks","plates"],active:null});
    localStorage.setItem(CONTINENT_PROGRESS_KEY,"{");expect(readContinentProgress().completed).toEqual([]);
    vi.spyOn(Storage.prototype,"getItem").mockImplementation(() => {throw Error("blocked");});
    vi.spyOn(Storage.prototype,"setItem").mockImplementation(() => {throw Error("blocked");});
    render(<MemoryRouter><ContinentExplorer /></MemoryRouter>);
    expect(screen.getByText(/Зачувувањето не е достапно/)).toBeVisible();click("Отвори го атласот");
    click("Следно истражување");expect(screen.getByRole("heading",{level:1,name:"Седум големи соседи"})).toBeVisible();
  });

  it("integrates routing, catalog progress, metadata and static entry pages",async () => {
    render(<MemoryRouter initialEntries={[CONTINENT_EXPLORER_PATH]}><Routes><Route path="/games/:slug/" element={<EducationalGame />} /></Routes></MemoryRouter>);
    expect(await screen.findByRole("heading",{level:1,name:"Атлас на промените."})).toBeVisible();
    const game = educationalGames.find(item => item.id === "continent-explorer")!;
    expect(getIndexablePaths()).toContain(CONTINENT_EXPLORER_PATH);expect(getStaticPaths()).toContain(CONTINENT_EXPLORER_PATH);
    expect(getPageMetadata(CONTINENT_EXPLORER_PATH).imagePath).toBe(gameSocialImagePath(game));
    expect(game.gradeLevels).toEqual([5]);expect(readCatalogGameProgress(game)).toEqual({active:false,completed:false});
    localStorage.setItem(CONTINENT_PROGRESS_KEY,JSON.stringify({active:"rocks",completed:continentTopics.map(t => t.id)}));
    expect(readCatalogGameProgress(game)).toEqual({active:false,completed:true});
  });
});
