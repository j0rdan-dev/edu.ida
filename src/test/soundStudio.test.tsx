import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { act, cleanup, fireEvent, render, renderHook, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import SoundActivity from "@/components/games/sound/SoundActivities";
import { useStudioAudio } from "@/components/games/sound/useStudioAudio";
import { renderSoundCue, type SoundTimbre } from "@/components/games/sound/soundAudio";
import SoundStudio from "@/pages/SoundStudio";
import EducationalGame from "@/pages/EducationalGame";
import { SOUND_PATH, SOUND_PROGRESS_KEY, readSoundProgress, soundTopics } from "@/data/soundStudio";
import { barrierModels, bottleFrequency, mediumModels, stringFrequency, transmittedLevel, waveformPath } from "@/data/soundModels";
import { educationalGames, readCatalogGameProgress } from "@/data/educationalGames";
import { gameSocialImagePath } from "@/lib/socialImages";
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
    click("Отвори го студиото");click("Создај треперење");
    expect(screen.getByText(/Звучниот пример не може да се пушти/)).toBeVisible();
    expect(screen.getByText("Затегнатата мембрана трепери.")).toBeVisible();
  });

  it("resolves direct routes, catalog progress, metadata, the static page and sitemap",async()=>{
    render(<MemoryRouter initialEntries={[SOUND_PATH]}><Routes><Route path="/games/:slug/" element={<EducationalGame />} /></Routes></MemoryRouter>);
    expect(await screen.findByRole("button",{name:"Отвори го студиото"})).toBeVisible();
    const game=educationalGames.find(item=>item.id==="sound-studio")!;
    expect(getStaticPaths()).toContain(SOUND_PATH);expect(getIndexablePaths()).toContain(SOUND_PATH);
    expect(getPageMetadata(SOUND_PATH).imagePath).toBe(gameSocialImagePath(game));
    expect(readCatalogGameProgress(game)).toEqual({active:false,completed:false});
    localStorage.setItem(SOUND_PROGRESS_KEY,JSON.stringify({active:"hearing",completed:["hearing"]}));
    expect(readCatalogGameProgress(game)).toEqual({active:true,completed:false});
    localStorage.setItem(SOUND_PROGRESS_KEY,JSON.stringify({active:"instruments",completed:soundTopics.map(topic=>topic.id)}));
    expect(readCatalogGameProgress(game)).toEqual({active:false,completed:true});
  });
});

describe("exercise sounds",()=>{
  const rms=(samples:Float32Array)=>Math.sqrt(samples.reduce((sum,value)=>sum+value*value,0)/samples.length);
  const strength=(samples:Float32Array,frequency:number,rate=22050)=>{
    let real=0,imaginary=0;
    for(let i=0;i<samples.length;i++){const phase=2*Math.PI*frequency*i/rate;real+=samples[i]*Math.cos(phase);imaginary+=samples[i]*Math.sin(phase);}
    return Math.hypot(real,imaginary)/samples.length;
  };
  it("renders distinct instruments and environments as finite, bounded local samples",()=>{
    const timbres:SoundTimbre[]=["tone","speaker","drum","guitar","ruler","tuning-fork","bottle","rubber-band","message","room","conversation","mower","music"];
    for(const timbre of timbres){
      const cue=renderSoundCue({timbre},22050);
      expect(cue.duration).toBeGreaterThan(.5);
      expect(cue.duration).toBeLessThanOrEqual(2);
      expect(rms(cue.samples)).toBeGreaterThan(0);
      expect(cue.samples.every(value=>Number.isFinite(value) && Math.abs(value)<=.9)).toBe(true);
    }
    expect(rms(renderSoundCue({timbre:"room"},22050).samples)).toBeLessThan(rms(renderSoundCue({timbre:"mower"},22050).samples)/10);
    const tone=renderSoundCue({timbre:"tone",frequency:330},22050).samples;
    const guitar=renderSoundCue({timbre:"guitar",frequency:330},22050).samples;
    expect(strength(guitar,660)).toBeGreaterThan(strength(tone,660)*10);
  });
  it("changes audible pitch independently from loudness",()=>{
    const low=renderSoundCue({timbre:"tone",frequency:220,amplitude:.2},22050);
    const high=renderSoundCue({timbre:"tone",frequency:660,amplitude:.2},22050);
    const loud=renderSoundCue({timbre:"tone",frequency:220,amplitude:.8},22050);
    expect(strength(low.samples,220)).toBeGreaterThan(strength(low.samples,660)*20);
    expect(strength(high.samples,660)).toBeGreaterThan(strength(high.samples,220)*20);
    expect(rms(low.samples)).toBeCloseTo(rms(high.samples),3);
    expect(loud.samples).toEqual(low.samples);
    expect(loud.amplitude/low.amplitude).toBe(4);
  });
  it("plays the identical reference signal before an attenuated copy, and supports complete silence",()=>{
    const original=renderSoundCue({timbre:"message"},22050);
    const comparison=renderSoundCue({timbre:"message",compare:true,transmission:.4},22050);
    const gap=Math.round(22050*.3),offset=original.samples.length+gap;
    expect(comparison.samples.slice(0,original.samples.length)).toEqual(original.samples);
    expect(rms(comparison.samples.slice(original.samples.length,offset))).toBe(0);
    const received=comparison.samples.slice(offset);
    expect(rms(received)/rms(original.samples)).toBeCloseTo(.4,6);
    for(let i=0;i<received.length;i+=100)expect(received[i]).toBeCloseTo(original.samples[i]*.4,7);
    expect(rms(renderSoundCue({timbre:"message",transmission:0},22050).samples)).toBe(0);
  });
  it("connects source and environmental choices to their appropriate cues",()=>{
    const play=vi.fn();
    const view=render(<SoundActivity topic="vibrations" onComplete={vi.fn()} play={play} stop={vi.fn()} />);
    click("Создај треперење");expect(play).toHaveBeenLastCalledWith(expect.objectContaining({timbre:"drum",loop:true}));
    click("Запри го треперењето");click("Гитара");click("Создај треперење");
    expect(play).toHaveBeenLastCalledWith(expect.objectContaining({timbre:"guitar",loop:true}));
    view.unmount();
    render(<SoundActivity topic="noise-map" onComplete={vi.fn()} play={play} stop={vi.fn()} />);
    click("Косилка");expect(play).toHaveBeenLastCalledWith(expect.objectContaining({timbre:"mower"}));
    click("Концерт");expect(play).toHaveBeenLastCalledWith(expect.objectContaining({timbre:"music"}));
  });
});

