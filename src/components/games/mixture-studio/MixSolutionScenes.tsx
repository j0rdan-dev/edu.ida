import type { ReactNode } from "react";
import { solutionBalance } from "@/data/mixtureStudio";
import { MixScene, MixTouch } from "./MixUI";
import { useMixTime, wave, phase } from "./MixMotion";

const ink = "#172a48", blue = "#2547aa", lime = "#d7f15f", orange = "#f39d4e", water = "#b9e8f1";
function Text({ x, y, children, small = false, fill = ink }: { x: number; y: number; children: ReactNode; small?: boolean; fill?: string }) {
  return <text x={x} y={y} textAnchor="middle" fontSize={small ? 24 : 29} fontWeight="750" fill={fill} stroke="white" strokeWidth="4" paintOrder="stroke">{children}</text>;
}
function Bench() {
  return <><rect width="800" height="450" rx="24" fill="#f7f9fd" /><path d="M22 381H778" stroke="#ccd6e7" strokeWidth="4" /><path d="M40 399H760" stroke="#e4eaf4" strokeWidth="12" strokeLinecap="round" /><g stroke="#e4eaf4" strokeWidth="1">{Array.from({ length: 15 }, (_, i) => <path key={i} d={`M${40 + i * 50} 26V366`} />)}</g></>;
}
function Glass({ x, y = 100, width = 240, height = 250, level = .72, children, fill = water }: { x: number; y?: number; width?: number; height?: number; level?: number; children?: ReactNode; fill?: string }) {
  const top = y + height * (1 - level);
  return <g>{level > 0 && <rect x={x + 5} y={top} width={width - 10} height={Math.max(0, height * level - 5)} rx="10" fill={fill} fillOpacity=".75" />}<path d={`M${x} ${y}V${y + height - 16}Q${x} ${y + height} ${x + 16} ${y + height}H${x + width - 16}Q${x + width} ${y + height} ${x + width} ${y + height - 16}V${y}`} fill="none" stroke={blue} strokeWidth="6" strokeLinecap="round" /><path d={`M${x - 8} ${y}H${x + width + 8}`} stroke={blue} strokeWidth="5" strokeLinecap="round" />{level > 0 && <path d={`M${x + 16} ${top}H${x + width - 16}`} stroke="#65b6ca" strokeWidth="3" />}{[.2,.4,.6,.8].map(n => <path key={n} d={`M${x + width - 29} ${y + height * n}h20`} stroke={blue} strokeWidth="2" />)}{children}</g>;
}
function Crystal({ x, y, size = 12, color = orange }: { x: number; y: number; size?: number; color?: string }) {
  return <g transform={`translate(${x} ${y})`}><path d={`M0 ${-size}L${size} ${-size * .45}V${size * .6}L0 ${size}L${-size} ${size * .45}V${-size * .6}Z`} fill={color} stroke={ink} strokeWidth="2" /><path d={`M${-size} ${-size * .6}L0 0L${size} ${-size * .45}M0 0V${size}`} fill="none" stroke={ink} strokeWidth="1.5" /></g>;
}
function Particles({ x, y, width, height, count = 12, color = orange, time = 0, size = 7, movement = 1 }: { x: number; y: number; width: number; height: number; count?: number; color?: string; time?: number; size?: number; movement?: number }) {
  return <g>{Array.from({ length: count }, (_, i) => <circle key={i} cx={x + 15 + ((i * 61 + 17) % Math.max(1, width - 30)) + wave(time, 1.1, i) * movement * 5} cy={y + 13 + ((i * 47 + 3) % Math.max(1, height - 26)) + wave(time, .8, i * 2) * movement * 4} r={size} fill={color} stroke={ink} strokeWidth="1.4" />)}</g>;
}
export type MatterKind = "rock" | "water" | "air" | "light";
export function MatterScene({ kind, onSelect }: { kind: MatterKind; onSelect: (value: MatterKind) => void }) {
  const t = useMixTime();
  return <MixScene label="Допри камен, вода, воздух или светлина и спореди ги нивните својства" interactive><Bench />
    <path d="M49 274L65 206L125 174L177 219L173 282Z" fill="#aeb8cf" stroke={ink} strokeWidth="4" /><path d="M65 206L120 233L177 219M120 233L125 174M120 233L112 282" fill="none" stroke="#73809f" strokeWidth="3" />
    <Glass x={229} y={164} width={144} height={127} /><g transform={`translate(500 ${227 + wave(t, 1.6) * 3})`}><path d="M-59 24Q-79-30-35-63Q0-84 35-63Q80-25 53 27L7 54L-10 48Z" fill="#d7f15f" stroke={ink} strokeWidth="4" /><path d="M-10 48L-2 63H9L7 54M4 64Q-25 88 0 111" fill="none" stroke={ink} strokeWidth="3" /><Particles x={-48} y={-53} width={95} height={85} count={7} time={t} color="#8ba13a" size={4} /></g>
    <g transform="translate(668 210)"><path d="M-48-27H-16L11-48V47L-16 27H-48Z" fill={blue} stroke={ink} strokeWidth="4" /><path d="M15-35L79-65V65L15 35Z" fill="#ffe39c" fillOpacity=".8" />{[-1,0,1].map(i => <path key={i} d={`M28 ${i * 18}h${25 + phase(t, 2, i * .25) * 23}`} stroke={orange} strokeWidth="5" strokeLinecap="round" />)}</g>
    {(["rock","water","air","light"] as const).map((id, i) => <MixTouch key={id} label={`Избери ${["камен","вода","воздух","светлина"][i]}`} x={20 + i * 195} y={140} width={175} height={180} selected={kind === id} onSelect={() => onSelect(id)} />)}
    {["Камен","Вода","Воздух","Светлина"].map((s,i) => <Text key={s} x={108 + i * 195} y={122} small>{s}</Text>)}
    <Text x={400} y={355}>{kind === "light" ? "Светлина → електромагнетна енергија" : "Материја → има маса и зафаќа простор"}</Text>
    <Text x={400} y={421} small>{kind === "air" ? "И воздухот во балонот има маса и волумен." : kind === "light" ? "Светлосниот зрак не е материјална состојка." : kind === "water" ? "Течноста го менува обликот според садот." : "Цврстото тело има свој облик."}</Text>
  </MixScene>;
}

