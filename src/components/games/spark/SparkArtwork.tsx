import { useId } from "react";
import { Boxes, Cable, Compass, Factory, Lightbulb, Magnet, ScanSearch, ShieldCheck, Split, ToggleRight, Zap } from "lucide-react";
import type { SparkIconName } from "@/data/sparkWorkshop";
import { circuitTerminals, type CircuitTerminal, type CircuitWire, type MagneticBarrier } from "@/data/sparkModels";

export function SparkIcon({name}:{name:SparkIconName}) {
  const Icon = {parts:Boxes,circuit:Cable,switch:ToggleRight,bulb:Lightbulb,energy:Zap,city:Factory,shield:ShieldCheck,magnet:Magnet,search:ScanSearch,field:Magnet,pieces:Split,compass:Compass}[name];
  return <Icon aria-hidden="true" />;
}
export type ComponentKind = "battery"|"bulb"|"switch"|"wire"|"buzzer";
const ink = "hsl(222 33% 31%)",gold = "hsl(42 95% 62%)",blue = "hsl(211 70% 55%)",red = "hsl(6 72% 61%)";

export function PartSymbol({kind,closed=false}:{kind:ComponentKind;closed?:boolean}) {
  return <g fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" strokeLinejoin="round">
    {kind === "battery" ? <><path d="M-40 0h30m0-28v56M10-16v32m0-16h30" /><text x="-28" y="-16" fill={ink} stroke="none" fontSize="19">+</text><text x="22" y="-15" fill={ink} stroke="none" fontSize="20">−</text></> : kind === "bulb" ? <><path d="M-43 0h17m52 0h17" /><circle r="26" /><path d="m-18-18 36 36m0-36-36 36" /></> : kind === "switch" ? <><path d="M-43 0h16m54 0h16M-23 0 22-18" className={closed ? "spark-symbol-switch is-closed" : "spark-symbol-switch"} /><circle cx="-25" r="3" fill={ink} /><circle cx="25" r="3" fill={ink} /></> : kind === "wire" ? <path d="M-43 0h86" /> : <><path d="M-25-29h50v58h-50Zm0 0q25 42 50 0M-42 0h17m50 0h17" /></>}
  </g>;
}

export function PartPicture({kind,lit=false}:{kind:ComponentKind;lit?:boolean}) {
  return <g>
    {kind === "battery" ? <><rect x="-27" y="-48" width="54" height="94" rx="8" fill={ink} /><path d="M-27-40q0-8 8-8h38q8 0 8 8v29h-54Z" fill="hsl(27 87% 65%)" /><rect x="-10" y="-54" width="20" height="7" rx="2" fill="hsl(221 15% 62%)" /><path d="M-8-27H8m-8-8v16M-8 29H8" stroke="white" strokeWidth="3" strokeLinecap="round" /></> : kind === "bulb" ? <><circle cy="-13" r={lit ? 43 : 35} fill={lit ? "hsl(42 95% 72% / .3)" : "transparent"} /><path d="M-20 18q-2-13-11-21-11-36 19-42 36-11 45 17 6 17-9 29-6 5-6 17" fill={lit ? "hsl(43 97% 75%)" : "hsl(200 72% 92%)"} stroke={ink} strokeWidth="2.5" /><path d="m-12-9 12 16L12-9M-12 9v18m24-18v18" fill="none" stroke={lit ? "hsl(31 78% 42%)" : ink} strokeWidth="2" /><rect x="-19" y="19" width="38" height="25" rx="3" fill="hsl(220 18% 65%)" stroke={ink} strokeWidth="2" /><path d="m-16 25 32-2m-32 10 32-2M-8 45H8" stroke={ink} strokeWidth="3" /></> : kind === "switch" ? <><rect x="-49" y="-31" width="98" height="66" rx="9" fill={ink} /><rect x="-29" y="-20" width="58" height="44" rx="4" fill={red} /><path d="M-12-9v11m20 0a8 8 0 1 0 0 1" fill="none" stroke="white" strokeWidth="2" /></> : kind === "wire" ? <><path d="M-47 18q24-73 60-22t42-11" fill="none" stroke={red} strokeWidth="10" strokeLinecap="round" /><path d="M-47 30q24-73 60-22t42-11" fill="none" stroke={blue} strokeWidth="10" strokeLinecap="round" /><path d="m-49 18-12 9m116-42 12-6m-116 51-12 9m116-42 12-6" stroke="hsl(27 63% 52%)" strokeWidth="5" strokeLinecap="round" /></> : <><path d="M-19 29v23m38-23v23" stroke={ink} strokeWidth="4" /><ellipse cy="-6" rx="46" ry="37" fill={ink} /><ellipse cy="-10" rx="16" ry="10" fill="hsl(222 21% 14%)" /><path d="M-46-7v20q46 45 92 0V-7" fill={ink} /><circle cy="-9" r="6" fill="hsl(222 21% 12%)" /></>}
  </g>;
}