describe("exercise audio lifecycle",()=>{
  function mockAudio(state="running",resume=vi.fn().mockResolvedValue(undefined)) {
    const sources:{loop:boolean;start:ReturnType<typeof vi.fn>;stop:ReturnType<typeof vi.fn>;disconnect:ReturnType<typeof vi.fn>;onended:(()=>void)|null}[]=[];
    const buffers:Float32Array[]=[];
    const gains:{gain:{value:number;setValueAtTime:ReturnType<typeof vi.fn>;linearRampToValueAtTime:ReturnType<typeof vi.fn>;cancelScheduledValues:ReturnType<typeof vi.fn>};disconnect:ReturnType<typeof vi.fn>}[]=[];
    const context={state,sampleRate:22050,currentTime:0,destination:{},resume,close:vi.fn().mockResolvedValue(undefined),
      createBuffer:vi.fn((_channels:number,length:number)=>{const samples=new Float32Array(length);buffers.push(samples);return {getChannelData:()=>samples};}),
      createBufferSource:vi.fn(()=>{const source={loop:false,buffer:null,connect:vi.fn(),start:vi.fn(),stop:vi.fn(),disconnect:vi.fn(),onended:null};sources.push(source);return source;}),
      createGain:vi.fn(()=>{const gain={gain:{value:.1,setValueAtTime:vi.fn(),linearRampToValueAtTime:vi.fn(),cancelScheduledValues:vi.fn()},connect:vi.fn(),disconnect:vi.fn()};gains.push(gain);return gain;}),
    };
    const factory=vi.fn(function(){return context;});vi.stubGlobal("AudioContext",factory);
    return {context,factory,sources,gains,buffers};
  }
  it("starts on an exercise gesture, fades replaced sources, respects mute and closes on unmount",()=>{
    const mock=mockAudio(),view=renderHook(useStudioAudio);
    expect(mock.factory).not.toHaveBeenCalled();expect(view.result.current.enabled).toBe(true);
    act(()=>view.result.current.play({timbre:"drum",amplitude:100,loop:true}));
    expect(mock.factory).toHaveBeenCalledTimes(1);expect(mock.sources[0].loop).toBe(true);
    expect(mock.buffers[0].some(value=>value!==0)).toBe(true);
    expect(mock.gains[0].gain.linearRampToValueAtTime).toHaveBeenCalledWith(.16,.015);
    act(()=>view.result.current.play({timbre:"bottle"}));
    expect(mock.sources[0].stop).toHaveBeenCalledWith(.03);
    expect(mock.sources[0].disconnect).not.toHaveBeenCalled();
    act(()=>mock.sources[0].onended?.());expect(mock.sources[0].disconnect).toHaveBeenCalled();
    act(()=>view.result.current.toggle());expect(view.result.current.enabled).toBe(false);
    act(()=>view.result.current.play({timbre:"guitar"}));expect(mock.sources).toHaveLength(2);
    act(()=>view.result.current.toggle());expect(mock.sources).toHaveLength(2);
    act(()=>view.result.current.play({timbre:"guitar"}));expect(mock.sources).toHaveLength(3);
    view.unmount();expect(mock.context.close).toHaveBeenCalledTimes(1);
    expect(mock.sources[2].disconnect).toHaveBeenCalled();expect(mock.factory).toHaveBeenCalledTimes(1);
  });
  it.each(["stop","mute","unmount"])("cancels pending playback on %s",async(action)=>{
    let resolveResume:()=>void;
    const pending=new Promise<void>(resolve=>{resolveResume=resolve;});
    const mock=mockAudio("suspended",vi.fn().mockReturnValue(pending));
    const view=renderHook(useStudioAudio);
    act(()=>view.result.current.play({timbre:"guitar"}));
    if(action==="unmount")view.unmount();else act(()=>action==="mute" ? view.result.current.toggle() : view.result.current.stop());
    await act(async()=>{resolveResume!();await pending;});
    expect(mock.context.createBufferSource).not.toHaveBeenCalled();
    if(action==="unmount")expect(mock.context.close).toHaveBeenCalledTimes(1);
  });
  it("plays only the latest request when rapid clicks share a pending context resume",async()=>{
    let resolveResume:()=>void;
    const pending=new Promise<void>(resolve=>{resolveResume=resolve;});
    const mock=mockAudio("suspended",vi.fn().mockReturnValue(pending)),view=renderHook(useStudioAudio);
    act(()=>{view.result.current.play({timbre:"drum"});view.result.current.play({timbre:"bottle"});});
    await act(async()=>{resolveResume!();await pending;});
    expect(mock.factory).toHaveBeenCalledTimes(1);expect(mock.sources).toHaveLength(1);
    expect(mock.buffers[0].length).toBe(renderSoundCue({timbre:"bottle"},22050).samples.length);
  });
});
