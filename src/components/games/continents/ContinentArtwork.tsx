import { useId } from "react";
import { atlasContinents, reliefTypes, type AtlasContinentId } from "@/data/continentExplorer";

export const project = (longitude: number, latitude: number) => [450 + longitude * 2.5, 225 - latitude * 2.5];
const polygon = (points: readonly (readonly number[])[]) => points.map(([lon, lat], i) => `${i ? "L" : "M"}${project(lon, lat).join(" ")}`).join(" ") + "Z";

export function AtlasMap({ selected, onSelect, location, ring = false }: { selected?: AtlasContinentId; onSelect?: (id: AtlasContinentId) => void; location?: [number, number]; ring?: boolean }) {
  return <svg className="atlas-world" viewBox="0 0 900 450" role={onSelect ? "group" : "img"} aria-label="Поедноставена светска карта со екватор и почетен меридијан">
    <rect width="900" height="450" rx="5" fill="#e7f0f0" />
    {[-60,-30,30,60].map(lat => <path key={lat} d={`M0 ${project(0,lat)[1]}H900`} stroke="#cbdcdd" strokeDasharray="3 6" />)}
    {[-120,-60,60,120].map(lon => <path key={lon} d={`M${project(lon,0)[0]} 0V450`} stroke="#cbdcdd" strokeDasharray="3 6" />)}
    {atlasContinents.map((c, index) => <g key={c.id} className={onSelect ? "atlas-map-region" : undefined} role={onSelect ? "button" : undefined} tabIndex={onSelect ? 0 : undefined} aria-label={onSelect ? `На картата: ${c.name}` : undefined} aria-pressed={onSelect ? selected === c.id : undefined} onClick={() => onSelect?.(c.id)} onKeyDown={e => { if (onSelect && (e.key === "Enter" || e.key === " ")) { e.preventDefault(); onSelect(c.id); } }} opacity={selected && selected !== c.id ? .42 : 1}>
      <path d={polygon(c.points)} fill={c.color} stroke={selected === c.id ? "#213e50" : "#fff"} strokeWidth={selected === c.id ? 3 : 1.5} strokeLinejoin="round" />
      {("islands" in c ? c.islands : []).map((points,i) => <path key={i} d={polygon(points)} fill={c.color} stroke="#fff" strokeWidth="1.5" />)}
      <g transform={`translate(${project(c.center[0],c.center[1]).join(" ")})`} pointerEvents="none"><circle r="17" fill={selected === c.id ? "#213e50" : "#fff"} stroke="#213e50" strokeWidth="1.5" /><text textAnchor="middle" y="6" fontSize="18" fontWeight="800" fill={selected === c.id ? "#fff" : "#213e50"}>{index+1}</text></g>
    </g>)}
    <path d="M0 225H900" stroke="#c85c48" strokeWidth="2" strokeDasharray="7 5" pointerEvents="none" />
    <path d="M450 0V450" stroke="#315f78" strokeWidth="2" strokeDasharray="7 5" pointerEvents="none" />
    <g fontSize="15" fontFamily="Nunito, sans-serif" fill="#42616d" pointerEvents="none"><text x="20" y="216" fill="#a84235">Екватор 0°</text><text x="463" y="26" fill="#315f78">Гринич 0°</text><text x="252" y="180">Атлантски</text><text x="263" y="199">Океан</text><text x="20" y="292">Тихи Океан</text><text x="607" y="304">Индиски Океан</text><text x="585" y="382">Јужен Океан</text><text x="75" y="25">Северен Леден Океан</text></g>
    {ring && <path className="atlas-fire-ring" d="M110 65 140 105 160 160 210 210 250 250 270 330 290 360M850 50 820 100 810 150 760 205 730 245 800 285 850 330" fill="none" stroke="#c85c48" strokeWidth="5" strokeDasharray="8 6" />}
    {location && <g transform={`translate(${project(location[0],location[1]).join(" ")})`} className="atlas-position"><circle r="19" fill="#c85c48" fillOpacity=".18" /><circle r="10" fill="#c85c48" stroke="#fff" strokeWidth="3" /><path d="M0-26V-18M0 18V26M-26 0H-18M18 0H26" stroke="#9b352b" strokeWidth="2" /></g>}
  </svg>;
}