export function ComponentScene({kind}:{kind:ComponentKind}) {
  return <svg className="spark-svg" viewBox="0 0 600 250" role="img" aria-label="Компонента лево и нејзиниот шематски симбол десно">
    <rect x="45" y="35" width="205" height="180" rx="22" fill="hsl(212 55% 94%)" /><rect x="350" y="35" width="205" height="180" rx="22" fill="hsl(42 80% 95%)" />
    <g transform="translate(148 125)"><PartPicture kind={kind} /></g><g transform="translate(452 125)"><PartSymbol kind={kind} /></g>
    <path d="M275 125h49m-12-9 12 9-12 9" fill="none" stroke="hsl(219 22% 61%)" strokeWidth="3" strokeLinecap="round" />
  </svg>;
}

export function BuilderScene({wires,selected,lit,onSelect}:{wires:readonly CircuitWire[];selected:CircuitTerminal|null;lit:boolean;onSelect?:(terminal:CircuitTerminal)=>void}) {
  const targets = [{x:60,y:125,labelX:115,labelY:170},{x:172,y:125,labelX:215,labelY:170},{x:342,y:171,labelX:398,labelY:226},{x:440,y:54,labelX:496,labelY:110}];
  return <svg className="spark-svg" viewBox="0 0 600 330" role={onSelect ? "group" : "img"} aria-label={lit ? "Светилката свети: двата различни контакта се поврзани со двата пола на батеријата" : "Батерија и светилка со четири одделни приклучока"}>
    {wires.map(([from,to],i)=>{const a=circuitTerminals.find(t=>t.id===from)!,b=circuitTerminals.find(t=>t.id===to)!;return <path key={`${from}-${to}`} d={`M${a.x} ${a.y}C${a.x} ${a.y+85} ${b.x} ${b.y+85} ${b.x} ${b.y}`} fill="none" stroke={i%2 ? blue : red} strokeWidth="5" strokeLinecap="round" />;})}
    <rect x="94" y="214" width="145" height="65" rx="12" fill={ink} /><path d="M94 226q0-12 12-12h45v65h-45q-12 0-12-12" fill="hsl(27 87% 65%)" /><text x="117" y="254" textAnchor="middle" fontSize="24" fontWeight="800" fill="white">+</text><text x="215" y="254" textAnchor="middle" fontSize="24" fontWeight="800" fill="white">−</text>
    <g transform="translate(430 125)"><PartPicture kind="bulb" lit={lit} /></g><path d="M430 169v11m16-30h6M115 214v-6m100 6v-6" stroke={ink} strokeWidth="3" />
    {circuitTerminals.map((point,i)=>{const target=targets[i];return <g key={point.id} className={onSelect ? "spark-scene-contact" : undefined} role={onSelect ? "button" : undefined} tabIndex={onSelect ? 0 : undefined} aria-label={onSelect ? `На сликата: ${point.label}` : undefined} aria-pressed={onSelect ? selected===point.id : undefined} onClick={()=>onSelect?.(point.id)} onKeyDown={event=>{if(onSelect&&(event.key==="Enter"||event.key===" ")){event.preventDefault();onSelect(point.id);}}}>{onSelect&&<><title>{point.label} · допри за да поврзеш</title><rect className="spark-scene-hit" x={target.x} y={target.y} width="112" height="112" rx="14" /></>}<path d={`M${target.labelX} ${target.labelY} ${point.x} ${point.y}`} stroke={ink} strokeWidth="2" strokeDasharray="4 4" /><circle cx={point.x} cy={point.y} r="9" fill={selected === point.id ? gold : "white"} stroke={selected === point.id ? "hsl(29 85% 47%)" : ink} strokeWidth="3" /><circle cx={target.labelX} cy={target.labelY} r="17" fill={selected===point.id ? "hsl(29 85% 47%)" : ink} /><text x={target.labelX} y={target.labelY+6} textAnchor="middle" fontSize="19" fontWeight="800" fill="white" pointerEvents="none">{i+1}</text></g>;})}
    <text x="166" y="309" textAnchor="middle" fontSize="16" fill={ink}>1,5 V</text>
  </svg>;
}

