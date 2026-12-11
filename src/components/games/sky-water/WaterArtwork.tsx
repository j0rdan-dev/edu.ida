import { useId } from "react";
import { atlasContinents, type AtlasContinentId } from "@/data/continentExplorer";
import { oceans, type OceanId } from "@/data/skyWater";
import { useSkyTime, loop, wave } from "./SkyMotion";
import { Cloud, Drop, FlowDots, Scene, SceneLabel, Sun, Tree } from "./SkyPrimitives";

const geo=(lon:number,lat:number) => [400+lon*800/360,200-lat*400/180];
const polygon=(points:readonly (readonly number[])[]) => points.map(([lon,lat],i)=>`${i?"L":"M"}${geo(lon,lat).join(" ")}`).join(" ")+"Z";
const warmRoute=[[-80,22],[-70,35],[-48,44],[-24,50],[-8,58]];
const coldRoute=[[-20,48],[-14,35],[-20,19],[-33,11]];

export function WorldScene({ocean,continent,continents=false,oceanNames=true,lines=false,marker,current,onOceanSelect,onContinentSelect,onLineSelect,selectedLine}: {ocean?:OceanId;continent?:AtlasContinentId;continents?:boolean;oceanNames?:boolean;lines?:boolean;marker?:readonly number[];current?:"warm"|"cold";onOceanSelect?:(id:OceanId)=>void;onContinentSelect?:(id:AtlasContinentId)=>void;onLineSelect?:(id:"equator"|"greenwich")=>void;selectedLine?:string}) {
  const time=useSkyTime();
  const points=current === "warm" ? warmRoute : coldRoute;
  const route=points.map(([lon,lat])=>geo(lon,lat));
  return <Scene interactive={!!(onOceanSelect||onContinentSelect||onLineSelect)} label={`Поедноставена светска карта${ocean ? `: ${oceans.find(o=>o.id===ocean)!.name}` : ""}${current ? `, ${current === "warm" ? "топла Северноатлантска" : "студена Канарска"} струја` : ""}`} height={420}>
    <rect width="800" height="420" rx="16" fill="#b9e4ee" />
    {[100,200,300].map(y=><path key={y} d={`M0 ${y}H800`} stroke="#8fc7d4" strokeDasharray="4 8" />)}
    {[133,266,400,533,666].map(x=><path key={x} d={`M${x} 0V420`} stroke="#8fc7d4" strokeDasharray="4 8" />)}
    {atlasContinents.map((c,i)=><g key={c.id} className={onContinentSelect?"sw-map-target":undefined} role={onContinentSelect?"button":undefined} tabIndex={onContinentSelect?0:undefined} aria-label={onContinentSelect?`На картата: ${c.name}`:undefined} aria-pressed={onContinentSelect?continent===c.id:undefined} onClick={()=>onContinentSelect?.(c.id)} onKeyDown={e=>{if(onContinentSelect&&(e.key==="Enter"||e.key===" ")){e.preventDefault();onContinentSelect(c.id);}}} opacity={continent && continent!==c.id ? .4 : 1}><path d={polygon(c.points)} fill={continent===c.id ? "#efb76d" : "#90b59b"} stroke="#f4fbf5" strokeWidth="2" strokeLinejoin="round" />{("islands" in c ? c.islands : []).map((p,n)=><path key={n} d={polygon(p)} fill="#90b59b" stroke="#f4fbf5" />)}{continents && <g transform={`translate(${geo(c.center[0],c.center[1]).join(" ")})`}><circle r={onContinentSelect?21:14} fill="#fff7db" stroke="#5f837b" /><text textAnchor="middle" y="7" fontSize="21" fill="#355e63" fontWeight="900">{i+1}</text></g>}</g>)}
    {oceans.map((o,i)=>{const [x,y]=geo(o.point[0],o.point[1]);return <g key={o.id} className={onOceanSelect?"sw-map-target":undefined} role={onOceanSelect?"button":undefined} tabIndex={onOceanSelect?0:undefined} aria-label={onOceanSelect?`На картата: ${o.name}`:undefined} aria-pressed={onOceanSelect?ocean===o.id:undefined} onClick={()=>onOceanSelect?.(o.id)} onKeyDown={e=>{if(onOceanSelect&&(e.key==="Enter"||e.key===" ")){e.preventDefault();onOceanSelect(o.id);}}} opacity={ocean && ocean!==o.id ? .65 : 1}>{ocean===o.id && <ellipse cx={x} cy={y} rx={o.id==="southern"?195:50} ry={o.id==="southern"?20:29} fill="#f9fcf2" stroke="#4489ac" strokeWidth="3" />}{oceanNames && <><circle cx={x} cy={y} r={onOceanSelect?24:12} fill={ocean===o.id ? "#3d7d9c" : "#fffdf4"} stroke="#3e7f9f" strokeWidth="2" /><text x={x} y={y+8} textAnchor="middle" fontSize={onOceanSelect?25:15} fontWeight="900" fill={ocean===o.id ? "#fff" : "#315f7c"}>{String.fromCharCode(65+i)}</text></>}{onOceanSelect&&<rect className="sw-map-hit" x={Math.max(0,Math.min(668,x-66))} y={Math.max(0,Math.min(288,y-66))} width="132" height="132" rx="35" fill="transparent"/>}</g>;})}
    {lines && [{id:"equator" as const,path:"M0 200H800",color:"#bd644f",name:"Екватор",x:10,y:190},{id:"greenwich" as const,path:"M400 0V400",color:"#6670a7",name:"Почетен меридијан",x:410,y:30}].map(line=><g key={line.id} className={onLineSelect?"sw-map-target":undefined} role={onLineSelect?"button":undefined} tabIndex={onLineSelect?0:undefined} aria-label={onLineSelect?`На картата: ${line.name}`:undefined} aria-pressed={onLineSelect?selectedLine===line.id:undefined} onClick={()=>onLineSelect?.(line.id)} onKeyDown={e=>{if(onLineSelect&&(e.key==="Enter"||e.key===" ")){e.preventDefault();onLineSelect(line.id);}}}><path d={line.path} stroke={line.color} strokeWidth={selectedLine===line.id?6:3} strokeDasharray="8 5" /><text x={line.x} y={line.y} fontSize="17" fill={line.color} fontWeight="900">{line.name}</text>{onLineSelect&&<path className="sw-map-hit" d={line.path} stroke="transparent" strokeWidth="65"/>}</g>)}
    {(onOceanSelect||onContinentSelect||onLineSelect)&&<g pointerEvents="none"><rect x="8" y="385" width="346" height="30" rx="12" fill="#fffdf4ed"/><text x="20" y="407" fontSize="21" fontWeight="800" fill="#315f7c">☝ Допри ознака на картата</text></g>}
    {ocean==="pacific" && <ellipse cx="755" cy="211" rx="40" ry="30" fill="none" stroke="#4489ac" strokeWidth="3" strokeDasharray="5 4" />}
    {marker && <g transform={`translate(${geo(marker[0],marker[1]).join(" ")})`}><circle r={15+wave(time,2)*2} fill="#e59071" opacity=".3" /><circle r="7" fill="#cf6e51" stroke="#fff" strokeWidth="3" /></g>}
    {current && <><path d={route.map((p,i)=>`${i?"L":"M"}${p.join(" ")}`).join(" ")} fill="none" stroke={current==="warm"?"#d77a61":"#487abc"} strokeWidth="9" strokeLinecap="round" opacity=".5" /><FlowDots points={route} count={6} duration={7} color={current==="warm"?"#bc583d":"#375c9a"} size={5} /></>}
  </Scene>;
}

