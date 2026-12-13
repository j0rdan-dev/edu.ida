import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import SparkWorkshop from "@/pages/SparkWorkshop";
import SparkActivity from "@/components/games/spark/SparkActivities";
import EducationalGame from "@/pages/EducationalGame";
import { SPARK_PATH, SPARK_PROGRESS_KEY, readSparkProgress, sparkTopics } from "@/data/sparkWorkshop";
import { circuitStatus, magneticTrial, magnetInteraction, seriesCircuit } from "@/data/sparkModels";
import { educationalGames, readCatalogGameProgress } from "@/data/educationalGames";
import { gameSocialImagePath } from "@/lib/socialImages";
import { getIndexablePaths, getPageMetadata, getStaticPaths } from "@/lib/seo";

beforeEach(()=>{localStorage.clear();vi.spyOn(window,"scrollTo").mockImplementation(()=>{});});
afterEach(()=>{cleanup();vi.restoreAllMocks();});
const click=(name:string|RegExp)=>fireEvent.click(screen.getByRole("button",{name}));
const effects={onBuzz:vi.fn(),stopAudio:vi.fn()};

describe("electricity and magnetism models",()=>{
  it("requires both bulb contacts and both battery poles, accepts reversed bulb connections and detects bypasses",()=>{
    expect(circuitStatus([])).toBe("open");
    expect(circuitStatus([["positive","tip"]])).toBe("open");
    expect(circuitStatus([["positive","tip"],["negative","shell"]])).toBe("closed");
    expect(circuitStatus([["positive","shell"],["negative","tip"]])).toBe("closed");
    expect(circuitStatus([["tip","shell"]])).toBe("open");
    expect(circuitStatus([["positive","negative"]])).toBe("short");
    expect(circuitStatus([["positive","tip"],["negative","shell"],["tip","shell"]])).toBe("short");
    expect(circuitStatus([["positive","tip"],["negative","tip"]])).toBe("short");
  });
  it("models equal series bulbs, consistent cell voltage, and no powered output for an open path or flat source",()=>{
    for(let bulbs=1;bulbs<=3;bulbs++){
      expect(seriesCircuit(3,bulbs).brightness).toBeGreaterThan(seriesCircuit(1,bulbs).brightness);
      expect(seriesCircuit(3,bulbs,false).brightness).toBe(0);
      expect(seriesCircuit(3,bulbs,true,false).powered).toBe(false);
    }
    expect(seriesCircuit(3,1).brightness).toBeGreaterThan(seriesCircuit(3,3).brightness);
    expect(seriesCircuit(1,1).brightness).toBeCloseTo(seriesCircuit(3,3).brightness);
    expect(seriesCircuit(3,1).voltage).toBe(4.5);
    expect(seriesCircuit(100,-1)).toMatchObject({cells:3,bulbs:1});
  });
  it("attracts unlike poles, repels like poles, and weakens magnetic action with distance",()=>{
    expect(magnetInteraction("N","S")).toBe("attract");expect(magnetInteraction("S","N")).toBe("attract");
    expect(magnetInteraction("N","N")).toBe("repel");expect(magnetInteraction("S","S")).toBe("repel");
    expect(magneticTrial(1,20,"paper").moves).toBe(true);
    expect(magneticTrial(1,100,"air").moves).toBe(false);
    expect(magneticTrial(1,100,"air").effect).toBeGreaterThan(0);
    expect(magneticTrial(2,80,"air").effect).toBeGreaterThan(magneticTrial(1,80,"air").effect);
    expect(magneticTrial(2,20,"steel").effect).toBeGreaterThan(0);
    for(const barrier of ["air","paper","cloth","glass","steel"] as const)expect(magneticTrial(1,20,barrier).effect).toBeGreaterThan(magneticTrial(1,100,barrier).effect);
  });
});