export function CircuitScene({closed=true,charged=true,cells=1,bulbs=1,brightness=.4,consumer="bulb",view="current"}:{closed?:boolean;charged?:boolean;cells?:number;bulbs?:number;brightness?:number;consumer?:"bulb"|"buzzer"|"motor";view?:"current"|"charges"|"energy"}) {
  const powered = closed && charged;
  const id = useId();
  const positions = bulbs === 1 ? [300] : bulbs === 2 ? [230,370] : [180,300,420];
  return <svg className={`spark-svg spark-circuit${powered ? " is-powered" : ""}`} viewBox="0 0 600 350" role="img" aria-label={`${closed ? "Затворено" : "Отворено"} струјно коло со ${cells} ${cells===1 ? "батерија" : "батерии"} и ${consumer === "bulb" ? `${bulbs} светилки` : consumer === "buzzer" ? "зујалка" : "моторче"}${powered ? ": потрошувачот работи" : ": потрошувачот не работи"}`}>
    <defs><radialGradient id={id}><stop stopColor="hsl(43 100% 68%)" stopOpacity=".75" /><stop offset="1" stopColor="hsl(43 100% 68%)" stopOpacity="0" /></radialGradient></defs>
    <path d="M270 275H75V90H525v75m0 40v70H330" fill="none" stroke="hsl(220 26% 51%)" strokeWidth="5" strokeLinecap="round" />
    {powered && <path className={`spark-flow is-${view}`} d="M270 275H75V90H525V275H330" fill="none" stroke={view === "charges" ? blue : view === "energy" ? "hsl(32 97% 54%)" : "hsl(159 65% 39%)"} strokeWidth={view === "charges" ? 6 : 3} strokeDasharray={view === "charges" ? "1 21" : "9 12"} strokeLinecap="round" />}
    {positions.map(x=><g key={x} transform={`translate(${x} 90)`}><circle r="43" fill="hsl(212 55% 97%)" />{consumer === "bulb" ? <><circle r="61" fill={powered ? `url(#${id})` : "transparent"} opacity={.25+brightness*.75} /><circle r="29" fill={powered ? `hsl(43 96% ${88-brightness*21}%)` : "hsl(213 30% 91%)"} stroke={ink} strokeWidth="3" /><path d="m-20-20 40 40m0-40-40 40" stroke={ink} strokeWidth="2.5" /></> : consumer === "buzzer" ? <><PartSymbol kind="buzzer" />{powered && [0,1,2].map(i=><path key={i} className="spark-buzz-wave" style={{animationDelay:`${i*.17}s`}} d={`M${40+i*13} ${-16-i*7}q${13+i*3} ${16+i*7} 0 ${32+i*14}`} fill="none" stroke="hsl(270 59% 60%)" strokeWidth="3" />)}</> : <><circle r="29" fill="hsl(169 53% 85%)" stroke={ink} strokeWidth="3" /><g className={powered ? "spark-motor is-spinning" : "spark-motor"}>{[0,120,240].map(angle=><path key={angle} d="M0 0q-28-35-13-32 32 0 13 32" transform={`rotate(${angle})`} fill="hsl(168 43% 44%)" />)}</g><circle r="5" fill={ink} /></>}</g>)}
    <g transform="translate(525 185) rotate(90)"><rect x="-26" y="-29" width="52" height="58" fill="hsl(212 55% 97%)" /><circle cx="-20" r="4" fill="white" stroke={ink} strokeWidth="3" /><circle cx="20" r="4" fill="white" stroke={ink} strokeWidth="3" /><path d={closed ? "M-20 0H20" : "M-20 0 17-25"} stroke={ink} strokeWidth="4" strokeLinecap="round" /></g>
    <rect x="269" y="240" width="62" height="76" fill="hsl(212 55% 97%)" />
    {Array.from({length:cells},(_,i)=>{const start=300-cells*10+i*20;return <g key={i}><path d={`M${start} 275h5m0-25v50m9-39v28m0-14h6`} fill="none" stroke={charged ? ink : "hsl(220 13% 66%)"} strokeWidth="3" /></g>;})}
    <path d={`M270 275H${300-cells*10}M${300+cells*10} 275H330`} stroke={ink} strokeWidth="3" />
    <text x="259" y="258" textAnchor="middle" fontSize="19" fontWeight="800" fill={ink}>+</text><text x="341" y="258" textAnchor="middle" fontSize="20" fontWeight="800" fill={ink}>−</text>
    <text x="300" y="335" textAnchor="middle" fontSize="16" fontWeight="700" fill={ink}>{cells} × 1,5 V{charged ? "" : " · истрошена"}</text>
  </svg>;
}

