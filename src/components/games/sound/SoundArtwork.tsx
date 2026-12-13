import { useId } from "react";
import { AudioLines, Ear, FlaskConical, Guitar, MapPin, Music2, Radio, Route, Shield, Volume2, Waves } from "lucide-react";
import type { SoundIconName } from "@/data/soundStudio";
import { waveformPath, type SoundBarrier, type SoundMedium } from "@/data/soundModels";

export function SoundIcon({name}:{name:SoundIconName}) {
  const Icon = {source:Radio,experiment:FlaskConical,ear:Ear,route:Route,phone:Waves,shield:Shield,meter:MapPin,pitch:Guitar,volume:Volume2,music:Music2}[name];
  return <Icon aria-hidden="true" />;
}

export function WavePlot({cycles=3,amplitude=.6,label="Модел на треперење"}:{cycles?:number;amplitude?:number;label?:string}) {
  return <svg viewBox="0 0 500 140" className="sound-wave-plot" role="img" aria-label={label}>
    {[35,70,105].map(y=><path key={y} d={`M0 ${y}h500`} stroke="currentColor" opacity=".12" />)}
    {[0,100,200,300,400,500].map(x=><path key={x} d={`M${x} 0v140`} stroke="currentColor" opacity=".08" />)}
    <path d="M0 70h500" stroke="currentColor" opacity=".3" strokeDasharray="4 5" />
    <path d={waveformPath(cycles,amplitude)} fill="none" stroke="currentColor" strokeWidth="3.5" strokeLinecap="round" />
  </svg>;
}

function EarSymbol({x=525,y=150}:{x?:number;y?:number}) {
  return <g transform={`translate(${x} ${y})`}><path d="M-10 40q-22-16-17-52 5-29 28-29 29 2 29 28-1 19-19 29-11 5-10 22-1 20-11 2" fill="hsl(23 90% 84%)" stroke="hsl(12 48% 46%)" strokeWidth="3" /><path d="M-9 6q-14-25 5-30 17 1 11 15-13 4-12 18" fill="none" stroke="hsl(12 48% 46%)" strokeWidth="3" strokeLinecap="round" /></g>;
}

export function SourceScene({source,active}:{source:string;active:boolean}) {
  return <svg viewBox="0 0 600 290" className={`sound-scene${active ? " is-playing" : ""}`} role="img" aria-label={`${source === "drum" ? "Тапан со мембрана" : source === "string" ? "Гитара со жица" : "Звучник со мембрана"}${active ? " трепери и создава звук" : " мирува"}`}>
    <ellipse cx="115" cy="246" rx="81" ry="10" fill="hsl(210 25% 24% / .1)" />
    {source === "drum" ? <><path d="M44 142v75q70 35 142 0v-75" fill="hsl(16 82% 68%)" stroke="hsl(211 30% 26%)" strokeWidth="3" /><path d="m55 155 25 69 30-61 29 61 33-69" fill="none" stroke="hsl(34 83% 88%)" strokeWidth="4" /><ellipse className="sound-membrane" cx="115" cy="142" rx="71" ry="23" fill="hsl(37 67% 91%)" stroke="hsl(211 30% 26%)" strokeWidth="3" /><path d="m83 99-35-52m87 54 42-57" stroke="hsl(27 39% 46%)" strokeWidth="9" strokeLinecap="round" /></> : source === "string" ? <><path d="M84 217q-49 20-46-32-2-35 36-35 15-5 16-27 1-29 25-28 35 2 30 33-4 29 22 40 40 38 3 58-35 14-54-6Z" fill="hsl(31 72% 67%)" stroke="hsl(27 42% 36%)" strokeWidth="3" /><path d="m100 157 37-103 19 6-38 106" fill="hsl(27 42% 41%)" /><circle cx="101" cy="179" r="17" fill="hsl(211 30% 26%)" /><path className="sound-string" d="M82 213 147 58" stroke="hsl(37 67% 95%)" strokeWidth="3" /></> : <><rect x="47" y="58" width="139" height="183" rx="17" fill="hsl(211 30% 26%)" /><circle cx="116" cy="96" r="19" fill="hsl(211 20% 43%)" /><circle className="sound-cone" cx="116" cy="177" r="48" fill="hsl(174 55% 70%)" stroke="hsl(175 32% 42%)" strokeWidth="4" /><circle cx="116" cy="177" r="16" fill="hsl(211 30% 26%)" /></>}
    {active && [0,1,2].map(i=><path key={i} className="sound-radiation" style={{animationDelay:`${i*.25}s`}} d={`M${218+i*36} ${103-i*12}q${28+i*4} ${48+i*12} 0 ${96+i*24}`} fill="none" stroke="hsl(175 52% 39%)" strokeWidth="4" strokeLinecap="round" />)}
    <EarSymbol />
    <path d="M204 249h280" stroke="hsl(211 20% 70%)" strokeDasharray="5 7" />
  </svg>;
}