export function WaterShareScene({water}: {water:boolean}) {
  const time=useSkyTime();
  return <Scene label="Мрежа од 100 полиња: 71 поле вода и 29 полиња копно">
    <Sun x={710} y={72} r={24} /><Cloud x={677} y={140} scale={.6} face />
    {Array.from({length:100},(_,i)=><rect key={i} x={61+i%10*37} y={33+Math.floor(i/10)*35} width="31" height="29" rx="6" fill={i<71?"#5caecb":"#87b58e"} opacity={water ? i<71?1:.22 : i>=71?1:.22} stroke="#f1fcf8" strokeWidth="1.5" />)}
    <Drop x={575} y={195+wave(time,1.3)*5} scale={1.8} />
    <SceneLabel x={580} y={301} anchor="middle">{water ? "71% вода" : "29% копно"}</SceneLabel>
    <SceneLabel x={580} y={333} anchor="middle">приближно</SceneLabel>
  </Scene>;
}

export function SeaMotionScene({mode,strength,moon,current}: {mode:string;strength:number;moon:number;current:"warm"|"cold"}) {
  const time=useSkyTime();
  if(mode === "currents") return <WorldScene current={current} oceanNames={false} />;
  if(mode === "tides") {
    const angle=moon*Math.PI/180;
    const level=(1+Math.cos(2*angle))/2;
    const moonX=322+Math.cos(angle)*185,moonY=215+Math.sin(angle)*145;
    const seaY=294-level*70;
    return <Scene label={`Модел на прилив и одлив со две плимски испакнатини; Месечина на ${moon} степени`}>
      <Sun x={66} y={215} r={27} />
      <g transform="translate(322 215)"><g transform={`rotate(${moon})`} data-tidal-bulges="2"><ellipse rx={132+Math.abs(Math.cos(angle))*12} ry="104" fill="#7fc6dc" stroke="#4992ae" strokeWidth="2" /></g><circle r="92" fill="#79ab95" stroke="#4d7d7b" strokeWidth="2" /><path d="m-45-40 32-24 27 36-16 39-35 15-25-24ZM31 11l35-18 12 27-20 42-24-12Z" fill="#a7c58b" /><circle cx="91" r="5" fill="#fff4c9" /></g>
      <circle cx={moonX} cy={moonY} r="19" fill="#f5f0d6" stroke="#b6bdc3" strokeWidth="2" /><SceneLabel x={moonX} y={moonY>260?moonY+37:moonY-30} anchor="middle">Месечина</SceneLabel>
      <path d="M419 215H553" stroke="#628da4" strokeWidth="2" strokeDasharray="5 5"/><text x="441" y="203" fill="#456a82" fontSize="16">Нашиот брег</text>
      <path d="M565 170Q690 191 800 356V420H565Z" fill="#d9bf8c" />
      <path d={`M540 ${seaY}Q650 ${seaY+wave(time,1.5)*3} 735 ${seaY+5}L800 420H540Z`} fill="#73bbd3" opacity=".85" />
      <path d="M575 200V347" stroke="#446f88" strokeWidth="3" /><path d="M565 220H585M565 290H585M565 345H585" stroke="#446f88" strokeWidth="3" />
      <SceneLabel x={654} y={380} anchor="middle">{level>.5 ? "Прилив · повисоко" : "Одлив · пониско"}</SceneLabel>
      <text x="22" y="34" fill="#416981" fontSize="17">Испакнатините се нагласени за полесно набљудување.</text>
    </Scene>;
  }
  const amplitude=strength*.3;
  const surface=(x:number)=>220+Math.sin(x/46-time*(1+strength*.025))*amplitude;
  const path=Array.from({length:81},(_,i)=>`${i?"L":"M"}${i*10} ${surface(i*10)}`).join(" ");
  const phase=330/46-time*(1+strength*.025);
  const bobX=330+Math.cos(phase)*amplitude*.35;
  const bobY=220+Math.sin(phase)*amplitude;
  return <Scene label={`Ветрови бранови, јачина ${strength}; пловката осцилира околу исто место, додека брановите се движат`}>
    <Sun x={685} y={68} /><Cloud x={140+wave(time,.3)*10} y={80} scale={.8} />
    <path d={`${path}V420H0Z`} fill="#5daecb" stroke="#3d8eb5" strokeWidth="3" />
    <path d="M0 332Q200 307 400 334T800 330" stroke="#a5d8e4" strokeWidth="3" fill="none" opacity=".5" />
    <g transform={`translate(570 ${surface(570)-4}) rotate(${wave(time,1+strength*.025)*strength*.055})`}><path d="M-46 0H46L26 26H-26Z" fill="#fff8dc" stroke="#2f7092" strokeWidth="3" /><path d="M0-83V0M6-78 45-8H6Z" fill="#efb275" stroke="#2f7092" strokeWidth="2" /></g>
    <ellipse cx="330" cy="220" rx={amplitude*.35 || 3} ry={amplitude || 3} fill="none" stroke="#effbff" strokeDasharray="4 4" />
    <g transform={`translate(${bobX} ${bobY})`} data-water-parcel="oscillating"><circle r="10" fill="#f7d56e" stroke="#ba8b45" strokeWidth="2" /><path d="M0-11V-39" stroke="#526f7f" strokeWidth="3" /><path d="M0-39 23-30 0-23Z" fill="#edaa77" /></g>
    <path d="M130 156H420m-18-10 18 10-18 10" stroke="#52849d" strokeWidth="3" fill="none" /><SceneLabel x={180} y={133}>Брановата енергија патува</SceneLabel>
    <SceneLabel x={225} y={366}>Пловката се движи околу исто место</SceneLabel>
  </Scene>;
}