export function EnergyRoute({step,powered,appliance}:{step:number;powered:boolean;appliance:number}) {
  return <svg className="spark-svg" viewBox="0 0 600 330" role="img" aria-label="Електрична енергија од електроцентрала, преку далноводи до дом и електричен уред">
    <path d="M0 279q180-51 320-8t280-13v72H0Z" fill="hsl(158 38% 85%)" /><path d="M39 210h141v79H39Z" fill="hsl(214 37% 58%)" /><path d="M55 143h22v67H55Zm50-18h22v85h-22Z" fill="hsl(212 25% 72%)" /><path d="M39 221h141" stroke={ink} strokeWidth="3" />
    {[310,376].map((x,i)=><g key={x}><path d={`M${x} ${97+i*11}v177m-39-120h78m-68-25h58m-46 45-23 100m33-100 23 100`} fill="none" stroke="hsl(215 26% 47%)" strokeWidth="4" /></g>)}
    <path d="M180 229q80-95 130-74t66 0 90 55" fill="none" stroke={step>=1 ? "hsl(33 96% 52%)" : "hsl(215 21% 68%)"} strokeWidth="4" strokeDasharray={step>=1 ? "8 7" : undefined} className={step>=1 ? "spark-energy-route" : ""} />
    <path d="M449 211h116v78H449Zm-11 0 69-58 69 58" fill="hsl(38 69% 81%)" stroke={ink} strokeWidth="3" /><rect x="490" y="238" width="26" height="51" fill={ink} /><rect x="530" y="227" width="22" height="29" rx="2" fill={powered && step>=2 ? gold : "hsl(213 24% 78%)"} />
    <circle cx="110" cy="253" r="21" fill="hsl(211 32% 36%)" /><path d="m115 237-14 18h13l-9 16" fill="none" stroke={gold} strokeWidth="4" />
    {step>=2 && <g transform="translate(326 46)"><rect x="-58" y="-23" width="116" height="49" rx="12" fill={powered ? "hsl(42 91% 83%)" : "hsl(213 24% 89%)"} stroke={ink} strokeWidth="2" /><text x="0" y="8" textAnchor="middle" fontSize="19" fontWeight="800" fill={ink}>{["Светлина","Ладење","Перење","Слика + звук"][appliance]}</text></g>}
  </svg>;
}