export function ExperimentScene({kind,active}:{kind:string;active:boolean}) {
  return <svg viewBox="0 0 600 290" className={`sound-scene${active ? " is-playing" : ""}`} role="img" aria-label={kind === "rice" ? "Зрнца ориз отскокнуваат од мембраната што трепери" : kind === "ruler" ? "Слободниот крај на линијарот трепери горе-долу" : "Звучна виљушка што трепери ја разбранува водата"}>
    {kind === "rice" ? <>
      <path d="M172 167v78q126 35 254 0v-78" fill="hsl(16 82% 68%)" stroke="hsl(211 30% 26%)" strokeWidth="3" />
      <ellipse className="sound-membrane" cx="300" cy="167" rx="127" ry="30" fill="hsl(39 68% 92%)" stroke="hsl(211 30% 26%)" strokeWidth="3" />
      {Array.from({length:14},(_,i)=><ellipse key={i} className="sound-rice" style={{animationDelay:`${-i*.13}s`}} cx={208+(i*37)%185} cy={153+(i*7)%25} rx="6" ry="2.5" transform={`rotate(${i*23} ${208+(i*37)%185} ${153+(i*7)%25})`} fill="hsl(35 53% 52%)" />)}
      <path d="m193 109-50-55" stroke="hsl(27 39% 46%)" strokeWidth="9" strokeLinecap="round" />
    </> : kind === "ruler" ? <>
      <path d="M55 172h250v26H55Z" fill="hsl(28 41% 55%)" /><path d="M78 199v57m204-57v57" stroke="hsl(28 41% 38%)" strokeWidth="13" />
      <rect x="180" y="153" width="125" height="17" fill="hsl(43 89% 73%)" stroke="hsl(33 54% 46%)" strokeWidth="2" />
      {Array.from({length:8},(_,i)=><path key={i} d={`M${193+i*15} 155v${i%2 ? 5 : 10}`} stroke="hsl(33 54% 36%)" />)}
      <g className="sound-ruler"><rect x="305" y="153" width="191" height="17" rx="2" fill="hsl(43 89% 73%)" stroke="hsl(33 54% 46%)" strokeWidth="2" />{Array.from({length:12},(_,i)=><path key={i} d={`M${313+i*15} 155v${i%2 ? 5 : 10}`} stroke="hsl(33 54% 36%)" />)}</g>
      <path d="M211 153v-38q10-20 21 0l8 37" fill="hsl(23 90% 84%)" stroke="hsl(12 48% 46%)" strokeWidth="3" /><path d="m514 129 0 65m-7-57 7-8 7 8m-14 49 7 8 7-8" fill="none" stroke="hsl(175 52% 39%)" strokeWidth="3" />
    </> : <>
      <path d="M151 167v71q149 42 298 0v-71" fill="hsl(197 75% 85% / .6)" stroke="hsl(211 30% 36%)" strokeWidth="3" /><ellipse cx="300" cy="168" rx="149" ry="33" fill="hsl(193 71% 76% / .5)" stroke="hsl(211 30% 36%)" strokeWidth="3" />
      <g className="sound-fork" fill="none" stroke="hsl(211 18% 49%)" strokeWidth="13" strokeLinecap="round"><path d="M300 42v55m-25 93v-69q0-25 25-25t25 25v69" /></g>
      {active && [0,1,2].map(i=><ellipse key={i} className="sound-water-ripple" style={{animationDelay:`${-i*.3}s`}} cx="300" cy="179" rx={38+i*34} ry={8+i*7} fill="none" stroke="hsl(185 68% 39%)" strokeWidth="2" />)}
    </>}
  </svg>;
}