export function GroundwaterScene({rain,permeability,depth}: {rain:number;permeability:string;depth:number}) {
  const id=useId().replace(/:/g,"");
  const time=useSkyTime();
  const charge=rain*(permeability === "sand" ? 1 : .3);
  const waterY=333-charge*.9;
  const reaches=190+depth>=waterY;
  return <Scene label={`Подземна вода во пори над непропуслив слој; ${permeability === "sand" ? "песок" : "глина"}; бунар ${reaches ? "допира" : "не допира"} до водата`}>
    <defs><clipPath id={id}><path d="M0 190Q240 151 432 208L630 303 800 308V360L630 313 0 353Z" /></clipPath></defs>
    <Sun x={715} y={61} r={24} /><Cloud x={333} y={75} scale={1} face />
    <path d="M0 190Q240 151 432 208L630 303 800 308V420H0Z" fill="#d9bf93" />
    <g clipPath={`url(#${id})`}><rect x="0" y={waterY} width="800" height={420-waterY} fill="#7cbacc" opacity=".66" />{Array.from({length:105},(_,i)=>{const x=10+i%21*39,y=190+Math.floor(i/21)*36;return <ellipse key={i} cx={x} cy={y} rx={permeability === "sand" ? 10 : 15} ry="8" fill="#ba9d77" stroke="#9e8568" strokeWidth="1" />;})}</g>
    <path d="M0 353 630 313 800 360V420H0Z" fill="#9f9b8b" /><path d="M0 353 630 313 800 360" stroke="#7d8077" strokeWidth="7" />
    <path d="M0 190Q240 151 432 208L630 303 800 308" fill="none" stroke="#74a382" strokeWidth="9" />
    {rain>0 && Array.from({length:Math.ceil(rain/5)},(_,i)=><path key={i} d={`M${250+i%8*25} ${105+loop(time,2,i/20)*90}l-4 12`} stroke="#448cae" strokeWidth="3" />)}
    {rain>0 && <FlowDots points={[[355,191],[355,245],[415,288],[555,300],[630,303]]} count={permeability === "sand" ? 9 : 3} duration={permeability === "sand" ? 8 : 18} color="#387eaa" size={4} />}
    {charge>45 && <><path d="M630 303q40 20 102 10" stroke="#5aaec6" strokeWidth="10" fill="none" /><FlowDots points={[[630,303],[680,320],[750,315]]} count={4} duration={4} size={3} color="#d8f4f9" /></>}
    <path d={`M178 183v${depth}`} stroke="#736950" strokeWidth="16" /><path d={`M178 183v${depth}`} stroke="#e3ece4" strokeWidth="9" />
    {reaches && <path d={`M178 ${waterY}V${190+depth}`} stroke="#448fae" strokeWidth="7" />}
    <path d="M153 182H203V162H153Z" fill="#bca689" stroke="#817a65" strokeWidth="2" /><path d="M162 162V123H193V162" stroke="#836d55" strokeWidth="5" fill="none" />
    <SceneLabel x={25} y={99}>Бунар</SceneLabel><path d="M90 102 152 148" stroke="#527c8c" fill="none" strokeWidth="2" />
    <SceneLabel x={459} y={254}>Пори и пукнатини</SceneLabel><SceneLabel x={506} y={393}>Непропуслив слој</SceneLabel><SceneLabel x={650} y={284}>Извор</SceneLabel>
  </Scene>;
}

