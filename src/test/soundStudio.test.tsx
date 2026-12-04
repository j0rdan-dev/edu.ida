import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import SoundActivity from "@/components/games/sound/SoundActivities";
import { useStudioAudio } from "@/components/games/sound/useStudioAudio";
import SoundStudio from "@/pages/SoundStudio";
import EducationalGame from "@/pages/EducationalGame";
import { SOUND_PATH, SOUND_PROGRESS_KEY, readSoundProgress, soundTopics } from "@/data/soundStudio";
import { barrierModels, bottleFrequency, mediumModels, stringFrequency, transmittedLevel, waveformPath } from "@/data/soundModels";
import { educationalGames, gameImagePath, readCatalogGameProgress } from "@/data/educationalGames";
import { getIndexablePaths, getPageMetadata, getStaticPaths } from "@/lib/seo";

beforeEach(()=>{localStorage.clear();vi.spyOn(window,"scrollTo").mockImplementation(()=>{});});
afterEach(()=>{cleanup();vi.restoreAllMocks();vi.unstubAllGlobals();});
const click = (name:string|RegExp)=>fireEvent.click(screen.getByRole("button",{name}));
const silent = {play:vi.fn(),stop:vi.fn()};

describe("sound models",()=>{
  it("raises string pitch by shortening length, and bottle pitch by reducing the air volume when blowing",()=>{
    expect(stringFrequency(30)).toBeGreaterThan(stringFrequency(60));
    expect(stringFrequency(60)).toBeGreaterThan(stringFrequency(90));
    expect(bottleFrequency(80)).toBeGreaterThan(bottleFrequency(20));
    expect(bottleFrequency(100)).toBe(bottleFrequency(80));
    expect(stringFrequency(-100)).toBe(stringFrequency(30));
    expect(stringFrequency(NaN)).toBe(stringFrequency(30));
  });
  it("changes wave frequency and amplitude independently in equal time windows",()=>{
    const ordinates=(cycles:number,amplitude:number)=>[...waveformPath(cycles,amplitude).matchAll(/[ML][\d.]+,([\d.]+)/g)].map(match=>Number(match[1])-70);
    const extent=(points:number[])=>Math.max(...points.map(Math.abs));
    const crossings=(points:number[])=>points.filter((value,i)=>i>0 && value>0 && points[i-1]<=0).length;
    const low=ordinates(2,.4),high=ordinates(6,.4),loud=ordinates(2,.8);
    expect(extent(low)).toBeCloseTo(extent(high),1);
    expect(crossings(high)).toBeGreaterThan(crossings(low));
    expect(crossings(loud)).toBe(crossings(low));
    expect(extent(loud)).toBeGreaterThan(extent(low));
  });
  it("requires a medium and models an opening admitting more sound than a sealed sample",()=>{
    expect(mediumModels.vacuum.travelSteps).toBe(Infinity);
    for(const medium of ["air","water","wood"] as const)expect(Number.isFinite(mediumModels[medium].travelSteps)).toBe(true);
    expect(transmittedLevel("none",false)).toBe(100);
    for(const id of Object.keys(barrierModels).filter(id=>id!=="none") as (keyof typeof barrierModels)[]) {
      expect(transmittedLevel(id,false)).toBeGreaterThan(0);
      expect(transmittedLevel(id,false)).toBeLessThan(transmittedLevel("none",false));
      expect(transmittedLevel(id,true)).toBeGreaterThan(transmittedLevel(id,false));
      expect(transmittedLevel(id,true)).toBeLessThanOrEqual(100);
    }
  });
});

