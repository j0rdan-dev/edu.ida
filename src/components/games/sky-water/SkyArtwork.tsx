import { useId } from "react";
import { atmosphereLayers, biomes, heatBelts, heatBeltAt, humidityFromBulbs, pressureAtAltitude, type BiomeId } from "@/data/skyWater";
import type { HabitatInfoSection } from "@/data/skyWaterHabitats";
import { useSkyTime, loop, wave } from "./SkyMotion";
import { Animal, Cloud, Drop, FlowDots, Scene, SceneLabel, Sun, Tree } from "./SkyPrimitives";

export function ExpeditionScene() {
  const time=useSkyTime();
  return <Scene label="Разигран предел со облак, истражувачка капсула, планини, река и океан" height={470}>
    <Sun x={650} y={75} r={34} /><Cloud x={145+wave(time,.2)*12} y={76} scale={.8} face /><Cloud x={480+wave(time,.15)*10} y={116} scale={.55} />
    <path d="M0 290 185 128 321 295 437 172 625 308 800 246V470H0Z" fill="#8aafbd" /><path d="m125 182 60-54 62 76-41-10-22 12-19-27Z" fill="#f0f8f7" /><path d="m402 217 35-45 55 60-34-10-18 8-16-12Z" fill="#f0f8f7" />
    <path d="M0 301Q120 259 251 311T490 299 800 328V470H0Z" fill="#8bc29f" /><path d="M0 371Q160 327 310 371T640 363 800 379V470H0Z" fill="#5ea687" />
    <path d="M380 278q-89 38-10 68t-27 69l-50 55h138l-40-35q55-45-12-76t41-64" fill="#6ac2d8" stroke="#d3edf0" strokeWidth="5" />
    <path d="M490 401Q615 367 800 385V470H433Z" fill="#55abc9" />
    <FlowDots points={[[405,287],[349,318],[403,358],[344,404],[350,454],[740,444]]} count={11} color="#c7f0f7" duration={9} size={4} />
    <Tree x={90} y={353} scale={.85} kind="pine" /><Tree x={157} y={366} scale={.6} kind="pine" /><Tree x={565} y={367} scale={.7} /><Tree x={624} y={369} scale={.55} />
    <g transform={`translate(309 ${130+wave(time,1.1)*8}) rotate(${wave(time,.6)*3})`}><ellipse cy="-42" rx="43" ry="57" fill="#f6c765" stroke="#c99245" strokeWidth="2" /><path d="M0-99q-30 53 0 113M0-99q30 53 0 113" fill="none" stroke="#fff3ce" strokeWidth="9" /><path d="M-25 5-18 33M25 5 18 33" stroke="#6f6f67" strokeWidth="3" /><rect x="-23" y="29" width="46" height="30" rx="8" fill="#ed9573" stroke="#b96b54" strokeWidth="2" /><Drop y={29} scale={.44} /></g>
    <g transform={`translate(674 ${405+wave(time,1.7)*4})`}><path d="M-31 0H33L19 18H-18Z" fill="#f7f2dc" stroke="#2b6d91" strokeWidth="2" /><path d="M0-45V0M3-42 31-6H3Z" fill="#f1ab6c" stroke="#2b6d91" strokeWidth="2" /></g>
    <g transform="translate(230 351)"><path d="M-30 28V-12H28V28" fill="#fbf3d9" stroke="#7a8f85" strokeWidth="2" /><path d="m-39-12 38-29 38 29Z" fill="#d9836d" /><rect x="-7" y="4" width="13" height="24" rx="2" fill="#4d8597" /><rect x="-23" y="-4" width="10" height="10" fill="#9cd5df" /></g>
    <Drop x={480} y={410+wave(time,2)*3} scale={.68} />
  </Scene>;
}