export function EarScene({step}:{step:number}) {
  return <svg viewBox="0 0 600 300" className={`sound-scene${step >= 1 ? " is-playing" : ""}`} role="img" aria-label="Пат на звукот: извор, честички на воздухот, ушно тапанче, внатрешно уво и нервен сигнал до мозокот">
    <rect x="18" y="110" width="57" height="98" rx="10" fill="hsl(211 30% 26%)" /><circle cx="46" cy="165" r="19" fill="hsl(174 55% 70%)" />
    {Array.from({length:24},(_,i)=><g key={i} transform={`translate(${99+(i%8)*20} ${124+Math.floor(i/8)*24})`}><circle className={step >= 1 ? "sound-air-particle" : ""} style={{animationDelay:`${-(i%8)*.09}s`}} r="4" fill="hsl(175 52% 39%)" /><circle r="7" fill="none" stroke="hsl(175 52% 39% / .15)" /></g>)}
    <path d="M286 211q-37-12-33-67 1-50 33-54 42-6 45 35-1 24-26 39-15 13-12 31-1 29-7 16" fill="hsl(23 90% 84%)" stroke="hsl(12 48% 46%)" strokeWidth="3" />
    <path d="M275 141q12-19 25-4l-9 26h54" fill="none" stroke="hsl(12 48% 46%)" strokeWidth="11" strokeLinecap="round" />
    <path className={step >= 2 ? "sound-eardrum" : ""} d="m345 144-5 38" stroke="hsl(16 78% 59%)" strokeWidth="6" />
    <path d="m348 157 16-5 10 9 9-9" fill="none" stroke="hsl(32 45% 54%)" strokeWidth="5" />
    <path d="M384 159c-8-32 41-37 44-8 3 27-38 31-40 9-1-19 27-21 28-4 1 11-15 12-15 3" fill="none" stroke="hsl(16 78% 59%)" strokeWidth="5" />
    <path d="M421 151q26-42 55-17" fill="none" stroke={step >= 3 ? "hsl(270 46% 56%)" : "hsl(211 15% 75%)"} strokeWidth="5" strokeDasharray={step >= 3 ? "7 5" : undefined} className={step >= 3 ? "sound-signal" : ""} />
    <path d="M481 92q-9-24 12-29 14-26 33-10 22-12 32 11 26 3 20 26 19 22-2 41 0 29-24 25-20 18-37-1-27 8-29-15-23-16-5-48" fill={step >= 3 ? "hsl(270 54% 86%)" : "hsl(211 22% 90%)"} stroke="hsl(270 30% 52%)" strokeWidth="3" /><path d="M517 62v81m-1-58-17 7m21 13 21-17m-19 38 24 5" fill="none" stroke="hsl(270 30% 52%)" strokeWidth="3" />
    {[46,172,342,513].map((x,i)=><g key={x}><circle cx={x} cy="253" r="15" fill={step >= i ? "hsl(175 52% 39%)" : "hsl(211 20% 84%)"} /><text x={x} y="259" textAnchor="middle" fontSize="17" fontWeight="800" fill="white">{i+1}</text></g>)}
  </svg>;
}