describe("sound studio activities and integration",()=>{
  it("offers all ten stations, requires observations and saves discoveries independently",()=>{
    localStorage.setItem("edu-ida-matter-lab-v1","other-progress");
    const view=render(<MemoryRouter><SoundStudio /></MemoryRouter>);
    const cards=[...view.container.querySelectorAll(".sound-station-card")];
    expect(cards).toHaveLength(10);
    soundTopics.forEach((topic,i)=>expect(cards[i]).toHaveTextContent(topic.name));
    fireEvent.click(cards[2]);
    expect(screen.getByRole("heading",{level:1,name:"Патеката до увото"})).toHaveFocus();
    expect(screen.getByRole("button",{name:"Звучната енергија преку треперење"})).toBeDisabled();
    for(let i=0;i<3;i++)click("Следи ја енергијата");
    click("Сите честички патуваат од звучникот во увото");
    expect(readSoundProgress().completed).toEqual([]);
    click("Звучната енергија преку треперење");
    expect(readSoundProgress().completed).toEqual(["hearing"]);
    expect(localStorage.getItem("edu-ida-matter-lab-v1")).toBe("other-progress");
    click("Следна станица");view.unmount();
    render(<MemoryRouter><SoundStudio /></MemoryRouter>);
    click("Продолжи во студиото");
    expect(screen.getByRole("heading",{level:1,name:"Низ што патува?"})).toBeVisible();
    expect(readSoundProgress().completed).toEqual(["hearing"]);
  },15000);

  it("shows the interrupted string route without claiming sound cannot also travel through air",()=>{
    const complete=vi.fn();
    render(<SoundActivity topic="telephone" onComplete={complete} {...silent} />);
    for(const name of ["Затегнат","Опуштен","Прекинат"]){click(new RegExp(`^${name}`));click("Испрати порака");}
    expect(screen.getByText("Прекинат пат низ конецот.")).toBeVisible();
    expect(screen.getByText(/дел од гласот може да се слуша и преку воздухот/)).toBeVisible();
    click("Преку треперењето на конецот");
    expect(complete).toHaveBeenCalledTimes(1);
  });

  it("requires high/low and loud/quiet combinations independently",()=>{
    const complete=vi.fn();
    render(<SoundActivity topic="loudness" onComplete={complete} {...silent} />);
    click("Испробај ја комбинацијата");click("Висок тон");click("Испробај ја комбинацијата");
    expect(screen.getByRole("button",{name:"Да, висината и гласноста се различни особини"})).toBeDisabled();
    click("Погласно");click("Испробај ја комбинацијата");click("Низок тон");click("Испробај ја комбинацијата");
    click("Не, високо секогаш значи гласно");expect(complete).not.toHaveBeenCalled();
    click("Да, висината и гласноста се различни особини");expect(complete).toHaveBeenCalledTimes(1);
  });

  it("keeps instrument missions playable silently and prevents skipping an incorrect setup",()=>{
    const complete=vi.fn(),play=vi.fn();
    render(<SoundActivity topic="instruments" onComplete={complete} play={play} stop={vi.fn()} />);
    expect(screen.getByRole("button",{name:"Провери ја задачата"})).toBeDisabled();
    click("Испробај го инструментот");click("Провери ја задачата");
    expect(screen.queryByRole("button",{name:"Следен инструмент"})).not.toBeInTheDocument();
    for(const [i,answer] of ["Повеќе вода · 80%","Дебела ластика","Нежен удар"].entries()) {
      click(answer);click("Испробај го инструментот");click("Провери ја задачата");if(i<2)click("Следен инструмент");
    }
    expect(complete).toHaveBeenCalledTimes(1);
  });

  it("validates saved data and works with blocked storage and unavailable audio",async()=>{
    localStorage.setItem(SOUND_PROGRESS_KEY,JSON.stringify({completed:["hearing","hearing","bogus",1,"pitch"],active:"bogus"}));
    expect(readSoundProgress()).toEqual({completed:["hearing","pitch"],active:null});
    localStorage.setItem(SOUND_PROGRESS_KEY,"{broken");expect(readSoundProgress()).toEqual({completed:[],active:null});
    vi.spyOn(Storage.prototype,"getItem").mockImplementation(()=>{throw Error("blocked");});
    vi.spyOn(Storage.prototype,"setItem").mockImplementation(()=>{throw Error("blocked");});
    vi.stubGlobal("AudioContext",undefined);
    render(<MemoryRouter><SoundStudio /></MemoryRouter>);
    expect(screen.getByText(/Зачувувањето не е достапно/)).toBeVisible();
    await act(async()=>click("Вклучи звук"));
    expect(screen.getByText(/Звукот не е достапен/)).toBeVisible();
    click("Отвори го студиото");click("Создај треперење");
    expect(screen.getByText("Затегнатата мембрана трепери.")).toBeVisible();
  });

  it("resolves direct routes, catalog progress, metadata, the static page and sitemap",async()=>{
    render(<MemoryRouter initialEntries={[SOUND_PATH]}><Routes><Route path="/games/:slug/" element={<EducationalGame />} /></Routes></MemoryRouter>);
    expect(await screen.findByRole("button",{name:"Отвори го студиото"})).toBeVisible();
    const game=educationalGames.find(item=>item.id==="sound-studio")!;
    expect(getStaticPaths()).toContain(SOUND_PATH);expect(getIndexablePaths()).toContain(SOUND_PATH);
    expect(getPageMetadata(SOUND_PATH).imagePath).toBe(gameImagePath(game));
    expect(readCatalogGameProgress(game)).toEqual({active:false,completed:false});
    localStorage.setItem(SOUND_PROGRESS_KEY,JSON.stringify({active:"hearing",completed:["hearing"]}));
    expect(readCatalogGameProgress(game)).toEqual({active:true,completed:false});
    localStorage.setItem(SOUND_PROGRESS_KEY,JSON.stringify({active:"instruments",completed:soundTopics.map(topic=>topic.id)}));
    expect(readCatalogGameProgress(game)).toEqual({active:false,completed:true});
  });
});