export function AtmosphereScene({layer,gas,ozone,view="composition",onLayerSelect,onGasSelect}: {layer:number;gas:string;ozone:boolean;view?:"composition"|"layers";onLayerSelect?:(layer:number)=>void;onGasSelect?:(gas:string)=>void}) {
  const time=useSkyTime();
  const color=(i:number) => i<78 ? "#5981bd" : i<99 ? "#e88972" : "#d9b64b";
  if (view === "composition") return <Scene interactive={!!onGasSelect} label="Состав на сув воздух: 78% азот, 21% кислород, 1% други гасови.">
    <rect x="18" y="18" width="764" height="322" rx="24" fill="#ffffffdf" stroke="#a1c8d8" strokeWidth="2" />
    <text x="400" y="64" textAnchor="middle" fontSize="30" fontWeight="900" fill="#375b77">100 делови сув воздух</text>
    {Array.from({length:100},(_,i) => <circle key={i} data-air-particle={i<78?"nitrogen":i<99?"oxygen":"other"} cx={58+i%20*36+wave(time,1,i)*1.4} cy={106+Math.floor(i/20)*49+wave(time,.8,i)*1.4} r="13" fill={color(i)} opacity={gas === "all" || gas === (i<78?"nitrogen":i<99?"oxygen":"other") ? 1 : .13} />)}
    {[{id:"nitrogen",label:"Азот · 78%",color:color(0)},{id:"oxygen",label:"Кислород · 21%",color:color(78)},{id:"other",label:"Други · 1%",color:color(99)}].map((item,i)=><g key={item.id} transform={`translate(${22+i*258} 352)`} className={onGasSelect?"sw-map-target":undefined} role={onGasSelect?"button":undefined} tabIndex={onGasSelect?0:undefined} aria-label={onGasSelect?`Во моделот: ${item.label}`:undefined} aria-pressed={onGasSelect?gas===item.id:undefined} onClick={()=>onGasSelect?.(item.id)} onKeyDown={e=>{if(onGasSelect&&(e.key==="Enter"||e.key===" ")){e.preventDefault();onGasSelect(item.id);}}} opacity={gas === "all" || gas === item.id ? 1 : .42}><rect width="242" height="52" rx="16" fill="#ffffffdf" stroke={gas===item.id?"#315f7c":"#8cafbd"} strokeWidth="2"/><circle cx="24" cy="26" r="9" fill={item.color}/><text x="43" y="35" fill="#375b77" fontSize="24" fontWeight="800">{item.label}</text></g>)}
  </Scene>;
  const layerStep=375/atmosphereLayers.length,stratosphere=atmosphereLayers.findIndex(item=>item.id==="stratosphere"),ozoneY=420-(stratosphere+1)*layerStep+15;
  return <Scene interactive={!!onLayerSelect} label={`Четири обвивки на атмосферата според учебникот. Избран слој: ${atmosphereLayers[layer].name}. Озоносферата е во стратосферата${ozone?". Прикажана озонска заштита":""}`}>
    {atmosphereLayers.map((item,i) => {
      const bottom=420-i*layerStep,top=bottom-layerStep,ozoneY=top+15;
      return <g key={item.id} data-atmosphere-layer={item.id} className={onLayerSelect?"sw-map-target":undefined} role={onLayerSelect?"button":undefined} tabIndex={onLayerSelect?0:undefined} aria-label={onLayerSelect?`Во моделот: ${item.name}`:undefined} aria-pressed={onLayerSelect?layer===i:undefined} onClick={()=>onLayerSelect?.(i)} onKeyDown={e=>{if(onLayerSelect&&(e.key==="Enter"||e.key===" ")){e.preventDefault();onLayerSelect(i);}}}>
        <path d={`M0 ${top}Q400 ${top-30} 800 ${top}V${bottom}Q400 ${bottom-30} 0 ${bottom}Z`} fill={item.color} opacity={layer===i?1:.82} stroke={layer===i?"#fff8bd":undefined} strokeWidth={layer===i?3:0}/>
        <text x="239" y={bottom-38} fontSize={layer===i?31:28} fill="#fff" fontWeight={layer===i?"900":"700"}>{item.name}</text>
        {item.id==="stratosphere"&&<g data-ozone-layer="stratosphere" pointerEvents="none">
          <path d={`M15 ${ozoneY}Q400 ${ozoneY-30} 785 ${ozoneY}`} stroke="#ddace1" strokeWidth="13" fill="none"/>
          <text x="480" y={ozoneY+27} fill="#fff5cf" fontSize="25" fontWeight="900">Озоносфера</text>
        </g>}
      </g>;
    })}
    <path d="M0 409Q400 379 800 409V420H0Z" fill="#65a48b" />
    <Cloud x={694} y={374} scale={.35} />
    {ozone&&<g data-ozone-protection="visible" pointerEvents="none"><text x="710" y="112" fill="#ffda79" fontSize="23" fontWeight="900">UV</text>{[0,1,2].map(n=>{
      const x=620+n*55,u=(x-15)/770,y=ozoneY-60*u*(1-u);
      return <g key={n}><path d={`M${x+34} ${y-110}l-16 44 8 9-26 57`} fill="none" stroke="#ffda79" strokeWidth="5" strokeDasharray="6 6"/><circle cx={x} cy={y} r={7+wave(time,2,n)*1.5} fill="#fff6cb"/></g>;
    })}</g>}
    <g data-atmosphere-capsule={atmosphereLayers[layer].id} transform={`translate(137 ${365-layer*layerStep+wave(time,.8)*3}) scale(1.25)`}><path d="M-17 15V-18Q0-47 17-18V15Z" fill="#f4f6e8" stroke="#37516b" strokeWidth="2" /><circle cy="-9" r="10" fill="#7ac8dc" stroke="#37516b" strokeWidth="2" /><path d="m-17 3-9 17h11m32-17 9 17H15" fill="#ecaa7b" stroke="#37516b" strokeWidth="2" /><path d="M-6 17 0 32 6 17" fill="#facb65" /></g>
  </Scene>;
}