export function PlateDiagram({ mode, amount }: { mode: "mountain" | "basin"; amount: number }) {
  const lift = amount * 1.1;
  const top = mode === "mountain" ? `M0 180H220Q270 ${180-lift} 320 ${180-lift}T420 180H640` : `M0 155H220L255 ${155+lift*.7}H385L420 155H640`;
  return <svg viewBox="0 0 640 340" role="img" aria-label={mode === "mountain" ? `Модел на издигање планина, движење ${amount}%` : `Модел на спуштање котлина, движење ${amount}%`}>
    <rect width="640" height="340" fill="#e8f1f2" />
    <path d={`${top}V340H0Z`} fill="#d5aa7c" />
    {[20,45,70].map((offset,i) => <path key={offset} d={top} transform={`translate(0 ${offset})`} fill="none" stroke={["#b38561","#a37055","#805b4d"][i]} strokeWidth="14" />)}
    <path d={top} fill="none" stroke="#659481" strokeWidth="10" />
    <rect y="303" width="640" height="37" fill="#715750" />
    {mode === "basin" && <g stroke="#614d46" strokeWidth="3" strokeDasharray="7 4"><path d="M220 155 280 303M420 155 360 303" /></g>}
    <g fill="#254b5a" fontSize="17" fontWeight="800"><text x="40" y="112">ЛИТОСФЕРА</text><text x="320" y="55" textAnchor="middle">{mode === "mountain" ? "Издигање на планина" : "Спуштање на котлина"}</text></g>
    <g stroke="#c85c48" strokeWidth="5" fill="none" strokeLinecap="round">{mode === "mountain" ? <><path d={`M${90+amount*.4} 260h70m-14-12 14 12-14 12`} /><path d={`M${550-amount*.4} 260h-70m14-12-14 12 14 12`} /></> : <path d={`M320 ${80+amount*.2}v40m-12-14 12 14 12-14`} />}</g>
    <text x="320" y="328" textAnchor="middle" fill="#fff" fontSize="15">Подлабоки, жешки слоеви на Земјата</text>
  </svg>;
}

export function VolcanoDiagram({ stage, part, geyser, onSelect }: { stage: number; part: string; geyser: boolean; onSelect?:(part:string)=>void }) {
  return <svg viewBox="0 0 640 400" role={!geyser&&onSelect?"group":"img"} aria-label={geyser ? "Пресек на гејзер: подземната вода се загрева и излегува на површината" : "Пресек на вулкан со лежиште на магма, канал, кратер и купа"}>
    <rect width="640" height="400" fill="#e8f1f2" /><path d="M0 248H640V400H0Z" fill="#d4b391" />
    {!geyser && <path d="M100 248 282 111H342L530 248Z" fill={stage === 3 ? "#806b64" : "#967b69"} stroke={part === "cone" ? "#c85c48" : "#735c50"} strokeWidth={part === "cone" ? 5 : 2} />}
    <path d="M0 296H640M0 345H640" stroke="#b88f71" strokeWidth="7" />
    <ellipse cx="312" cy="350" rx="78" ry="29" fill="#d9704c" stroke={part === "chamber" ? "#923f32" : "#e3a36b"} strokeWidth="5" />
    <path d={geyser ? "M290 240V305Q330 322 345 282V240Z" : "M301 345 305 115H321L330 345Z"} fill={geyser ? "#68b9cb" : stage ? "#e67c44" : "#b6543d"} stroke={part === "channel" ? "#923f32" : "none"} strokeWidth="4" />
    {geyser ? <><path d="M312 240V128" stroke="#68b9cb" strokeWidth={stage ? 18 : 5} strokeLinecap="round" />{stage > 0 && <g fill="none" stroke="#68b9cb" strokeWidth="8" strokeLinecap="round"><path d="M312 143q-39-53-70-10M312 143q38-66 70-13M312 125V80" /></g>}<text x="365" y="285" fontSize="17" fill="#224757">Подземна вода</text><text x="380" y="358" fontSize="17" fill="#813c31">Извор на топлина</text><text x="335" y="90" fontSize="18" fill="#224757">Топла вода и пареа</text></> : <>
      <ellipse cx="313" cy="112" rx="29" ry="8" fill="#554940" stroke={part === "crater" ? "#c85c48" : "#a37d62"} strokeWidth="4" />
      {stage >= 2 && <><path d="M313 110q-25-42-46-45m46 45q20-57 50-67m-50 67V41" fill="none" stroke={stage === 3 ? "#967368" : "#e57843"} strokeWidth="8" strokeLinecap="round" /><path d="M338 121 390 162 424 169 469 215" fill="none" stroke={stage === 3 ? "#5a514d" : "#e57843"} strokeWidth="12" strokeLinecap="round" /><g fill="#a3a4a0" opacity=".65"><circle cx="305" cy="55" r="24" /><circle cx="340" cy="38" r="26" /><circle cx="284" cy="30" r="22" /></g></>}
      <g fontSize="17" fontWeight={part ? "800" : "600"} fill="#244653"><text x="26" y="360">Лежиште на магма</text><path d="M199 353H231" stroke="#244653" /><text x="345" y="310">Вулкански канал</text><path d="M324 300H339" stroke="#244653" /><text x="375" y="111">Кратер</text><path d="M344 108H365" stroke="#244653" /><text x="455" y="245">Купа</text>{stage >= 2 && <text x="458" y="175" fill="#9f392b">{stage === 3 ? "Стврдната лава" : "Лава"}</text>}<text x="274" y="356" fill="#fff">Магма</text></g>
    </>}
    {!geyser&&onSelect&&<><text x="18" y="30" fontSize="19" fill="#244653" fontWeight="800" pointerEvents="none">☝ Допри дел од вулканот</text>{[{id:"cone",name:"Вулканска купа",x:100,y:135,w:430,h:113},{id:"chamber",name:"Лежиште на магма",x:210,y:300,w:200,h:98},{id:"channel",name:"Вулкански канал",x:267,y:150,w:104,h:170},{id:"crater",name:"Кратер",x:261,y:62,w:104,h:90}].map(target=><g key={target.id} className="atlas-part-target" role="button" tabIndex={0} aria-label={`На моделот: ${target.name}`} aria-pressed={part===target.id} onClick={()=>onSelect(target.id)} onKeyDown={e=>{if(e.key==="Enter"||e.key===" "){e.preventDefault();onSelect(target.id);}}}><rect x={target.x} y={target.y} width={target.w} height={target.h} rx="15" fill="transparent"/></g>)}</>}
  </svg>;
}

