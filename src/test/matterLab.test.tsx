import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import MatterActivity from "@/components/games/matter/MatterActivities";
import MatterLab from "@/pages/MatterLab";
import EducationalGame from "@/pages/EducationalGame";
import { MATTER_PATH, MATTER_PROGRESS_KEY, matterTopics, readMatterProgress } from "@/data/matterLab";
import { PARTICLE_COUNT, evaporationRemaining, particlePositions, waterHeatingState, waterStateAtTemperature } from "@/data/matterModels";
import { educationalGames, readCatalogGameProgress } from "@/data/educationalGames";
import { gameSocialImagePath } from "@/lib/socialImages";
import { getIndexablePaths, getPageMetadata, getStaticPaths } from "@/lib/seo";

beforeEach(() => { localStorage.clear(); vi.spyOn(window, "scrollTo").mockImplementation(() => {}); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));

describe("matter models", () => {
  it("conserves particle count and solid shape when the vessel changes", () => {
    expect(particlePositions("solid",130)).toEqual(particlePositions("solid",230));
    for (const width of [130,230]) for (const state of ["solid","liquid","gas"] as const) {
      const points = particlePositions(state,width);
      expect(points).toHaveLength(PARTICLE_COUNT);
      expect(new Set(points.map(p => `${p.x},${p.y}`)).size).toBe(PARTICLE_COUNT);
      for (const point of points) {
        expect(point.x).toBeGreaterThan(240 - width / 2 + 5);
        expect(point.x).toBeLessThan(240 + width / 2 - 5);
        expect(point.y).toBeGreaterThan(59);
        expect(point.y).toBeLessThan(242);
      }
    }
    // Same water volume in a wider vessel occupies a shallower layer.
    const depth = (width: number) => Math.max(...particlePositions("liquid",width).map(p => 242-p.y));
    expect(depth(230)).toBeLessThan(depth(130));
  });

  it("holds at zero during melting and reverses through the same mixture states", () => {
    expect(waterHeatingState(0)).toMatchObject({temperature:-10,liquidFraction:0});
    for (const energy of [30,40,50]) {
      const state = waterHeatingState(energy);
      expect(state.temperature).toBe(0);
      expect(state.phase).toBe("melting");
      expect(state.liquidFraction).toBeGreaterThan(0);
      expect(state.liquidFraction).toBeLessThan(1);
    }
    let previous = waterHeatingState(0);
    for (let energy=1; energy<=100; energy++) {
      const state = waterHeatingState(energy);
      expect(state.temperature).toBeGreaterThanOrEqual(previous.temperature);
      expect(state.liquidFraction).toBeGreaterThanOrEqual(previous.liquidFraction);
      previous = state;
    }
    expect(waterHeatingState(100)).toMatchObject({temperature:20,liquidFraction:1});
    expect(waterHeatingState(-100)).toEqual(waterHeatingState(0));
    expect(waterHeatingState(Infinity)).toEqual(waterHeatingState(0));
    expect(waterHeatingState(1000)).toEqual(waterHeatingState(100));
    expect([-10,0,20,100,110].map(waterStateAtTemperature)).toEqual(["solid","melting","liquid","boiling","gas"]);
  });

  it("starts evaporation comparisons with equal amounts and changes only the experimental loss", () => {
    expect(evaporationRemaining(0,true)).toEqual({a:100,b:100});
    for (let step=0; step<=3; step++) {
      const control = evaporationRemaining(step,false);
      const experiment = evaporationRemaining(step,true);
      expect(control.a).toBe(control.b);
      expect(experiment.a).toBe(control.a);
      expect(experiment.b).toBeLessThanOrEqual(experiment.a);
      expect(experiment.b).toBeGreaterThanOrEqual(0);
    }
    expect(evaporationRemaining(-2,true)).toEqual({a:100,b:100});
    expect(evaporationRemaining(100,true)).toEqual(evaporationRemaining(3,true));
  });
});