function Thermometer({x,y,value,min=-10,max=40,color="#de7a69",label="",size=1}: {x:number;y:number;value:number;min?:number;max?:number;color?:string;label?:string;size?:number}) {
  const height=Math.max(0,Math.min(1,(value-min)/(max-min)))*168;
  return <g transform={`translate(${x} ${y}) scale(${size})`}><rect x="-18" y="-194" width="36" height="193" rx="18" fill="#fffdf5" stroke="#6385a1" strokeWidth="3" /><circle r="29" fill="#fffdf5" stroke="#6385a1" strokeWidth="3" /><rect x="-7" y={-14-height} width="14" height={height+16} rx="6" fill={color} /><circle r="19" fill={color} />{Array.from({length:6},(_,i) => <g key={i}><path d={`M23 ${-20-i*31}h14`} stroke="#466980" strokeWidth="2" /><text x="43" y={-14-i*31} fontSize="17" fill="#345873">{Math.round(min+i*(max-min)/5)}</text></g>)}<text y="55" textAnchor="middle" fontSize="18" fill="#345873" fontWeight="800">{label}</text></g>;
}

export function InstrumentScene({mode,temperature,altitude,wet,warming}: {mode:string;temperature:number;altitude:number;wet:number;warming:number}) {
  const time=useSkyTime();
  if(mode === "warming") return <Scene label="Модел на засилен ефект на стаклена градина, топење мраз и зголемување на морското ниво">
    <Sun x={110} y={80} /><path d="M0 325 245 118 410 332Z" fill="#92afbb" /><path d={`M${160+warming*.35} ${212-warming*.12} 245 118 ${329-warming*.35} ${218-warming*.12} 278 189 251 208 222 184Z`} fill="#f1faf6" />
    <path d="M0 345Q175 315 390 347T800 339V420H0Z" fill="#76ad8d" /><path d={`M410 ${358-warming*.36}Q600 ${347-warming*.36} 800 ${354-warming*.36}V420H410Z`} fill="#5baecb" />
    <path d="M180 56 329 280" stroke="#f0bb54" strokeWidth="10" strokeDasharray="9 6" />
    <path d={`M430 330Q370 230 465 110M470 330Q490 190 530 ${240+warming*.5}`} fill="none" stroke="#da8a73" strokeWidth="7" strokeDasharray="7 6" />
    {Array.from({length:5+Math.floor(warming/12)},(_,i) => <g key={i} transform={`translate(${340+i%5*78+wave(time,.4,i)*6} ${65+Math.floor(i/5)*48})`}><circle r="11" fill="#dae6e6" stroke="#9bb2bb" /><circle cx="-13" r="6" fill="#df9d87" /><circle cx="13" r="6" fill="#df9d87" /></g>)}
    <SceneLabel x={420} y={35}>Гасови што задржуваат топлина</SceneLabel><SceneLabel x={50} y={389}>Помалку мраз</SceneLabel><SceneLabel x={520} y={392}>Повисоко морско ниво</SceneLabel>
  </Scene>;
  if(mode === "humidity") return <Scene label={`Психрометар: сув термометар 20°C, влажен ${wet}°C, приближна релативна влажност ${humidityFromBulbs(20,wet)}%`}>
    <Cloud x={655} y={93} face scale={.65} /><rect x="114" y="39" width="505" height="332" rx="22" fill="#fffdf4" stroke="#aecbd5" strokeWidth="3" />
    <Thermometer x={252} y={281} value={20} min={0} max={30} label="Сув: 20 °C" /><Thermometer x={466} y={281} value={wet} min={0} max={30} color="#549dbf" label={`Влажен: ${wet} °C`} />
    <path d="M447 281h38v15h-38Z" fill="#b2d1db" stroke="#5c92a8" /><path d="M465 295v36" stroke="#8eb8c8" strokeWidth="5" />
    <path d="M432 339H498V355H432Z" fill="#82c8df" stroke="#5c92a8" />
    {[0,1,2].map(i => <path key={i} d={`M${525+i*23} ${280-wave(time+i,1)*5}q-9-14 0-30t0-28`} fill="none" stroke="#7a9fac" strokeWidth="2" opacity={.2+(20-wet)/30} strokeDasharray="4 4" />)}
  </Scene>;
  if(mode === "pressure") {
    const pressure=pressureAtAltitude(altitude);
    const angle=-120+(pressure-70000)/35000*240;
    return <Scene label={`Барометар на ${altitude} m: ${pressure} Pa, модел на стандардна атмосфера`}>
      <path d="M0 355 230 83 470 355Z" fill="#92afbb" /><path d="m169 155 61-72 70 82-48-15-20 16-21-20Z" fill="#f1f8f8" />
      <g transform={`translate(230 ${320-altitude*.055})`}><path d="M-18 22V-15Q0-30 18-15V22Z" fill="#e9a780" stroke="#39617a" strokeWidth="2" /><circle cy="-12" r="12" fill="#a9d9e2" /></g>
      <g transform="translate(579 202)"><circle r="127" fill="#fffdf4" stroke="#87b3c4" strokeWidth="9" /><circle r="105" fill="#eef6f5" stroke="#c4dce2" strokeWidth="2" />{Array.from({length:13},(_,i) => <path key={i} d="M0-87V-100" transform={`rotate(${-120+i*20})`} stroke="#476a83" strokeWidth="3" />)}<path d="M0 20V-81" transform={`rotate(${angle})`} stroke="#df7d67" strokeWidth="6" strokeLinecap="round" /><circle r="11" fill="#3d6781" /><text y="58" textAnchor="middle" fontSize="24" fontWeight="900" fill="#2d5770">{pressure} Pa</text></g>
      <SceneLabel x={111} y={386}>{altitude} m над море</SceneLabel>
    </Scene>;
  }
  return <Scene label={`Термометар: ${temperature} Целзиусови степени`}>
    <Sun x={640} y={82} /><Cloud x={135} y={102} scale={.7} /><path d="M0 333Q230 276 450 337T800 326V420H0Z" fill="#93c9a1" />
    <g transform="translate(400 37)"><path d="M-113 40V287H113V40Z" fill="#fbfbf2" stroke="#8daab6" strokeWidth="3" /><path d="m-137 41 137-34 137 34" fill="#8cb8c5" stroke="#638ba1" strokeWidth="3" />{[63,82,101,120,139,158,177,196,215,234,253].map(y => <path key={y} d={`M-105 ${y}H-55M55 ${y}H105`} stroke="#cfdfde" strokeWidth="7" />)}</g>
    <Thermometer x={398} y={285} value={temperature} label={`${temperature} °C`} />
    <Drop x={147} y={345+wave(time,1.4)*3} scale={.9} /><Tree x={661} y={354} scale={.65} color={temperature<0 ? "#99bba9" : "#67ad8b"} />
    <SceneLabel x={400} y={385} anchor="middle">Засенчена и проветрена метеоролошка куќичка</SceneLabel>
  </Scene>;
}