export function QuakeDiagram({ depth, fired, sea }: { depth: number; fired: boolean; sea: boolean }) {
  const focus = 165 + depth * 1.4;
  return <svg viewBox="0 0 640 380" role="img" aria-label={`Земјотрес: хипоцентар на длабочина ${depth} моделски единици и епицентар веднаш над него${sea ? ", под море" : ""}`}>
    <rect width="640" height="380" fill="#e8f1f2" />
    {sea && <><path d={fired ? "M0 93Q90 76 160 93T300 93Q345 28 395 93T640 93V145H0Z" : "M0 93Q80 86 160 93T320 93T480 93T640 93V145H0Z"} fill="#6eafc1" /><text x="430" y="64" fontSize="17" fill="#234a59">{fired ? "Бран по поместување на дното" : "Море"}</text></>}
    <path d={sea && fired ? "M0 145H290L315 132H350L380 145H640V380H0Z" : "M0 145H640V380H0Z"} fill="#d6b28b" />
    <path d="M0 205H640M0 265H640M0 325H640" stroke="#bc946f" strokeWidth="9" />
    <path d="M245 380 370 145" stroke="#6e5e55" strokeWidth="4" />
    <path d={`M320 145V${focus}`} stroke="#ac4d40" strokeDasharray="5 5" strokeWidth="2" />
    {fired && [34,65,97,132].map(r => <circle key={r} cx="320" cy={focus} r={r} fill="none" stroke="#b45143" strokeWidth="2" opacity={.7-r/250} />)}
    <circle cx="320" cy={focus} r="9" fill="#c85c48" stroke="#fff" strokeWidth="2" />
    <circle cx="320" cy="145" r="8" fill="#264c60" stroke="#fff" strokeWidth="2" />
    <g fontSize="18" fontWeight="800" fill="#244653"><text x="50" y="125">Епицентар</text><path d="M168 120H270L313 141" fill="none" stroke="#244653" /><text x="365" y={focus+7}>Хипоцентар</text><path d={`M332 ${focus}H358`} stroke="#244653" /></g>
    {!sea && <g transform="translate(111 111)"><path d="M-24 31V0H24V31" fill="#fff" stroke="#446573" strokeWidth="2" /><path d="m-30 0 30-25 30 25" fill="#c85c48" /><path d="M-5 31V12H7V31" fill="#7b9ca5" /></g>}
  </svg>;
}