export function SafetyScene({kind}:{kind:number}) {
  return <svg className="spark-svg" viewBox="0 0 600 290" role="img" aria-label={["Оштетена електрична жица со видлив внатрешен проводник","Мокра рака до електричен уред","Метален предмет близу до штекер","Фен близу до вода","Електричен уред пред чистење"][kind]}>
    <rect x="115" y="28" width="370" height="234" rx="22" fill="hsl(40 74% 94%)" />
    {kind===0 ? <><path d="M135 155h118m94 0h119" stroke={blue} strokeWidth="18" strokeLinecap="round" /><path d="M249 155q29-24 49 0t51 0" fill="none" stroke="hsl(25 76% 53%)" strokeWidth="4" /><path d="m264 143 13-15m35 27 13 16" stroke="hsl(25 76% 53%)" strokeWidth="3" /></> : kind===1 ? <><rect x="324" y="100" width="91" height="104" rx="13" fill={ink} /><circle cx="369" cy="144" r="20" fill="hsl(213 37% 79%)" /><path d="M176 182v-52q10-16 17 0v-20q10-14 17 0v-9q10-15 17 0v26q10-15 19-3v58Z" fill="hsl(25 79% 82%)" stroke="hsl(16 47% 47%)" strokeWidth="3" />{[181,213,242].map(x=><path key={x} d={`M${x} 69q-12 18 0 20 12-2 0-20`} fill="hsl(198 75% 63%)" />)}</> : kind===2 ? <><rect x="309" y="75" width="105" height="132" rx="15" fill="white" stroke={ink} strokeWidth="3" /><circle cx="361" cy="141" r="33" fill="hsl(212 33% 91%)" stroke={ink} strokeWidth="2" /><circle cx="350" cy="140" r="5" fill={ink} /><circle cx="373" cy="140" r="5" fill={ink} /><path d="m160 192 105-65m-13-4 17-11" stroke="hsl(217 12% 59%)" strokeWidth="11" strokeLinecap="round" /></> : kind===3 ? <><path d="M143 172h170l-23 52H164Z" fill="hsl(201 64% 83%)" stroke={ink} strokeWidth="3" /><path d="M149 182q80-13 158 0" fill="none" stroke={blue} strokeWidth="5" /><path d="M376 79h51v58h-51l-25 21-21-34 46-45Zm10 57v64h28v-64" fill="hsl(6 72% 75%)" stroke={ink} strokeWidth="3" /></> : <><rect x="190" y="83" width="146" height="122" rx="12" fill="hsl(214 37% 66%)" stroke={ink} strokeWidth="3" /><path d="M336 172q61-12 78 17m0-7v15m8-15v15" fill="none" stroke={ink} strokeWidth="5" /><path d="m150 184 39-54 27 17-39 54Z" fill="hsl(159 47% 70%)" stroke={ink} strokeWidth="2" /></>}
    <path d="m279 49 20-34 20 34Z" fill={gold} stroke={ink} strokeWidth="2" /><path d="M299 25v10m0 6v1" stroke={ink} strokeWidth="3" strokeLinecap="round" />
  </svg>;
}

export function BarMagnet({flipped=false,width=136}:{flipped?:boolean;width?:number}) {
  return <g><rect x="0" y="0" width={width/2} height="48" rx="5" fill={flipped ? blue : red} /><rect x={width/2} y="0" width={width/2} height="48" rx="5" fill={flipped ? red : blue} /><text x={width/4} y="32" textAnchor="middle" fill="white" fontSize="23" fontWeight="900">{flipped ? "S" : "N"}</text><text x={width*3/4} y="32" textAnchor="middle" fill="white" fontSize="23" fontWeight="900">{flipped ? "N" : "S"}</text></g>;
}
export function PolesScene({leftFlipped,rightFlipped,active,interaction}:{leftFlipped:boolean;rightFlipped:boolean;active:boolean;interaction:"attract"|"repel"}) {
  return <svg className={`spark-svg spark-poles${active ? ` is-${interaction}` : ""}`} viewBox="0 0 600 280" role="img" aria-label={active ? interaction === "attract" ? "Различни полови се привлекуваат" : "Исти полови се одбиваат" : "Два магнета пред пуштање"}>
    <path d="M55 197h490" stroke="hsl(219 25% 78%)" strokeWidth="3" strokeDasharray="6 8" />
    <g transform="translate(105 114)"><g className="spark-magnet-left"><BarMagnet flipped={leftFlipped} /></g></g><g transform="translate(359 114)"><g className="spark-magnet-right"><BarMagnet flipped={rightFlipped} /></g></g>
    {active && <g stroke={interaction === "attract" ? "hsl(155 57% 41%)" : "hsl(27 87% 52%)"} fill="none" strokeWidth="4" strokeLinecap="round"><path d={interaction === "attract" ? "M260 138h27m-8-7 8 7-8 7M340 138h-27m8-7-8 7 8 7" : "M287 138h-27m8-7-8 7 8 7M313 138h27m-8-7 8 7-8 7"} /></g>}
  </svg>;
}