export function WindScene({night,strength,mode,direction}: {night:boolean;strength:number;mode:string;direction:string}) {
  const time=useSkyTime();
  const angle=({north:0,east:90,south:180,west:270} as Record<string,number>)[direction];
  const breeze=night ? [[560,275],[250,275],[230,120],[560,120],[560,275]] : [[230,275],[560,275],[560,120],[230,120],[230,275]];
  return <Scene label={mode === "breeze" ? `${night ? "Ноќен копнен" : "Дневен морски"} ветер, јачина ${strength}` : `Ветер од ${direction === "north" ? "север" : direction === "east" ? "исток" : direction === "south" ? "југ" : "запад"}`} night={night && mode === "breeze"}>
    {night && mode === "breeze" ? <><circle cx="700" cy="65" r="27" fill="#fff3cd" /><circle cx="711" cy="57" r="25" fill="#334466" /></> : <Sun x={705} y={65} r={25} />}
    <path d="M0 315H390V420H0Z" fill="#6fb8d0" /><path d="M390 315Q550 280 800 321V420H390Z" fill="#aad09e" /><path d="M390 315Q415 316 425 420H390Z" fill="#e4cf91" />
    {mode === "breeze" ? <><path data-wind-path="breeze" d={breeze.map((p,i) => `${i?"L":"M"}${p.join(" ")}`).join(" ")} fill="none" stroke="#ffffff66" strokeWidth="32" strokeLinejoin="round" />
      {strength>0 && <FlowDots points={breeze} count={12} duration={14-strength*.1} size={6} />}
      <FlowDots points={night ? [[250,275],[230,120]] : [[560,275],[560,120]]} count={strength ? 4 : 0} duration={14-strength*.1} color="#e38b70" size={7} />
      <SceneLabel x={160} y={357} color="#214e70">{night ? "Потопло море" : "Поладно море"}</SceneLabel><SceneLabel x={495} y={357} color="#345a54">{night ? "Поладно копно" : "Потопло копно"}</SceneLabel>
      <SceneLabel x={night?100:585} y={190} color={night ? "#fff6dd" : "#a05546"}>Топол воздух</SceneLabel><SceneLabel x={night?100:585} y={216} color={night ? "#fff6dd" : "#a05546"}>се издига</SceneLabel>
      <path d={night ? "M520 274H320m18-10-18 10 18 10" : "M280 274H480m-18-10 18 10-18 10"} fill="none" stroke="#3f769e" strokeWidth="4" />
    </> : <g transform="translate(400 203)"><circle r="135" fill="#fff9" stroke="#aacbd8" strokeWidth="2" /><g fill="#345e77" fontSize="20" fontWeight="900"><text x="0" y="-151" textAnchor="middle">С</text><text x="154" y="7">И</text><text x="0" y="172" textAnchor="middle">Ј</text><text x="-172" y="7">З</text></g><g transform={`rotate(${angle})`}><path d="M0-112V93m-15-20 15 20 15-20" stroke="#408aa8" strokeWidth="6" fill="none" />{strength>0 && <FlowDots points={[[0,-110],[0,110]]} count={7} duration={8-strength*.055} color="#55a9bd" />}<path d="M-7 45V-65L-27-40 0-86 27-40 7-65V45Z" fill="#e89772" stroke="#916a54" strokeWidth="2" /></g><circle r="9" fill="#3a687d" /></g>}
    <g transform={`translate(713 ${300-wave(time,strength*.025)*strength*.035}) rotate(${wave(time,1)*strength*.035})`}><path d="M0-76-22-44 0-9 22-44Z" fill="#f2bd66" stroke="#a77a48" strokeWidth="2" /><path d="M0-76V-9M-22-44H22" stroke="#e8f3ec" strokeWidth="2" /><path d="M0-9q12 13-4 24t4 21" fill="none" stroke="#57787e" strokeWidth="2" /></g>
  </Scene>;
}