export function WaterCycleScene({stage}: {stage:number}) {
  const time=useSkyTime();
  return <Scene label={`Кружно движење на водата, фаза: ${["испарување","кондензација","врнежи"][stage]}`}>
    <Sun x={99} y={73} r={31}/><path d="M300 343 570 132 800 343V420H300Z" fill="#9db7a7"/><path d="m523 170 47-38 44 42-31-5-15 10-16-15Z" fill="#e6f2ec"/>
    <path d="M0 343Q170 306 340 350T800 345V420H0Z" fill="#8ebc94"/><path d="M0 357Q160 332 278 378L301 420H0Z" fill="#6eb7cf"/>
    <Cloud x={stage===1?370:473} y={107} scale={stage===1?1.6:1.1} face color={stage===2?"#cedfe5":"#fff"}/>
    {stage===0&&[0,1,2,3].map(i=><path key={i} d={`M${100+i*36} ${321-wave(time,1,i)*5}q-14-30 0-54t0-54`} fill="none" stroke="#cfab6a" strokeWidth="3" strokeDasharray="5 5"/>)}
    {stage===1&&Array.from({length:17},(_,i)=><circle key={i} cx={300+i%7*23+wave(time,.8,i)*2} cy={85+Math.floor(i/7)*20} r={3+i%3} fill="#85c5db"/>)}
    {stage===2&&Array.from({length:24},(_,i)=><path key={i} d={`M${388+i%9*22} ${140+loop(time,2.2,i/24)*155}l-4 13`} stroke="#4b98b8" strokeWidth="3" strokeLinecap="round"/>)}
    <path d="M586 294q-126 18-142 46t-192 44" fill="none" stroke="#7cc2d2" strokeWidth="12"/>
    <FlowDots points={[[586,294],[480,323],[444,340],[252,384]]} count={7} color="#d4f1f7" size={3.5} duration={8}/>
    <Tree x={730} y={350} scale={.6}/><SceneLabel x={50} y={181}>Невидлива водна пареа</SceneLabel><SceneLabel x={492} y={53}>Капки и ледени кристали</SceneLabel>
    <SceneLabel x={400} y={404} anchor="middle">{["Сонцето обезбедува енергија за испарување","Ладење: кондензација во облак","Врнежи: враќање на водата на површината"][stage]}</SceneLabel>
  </Scene>;
}