export function ErosionDiagram({ agent, amount }: { agent: string; amount: number }) {
  const freeze = agent === "ice" || agent === "heat";
  const shift = amount * 1.8;
  return <svg viewBox="0 0 640 360" role="img" aria-label={freeze ? `Постепено распукување на карпа: ${amount}%` : `Разорување, пренесување и таложење на материјал: ${amount}%`}>
    <rect width="640" height="360" fill="#e8f1f2" />
    {freeze ? <>
      <path d="M115 300 135 130 225 85 340 100 398 160 423 300Z" fill="#9d9990" />
      <path d={`M270 102 250 173 286 212 270 300L${280+amount*.35} 300 ${296+amount*.25} 212 ${260+amount*.25} 173 ${280+amount*.2} 103Z`} fill={agent === "ice" ? "#9ed5e4" : "#e6b66b"} stroke="#4b6871" strokeWidth="2" />
      {amount > 55 && <path d={`M${430+amount*.3} 298l10-35 35 6 8 29Z`} fill="#9d9990" />}
      {agent === "ice" ? <><text x="420" y="88" fontSize="31" fill="#3c839c">❄</text><text x="413" y="126" fontSize="17" fill="#244653">Вода → мраз</text></> : <><circle cx="465" cy="85" r="29" fill={amount < 50 ? "#e7b35a" : "#e8ecea"} stroke="#b58149" strokeWidth="2" /><text x="410" y="143" fontSize="17" fill="#244653">{amount < 50 ? "Загревање: ширење" : "Ладење: собирање"}</text></>}
      <text x="50" y="336" fontSize="17" fill="#244653">{agent === "ice" ? "Мразот зафаќа поголем волумен и ја проширува пукнатината." : "Повтореното ширење и собирање го ослабува карпестиот материјал."}</text>
    </> : <>
      <path d={`M0 155 95 115 180 ${125+amount*.5} 280 255H640V360H0Z`} fill="#c9a270" />
      <path d={`M0 155 95 115 180 ${125+amount*.5} 280 255H640`} fill="none" stroke="#8f775a" strokeWidth="4" />
      {agent === "water" ? <path d={`M105 115Q150 155 185 ${180+amount*.3}T305 270Q375 280 470 275`} fill="none" stroke="#559bb8" strokeWidth="12" strokeLinecap="round" /> : <g fill="none" stroke="#7098a6" strokeWidth="3"><path d="M40 65H235q25 0 25-20t-28-8M90 87H300q30 0 30-18M225 123H398q24 0 24-18" /></g>}
      {Array.from({length:18},(_,i) => <circle key={i} cx={110+(i%6)*12+shift} cy={155+Math.floor(i/6)*12+amount*.85} r={4+i%3} fill="#886242" />)}
      <path d={`M380 275Q440 ${275-amount*.6} 520 275Z`} fill="#b98a55" />
      <g fontSize="17" fontWeight="800" fill="#244653"><text x="25" y="45">Разорување</text><text x="249" y="181">Пренесување</text><text x="423" y="315">Акумулација</text></g>
    </>}
  </svg>;
}

export function ReliefDiagram({ type, amount }: { type: typeof reliefTypes[number]["id"]; amount: number }) {
  const id = useId().replace(/:/g, "");
  const p = amount / 100;
  return <svg viewBox="0 0 640 360" role="img" aria-label={`${reliefTypes.find(t => t.id === type)!.name} релјеф, развој ${amount}%`}>
    <defs><pattern id={id} width="24" height="21" patternUnits="userSpaceOnUse"><path d="M0 20H24M12 0V20" fill="none" stroke="#9b9b86" strokeWidth="1" /></pattern></defs>
    <rect width="640" height="360" fill="#e8f1f2" /><circle cx="530" cy="65" r="28" fill="#e9c278" />
    <path d="M0 250Q150 175 310 240T640 220V360H0Z" fill="#b1c2a5" />
    {type === "volcanic" && <><path d={`M85 300 285 ${250-p*150}H330L550 300Z`} fill="#9c7e69" /><path d={`M330 ${250-p*150} 410 ${275-p*70} 470 300`} fill="none" stroke="#d86d4d" strokeWidth={4+p*10} /><path d="M0 310H640V360H0Z" fill="#a08267" /></>}
    {(type === "marine" || type === "lake") && <><path d={`M0 135H${290-p*85}V290H0Z`} fill="#a9967d" /><path d={`M${290-p*85} 180H640V360H${290-p*85}Z`} fill={type === "marine" ? "#639fb3" : "#7eb9b9"} /><path d={`M${290-p*85} 290Q${350-p*65} ${290-p*50} 420 310H180Z`} fill="#d4b57c" />{[0,1,2].map(i => <path key={i} d={`M${310+i*95-p*35} ${220+i*18}q25-${p*18} 50 0`} fill="none" stroke="#e5f5f4" strokeWidth="4" />)}{type === "lake" && <path d="M530 180 600 130 640 180" fill="#92ad94" />}</>}
    {type === "desert" && <><rect y="180" width="640" height="180" fill="#e4c586" /><path d={`M0 280Q${130+p*90} ${240-p*150} ${240+p*100} 280T640 280V360H0Z`} fill="#cfaa69" /><path d={`M140 320Q${340+p*70} ${270-p*90} 530 320T640 320V360H140Z`} fill="#bb8e50" /><path d={`M40 100H${210+p*120}m-20-9 20 9-20 9`} fill="none" stroke="#7e8d83" strokeWidth="3" /></>}
    {(type === "river" || type === "glacial") && <><path d={`M0 300 140 80 240 ${155+p*100}Q320 ${210+p*150} 400 ${155+p*100}L510 80 640 300V360H0Z`} fill="#92a38b" /><path d={`M240 ${170+p*85}Q320 ${230+p*100} 400 ${170+p*85}L375 320Q320 345 265 320Z`} fill={type === "glacial" ? "#c2e0e3" : "#a78d70"} />{type === "river" ? <path d={`M320 ${240+p*65}q-50 12 0 28t0 28`} fill="none" stroke="#589bb2" strokeWidth="13" /> : <><path d={`M200 100 290 ${140+p*140} 350 ${140+p*140} 430 100 350 80 280 80Z`} fill="#d5edf0" /><path d={`M320 ${125+p*65}v55m-10-13 10 13 10-13`} fill="none" stroke="#447a94" strokeWidth="3" /></>}</>}
    {type === "karst" && <><path d="M0 155H640V360H0Z" fill="#c1baa3" /><rect y="155" width="640" height="205" fill={`url(#${id})`} /><ellipse cx="320" cy="267" rx={15+p*150} ry={8+p*60} fill="#5f645b" /><path d={`M305 155v${65+p*50}`} stroke="#70b4c8" strokeWidth={5+p*8} /><path d={`M225 ${230-p*10}l8 ${p*30} 8-${p*30}M360 ${215-p*10}l10 ${p*45} 10-${p*45}`} fill="#c1baa3" /><text x="420" y="120" fontSize="18" fill="#244653">Растворање</text></>}
  </svg>;
}