export function CloudScene({kind,cooling,amount}: {kind:string;cooling:number;amount:number}) {
  const time=useSkyTime();
  const formed=cooling>=55;
  return <Scene label={`${kind === "rain" ? "Дожд" : kind === "snow" ? "Снег" : kind === "hail" ? "Град со силно нагорно струење" : "Магла при тлото"}; ладење ${cooling}%; дождомер ${amount} mm`}>
    <Sun x={90} y={68} r={25} /><path d="M0 340Q190 304 400 347T800 332V420H0Z" fill="#a2c99e" /><path d="M0 365Q100 345 213 377L223 420H0Z" fill="#77bcd0" />
    {[0,1,2].map(i => <path key={i} d={`M${70+i*38} ${290-wave(time,.9,i)*7}q-12-20 0-39t0-39`} fill="none" stroke="#d0a969" strokeWidth="3" strokeDasharray="5 5" />)}
    <SceneLabel x={24} y={184}>Невидлива</SceneLabel><SceneLabel x={24} y={209}>водна пареа</SceneLabel>
    <g opacity={.15+cooling*.0085}><Cloud x={420} y={116} scale={1.7} face color={kind === "hail" ? "#b9cbd8" : "#fff"} dark={kind === "hail"} />{formed && kind !== "fog" && Array.from({length:11},(_,i) => <circle key={i} cx={335+i%6*29} cy={96+Math.floor(i/6)*22} r="4" fill="#a0d6e5" />)}</g>
    {formed && kind === "fog" && <g opacity=".8"><Cloud x={300+wave(time,.3)*12} y={324} scale={1.4} /><Cloud x={510+wave(time,.2)*10} y={341} scale={1.7} /><Cloud x={697+wave(time,.25)*8} y={329} scale={1} /></g>}
    {formed && kind !== "fog" && Array.from({length:23},(_,i) => {const p=loop(time,kind === "snow" ? 7 : 2.6,i/23);const x=293+i%9*30+(kind === "snow" ? wave(time,1,i)*10 : 0);const y=155+p*175;return kind === "snow" ? <g key={i} transform={`translate(${x} ${y}) rotate(${time*15+i*20})`} stroke="#fff" strokeWidth="2.5"><path d="M-5 0H5M0-5V5m-4-4 8 8m0-8-8 8" /></g> : kind === "hail" ? <circle key={i} cx={x} cy={y} r="5" fill="#f5fcff" stroke="#74a8c3" /> : <path key={i} d={`M${x} ${y}l-3 13`} stroke="#438eaf" strokeWidth="3" strokeLinecap="round" />;})}
    {formed && kind === "hail" && <><FlowDots points={[[380,142],[370,73],[441,63],[469,140],[415,154],[380,142]]} count={6} color="#f3fcff" size={6} duration={4} /><path d="M520 160V70m-11 15 11-15 11 15" fill="none" stroke="#6f7dba" strokeWidth="3" /><SceneLabel x={550} y={96}>Нагорно</SceneLabel><SceneLabel x={550} y={120}>струење</SceneLabel></>}
    <g transform="translate(658 330)"><path d="M-38-112H38L24-80V28H-24V-80Z" fill="#ffffffb0" stroke="#608da5" strokeWidth="3" /><rect x="-21" y={25-amount*1.9} width="42" height={amount*1.9} fill="#60b9d2" opacity=".8" />{[0,10,20,30,40,50].map(n => <g key={n}><path d={`M27 ${25-n*1.9}h12`} stroke="#3a6984" strokeWidth="2" /><text x="45" y={30-n*1.9} fontSize="16" fill="#315b74">{n}</text></g>)}<SceneLabel x={0} y={66} anchor="middle">Дождомер · mm</SceneLabel></g>
    <Drop x={271} y={369+wave(time,1.5)*2} scale={.65} />
  </Scene>;
}