describe("optional audio lifecycle",()=>{
  function mockAudio(resume=vi.fn().mockResolvedValue(undefined)) {
    const oscillators:{frequency:{value:number};stop:ReturnType<typeof vi.fn>;disconnect:ReturnType<typeof vi.fn>;onended:(()=>void)|null}[]=[];
    const gains:{gain:{setValueAtTime:ReturnType<typeof vi.fn>;linearRampToValueAtTime:ReturnType<typeof vi.fn>};disconnect:ReturnType<typeof vi.fn>}[]=[];
    const context={state:"running",currentTime:0,destination:{},resume,close:vi.fn().mockResolvedValue(undefined),
      createOscillator:vi.fn(()=>{const oscillator={frequency:{value:0},type:"",connect:vi.fn(),start:vi.fn(),stop:vi.fn(),disconnect:vi.fn(),onended:null};oscillators.push(oscillator);return oscillator;}),
      createGain:vi.fn(()=>{const gain={gain:{setValueAtTime:vi.fn(),linearRampToValueAtTime:vi.fn()},connect:vi.fn(),disconnect:vi.fn()};gains.push(gain);return gain;}),
    };
    const factory=vi.fn(function(){return context;});vi.stubGlobal("AudioContext",factory);
    return {context,factory,oscillators,gains};
  }
  it("creates audio only on opt-in, bounds tones, stops previous sources and closes on unmount",async()=>{
    const mock=mockAudio();const view=renderHook(useStudioAudio);
    act(()=>view.result.current.play());expect(mock.factory).not.toHaveBeenCalled();
    await act(async()=>view.result.current.toggle());expect(mock.factory).toHaveBeenCalledTimes(1);
    act(()=>view.result.current.play(-100,100));
    expect(mock.oscillators[0].frequency.value).toBe(110);
    expect(mock.gains[0].gain.linearRampToValueAtTime).toHaveBeenCalledWith(.045,.025);
    act(()=>view.result.current.play(10000,.2));
    expect(mock.oscillators[0].stop).toHaveBeenCalledWith();
    expect(mock.oscillators[0].disconnect).toHaveBeenCalled();
    expect(mock.oscillators[1].frequency.value).toBe(880);
    await act(async()=>view.result.current.toggle());
    expect(view.result.current.enabled).toBe(false);
    expect(mock.oscillators[1].stop).toHaveBeenCalledWith();
    view.unmount();expect(mock.context.close).toHaveBeenCalledTimes(1);
    expect(mock.factory).toHaveBeenCalledTimes(1);
  });
  it("does not enable audio when an outstanding resume resolves after navigation away",async()=>{
    let resolveResume:()=>void;
    const pending=new Promise<void>(resolve=>{resolveResume=resolve;});
    const mock=mockAudio(vi.fn().mockReturnValue(pending));
    const view=renderHook(useStudioAudio);
    let operation:Promise<void>;
    act(()=>{operation=view.result.current.toggle();});
    view.unmount();
    await act(async()=>{resolveResume!();await operation;});
    expect(mock.context.close).toHaveBeenCalledTimes(1);
    expect(mock.context.createOscillator).not.toHaveBeenCalled();
  });
});