const mainRiver=[[290,89],[320,157],[366,211],[336,250],[426,280],[382,322],[470,365]];
const leftRiver=[[85,153],[140,180],[245,179],[345,200]];
const rightRiver=[[625,113],[570,171],[455,182],[359,217]];
const riverPath=(points:readonly (readonly number[])[])=>points.map((p,i)=>`${i?"L":"M"}${p.join(" ")}`).join(" ");
function meanderPoint(progress:number) {
  const curves=[[[0,254],[80,254],[50,124],[175,150]],[[175,150],[300,176],[264,369],[385,317]],[[385,317],[506,265],[433,134],[568,165]],[[568,165],[703,196],[651,335],[800,287]]];
  const segment=Math.min(3,Math.floor(progress*4)),t=progress*4-segment,u=1-t,p=curves[segment];
  return [0,1].map(axis=>u*u*u*p[0][axis]+3*u*u*t*p[1][axis]+3*u*t*t*p[2][axis]+t*t*t*p[3][axis]);
}
export function RiverScene({feature,part,basin}: {feature:string;part:string;basin:boolean}) {
  const time=useSkyTime();
  if(feature === "waterfall") return <Scene label="Водопад: речна вода паѓа преку отсек во коритото">
    <Cloud x={100} y={80} scale={.6} /><path d="M0 220H350V365H800V420H0Z" fill="#a8bfa1" /><path d="M285 220H350V365H421" stroke="#9c947d" strokeWidth="30" fill="none" />
    <path d="M0 213H318Q355 213 355 248V348Q365 379 440 374H800" stroke="#66b7cf" strokeWidth="34" fill="none" />
    <FlowDots points={[[0,213],[315,213],[355,250],[355,350],[440,374],[800,374]]} count={21} duration={6} size={4} color="#d2f2fa" />
    <Cloud x={378} y={365} scale={.3+wave(time,2)*.025} color="#d5eef0" /><SceneLabel x={443} y={240}>Отсек во коритото</SceneLabel><Drop x={650} y={320} scale={.85} />
  </Scene>;
  if(feature === "losing") return <Scene label="Понорница: водата продолжува низ пропусливи карпи во подземјето">
    <path d="M0 207Q180 181 350 220T800 240V420H0Z" fill="#baae91" /><path d="M0 207Q180 181 350 220T800 240" stroke="#88ad8e" strokeWidth="10" fill="none" />
    <ellipse cx="419" cy="285" rx="72" ry="35" fill="#7e7e6c" /><path d="M0 204Q175 178 350 220L419 285Q540 343 732 343" stroke="#65adc4" strokeWidth="15" fill="none" />
    <FlowDots points={[[0,204],[170,190],[350,220],[419,285],[550,331],[732,343]]} count={17} duration={8} color="#c6edf4" size={4} />
    <SceneLabel x={465} y={137}>Водата не исчезнува.</SceneLabel><SceneLabel x={465} y={163}>Продолжува под земја.</SceneLabel><SceneLabel x={110} y={370}>Пропусливи карпи</SceneLabel>
  </Scene>;
  if(feature === "meander") return <Scene label="Меандри: извиено речно корито во низински предел">
    <rect y="95" width="800" height="325" fill="#a3c69d" /><path d="M0 254C80 254 50 124 175 150S264 369 385 317 433 134 568 165 651 335 800 287" stroke="#d6d1a1" strokeWidth="41" fill="none" /><path d="M0 254C80 254 50 124 175 150S264 369 385 317 433 134 568 165 651 335 800 287" stroke="#65b0c8" strokeWidth="25" fill="none" />
    {Array.from({length:15},(_,i)=>{const [x,y]=meanderPoint(loop(time,12,i/15));return <circle key={i} cx={x} cy={y} r="4" fill="#d0edf3" />;})}
    <SceneLabel x={400} y={65} anchor="middle">Меандри · свиоци во речното корито</SceneLabel><Tree x={500} y={342} scale={.5} /><Drop x={700} y={160+wave(time,1)*3} scale={.7} />
  </Scene>;
  const parts:Record<string,number[]>={source:[290,89],course:[336,250],mouth:[470,365],tributary:[570,171],network:[359,217]};
  return <Scene label={`Речна мрежа со извор, тек, притоки и влив${basin ? ", означен речен слив" : ""}`}>
    <rect width="800" height="420" fill="#afd1ad" /><path d="M0 128 119 52 213 104 290 45 413 102 570 42 708 83 800 57V0H0Z" fill="#91b1b0" />
    <path d="M0 385Q260 356 470 368T800 379V420H0Z" fill="#69b6cc" />
    {basin && <path d="M30 115 130 69 231 103 292 43 392 97 560 62 687 94 652 238 553 305 470 365 331 346 248 281 123 253Z" fill="#ffe4a3" fillOpacity=".38" stroke="#b99556" strokeWidth="3" strokeDasharray="7 5" />}
    {[mainRiver,leftRiver,rightRiver].map((river,i)=><g key={i}><path d={riverPath(river)} stroke="#e6efd8" strokeWidth={i?17:25} fill="none" strokeLinejoin="round" strokeLinecap="round" /><path d={riverPath(river)} stroke="#62aaca" strokeWidth={i?10:16} fill="none" strokeLinejoin="round" strokeLinecap="round" /><FlowDots points={river} count={i?6:11} duration={i?6:9} size={3.5} color="#d4f4fa" /></g>)}
    {parts[part] && <circle cx={parts[part][0]} cy={parts[part][1]} r="21" stroke="#ca7855" strokeWidth="3" fill="#f9ce7333" />}
    <SceneLabel x={319} y={78}>Извор</SceneLabel><SceneLabel x={630} y={176}>Притока</SceneLabel><SceneLabel x={490} y={363}>Влив</SceneLabel>{basin && <SceneLabel x={40} y={312}>Речен слив</SceneLabel>}
    <Tree x={706} y={320} scale={.7} /><Tree x={84} y={348} scale={.5} />
  </Scene>;
}