export function ClimateScene({mode,latitude,altitude,barrier}: {mode:string;latitude:number;altitude:number;barrier:boolean}) {
  const time=useSkyTime();
  if(mode === "latitude") {
    const a=Math.abs(latitude)/90;
    return <Scene label={`Сончеви зраци на географска ширина ${latitude} степени; поголемо распространување кон половите`}>
      <Sun x={130} y={83} r={37} /><path d="M0 340Q400 295 800 340V420H0Z" fill="#9ac7a4" />
      {[0,1,2,3,4].map(i => <path key={i} d={`M${165+i*17} ${85+i*8}L${310+i*(22+a*44)} 325`} stroke="#f3ba4e" strokeWidth="5" />)}
      <path d={`M310 338H${398+a*176}`} stroke="#e18c65" strokeWidth="12" strokeLinecap="round" /><SceneLabel x={400} y={389} anchor="middle">{a<.3 ? "Поконцентрирана сончева енергија" : "Истата енергија на поголема површина"}</SceneLabel>
      <Drop x={690} y={330+wave(time,1)*3} scale={.9} />
    </Scene>;
  }
  return <Scene label={mode === "altitude" ? `Искачување на ${altitude} m и намалување на температурата во примерниот модел` : `Планинска препрека ${barrier ? "вклучена" : "исклучена"}: влажна и посува страна`}>
    <Sun x={704} y={59} r={25} /><path d="M0 318H180V420H0Z" fill="#70b8d0" />
    <path d={barrier || mode === "altitude" ? "M170 340 416 85 667 340Z" : "M170 340 416 300 667 340Z"} fill="#93b69e" />
    {(barrier || mode === "altitude") && <path d="m362 141 54-56 61 62-38-10-22 19-20-20Z" fill="#e7f2ed" />}
    <path d="M0 363Q250 337 800 363V420H0Z" fill="#9ac69e" />
    {mode === "altitude" ? <g transform={`translate(${185+altitude*.071} ${324-altitude*.074})`}><Drop scale={.8} /><rect x="34" y="-34" width="131" height="43" rx="12" fill="#fff" stroke="#a0c1cc" /><text x="100" y="-7" textAnchor="middle" fontSize="21" fill="#315c74" fontWeight="900">{(24-altitude*.0065).toFixed(1)} °C</text></g> : <>
      <FlowDots points={barrier ? [[70,265],[235,246],[367,120],[432,115],[570,255],[747,271]] : [[70,265],[300,265],[520,265],[747,271]]} count={15} duration={8} />
      <Cloud x={barrier ? 300 : 470} y={barrier ? 164 : 225} scale={.7} />
      {barrier && Array.from({length:14},(_,i) => <path key={i} d={`M${250+i%7*14} ${188+loop(time,2,i/14)*85}l-4 12`} stroke="#468ba9" strokeWidth="3" />)}
      <SceneLabel x={45} y={75}>Влажен воздух од море</SceneLabel><SceneLabel x={575} y={340}>Посува страна</SceneLabel>
    </>}
  </Scene>;
}