describe("spark workshop",()=>{
  it("offers all 12 textbook stations and independently saves a correctly wired circuit",()=>{
    localStorage.setItem("edu-ida-sound-studio-v1","existing-sound-progress");
    const view=render(<MemoryRouter><SparkWorkshop /></MemoryRouter>);
    const cards=[...view.container.querySelectorAll(".spark-station-card")];
    expect(cards).toHaveLength(12);sparkTopics.forEach((topic,i)=>expect(cards[i]).toHaveTextContent(topic.name));
    fireEvent.click(cards[1]);
    expect(screen.getByRole("heading",{level:1,name:"Патеката што свети"})).toHaveFocus();
    expect(screen.getByRole("button",{name:"Двата контакта се поврзани со двата пола во затворена патека"})).toBeDisabled();
    fireEvent.click(screen.getByRole("button",{name:"На сликата: Батерија +"}));fireEvent.click(screen.getByRole("button",{name:"На сликата: Батерија −"}));
    expect(screen.getByText(/Оваа врска ги спојува половите без пат низ потрошувач/)).toBeVisible();
    fireEvent.click(screen.getByRole("button",{name:"На сликата: Батерија +"}));fireEvent.click(screen.getByRole("button",{name:"На сликата: Долен контакт"}));
    expect(view.container.querySelector(".spark-state-readout")).not.toHaveClass("is-on");
    fireEvent.click(screen.getByRole("button",{name:"На сликата: Батерија −"}));fireEvent.click(screen.getByRole("button",{name:"На сликата: Страничен контакт"}));
    expect(view.container.querySelector(".spark-state-readout")).toHaveClass("is-on");
    click("Доволно е батеријата да биде блиску");expect(readSparkProgress().completed).toEqual([]);
    click("Двата контакта се поврзани со двата пола во затворена патека");
    expect(readSparkProgress().completed).toEqual(["builder"]);
    expect(localStorage.getItem("edu-ida-sound-studio-v1")).toBe("existing-sound-progress");
    click("Следна станица");view.unmount();
    render(<MemoryRouter><SparkWorkshop /></MemoryRouter>);click("Продолжи низ градот");
    expect(screen.getByRole("heading",{level:1,name:"Еден клик, голема промена"})).toBeVisible();
  },15000);

  it("stops current throughout an open circuit and distinguishes a closed path from an exhausted battery",()=>{
    const view=render(<SparkActivity topic="switch" onComplete={vi.fn()} {...effects} />);
    expect(view.container.querySelector(".spark-flow")).not.toBeInTheDocument();
    fireEvent.click(screen.getByRole("switch",{name:"Отворен прекинувач"}));
    expect(view.container.querySelector(".spark-circuit")).toHaveClass("is-powered");
    fireEvent.click(screen.getByRole("switch",{name:"Батерија со енергија"}));
    expect(view.container.querySelector(".spark-flow")).not.toBeInTheDocument();
    expect(screen.getByText(/Полнежите не исчезнале/)).toBeVisible();
  });

  it("retains both poles on every virtual piece after division",()=>{
    const complete=vi.fn(),view=render(<SparkActivity topic="pieces" onComplete={complete} {...effects} />);
    click("Подели го магнетот во моделот");click("Подели го магнетот во моделот");
    const labels=[...view.container.querySelectorAll(".spark-diagram svg text")].map(node=>node.textContent);
    expect(labels.filter(label=>label==="N")).toHaveLength(4);expect(labels.filter(label=>label==="S")).toHaveLength(4);
    click("Едно парче само N, а другото само S");expect(complete).not.toHaveBeenCalled();
    click("Два помали магнета, секој со N и S");expect(complete).toHaveBeenCalledTimes(1);
  });

  it("keeps the compass needle independent from case rotation, deflects it nearby and restores it afterwards",()=>{
    const view=render(<SparkActivity topic="compass" onComplete={vi.fn()} {...effects} />);
    click("Куќиште 90°");
    expect(view.container.querySelector(".spark-compass-needle")).toHaveStyle({transform:"rotate(0deg)"});
    fireEvent.click(screen.getByRole("switch",{name:"Приближи друг магнет"}));
    expect(view.container.querySelector(".spark-compass-needle")).toHaveStyle({transform:"rotate(90deg)"});
    fireEvent.click(screen.getByRole("switch",{name:"Отстрани го блискиот магнет"}));
    expect(view.container.querySelector(".spark-compass-needle")).toHaveStyle({transform:"rotate(0deg)"});
    expect(screen.getByText(/приближно кон географскиот север/)).toBeVisible();
  });

  it("keeps unsafe choices from advancing safety scenarios",()=>{
    const complete=vi.fn();render(<SparkActivity topic="safety" onComplete={complete} {...effects} />);
    click(/Ја поправ/);expect(screen.queryByRole("button",{name:"Следна ситуација"})).not.toBeInTheDocument();
    const safe=["Не ја допираш и му кажуваш на возрасен","Не ракуваш со уредот со мокри раце","Не ставаш предмети во штекер","Не го допираш и повикуваш возрасен","Возрасен прво го исклучува од напојување"];
    for(const [i,answer] of safe.entries()){click(answer);if(i<4)click("Следна ситуација");}
    expect(complete).toHaveBeenCalledTimes(1);
  });

  it("validates device progress and remains playable with unavailable storage",()=>{
    localStorage.setItem(SPARK_PROGRESS_KEY,JSON.stringify({completed:["builder","builder",7,"bogus","poles"],active:"bogus"}));
    expect(readSparkProgress()).toEqual({completed:["builder","poles"],active:null});
    localStorage.setItem(SPARK_PROGRESS_KEY,"{broken");expect(readSparkProgress()).toEqual({completed:[],active:null});
    vi.spyOn(Storage.prototype,"getItem").mockImplementation(()=>{throw Error("blocked");});vi.spyOn(Storage.prototype,"setItem").mockImplementation(()=>{throw Error("blocked");});
    render(<MemoryRouter><SparkWorkshop /></MemoryRouter>);
    expect(screen.getByText(/Зачувувањето не е достапно/)).toBeVisible();click("Влези во работилницата");
    expect(screen.getByRole("heading",{level:1,name:"Запознај го тимот"})).toBeVisible();
  });

  it("resolves its direct route and participates in the catalog, SEO, static pages and sitemap",async()=>{
    render(<MemoryRouter initialEntries={[SPARK_PATH]}><Routes><Route path="/games/:slug/" element={<EducationalGame />} /></Routes></MemoryRouter>);
    expect(await screen.findByRole("button",{name:"Влези во работилницата"})).toBeVisible();
    const game=educationalGames.find(item=>item.id==="spark-workshop")!;
    expect(getIndexablePaths()).toContain(SPARK_PATH);expect(getStaticPaths()).toContain(SPARK_PATH);expect(getPageMetadata(SPARK_PATH).imagePath).toBe(gameSocialImagePath(game));
    expect(readCatalogGameProgress(game)).toEqual({active:false,completed:false});
    localStorage.setItem(SPARK_PROGRESS_KEY,JSON.stringify({active:"poles",completed:["builder"]}));expect(readCatalogGameProgress(game)).toEqual({active:true,completed:false});
    localStorage.setItem(SPARK_PROGRESS_KEY,JSON.stringify({active:"compass",completed:sparkTopics.map(topic=>topic.id)}));expect(readCatalogGameProgress(game)).toEqual({active:false,completed:true});
  });
});