export function MediumScene({medium,step,reached}:{medium:SoundMedium;step:number;reached:boolean}) {
  const color = medium === "water" ? "hsl(193 63% 72%)" : medium === "wood" ? "hsl(30 42% 66%)" : "hsl(172 45% 83%)";
  return <svg viewBox="0 0 600 270" className={`sound-scene${step && medium !== "vacuum" ? " is-playing" : ""}`} role="img" aria-label={medium === "vacuum" ? "Празна патека без честички: звучниот сигнал не стигнува до увото" : "Честичките треперат околу своите места и ја пренесуваат звучната енергија"}>
    <rect x="89" y="69" width="399" height="144" rx="15" fill={color} opacity=".28" stroke="hsl(211 20% 58%)" strokeWidth="2" />
    <path d="m27 124 27-23v81l-27-23H12v-35Z" fill="hsl(211 30% 26%)" />
    {medium !== "vacuum" && Array.from({length:45},(_,i)=><g key={i} transform={`translate(${108+i%15*26} ${103+Math.floor(i/15)*37})`}><circle className="sound-air-particle" style={{animationDelay:`${-(i%15)*.06}s`}} r={medium === "wood" ? 5.5 : 4} fill="hsl(211 30% 35%)" /></g>)}
    {step > 0 && medium !== "vacuum" && <path className="sound-medium-route" d={`M95 231H${reached ? 480 : 95+step*110}`} stroke="hsl(16 78% 59%)" strokeWidth="5" strokeLinecap="round" strokeDasharray="6 8" />}
    {step > 0 && medium === "vacuum" && <path d="m280 122 29 29m0-29-29 29" stroke="hsl(16 78% 59%)" strokeWidth="5" strokeLinecap="round" />}
    <EarSymbol x={545} y={144} />
    {reached && <circle cx="542" cy="144" r="55" fill="none" stroke="hsl(175 52% 39%)" strokeWidth="3" strokeDasharray="7 7" />}
  </svg>;
}

export function TelephoneScene({connection,active}:{connection:string;active:boolean}) {
  return <svg viewBox="0 0 600 290" className={`sound-scene${active && connection !== "cut" ? " is-playing" : ""}`} role="img" aria-label={`Телефон од две чаши со ${connection === "taut" ? "затегнат" : connection === "slack" ? "опуштен" : "прекинат"} конец`}>
    <path d="M75 87 158 112v80l-83 25Z" fill="hsl(37 68% 88%)" stroke="hsl(31 35% 43%)" strokeWidth="3" /><ellipse cx="75" cy="152" rx="17" ry="65" fill="hsl(37 68% 94%)" stroke="hsl(31 35% 43%)" strokeWidth="3" />
    <path d="m525 87-83 25v80l83 25Z" fill="hsl(16 85% 84%)" stroke="hsl(12 38% 43%)" strokeWidth="3" /><ellipse cx="525" cy="152" rx="17" ry="65" fill="hsl(16 85% 94%)" stroke="hsl(12 38% 43%)" strokeWidth="3" />
    <path className="sound-telephone-string" d={connection === "taut" ? "M158 153H442" : connection === "slack" ? "M158 153q142 155 284 0" : "M158 153q77 37 111 70M331 224q38-43 111-71"} fill="none" stroke="hsl(175 52% 34%)" strokeWidth="3" />
    {active && connection !== "cut" && [175,214,253,292,331,370,409].map((x,i)=><path key={x} className="sound-thread-pulse" style={{animationDelay:`${-i*.12}s`}} d={`M${x} ${connection === "taut" ? 141 : 179}v24`} stroke="hsl(175 52% 39%)" strokeWidth={connection === "taut" ? 4 : 2} opacity={connection === "taut" ? .8 : .4} />)}
    {connection === "cut" && <path d="m291 180 17 17m0-17-17 17" stroke="hsl(16 78% 59%)" strokeWidth="4" />}
  </svg>;
}