export function BeltScene({latitude}: {latitude:number}) {
  const id=useId().replace(/:/g,"");
  const latY=(lat:number) => 216-Math.sin(lat*Math.PI/180)*166;
  const markerY=latY(latitude);
  const markerX=396-Math.cos(latitude*Math.PI/180)*166;
  const bands=[90,66.5,23.5,-23.5,-66.5,-90];
  const selected=heatBeltAt(latitude);
  return <Scene label={`Пет топлински појаси на Земјата, избрана ширина ${latitude} степени, ${heatBelts.find(b=>b.id===selected)!.name}`}>
    <defs><clipPath id={id}><circle cx="396" cy="216" r="166" /></clipPath></defs>
    <Sun x={70} y={90} r={30} />
    <g clipPath={`url(#${id})`}>{heatBelts.map((belt,i) => <rect key={belt.id} x="225" y={latY(bands[i])} width="343" height={latY(bands[i+1])-latY(bands[i])} fill={belt.color} opacity={selected===belt.id ? 1 : .65} />)}<path d="m280 141 36-37 59 21 12 39-39 29-12 31 36 20 5 73-27 26-25-42-18-63-35-34Z" fill="#659b8d" opacity=".5" /><path d="m425 107 54 18 59 28-21 24-51 2-21 55-23-40-23-29Z" fill="#659b8d" opacity=".5" /></g>
    <circle cx="396" cy="216" r="166" fill="none" stroke="#547b96" strokeWidth="3" />
    {[66.5,23.5,0,-23.5,-66.5].map(lat => <g key={lat}><path d={`M${396-Math.cos(lat*Math.PI/180)*166} ${latY(lat)}H${396+Math.cos(lat*Math.PI/180)*166}`} stroke={lat===0 ? "#c96a55" : "#668d9a"} strokeDasharray="5 4" strokeWidth={lat===0 ? 2.5 : 1} /><text x="582" y={latY(lat)+5} fontSize="16" fill="#345976">{lat===0 ? "Екватор 0°" : `${Math.abs(lat)}° ${lat>0?"С":"Ј"}`}</text></g>)}
    {[0,1,2].map(i => <path key={i} d={`M120 ${markerY-10+i*10}H${markerX-9}`} stroke="#f1b649" strokeWidth="3" strokeDasharray="7 5" />)}
    <circle cx={markerX} cy={markerY} r="9" fill="#e17e66" stroke="#fff" strokeWidth="3" />
    <SceneLabel x={396} y={29} anchor="middle">Северен Пол</SceneLabel><SceneLabel x={396} y={411} anchor="middle">Јужен Пол</SceneLabel>
  </Scene>;
}

function HabitatInfoSpot({ section, title, caption, x, y, width, height, captionY, onInspect }: {
  section: HabitatInfoSection; title: string; caption: string; x: number; y: number; width: number; height: number; captionY: number;
  onInspect: (section: HabitatInfoSection, trigger: SVGGElement) => void;
}) {
  return <g className="sw-habitat-hotspot" data-biome-info-target={section} role="button" tabIndex={0} aria-label={`Во пределот: ${title}`} aria-haspopup="dialog" onClick={event=>onInspect(section,event.currentTarget)} onKeyDown={event=>{if(event.key==="Enter"||event.key===" "){event.preventDefault();onInspect(section,event.currentTarget);}}}>
    <rect className="sw-habitat-touch" x={x} y={y} width={width} height={height} rx="18"/>
    <rect x={x+8} y={captionY-27} width={section==="characteristics"?138:section==="wildlife"?142:112} height="36" rx="12" fill="#fffdf2" stroke="#6b9bab" strokeWidth="2" pointerEvents="none"/>
    <text x={x+20} y={captionY} fill="#275e77" fontSize="24" fontWeight="900" pointerEvents="none">{caption} +</text>
  </g>;
}