export function MaterialPicture({kind}:{kind:string}) {
  return <g stroke={ink} strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round">
    {kind === "nail" ? <><path d="M0-40v79l-5-10V-40" fill="hsl(215 16% 69%)" /><path d="M-14-40h28v7h-28Z" fill="hsl(215 16% 69%)" /></> : kind === "clip" ? <path d="M-19 29v-56q0-28 22-26 20 0 20 23v55q0 21-18 21-15 0-15-20v-51q0-12 11-11 10 0 10 11v46" fill="none" stroke="hsl(216 17% 50%)" strokeWidth="5" /> : kind === "copper" ? <path d="M-45 30q19-99 53-8t43-34" fill="none" stroke="hsl(23 67% 53%)" strokeWidth="9" /> : kind === "foil" ? <path d="m-44-27 71-12 21 66-73 14Z" fill="hsl(216 16% 80%)" /> : kind === "wood" ? <><rect x="-49" y="-23" width="98" height="46" rx="4" fill="hsl(32 48% 67%)" /><path d="M-38-10h61m-42 15h58m-63 9h43" fill="none" stroke="hsl(29 40% 44%)" /></> : kind === "plastic" ? <><path d="M-36-22h72v57h-72Z" fill="hsl(144 48% 69%)" /><path d="M-28-32h18v10h-18Zm38 0h18v10H10Z" fill="hsl(144 48% 69%)" /></> : kind === "glass" ? <><circle r="38" fill="hsl(192 72% 87% / .6)" /><path d="M-21-18q9-12 19-12" stroke="white" strokeWidth="6" /></> : <><circle r="37" fill="hsl(216 16% 71%)" /><circle r="17" fill="hsl(212 55% 97%)" /></>}
  </g>;
}
export function MaterialTest({kind,tested,magnetic}:{kind:string;tested:boolean;magnetic:boolean}) {
  return <svg className="spark-svg" viewBox="0 0 600 280" role="img" aria-label={tested ? magnetic ? "Примерокот се придвижува кон магнетот" : "Примерокот останува на подлогата" : "Примерок и магнет пред проверка"}>
    <path d="M50 230h500" stroke="hsl(219 25% 78%)" strokeWidth="3" /><g transform="translate(389 116)"><BarMagnet /></g><g style={{translate:tested && magnetic ? "95px 0" : "0 0"}} className="spark-specimen"><g transform="translate(200 158)"><MaterialPicture kind={kind} /></g></g>
    {tested && magnetic && <path d="M278 84q38-18 77 0m-10-9 10 9-13 3" fill="none" stroke="hsl(155 57% 41%)" strokeWidth="3" />}
  </svg>;
}
export function FieldScene({distance,strength,barrier,moves,tested}:{distance:number;strength:number;barrier:MagneticBarrier;moves:boolean;tested:boolean}) {
  const clipX = 340-distance*2.4;
  return <svg className="spark-svg" viewBox="0 0 600 290" role="img" aria-label="Магнет и челична спојувалка на подлога, со избрана преграда и растојание">
    <path d="M37 235h525" stroke="hsl(219 25% 78%)" strokeWidth="3" />
    <g transform="translate(395 125)"><BarMagnet width={140} /><text x="70" y="-18" textAnchor="middle" fontSize="16" fontWeight="700" fill={ink}>{strength===1 ? "Послаб" : "Посилен"}</text></g>
    {[0,1,2].flatMap(i=>[-1,1].map(side=><path key={`${i}-${side}`} d={`M395 149C${285-i*75-(strength-1)*30} ${149+side*(77+i*25)} ${608+i*15} ${149+side*(77+i*25)} 535 149`} fill="none" stroke="hsl(268 65% 63%)" strokeWidth="2" opacity={.35-i*.08} strokeDasharray="5 7" />))}
    {barrier !== "air" && <rect x="352" y="64" width="19" height="160" rx="3" fill={barrier === "steel" ? "hsl(216 18% 64%)" : barrier === "glass" ? "hsl(193 70% 82% / .6)" : barrier === "cloth" ? "hsl(6 65% 80%)" : "hsl(42 77% 90%)"} stroke={ink} strokeWidth="2" />}
    <g className="spark-specimen" style={{translate:tested && moves ? `${330-clipX}px 0` : "0 0"}}><g transform={`translate(${clipX} 190) scale(.55)`}><MaterialPicture kind="clip" /></g></g>
    <path d={`M${clipX} 264H340m${clipX-340} -6v12m${340-clipX} -12v12`} fill="none" stroke="hsl(219 25% 62%)" strokeWidth="2" />
  </svg>;
}
export function MagnetPieces({count}:{count:number}) {
  return <svg className="spark-svg" viewBox="0 0 600 270" role="img" aria-label={`${count} ${count===1 ? "магнет со" : "парчиња магнет, секое со"} северен и јужен пол`}>
    {Array.from({length:count},(_,i)=><g key={i} transform={`translate(${300-(count*(count===4 ? 105 : 170)+(count-1)*16)/2+i*((count===4 ? 105 : 170)+16)} 110)`}><BarMagnet width={count===4 ? 105 : 170} /></g>)}
    {count>1 && <text x="300" y="220" textAnchor="middle" fontSize="19" fontWeight="800" fill={ink}>Секое парче има N и S</text>}
  </svg>;
}