export type ComponentCase = "dry" | "liquid" | "air" | "sparkling";
export const componentCases: Record<ComponentCase, { first: string; second: string; states: string }> = {
  dry: { first: "Ориз", second: "Сол", states: "цврсто + цврсто" }, liquid: { first: "Вода", second: "Оцет", states: "течно + течно" }, air: { first: "Азот", second: "Кислород", states: "гас + гас" }, sparkling: { first: "Вода", second: "Јаглерод диоксид", states: "течно + гас" },
};
export function ComponentsScene({ kind, amount, onAmount }: { kind: ComponentCase; amount: number; onAmount: (amount: number) => void }) {
  const t = useMixTime(), c = componentCases[kind], gas = kind === "air";
  return <MixScene label={`${c.first}${amount === 2 ? ` и ${c.second}` : " самостојно"}; допри ги состојките за да составиш смеса`} interactive><Bench />
    <Glass x={270} y={113} width={255} height={234} level={kind === "dry" ? 0 : gas ? .9 : .7} fill={gas ? "#edf1fa" : water} />
    {kind === "dry" ? <g>{Array.from({ length: 25 }, (_, i) => <ellipse key={i} cx={295 + (i * 43 % 205)} cy={239 + (i * 31 % 91)} rx="11" ry="5" fill="#fff5ce" stroke={ink} strokeWidth="1.5" transform={`rotate(${i * 17} ${295 + (i * 43 % 205)} ${239 + (i * 31 % 91)})`} />)}{amount === 2 && Array.from({ length: 18 }, (_, i) => <Crystal key={i} x={291 + i * 47 % 210} y={248 + i * 23 % 85} size={5} color="#d7f15f" />)}</g> : <><Particles x={282} y={gas ? 137 : 197} width={228} height={gas ? 193 : 133} count={16} color={blue} time={t} size={6} />{amount === 2 && <Particles x={284} y={gas ? 132 : 197} width={228} height={gas ? 196 : 131} count={8} color={orange} time={t} size={8} />}{kind === "sparkling" && amount === 2 && [0,1,2,3].map(i => <circle key={i} cx={316 + i * 49} cy={328 - phase(t, 5, i * .23) * 122} r="6" fill="white" stroke="#64aabd" strokeWidth="2" />)}</>}
    <path d="M187 229H245L228 213M245 229L228 245M610 229H550L568 213M550 229L568 245" fill="none" stroke={blue} strokeWidth="7" strokeLinecap="round" />
    <MixTouch label={`Само ${c.first}`} x={32} y={120} width={165} height={200} selected={amount === 1} onSelect={() => onAmount(1)}><rect x="45" y="140" width="139" height="153" rx="22" fill="#d7e5fb" stroke={blue} strokeWidth="4" /><Text x={114} y={199} small>{c.first}</Text><Text x={114} y={240} small>1 состојка</Text></MixTouch>
    <MixTouch label={`Додај ${c.second}`} x={602} y={120} width={165} height={200} selected={amount === 2} onSelect={() => onAmount(2)}><rect x="614" y="140" width="139" height="153" rx="22" fill="#fff0dc" stroke={orange} strokeWidth="4" /><Text x={684} y={199} small>{kind === "sparkling" ? "CO₂" : c.second}</Text><Text x={684} y={240} small>+ состојка</Text></MixTouch>
    <Text x={400} y={64}>{amount === 2 ? `Смеса: ${c.states}` : "Двете состојки уште не се измешани"}</Text>
    <Text x={400} y={422} small>{kind === "sparkling" ? "Портокаловите точки се модел на растворениот гас." : "Мешањето ги здружува состојките; тие не исчезнуваат."}</Text>
  </MixScene>;
}