export function BarrierScene({barrier,gap,level}:{barrier:SoundBarrier;gap:boolean;level:number}) {
  const id = useId();
  const colors = {none:"transparent",paper:"hsl(38 64% 88%)",glass:"hsl(194 55% 81% / .5)",textile:"hsl(16 68% 77%)",foam:"hsl(211 20% 91%)"};
  return <svg viewBox="0 0 600 280" className="sound-scene" role="img" aria-label={`${barrier === "none" ? "Отворена патека" : "Преграда меѓу извор и слушател"}${gap ? " со процеп" : ""}; моделот покажува ${level}% пренесен сигнал`}>
    <defs><pattern id={id} width="8" height="8" patternUnits="userSpaceOnUse"><path d="M0 0h8M0 0v8" stroke="hsl(12 38% 43% / .2)" /></pattern></defs>
    <path d="m42 118 33-24v94l-33-24H20v-46Z" fill="hsl(211 30% 26%)" />
    {[0,1,2].map(i=><path key={i} d={`M${109+i*37} ${94-i*8}q36 ${43+i*8} 0 ${86+i*16}`} fill="none" stroke="hsl(16 78% 59%)" strokeWidth="5" />)}
    {barrier !== "none" && <><path d={gap ? "M276 42h49v86h-49Zm0 127h49v69h-49Z" : "M276 42h49v196h-49Z"} fill={colors[barrier]} stroke="hsl(211 20% 47%)" strokeWidth="3" />{barrier === "textile" && <path d={gap ? "M276 42h49v86h-49Zm0 127h49v69h-49Z" : "M276 42h49v196h-49Z"} fill={`url(#${id})`} />}{barrier === "foam" && Array.from({length:12},(_,i)=>i).filter(i=>!gap || Math.floor(i/3) !== 2).map(i=><circle key={i} cx={286+i%3*14} cy={61+Math.floor(i/3)*48} r="3" fill="hsl(211 20% 72%)" />)}</>}
    {[0,1,2].map(i=><path key={i} d={`M${363+i*36} ${141-45*level/100}q${20*level/100} ${45*level/100} 0 ${90*level/100}`} fill="none" stroke="hsl(175 52% 39%)" strokeWidth="4" opacity={.25+level/140} />)}
    <EarSymbol x={545} y={140} />
  </svg>;
}

export function NoiseScene({place,onSelect}:{place:number;onSelect?:(place:number)=>void}) {
  const positions = [[133,192],[329,89],[450,210],[187,80]];
  return <svg viewBox="0 0 600 310" className="sound-scene" role={onSelect ? "group" : "img"} aria-label="Карта со тивка библиотека, разговор во двор, косилка и концерт">
    <rect x="32" y="22" width="536" height="263" rx="22" fill="hsl(173 32% 88%)" />
    <path d="M0 261q150-115 303-96t297-81" fill="none" stroke="hsl(39 56% 94%)" strokeWidth="28" strokeLinecap="round" />
    <path d="M75 172h114v73H75Zm-9 0 66-43 66 43" fill="hsl(211 29% 39%)" stroke="hsl(211 29% 30%)" strokeWidth="3" /><path d="M90 192h18v28H90Zm35 0h18v28h-18Zm35 0h16v28h-16Z" fill="hsl(38 80% 78%)" />
    <g fill="hsl(16 75% 68%)"><circle cx="310" cy="78" r="14" /><path d="M295 98h30v39h-30Z" /><circle cx="356" cy="89" r="14" /><path d="M341 109h30v35h-30Z" /></g>
    <path d="M407 213h73v27h-73Zm58 0 16-49h20" fill="hsl(39 82% 66%)" stroke="hsl(211 29% 30%)" strokeWidth="4" /><circle cx="421" cy="244" r="11" fill="hsl(211 29% 30%)" /><circle cx="469" cy="244" r="11" fill="hsl(211 29% 30%)" />
    <path d="M147 56h90v66h-90Z" fill="hsl(270 32% 60%)" /><path d="M158 63h18v48h-18Zm50 0h18v48h-18Z" fill="hsl(211 29% 30%)" /><circle cx="167" cy="91" r="6" fill="hsl(173 52% 70%)" /><circle cx="217" cy="91" r="6" fill="hsl(173 52% 70%)" /><path d="M190 69v30m-7 0h14" stroke="hsl(39 82% 76%)" strokeWidth="3" />
    <circle cx={positions[place][0]} cy={positions[place][1]} r="48" fill="none" stroke="hsl(16 78% 59%)" strokeWidth="4" strokeDasharray="8 7" />
    {onSelect && [{label:"Библиотека",x:64,y:138,w:138,h:128},{label:"Разговор во двор",x:270,y:24,w:122,h:132},{label:"Косилка",x:390,y:158,w:142,h:130},{label:"Концерт",x:127,y:24,w:120,h:104}].map((item,i)=><g key={item.label} className="sound-scene-choice" role="button" tabIndex={0} aria-label={`На картата: ${item.label}`} aria-pressed={place===i} onClick={()=>onSelect(i)} onKeyDown={event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();onSelect(i);}}}><title>{item.label} · допри за да слушнеш</title><rect className="sound-scene-hit" x={item.x} y={item.y} width={item.w} height={item.h} rx="15" /></g>)}
  </svg>;
}