describe("matter laboratory", () => {
  it("offers every textbook screen and saves a reversible experiment independently", () => {
    localStorage.setItem("edu-ida-living-world-v1","existing-nature-progress");
    const view = render(<MemoryRouter><MatterLab /></MemoryRouter>);
    const cards = [...view.container.querySelectorAll(".matter-experiment-card")];
    expect(cards).toHaveLength(10);
    for (const [index,topic] of matterTopics.entries()) expect(cards[index]).toHaveTextContent(topic.name);
    fireEvent.click(cards[2]);
    expect(screen.getByRole("heading", {level:1,name:"Од коцка до капка"})).toHaveFocus();
    expect(screen.getByRole("button", {name:"Мрзнење"})).toBeDisabled();
    for (let i=0; i<3; i++) click("Загреј");
    expect(screen.getByRole("button", {name:"Мрзнење"})).toBeDisabled();
    for (let i=0; i<3; i++) click("Олади");
    click("Топење");
    expect(readMatterProgress().completed).toEqual([]);
    click("Мрзнење");
    expect(readMatterProgress().completed).toEqual(["melting"]);
    expect(localStorage.getItem("edu-ida-living-world-v1")).toBe("existing-nature-progress");
    click("Следен експеримент");
    view.unmount();
    render(<MemoryRouter><MatterLab /></MemoryRouter>);
    click("Продолжи во лабораторијата");
    expect(screen.getByRole("heading", {level:1,name:"Невидливото патување"})).toBeVisible();
    expect(readMatterProgress().completed).toEqual(["melting"]);
  },15000);

  it("requires a cold surface for visible condensation in the jar, without treating the external ice as the source", () => {
    const complete = vi.fn();
    render(<MatterActivity topic="mini-cycle" onComplete={complete} />);
    click("Набљудувај ја теглата");
    expect(screen.getByText(/Водата испарува и на собна температура, но побавно/)).toBeVisible();
    fireEvent.click(screen.getByRole("switch",{name:"Затопли ја водата"}));
    click("Набљудувај ја теглата"); click("Набљудувај ја теглата");
    expect(screen.getByText(/Олади го капакот со мраз/)).toBeVisible();
    expect(screen.getByRole("button",{name:"Од водната пара што кондензирала"})).toBeDisabled();
    fireEvent.click(screen.getByRole("switch",{name:"Стави мраз над капакот"}));
    for (let i=0; i<3; i++) click("Набљудувај ја теглата");
    click("Мразот протекол низ капакот");
    expect(complete).not.toHaveBeenCalled();
    click("Од водната пара што кондензирала");
    expect(complete).toHaveBeenCalledTimes(1);
  });

  it("distinguishes boiling liquid plus vapor from a gas-only model", () => {
    render(<MatterActivity topic="water-states" onComplete={vi.fn()} />);
    click("100 °C Вриење");
    expect(screen.getByRole("img",{name:/Течна вода врие/})).toBeVisible();
    expect(screen.getByRole("button",{name:"Не, тоа е истата вода во друга состојба"})).toBeDisabled();
    click("110 °C Водна пара");
    expect(screen.getByRole("img",{name:"Зголемен модел на невидлива водна пара"})).toBeVisible();
    expect(screen.getByText("Водна пара · невидлив гас")).toBeVisible();
  });

  it("allows equal-condition comparisons and requires all three controlled experiments", () => {
    const complete = vi.fn();
    const view = render(<MatterActivity topic="evaporation-rate" onComplete={complete} />);
    click("Спореди истовремено");
    const gauges = screen.getAllByRole("meter");
    expect(gauges[0]).toHaveAttribute("value",gauges[1].getAttribute("value"));
    for (const name of ["Топлина","Допирна површина","Струење на воздух"]) {
      fireEvent.click(within(view.container.querySelector(".matter-factor-tabs")!).getByRole("button",{name:new RegExp(`^${name}`)}));
      fireEvent.click(screen.getByRole("switch"));
      expect(gauges[0]).toHaveAttribute("value","100");
      expect(gauges[1]).toHaveAttribute("value","100");
      for (let i=0; i<3; i++) click("Спореди истовремено");
    }
    click("Повеќе топлина, поголема површина и ветер");
    expect(complete).toHaveBeenCalledTimes(1);
  });

  it("validates saved discoveries and stays playable when device storage is unavailable", () => {
    localStorage.setItem(MATTER_PROGRESS_KEY,JSON.stringify({completed:["melting","bogus","melting",2,"water-cycle"],active:"bogus"}));
    expect(readMatterProgress()).toEqual({completed:["melting","water-cycle"],active:null});
    localStorage.setItem(MATTER_PROGRESS_KEY,"{broken");
    expect(readMatterProgress()).toEqual({completed:[],active:null});
    vi.spyOn(Storage.prototype,"getItem").mockImplementation(() => { throw Error("unavailable"); });
    vi.spyOn(Storage.prototype,"setItem").mockImplementation(() => { throw Error("unavailable"); });
    render(<MemoryRouter><MatterLab /></MemoryRouter>);
    expect(screen.getByText(/Зачувувањето не е достапно/)).toBeVisible();
    click("Отвори ја лабораторијата");
    expect(screen.getByRole("heading",{level:1,name:matterTopics[0].name})).toBeVisible();
  });

  it("resolves its own route, catalog progress, metadata, static page and sitemap entry", async () => {
    render(<MemoryRouter initialEntries={[MATTER_PATH]}><Routes><Route path="/games/:slug/" element={<EducationalGame />} /></Routes></MemoryRouter>);
    expect(await screen.findByRole("button",{name:"Отвори ја лабораторијата"})).toBeVisible();
    const game = educationalGames.find(item => item.id === "matter-lab")!;
    expect(getIndexablePaths()).toContain(MATTER_PATH);
    expect(getStaticPaths()).toContain(MATTER_PATH);
    expect(getPageMetadata(MATTER_PATH).imagePath).toBe(gameSocialImagePath(game));
    expect(readCatalogGameProgress(game)).toEqual({active:false,completed:false});
    localStorage.setItem(MATTER_PROGRESS_KEY,JSON.stringify({completed:["melting"],active:"particles"}));
    expect(readCatalogGameProgress(game)).toEqual({active:true,completed:false});
    localStorage.setItem(MATTER_PROGRESS_KEY,JSON.stringify({completed:matterTopics.map(topic=>topic.id),active:"mini-cycle"}));
    expect(readCatalogGameProgress(game)).toEqual({active:false,completed:true});
  });
});