export function ProportionsScene({ rice, beans, onRice, onBeans }: { rice: number; beans: number; onRice: () => void; onBeans: () => void }) {
  const total = rice + beans, ratio = Math.round(rice / total * 100);
  return <MixScene label={`Смеса со ${rice} делови ориз и ${beans} делови грав; допри состојка за да додадеш дел`} interactive><Bench />
    <path d="M193 176H607Q586 338 400 352Q216 336 193 176Z" fill="#e7edf9" stroke={blue} strokeWidth="5" /><ellipse cx="400" cy="176" rx="207" ry="45" fill="white" stroke={blue} strokeWidth="5" />
    {Array.from({ length: rice * 4 }, (_, i) => <ellipse key={`r${i}`} cx={237 + (i * 67 % 326)} cy={187 + (i * 29 % 96)} rx="13" ry="6" fill="#fff3bf" stroke={ink} strokeWidth="1.5" transform={`rotate(${i * 37} ${237 + i * 67 % 326} ${187 + i * 29 % 96})`} />)}
    {Array.from({ length: beans * 3 }, (_, i) => <path key={`b${i}`} d="M-11-12Q12-18 15 1Q9 18-7 12Q-21 1-11-12Z" transform={`translate(${246 + i * 71 % 307} ${189 + i * 41 % 102}) rotate(${i * 21})`} fill={orange} stroke={ink} strokeWidth="2" />)}
    <MixTouch label="Додај дел ориз" x={25} y={122} width={150} height={210} onSelect={onRice}><ellipse cx="100" cy="212" rx="45" ry="20" fill="#fff3bf" stroke={ink} strokeWidth="3" /><Text x={100} y={164} small>Ориз +</Text><Text x={100} y={284}>{rice}</Text></MixTouch>
    <MixTouch label="Додај дел грав" x={625} y={122} width={150} height={210} onSelect={onBeans}><path d="M674 188Q730 167 732 216Q713 246 679 227Q655 209 674 188Z" fill={orange} stroke={ink} strokeWidth="3" /><Text x={700} y={164} small>Грав +</Text><Text x={700} y={284}>{beans}</Text></MixTouch>
    <Text x={400} y={66}>{rice} : {beans} · вкупно {total} делови</Text><rect x="175" y="367" width="450" height="29" rx="14" fill={orange} /><rect x="175" y="367" width={450 * rice / total} height="29" rx="14" fill="#fff3bf" /><Text x={400} y={430} small>Ориз {ratio}% · грав {100 - ratio}% (делови во моделот)</Text>
  </MixScene>;
}