export function StringScene({length}:{length:number}) {
  const right = 125+length*4;
  return <svg viewBox="0 0 600 210" className="sound-string-scene" role="img" aria-label={`Жица со слободна должина ${length} сантиметри меѓу две потпори`}>
    <rect x="40" y="72" width="520" height="76" rx="16" fill="hsl(32 47% 76%)" stroke="hsl(28 38% 45%)" strokeWidth="3" /><path d="M100 57v99" stroke="hsl(211 30% 26%)" strokeWidth="12" strokeLinecap="round" />
    <path className="sound-pitch-string" style={{animationDuration:`${length/150}s`}} d={`M100 109Q${(100+right)/2} 99 ${right} 109`} fill="none" stroke="hsl(175 52% 32%)" strokeWidth="4" />
    <path d={`M${right} 57v99`} stroke="hsl(16 78% 59%)" strokeWidth="12" strokeLinecap="round" />
    <path d={`M100 180H${right}`} stroke="hsl(211 20% 50%)" strokeWidth="2" /><path d={`M100 172v16m${right-100} -16v16`} stroke="hsl(211 20% 50%)" strokeWidth="2" />
  </svg>;
}

export function InstrumentScene({instrument,value}:{instrument:string;value:number}) {
  return <svg viewBox="0 0 600 280" className="sound-scene" role="img" aria-label={instrument === "bottle" ? `Дување над отворот на шише со ${value}% вода: трепери воздухот над водата` : instrument === "band" ? `${value === 1 ? "Тенка" : "Дебела"} ластика над празна кутија` : `${value === 1 ? "Нежен" : "Посилен"} удар на мембраната на тапанот`}>
    {instrument === "bottle" ? <><path d="M277 49h46v59l38 29v102q0 12-13 12h-96q-13 0-13-12V137l38-29Z" fill="hsl(195 60% 93% / .6)" stroke="hsl(211 30% 36%)" strokeWidth="3" /><path d={`M245 ${244-value*1.17}h110v${value*1.17}H245Z`} fill="hsl(193 71% 69% / .7)" /><path d="M273 47h54" stroke="hsl(211 30% 36%)" strokeWidth="5" strokeLinecap="round" /><path d="M184 40q30 13 73 9m-12-7 12 7-12 7" fill="none" stroke="hsl(175 52% 39%)" strokeWidth="4" /><path d={`M289 ${76+value*.3}q22-8 22 8t-22 8 22 8`} fill="none" stroke="hsl(175 52% 39%)" strokeWidth="3" /></> : instrument === "band" ? <><path d="m174 116 226-24 37 128-228 25Z" fill="hsl(32 47% 76%)" stroke="hsl(28 38% 45%)" strokeWidth="3" /><path d="m194 135 190-19 19 84-177 22Z" fill="hsl(28 37% 35%)" /><path d="M191 97 418 226" stroke="hsl(270 42% 61%)" strokeWidth={value === 1 ? 4 : 10} /><path d="m287 139 14 16 16-12" fill="none" stroke="hsl(16 78% 59%)" strokeWidth="3" /></> : <><path d="M179 139v91q120 35 242 0v-91" fill="hsl(16 82% 68%)" stroke="hsl(211 30% 26%)" strokeWidth="3" /><ellipse cx="300" cy="139" rx="121" ry="30" fill="hsl(39 68% 92%)" stroke="hsl(211 30% 26%)" strokeWidth="3" /><path d="m290 115-63-64" stroke="hsl(27 39% 46%)" strokeWidth="9" strokeLinecap="round" />{[0,1,2].slice(0,value).map(i=><path key={i} d={`M${321+i*20} ${81-i*9}q13 16 0 32`} fill="none" stroke="hsl(175 52% 39%)" strokeWidth="3" />)}</>}
  </svg>;
}

export function StudioMark() {
  return <div className="sound-studio-mark" aria-hidden="true"><AudioLines /><span>ON AIR</span></div>;
}