export function BiomeScene({biome,plants,animals,season,onInspect}: {biome:BiomeId;plants:boolean;animals:boolean;season:number;onInspect?:(section:HabitatInfoSection,trigger:SVGGElement)=>void}) {
  const time=useSkyTime();
  const info=biomes.find(b=>b.id===biome)!;
  const desert=biome === "desert";
  const drySavanna=biome === "savanna" && season === 2;
  const cold=biome === "tundra" || biome === "taiga";
  const treeColor=biome === "deciduous" ? ["#85b282","#5caa81","#dfaa5d","#a3b3a5"][season] : "#60a68a";
  return <Scene interactive={!!onInspect} label={`${info.name}: ${info.plant}; ${info.animal}; ${info.rain}`}><g data-biome={biome} data-biome-season={season} data-biome-plants={plants} data-biome-animals={animals}>
    <Sun x={680} y={70} r={desert?39:27} />
    {biome !== "desert" && <Cloud x={156+wave(time,.2)*9} y={84} scale={biome === "rainforest" ? 1.2 : .6} color={biome === "rainforest" ? "#d7e3e6" : "#fff"} />}
    <path d="M0 280Q170 219 339 292T640 268 800 289V420H0Z" fill={desert ? "#dfbe7e" : drySavanna ? "#d5c388" : cold ? "#b5cac3" : "#9cc292"} />
    <path d="M0 347Q210 282 443 348T800 327V420H0Z" fill={desert ? "#cba66c" : drySavanna ? "#c4af6f" : biome === "tundra" ? "#a4bba2" : "#7eae84"} />
    {(biome === "rainforest" || biome === "deciduous" || biome === "taiga" || biome === "savanna") && (biome === "rainforest" ? [35,111,192,271,539,616,697,774] : biome === "savanna" ? [130,660] : [80,190,560,680]).map((x,i) => <Tree key={x} x={x} y={331+i%2*23} scale={biome === "savanna" ? .8 : .8+i%2*.4} kind={biome === "savanna" ? "acacia" : biome === "taiga" ? "pine" : biome === "deciduous" && season === 3 ? "bare" : biome === "rainforest" && i%2 ? "palm" : "leaf"} color={drySavanna ? "#969c61" : treeColor} />)}
    {biome === "rainforest" && <g fill="none" stroke="#4e927a" strokeWidth="4"><path d={`M115 220q${wave(time,.4)*5} 68 55 22t75 18`}/><path d={`M610 207q${wave(time,.5)*5} 65 52 17t66 22`}/></g>}
    {desert ? <><path d="M0 316Q170 198 352 316" fill="#edce91" /><Tree x={624} y={321} scale={.65} kind="palm" color="#86a57b" /><path d="M555 340q37-25 87 0" stroke="#83c0c6" strokeWidth="15" fill="none" /></> : Array.from({length:40},(_,i) => <path key={i} d={`M${i*21} ${375+i%3*12}q${wave(time,1,i)*3}-15 7-${biome === "savanna" ? 34 : biome === "steppe" ? 17 : 10}`} fill="none" stroke={drySavanna ? "#a18c4b" : cold ? "#7b9e7e" : "#5a9b6e"} strokeWidth="3" />)}
    {cold && <g fill="#f0f7f3"><path d="M0 296q80-25 153 7t139 8l-12 20-95-6-74 12-111-8Z" /><ellipse cx="620" cy="367" rx="68" ry="13" /></g>}
    {biome === "rainforest" && <path d="M340 329q-79 41-20 91h110q-100-54-36-91Z" fill="#8ac9d1" />}
    <Animal kind={biome === "rainforest" ? "toucan" : biome === "savanna" ? "giraffe" : biome === "steppe" ? "hare" : biome === "desert" ? "camel" : biome === "deciduous" ? "fox" : biome === "taiga" ? "bear" : "arctic"} x={412} y={biome === "rainforest" ? 264+wave(time,1)*2 : 351+wave(time,1.5)*2} scale={1.15} />
    {plants && <><path d="M82 197H222V244H82Z" fill="#fffdf2" stroke="#91b7ae" strokeWidth="2" /><SceneLabel x={152} y={227} anchor="middle">Растенија</SceneLabel></>}
    {animals && <><rect x="278" y={biome==="rainforest"?135:170} width="244" height="44" rx="14" fill="#fffdf2" stroke="#91b7ae" strokeWidth="2" /><SceneLabel x={400} y={biome==="rainforest"?164:199} anchor="middle">{info.animal}</SceneLabel><path d={`M400 ${biome==="rainforest"?179:214}L412 ${biome==="rainforest"?226:302}`} fill="none" stroke="#83a99b" strokeWidth="2" /></>}
    {biome === "deciduous" && season === 2 && Array.from({length:9},(_,i) => <ellipse key={i} cx={70+i*76+wave(time,1,i)*7} cy={180+loop(time,7,i/9)*160} rx="4" ry="8" fill="#e4ae60" />)}
    {onInspect&&<><g aria-hidden="true"><circle cx="704" cy="172" r="26" fill="#dceff0" stroke="#377c96" strokeWidth="3"/><ellipse cx="704" cy="172" rx="12" ry="26" fill="none" stroke="#377c96" strokeWidth="2"/><path d="M678 172H730M682 158Q704 170 726 158M682 186Q704 174 726 186" fill="none" stroke="#377c96" strokeWidth="2"/></g>
      <HabitatInfoSpot section="characteristics" title="Одлики на пределот" caption="Одлики" x={35} y={15} width={205} height={145} captionY={143} onInspect={onInspect}/>
      <HabitatInfoSpot section="wildlife" title="Растенија и животни" caption="Жив свет" x={285} y={biome==="rainforest"?180:235} width={250} height={170} captionY={biome==="rainforest"?337:265} onInspect={onInspect}/>
      <HabitatInfoSpot section="locations" title="Каде во светот?" caption="Каде?" x={610} y={115} width={170} height={145} captionY={242} onInspect={onInspect}/>
    </>}
  </g></Scene>;
}