export type MixtureKind = "saltwater" | "oilwater" | "granite" | "milk" | "brass" | "air";
export const mixtureNames: Record<MixtureKind, string> = { saltwater: "Сол + вода", oilwater: "Масло + вода", granite: "Гранит", milk: "Млеко", brass: "Месинг", air: "Воздух" };
function Sample({ kind, x, y, width, height, detailed = false, time = 0 }: { kind: MixtureKind; x: number; y: number; width: number; height: number; detailed?: boolean; time?: number }) {
  if (kind === "granite") return <g><rect x={x} y={y} width={width} height={height} rx="16" fill="#d9c8c2" stroke={ink} strokeWidth="3" />{Array.from({ length: detailed ? 24 : 14 }, (_, i) => <path key={i} d="M-12-8L3-14L17-1L8 14L-10 10Z" transform={`translate(${x + 20 + i * 43 % (width - 40)} ${y + 22 + i * 39 % (height - 42)})`} fill={["#6d7482", "#f8eee1", "#bc9387"][i % 3]} stroke="#656775" strokeWidth="1" />)}</g>;
  if (kind === "brass") return <g><rect x={x} y={y} width={width} height={height} rx="16" fill="#ddb54a" stroke={ink} strokeWidth="3" /><path d={`M${x + 15} ${y + 15}h${width - 30}`} stroke="#fff0ad" strokeWidth="8" />{detailed && <g aria-label="Модел: бакарни кругови и цинкови квадрати се распределени низ легурата">{Array.from({ length: 18 }, (_, i) => {
    const cx = x + 28 + i % 6 * (width - 56) / 5, cy = y + 43 + Math.floor(i / 6) * (height - 67) / 2;
    return i % 3 === 1 ? <rect key={i} x={cx - 9} y={cy - 9} width="18" height="18" rx="2" fill={blue} stroke={ink} strokeWidth="1.5" /> : <circle key={i} cx={cx} cy={cy} r="10" fill="#f4e0a4" stroke={ink} strokeWidth="1.5" />;
  })}</g>}</g>;
  return <g><rect x={x} y={y} width={width} height={height} rx="16" fill={kind === "milk" ? "#fffdf1" : kind === "air" ? "#eef1f8" : water} stroke={ink} strokeWidth="3" />{kind === "oilwater" && <rect x={x + 2} y={y + 2} width={width - 4} height={height * .37} rx="13" fill="#f2cf5d" />}{detailed && kind !== "oilwater" && <Particles x={x + 3} y={y + 3} width={width - 6} height={height - 6} count={kind === "milk" ? 11 : 18} color={kind === "milk" ? orange : blue} time={time} size={kind === "milk" ? 12 : 6} />}</g>;
}
export function MixtureTypesScene({ kind, detail, onSelect }: { kind: MixtureKind; detail: boolean; onSelect: (value: MixtureKind) => void }) {
  const time = useMixTime(), homogeneous = kind === "saltwater" || kind === "brass" || kind === "air", ids = Object.keys(mixtureNames) as MixtureKind[];
  return <MixScene label={`${mixtureNames[kind]} — ${homogeneous ? "хомогена" : "хетерогена"} смеса; допри друг пример`} interactive><Bench />
    <Sample kind={kind} x={55} y={86} width={290} height={167} time={time} /><path d="M367 166H421L406 151M421 166L406 181" fill="none" stroke={blue} strokeWidth="6" /><Sample kind={kind} x={450} y={86} width={290} height={167} detailed={detail} time={time} />
    <Text x={200} y={54}>Со голо око</Text><Text x={595} y={54}>{detail ? kind === "saltwater" || kind === "air" || kind === "brass" ? "Модел на честички" : "Поглед одблиску" : "Вклучи поглед одблиску"}</Text>
    <Text x={400} y={292}>{homogeneous ? "Хомогена → рамномерен состав" : "Хетерогена → различни делови / фази"}</Text>
    {ids.map((id,i) => <MixTouch key={id} label={`Избери ${mixtureNames[id]}`} x={10 + i * 130} y={310} width={130} height={130} selected={kind === id} onSelect={() => onSelect(id)}><Sample kind={id} x={23 + i * 130} y={319} width={105} height={75} /><Text x={75 + i * 130} y={426} small>{["Солена","Масло","Гранит","Млеко","Месинг","Воздух"][i]}</Text></MixTouch>)}
  </MixScene>;
}