export function CompassScene({rotation,nearby}:{rotation:number;nearby:boolean}) {
  return <svg className="spark-svg" viewBox="0 0 600 350" role="img" aria-label={nearby ? "Близок магнет ја отклонува магнетната игла" : "Куќиштето се врти, а магнетната игла останува приближно кон север"}>
    <text x="279" y="30" textAnchor="middle" fontSize="15" fontWeight="800" fill={ink}>ПРИБЛИЖНО КОН СЕВЕР</text><path d="M279 42V65m-7-15 7-8 7 8" fill="none" stroke={ink} strokeWidth="2" />
    <circle cx="279" cy="193" r="107" fill="hsl(220 27% 34%)" /><g transform={`rotate(${rotation} 279 193)`}><circle cx="279" cy="193" r="94" fill="hsl(212 55% 97%)" stroke="hsl(214 25% 65%)" strokeWidth="2" />{[0,90,180,270].map((angle,i)=><g key={angle} transform={`rotate(${angle} 279 193)`}><path d="M279 103v14" stroke={ink} strokeWidth="3" /><text x="279" y="135" textAnchor="middle" fontSize="18" fontWeight="900" fill={ink}>{["С","И","Ј","З"][i]}</text></g>)}</g>
    <g className="spark-compass-needle" style={{transform:`rotate(${nearby ? 90 : 0}deg)`,transformOrigin:"279px 193px"}}><path d="m279 127-15 66h30Z" fill={red} /><path d="m279 259-15-66h30Z" fill={blue} /><text x="279" y="172" textAnchor="middle" fontSize="13" fontWeight="900" fill="white">N</text></g><circle cx="279" cy="193" r="7" fill={ink} />
    {nearby && <g transform="translate(414 169)"><BarMagnet flipped width={132} /></g>}
  </svg>;
}