export function RockDiagram({ process, step, parent }: { process: string; step: number; parent: string }) {
  const metamorphic = process === "change";
  const color = process === "cool" ? (step === 3 ? "#7e817a" : "#dd7851") : process === "layers" ? "#b59b76" : "#c4bdaf";
  return <svg viewBox="0 0 640 330" role="img" aria-label={`Модел за ${process === "cool" ? "ладење магма" : process === "layers" ? "напластување материјал" : "изменување карпа без топење"}, фаза ${step+1}`}>
    <rect width="640" height="330" fill="#e8f1f2" />
    {process === "layers" ? <><path d="M110 85H530V280H110Z" fill="#b5d4dc" />{Array.from({length:step+1},(_,i) => <rect key={i} x="110" y={250-i*35} width="420" height="35" fill={["#a88b69","#ccb68b","#897c67","#bca681"][i]} />)}{step < 3 && Array.from({length:14},(_,i) => <circle key={i} cx={130+i*29} cy={100+i%3*24} r="4" fill="#8d765b" />)}</> : <><path d={`M200 250 180 130 270 85 420 110 460 220 390 275 260 270Z`} fill={color} stroke="#65716d" strokeWidth="3" />{metamorphic || step === 3 ? Array.from({length:8},(_,i) => <path key={i} d={`M${200+i*8} ${140+i*15}q90 ${metamorphic ? (i%2?25:-25) : 8} 210 ${i%2?10:-10}`} fill="none" stroke={metamorphic && parent === "granite" ? "#77786e" : "#f0e8db"} strokeWidth={metamorphic ? 7 : 3} opacity=".75" />) : <g fill="#f2b35e"><circle cx="280" cy="145" r="13" /><circle cx="356" cy="210" r="19" /><circle cx="375" cy="145" r="9" /></g>}{metamorphic && step > 0 && <g fill="none" stroke="#b45240" strokeWidth="5"><path d="M95 185h60m-12-10 12 10-12 10M545 185h-60m12-10-12 10 12 10" /><path d="M290 305q-15-20 0-36m35 36q-15-20 0-36m35 36q-15-20 0-36" /></g>}</>}
    <text x="320" y="42" textAnchor="middle" fill="#244653" fontSize="19" fontWeight="800">{process === "cool" ? ["Жешка магма или лава","Почнува ладење","Се создаваат кристали","Цврста вулканска карпа"][step] : process === "layers" ? ["Материјалот се таложи","Се натрупуваат нови слоеви","Слоевите се набиваат","Материјалот се поврзува во карпа"][step] : ["Почетна цврста карпа","Се зголемуваат топлина и притисок","Се менуваат минералите и структурата",parent === "granite" ? "Гнајс од гранит" : "Мермер од варовник"][step]}</text>
  </svg>;
}