export type SolutionPart = "solvent" | "solute" | "solution";
function SugarParticles({ amount, dissolved, x = 240, y = 195, width = 295, height = 135, time }: { amount: number; dissolved: number; x?: number; y?: number; width?: number; height?: number; time: number }) {
  const count = Math.round(amount * 4), dissolvedCount = Math.round(dissolved * 4), columns = Math.max(1, Math.min(8, Math.floor((width - 28) / 29))), firstX = x + (width - (columns - 1) * 29) / 2;
  return <>{Array.from({ length: count }, (_, i) => i < dissolvedCount ? <circle key={i} cx={x + 16 + i * 59 % (width - 32) + wave(time, .7, i) * 4} cy={y + 14 + i * 43 % (height - 28) + wave(time, .9, i) * 3} r="5.5" fill={orange} stroke={ink} strokeWidth="1" /> : <Crystal key={i} x={firstX + (i - dissolvedCount) % columns * 29} y={y + height - 6 - Math.floor((i - dissolvedCount) / columns) * 18} size={7} />)}</>;
}
export function DissolvingScene({ step, part, onSelect }: { step: number; part: SolutionPart; onSelect: (value: SolutionPart) => void }) {
  const t = useMixTime(), dissolved = 6 * step / 100;
  return <MixScene label={`Растворање шеќер: ${Math.round(dissolved * 4)} од 24 моделни честички распрснати; допри растворувач, растворена супстанца или раствор`} interactive><Bench />
    <Glass x={235} y={94} width={330} height={258} level={.7}><SugarParticles amount={6} dissolved={dissolved} time={t} /></Glass>
    <g stroke={blue} fill="none" strokeWidth="3"><path d="M217 222H151V170H83M582 320H650V170H717" /></g>
    <MixTouch label="Избери растворувач вода" x={23} y={104} width={170} height={175} selected={part === "solvent"} onSelect={() => onSelect("solvent")}><path d="M107 124Q62 179 74 203Q108 245 138 203Q150 179 107 124" fill={water} stroke={blue} strokeWidth="3" /><Text x={108} y={263} small>Вода</Text></MixTouch>
    <MixTouch label="Избери шеќер" x={608} y={104} width={170} height={175} selected={part === "solute"} onSelect={() => onSelect("solute")}><Crystal x={692} y={180} size={41} /><Text x={692} y={263} small>Шеќер</Text></MixTouch>
    <MixTouch label="Избери раствор" x={235} y={95} width={330} height={258} selected={part === "solution"} onSelect={() => onSelect("solution")} />
    <Text x={400} y={52}>Истите 24 честички · различен распоред</Text><Text x={400} y={421} small>{step === 100 ? "Шеќерот е присутен и кога не го гледаме со голо око." : "Модел: честичките од шеќерот се распрснуваат во водата."}</Text>
  </MixScene>;
}