export function LakeScene({level,inflow,outflow,evaporation}: {level:number;inflow:number;outflow:number;evaporation:number}) {
  const id=useId().replace(/:/g,"");
  const waterY=370-level*2.1;
  let lower=0,upper=1;
  for(let i=0;i<18;i++){const t=(lower+upper)/2,u=1-t,y=370*u*u+720*u*t+154*t*t;if(y>waterY)lower=t;else upper=t;}
  const edge=(lower+upper)/2,u=1-edge;
  const outletX=400*u*u+1276*u*edge+705*edge*edge-8;
  return <Scene label={`Езерски басен со ниво ${level} моделски единици; дотек ${inflow}, истек ${outflow}, испарување ${evaporation}`}>
    <defs><clipPath id={id}><path d="M95 154Q165 360 400 370Q638 360 705 154Z" /></clipPath></defs>
    <Sun x={670} y={65} /><Cloud x={110} y={64} scale={.65} />
    <path d="M0 150H95Q165 360 400 370Q638 360 705 154H800V420H0Z" fill="#b8ad8b" />
    <g clipPath={`url(#${id})`}><rect x="80" y={waterY} width="640" height={420-waterY} fill="#6bb3cb" /><path d={`M80 ${waterY}H730`} stroke="#c3edf3" strokeWidth="4" />{level>15 && <><path d={`M280 ${waterY+31}q30-14 60 0m90 27q30-13 60 0`} stroke="#a2dce9" strokeWidth="3" fill="none" /><path d={`M330 ${waterY+79}q13-15 26 0l12-10v20l-12-10q-13 15-26 0Z`} fill="#dfaa7a" /><circle cx="337" cy={waterY+77} r="2" fill="#315b6a" /></>}</g>
    <path d="M0 150H95Q165 360 400 370Q638 360 705 154H800" stroke="#7a9e80" strokeWidth="9" fill="none" />
    {inflow>0 && <><path d="M0 143H92L210 264" stroke="#73b5cc" strokeWidth="12" fill="none" /><FlowDots points={[[0,143],[92,143],[210,264]]} count={Math.ceil(inflow/2)} duration={5} color="#daf4f6" size={3} /></>}
    {outflow>0 && level>0 && <><path d={`M${outletX} ${waterY+12} 720 ${waterY+25} 800 ${waterY+30}`} fill="none" stroke="#e4e3c4" strokeWidth="18" /><path d={`M${outletX} ${waterY+12} 720 ${waterY+25} 800 ${waterY+30}`} fill="none" stroke="#6faac2" strokeWidth="10" /><FlowDots points={[[outletX,waterY+12],[720,waterY+25],[800,waterY+30]]} count={Math.ceil(outflow/2)} duration={5} color="#d2edf5" size={3} /></>}
    {evaporation>0 && level>0 && [0,1,2].map(i=><path key={i} d={`M${350+i*50} ${waterY-5}q-14-20 0-40t0-40`} stroke="#a6a692" strokeDasharray="5 5" strokeWidth="2.5" fill="none" />)}
    <SceneLabel x={30} y={121}>Дотек</SceneLabel><SceneLabel x={707} y={117}>Истек</SceneLabel><SceneLabel x={400} y={402} anchor="middle">Езерски басен · вдлабнатина на копното</SceneLabel>
    <Tree x={70} y={140} scale={.5} /><Tree x={750} y={149} scale={.55} />
  </Scene>;
}