export type SolubilityKind = "salt" | "sugar" | "chalk" | "oil" | "vinegar";
export const solubilityNames: Record<SolubilityKind, string> = { salt: "Сол", sugar: "Шеќер", chalk: "Креда", oil: "Масло", vinegar: "Оцет" };
export function SolubilityScene({ kind, step, onSelect }: { kind: SolubilityKind; step: number; onSelect: (value: SolubilityKind) => void }) {
  const t = useMixTime(), soluble = kind === "salt" || kind === "sugar" || kind === "vinegar", ids = Object.keys(solubilityNames) as SolubilityKind[];
  return <MixScene label={`${solubilityNames[kind]} во вода, ${soluble ? "растворливо" : "нерастворливо"}; допри друга состојка`} interactive><Bench />
    <Glass x={260} y={68} width={280} height={218} level={.78} />
    {kind === "oil" ? <><rect x="267" y="119" width="266" height={step > 10 && step < 70 ? 16 : 40} rx="7" fill="#e8c24f" />{step > 10 && step < 70 && <Particles x={273} y={168} width={253} height={98} count={12} color="#e8c24f" time={t} size={8} />}</> : kind === "chalk" ? <g>{Array.from({ length: 24 }, (_, i) => <circle key={i} cx={281 + i * 47 % 231} cy={step < 45 ? 135 + i * 29 % 127 : 269 - i % 4 * 6} r="6" fill="#c9c5b8" stroke={ink} strokeWidth="1" />)}</g> : kind === "vinegar" ? <><rect x="267" y="119" width="266" height="161" rx="7" fill="#d7f15f" opacity={.12 + step / 100 * .18} /><Particles x={step === 0 ? 277 : 271} y={step === 0 ? 127 : 133} width={step === 0 ? 75 : 257} height={step === 0 ? 125 : 139} count={16} color="#8aa132" time={t} size={5} /></> : <SugarParticles amount={4} dissolved={4 * step / 100} x={271} y={133} width={257} height={139} time={t} />}
    <Text x={400} y={44}>{step < 100 ? "Измешај → остави да постои" : soluble ? "Рамномерна течност" : kind === "oil" ? "Два течни слоја" : "Талог од креда"}</Text>
    {ids.map((id,i) => <MixTouch key={id} label={`Избери ${solubilityNames[id]}`} x={50 + i * 140} y={307} width={140} height={130} selected={kind === id} onSelect={() => onSelect(id)}><rect x={65 + i * 140} y="317" width="110" height="74" rx="12" fill={id === "oil" ? "#e8c24f" : id === "chalk" ? "#d4d0c6" : id === "vinegar" ? "#e4f4c2" : "#fff0dc"} stroke={ink} strokeWidth="3" /><Text x={120 + i * 140} y={365}>{["NaCl","◇","▰","●","≈"][i]}</Text><Text x={120 + i * 140} y={425} small>{solubilityNames[id]}</Text></MixTouch>)}
  </MixScene>;
}

export function CapacityScene({ total, capacity, label, onSelectTemperature, temperature }: { total: number; capacity: number; label: string; onSelectTemperature?: (value: "cold" | "room" | "warm") => void; temperature?: "cold" | "room" | "warm" }) {
  const t = useMixTime(), { dissolved, excess } = solutionBalance(total, capacity);
  return <MixScene label={`${label}: растворени ${dissolved}, нерастворени ${excess}, капацитет ${capacity} моделни делови`} interactive={!!onSelectTemperature}><Bench />
    <Glass x={228} y={96} width={344} height={249} level={.72}><SugarParticles amount={total} dissolved={dissolved} x={242} y={177} width={310} height={154} time={t} /></Glass>
    <Text x={400} y={52}>{label}</Text><Text x={112} y={165} small>Растворено</Text><Text x={112} y={211}>{dissolved} / {capacity}</Text><Text x={689} y={165} small>На дното</Text><Text x={689} y={211}>{excess}</Text>
    {onSelectTemperature ? (["cold","room","warm"] as const).map((id,i) => <MixTouch key={id} label={`Избери ${["ладна","собна","топла"][i]} вода`} x={165 + i * 160} y={303} width={150} height={135} selected={temperature === id} onSelect={() => onSelectTemperature(id)}><rect x={196 + i * 160} y="351" width="91" height="29" rx="14" fill={["#a8ddf2",lime,orange][i]} stroke={ink} strokeWidth="2" /><Text x={241 + i * 160} y={420} small>{["Ладна","Собна","Топла"][i]}</Text></MixTouch>) : <Text x={400} y={421} small>{total < capacity ? "Има место за уште шеќер во растворот." : excess > 0 ? "Заситен раствор + вишок цврст шеќер." : "И бистар раствор може да биде заситен."}</Text>}
  </MixScene>;
}

export type SupersaturationStage = "prepare" | "hot" | "cool" | "seed";
export function SupersaturationScene({ stage, onSelect }: { stage: SupersaturationStage; onSelect: (value: SupersaturationStage) => void }) {
  const t = useMixTime(), hot = stage === "hot", dissolved = stage === "prepare" || stage === "seed" ? 4 : 8, ids = ["prepare","hot","cool","seed"] as const;
  return <MixScene label={`Модел на презаситување: ${stage === "cool" ? "8 растворени делови при ладен капацитет 4" : `${dissolved} растворени делови`}; допри фаза`} interactive><Bench />
    <Glass x={244} y={66} width={312} height={221} level={.72} fill={hot ? "#ffd9b5" : water}><SugarParticles amount={8} dissolved={dissolved} x={257} y={140} width={285} height={133} time={t} /></Glass>
    {hot && <g stroke={orange} strokeWidth="6" fill="none">{[303,399,495].map((x,i) => <path key={x} d={`M${x} 327q${wave(t,2,i) * 10} -14 0-26`} />)}</g>}
    {stage === "seed" && <><Crystal x={399} y={159} size={9} color={lime} /><path d="M406 91L402 141" stroke={ink} strokeWidth="3" strokeDasharray="6 6" /></>}
    <Text x={400} y={39}>{stage === "cool" ? "Бистро, но привремено нестабилно" : stage === "hot" ? "Топло: сите 8 делови се растворени" : stage === "seed" ? "Семенце → растат кристали" : "Ладно: 4 растворени + 4 на дното"}</Text>
    <Text x={102} y={131} small>Капацитет</Text><Text x={102} y={172}>{hot ? 10 : 4}</Text><Text x={693} y={131} small>Растворено</Text><Text x={693} y={172}>{dissolved}</Text>
    {ids.map((id,i) => <MixTouch key={id} label={`Фаза ${["Подготовка","Загреј","Излади внимателно","Додај семенце"][i]}`} x={35 + i * 185} y={302} width={175} height={140} selected={stage === id} onSelect={() => onSelect(id)}><rect x={48 + i * 185} y="323" width="149" height="57" rx="17" fill={stage === id ? lime : "#e6ecf8"} stroke={blue} strokeWidth="3" /><Text x={122 + i * 185} y={363}>{i + 1}</Text><Text x={122 + i * 185} y={421} small>{["Подготви","Загреј","Излади","Семенце"][i]}</Text></MixTouch>)}
  </MixScene>;
}

export type RateFactor = "stirring" | "temperature" | "size";
export type RateChoice = "slow" | "middle" | "fast";
export function dissolutionFraction(step: number, speed: number) {
  const bounded = Math.min(10, Math.max(0, Number.isFinite(step) ? step : 0));
  return Math.min(1, bounded * speed / 10);
}
function SizeSample({ x, fraction, choice, time }: { x: number; fraction: number; choice: RateChoice; time: number }) {
  const count = choice === "slow" ? 1 : choice === "middle" ? 4 : 16, initialSize = choice === "slow" ? 26 : choice === "middle" ? 13 : 6.5, remainingSize = initialSize * Math.sqrt(1 - fraction);
  return <><Particles x={x - 90} y={147} width={180} height={111} count={Math.round(16 * fraction)} time={time} size={5.5} />{fraction < 1 && Array.from({ length: count }, (_, i) => <Crystal key={i} x={count === 1 ? x : x - 44 + i % 4 * 29} y={268 - remainingSize - Math.floor(i / 4) * remainingSize * 1.9} size={remainingSize} />)}</>;
}
export function RateScene({ factor, choice, step, onSelect }: { factor: RateFactor; choice: RateChoice; step: number; onSelect: (value: RateChoice) => void }) {
  const t = useMixTime(), speed = choice === "fast" ? 2.5 : choice === "middle" ? 1.6 : 1, left = dissolutionFraction(step, 1), right = dissolutionFraction(step, speed), names = factor === "stirring" ? ["Без","Бавно","Брзо"] : factor === "temperature" ? ["Ладна","Млака","Топла"] : ["Коцка","Зрна","Прав"];
  return <MixScene label={`Фер споредба на брзината на растворање; левиот сад ${Math.round(left * 100)}%, десниот ${Math.round(right * 100)}% од истото количество`} interactive><Bench />
    <Glass x={108} y={76} width={230} height={209} level={.7}>{factor === "size" ? <SizeSample x={222} fraction={left} choice="slow" time={t} /> : <SugarParticles amount={4} dissolved={left * 4} x={120} y={146} width={205} height={127} time={t} />}</Glass><Glass x={462} y={76} width={230} height={209} level={.7} fill={factor === "temperature" && choice === "fast" ? "#ffdbbb" : water}>{factor === "size" ? <SizeSample x={577} fraction={right} choice={choice} time={t} /> : <SugarParticles amount={4} dissolved={right * 4} x={474} y={146} width={205} height={127} time={factor === "temperature" ? t * speed : t} />}</Glass>
    {factor === "stirring" && choice !== "slow" && <g transform={`rotate(${wave(t, choice === "fast" ? 5 : 2) * 13} 580 200)`}><path d="M601 90L563 232" stroke={ink} strokeWidth="8" strokeLinecap="round" /><ellipse cx="562" cy="239" rx="15" ry="23" fill="#f2f4fb" stroke={ink} strokeWidth="3" /></g>}
    <Text x={222} y={46}>Споредбен сад</Text><Text x={578} y={46}>Промени еден услов</Text><Text x={222} y={309} small>{Math.round(left * 100)}% растворено</Text><Text x={578} y={309} small>{Math.round(right * 100)}% растворено</Text>
    {(["slow","middle","fast"] as const).map((id,i) => <MixTouch key={id} label={`Избери ${names[i]}`} x={169 + i * 157} y={318} width={148} height={130} selected={choice === id} onSelect={() => onSelect(id)}><rect x={182 + i * 157} y="354" width="122" height="38" rx="15" fill={choice === id ? lime : "#e6ecf8"} stroke={blue} strokeWidth="3" /><Text x={243 + i * 157} y={382} small>{names[i]}</Text></MixTouch>)}
    <Text x={400} y={438} small>Иста вода · исто количество шеќер · ист краен раствор</Text>
  </MixScene>;
}
