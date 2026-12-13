import { useId, useRef, type ReactNode } from "react";
import { cycleStages, germinationStages, resourceShare } from "@/data/flowerLab";
import { phase, useFlowerPlaying, useFlowerTime, wave } from "./FlowerMotion";

const ink = "#42304c", green = "#59805a", berry = "#a33b69", gold = "#e8ad56";
function Board({ label, children }: { label: string; children: ReactNode }) {
  const time = useFlowerTime(), id = useId().replace(/:/g, "");
  return <svg className="fl-scene" viewBox="0 0 800 450" role="img" aria-label={label} data-scene-time={time.toFixed(2)}><defs><pattern id={`${id}grid`} width="40" height="40" patternUnits="userSpaceOnUse"><path d="M40 0H0V40" fill="none" stroke="#e8dece" strokeWidth="1" /></pattern></defs><rect width="800" height="450" rx="16" fill="#fffaf1" /><rect width="800" height="450" fill={`url(#${id}grid)`} />{children}</svg>;
}
function Caption({ children, y = 421 }: { children: ReactNode; y?: number }) {
  return <text x="400" y={y} textAnchor="middle" fontSize="27" fontWeight="800" fill={ink}>{children}</text>;
}
function Ground({ y = 330 }: { y?: number }) {
  return <><path d={`M0 ${y}Q190 ${y - 9} 400 ${y}T800 ${y}V450H0Z`} fill="#e1c7a6" /><path d={`M0 ${y}Q190 ${y - 9} 400 ${y}T800 ${y}`} fill="none" stroke="#9d815d" strokeWidth="3" />{Array.from({ length: 24 }, (_, i) => <circle key={i} cx={20 + (i * 97) % 770} cy={y + 18 + (i % 4) * 22} r={2 + i % 3} fill="#ab8d6d" opacity=".55" />)}</>;
}
function Bean({ x, y, scale = 1, fill = "#ad725d", open = false }: { x: number; y: number; scale?: number; fill?: string; open?: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}><path d="M-12-26C-47-43-58-7-35 22-14 54 24 43 29 16 37-5 17-5 12-13 6-21 5-24-12-26Z" fill={fill} stroke={ink} strokeWidth="3" /><path d="M8-7Q-6 0 2 14" fill="none" stroke={open ? "#7d9b65" : "#efd7b2"} strokeWidth="6" strokeLinecap="round" /></g>;
}
function Bulb({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return <g data-tulip-bulb="true" transform={`translate(${x} ${y}) scale(${size})`}>
    <path d="M-12 21q-16 12-19 25m28-22q-9 17-4 27m14-26q8 10 16 22m-4-26q17 8 21 20" fill="none" stroke="#b49671" strokeWidth="3" strokeLinecap="round" />
    <path d="M0-45C-7-21-43-13-41 9C-39 38 39 38 41 9C43-13 7-21 0-45Z" fill="#cca17c" stroke={ink} strokeWidth="3" />
    <path d="M0-37C-21-11-25 14-12 26M0-37C21-11 25 14 12 26M0-35Q-6 4 0 26" fill="none" stroke="#e8c9a2" strokeWidth="3" strokeLinecap="round" />
    <path d="M-20 27H20" stroke="#846d56" strokeWidth="5" strokeLinecap="round" />
  </g>;
}
function TulipCup({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>
    <path d="M0 28C-52 24-67-26-50-57L-23-35L0-65L24-35L51-57C69-26 51 26 0 28Z" fill="#cf789b" stroke={ink} strokeWidth="3" />
    <path d="M0 25Q-29-18 0-63Q29-18 0 25Z" fill="#e7a6bd" stroke={ink} strokeWidth="3" />
  </g>;
}
function Sprout({ x, y, size = 1, leaves = true, color = green }: { x: number; y: number; size?: number; leaves?: boolean; color?: string }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}><path d="M0 0Q-8-38 0-75" fill="none" stroke={color} strokeWidth="7" strokeLinecap="round" />{leaves && <><path d="M-1-45Q-53-82-54-52-42-25-1-45Z" fill={color} stroke={ink} strokeWidth="2" /><path d="M0-65Q44-109 53-79 42-51 0-65Z" fill={color} stroke={ink} strokeWidth="2" /><path d="M0-44-35-56M1-65l34-16" stroke="#d6e4ac" strokeWidth="2" /></>}</g>;
}
function SmallFlower({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}>{[0, 1, 2, 3, 4].map(i => <ellipse key={i} cy="-23" rx="15" ry="25" transform={`rotate(${i * 72})`} fill="#db8baa" stroke={ink} strokeWidth="2" />)}<circle r="12" fill={gold} stroke={ink} strokeWidth="2" /></g>;
}

export function FruitFormationScene({ fruit, stage, cutaway }: { fruit: "pepper" | "tomato" | "pea"; stage: number; cutaway: boolean }) {
  const time = useFlowerTime(), ripe = stage >= 2;
  const size = stage === 0 ? .3 : stage === 1 ? .62 : 1;
  const names = { pepper: "Пиперка", tomato: "Домат", pea: "Грашок" };
  return <Board label={`${names[fruit]}: ${["цвет со плодница", "плодницата расте", "зрел плод", "плод со семиња"][stage]}${cutaway ? ", видливи семиња" : ""}`}>
    <path d="M400 385V150Q400 112 443 93" fill="none" stroke={green} strokeWidth="16" strokeLinecap="round" /><path d="M400 315Q301 245 296 287T400 335" fill="#91a477" stroke={ink} strokeWidth="3" />
    <g transform={`translate(400 206) scale(${size})`}>
      {fruit === "pea" ? <><path d="M-148-38Q2-126 169-16 56 118-132 69Z" fill={cutaway ? "#c6d5a1" : "#83a66a"} stroke={ink} strokeWidth="5" /><path d="M-137 49Q14-13 156-16" fill="none" stroke="#517746" strokeWidth="5" />{(cutaway || stage === 3) && [-100, -40, 24, 88].map((x, i) => <circle key={x} data-fruit-seed="true" cx={x} cy={23 - i * 7} r="22" fill="#6d934f" stroke={ink} strokeWidth="3" />)}</> : <><path d={fruit === "pepper" ? "M-88-67Q-133-87-126-14L-90 108Q-66 162-38 127-2 177 26 128 83 158 109 76L125-21Q123-96 72-67 22-112-15-70-60-107-88-67Z" : "M-17-101C-159-120-174 95-53 123 79 169 178 48 117-58 86-107 42-118-17-101Z"} fill={cutaway ? "#facb93" : ripe ? fruit === "pepper" ? "#e5a449" : "#d97664" : "#a9bc77"} stroke={ink} strokeWidth="5" />{(cutaway || stage === 3) && <><path d="M0-73V105M-7-18Q-91-85-99 22T-7 83M8-19Q96-79 95 22T8 89" fill="none" stroke="#ce8566" strokeWidth="8" />{Array.from({ length: 12 }, (_, i) => <ellipse data-fruit-seed="true" key={i} cx={(i % 2 ? 1 : -1) * (30 + i % 3 * 17)} cy={-50 + Math.floor(i / 2) * 25} rx="7" ry="11" transform={`rotate(${i % 2 ? -30 : 30} ${(i % 2 ? 1 : -1) * (30 + i % 3 * 17)} ${-50 + Math.floor(i / 2) * 25})`} fill="#fff2bb" stroke="#a47d51" strokeWidth="2" />)}</>}</>}
      <path d="M-61-86 0-54 56-94 16-100 0-120-17-101Z" fill={green} stroke={ink} strokeWidth="3" />
    </g>
    {stage === 0 && <SmallFlower x={400} y={168} size={1.9} />}
    {stage === 1 && [0, 1, 2].map(i => <ellipse key={i} cx={260 + i * 140} cy={280 + wave(time, .8, i) * 12} rx="15" ry="27" fill="#d7a4ae" transform={`rotate(${i * 40 - 30} ${260 + i * 140} 280)`} />)}
    <text x="65" y="80" fill={berry} fontSize="29" fontWeight="800">{names[fruit]}</text><Caption>{stage === 0 ? "Во плодницата има семенови зачетоци" : stage === 1 ? "Плодницата расте, ливчињата свенуваат" : cutaway || stage === 3 ? "Плодот ги опкружува семињата" : "Од плодницата се развива плод"}</Caption>
  </Board>;
}

export function SeedInsideScene({ part, open, onSelect }: { part: string; open: boolean; onSelect?: (part: string) => void }) {
  const time = useFlowerTime();
  const selected = { coat: "Семена обвивка", food: "Резервна храна", embryo: "Ембрион — младо растение" }[part];
  return <Board label={`Семе од грав: ${open ? `отворен пресек, ${selected}` : "заштитено со семена обвивка"}`}>
    <g transform={`translate(390 211) rotate(${wave(time, .4) * 1.2})`}>
      <path data-seed-part="coat" onClick={() => onSelect?.("coat")} d="M-28-139C-189-190-235-22-135 117-54 222 126 165 154 53 186-55 70-43 63-93 60-119 29-129-28-139Z" fill={open ? "#e6b18e" : "#ab735d"} stroke={part === "coat" ? berry : ink} strokeWidth={part === "coat" ? 10 : 5} />
      {open ? <><path data-seed-part="food" onClick={() => onSelect?.("food")} d="M-47-115C-176-140-181-17-104 88-62 141-10 134-18 65-24 19-77-14-47-115Z" fill={part === "food" ? "#f3cb73" : "#ecd9a6"} stroke="#ae9160" strokeWidth="4" /><path data-seed-part="food" onClick={() => onSelect?.("food")} d="M-19-105C80-120 124-5 103 65 87 129 21 152 15 82 12 23-46 4-19-105Z" fill={part === "food" ? "#f3cb73" : "#ecd9a6"} stroke="#ae9160" strokeWidth="4" /><g data-seed-part="embryo" onClick={() => onSelect?.("embryo")} data-seed-embryo="true"><path d="M-14 71Q-73 7-45-58Q-27-105-17-114" fill="none" stroke={part === "embryo" ? berry : green} strokeWidth="13" strokeLinecap="round" /><path d="M-29-91Q-76-152-82-108-67-83-29-91M-29-91Q2-151 21-116 10-82-29-91" fill={part === "embryo" ? "#ca7291" : "#8ca76c"} stroke={ink} strokeWidth="3" /></g></> : <path d="M55-20Q-12 0 17 63" fill="none" stroke="#f1d0a7" strokeWidth="18" strokeLinecap="round" />}
    </g>
    <path d="M590 123h105v158H590" fill="none" stroke="#b2a58f" strokeWidth="2" strokeDasharray="7 6" /><text x="642" y="211" textAnchor="middle" fontSize="29" fill={ink}>× 20</text><Caption>{open ? selected : "Мало семе, заштитен нов живот"}</Caption>
  </Board>;
}

export function SpaceScene({ count, spread }: { count: number; spread: boolean }) {
  const time = useFlowerTime(), score = resourceShare(count, spread);
  return <Board label={`${count} млади растенија, ${spread ? "распространети" : "збиени под родителското растение"}; релативно достапни ресурси ${score}`}>
    <Ground /><path d="M113 330V191" stroke="#93775f" strokeWidth="18" /><path d="M32 189C-12 144 28 79 74 99 91 43 167 54 178 103 233 101 237 169 190 191Z" fill="#91a374" stroke={ink} strokeWidth="4" /><path d="M20 205 215 205 263 330H0Z" fill="#746f8230" />
    {Array.from({ length: count }, (_, i) => {
      const x = spread ? 230 + (i % 5) * 115 : 65 + i * 16;
      const y = spread ? 335 + Math.floor(i / 5) * 35 : 338 + (i % 2) * 25;
      return <g key={i}><ellipse cx={x} cy={y + 20} rx={spread ? 36 : 27} ry="22" fill="none" stroke="#98876a" strokeWidth="2" strokeDasharray="4 5" /><Sprout x={x} y={y} size={(spread ? .8 : .43) + wave(time, .7, i) * .012} /><path d={`M${x} ${y}q-9 18 0 31m0-21-15 8m15-4 13 9`} fill="none" stroke="#9b795c" strokeWidth="2" /></g>;
    })}
    <g transform="translate(330 43)"><text fontSize="27" fontWeight="800" fill={ink}>Простор · вода · светлина</text><rect y="15" width="360" height="18" rx="9" fill="#ded5c6" /><rect y="15" width={3.6 * score} height="18" rx="9" fill={spread ? green : berry} /><text y="68" fontSize="23" fill="#756778">Илустративна споредба</text></g>
    <Caption>{spread ? "Семињата стигнаа на нови места" : "На мало место се делат истите ресурси"}</Caption>
  </Board>;
}

export function AnimalDispersalScene({ method, step }: { method: "eat" | "hook" | "bury"; step: number }) {
  const time = useFlowerTime(), x = 195 + step * 135;
  return <Board label={`Расејување со животни: ${method === "eat" ? "јадење плод и оставање семиња" : method === "hook" ? "кукички на крзно" : "пренесување и закопување"}, чекор ${step + 1}`}>
    <Ground />
    <Sprout x={100} y={330} size={1.7} />{method === "eat" && [0, 1, 2].map(i => <circle key={i} cx={60 + i * 27} cy={180 - i % 2 * 18} r="13" fill={berry} stroke={ink} strokeWidth="2" />)}
    <path d="M174 340H662" stroke="#b6a28b" strokeWidth="3" strokeDasharray="9 8" />
    {method === "eat" ? <g transform={`translate(${x} ${230 + wave(time, 2) * 4})`}><ellipse rx="67" ry="44" fill="#dfae73" stroke={ink} strokeWidth="4" /><circle cx="48" cy="-30" r="30" fill="#dfae73" stroke={ink} strokeWidth="4" /><path d="m73-34 35 12-35 8" fill={gold} stroke={ink} strokeWidth="3" /><path d="M-56-9-102-27-80 14-47 21" fill="#a66c72" stroke={ink} strokeWidth="3" /><path d="M-16-11Q-63 50 13 17" fill="#b98477" stroke={ink} strokeWidth="3" /><circle cx="55" cy="-39" r="4" fill={ink} /><path d="M-12 40v32m39-34v31" stroke={ink} strokeWidth="4" />{step === 1 && <circle cx="93" cy="-20" r="10" fill={berry} />}{step === 2 && <Bean x={3} y={0} scale={.25} fill="#f7ddaa" />}</g> : <g transform={`translate(${x} ${276 + wave(time, 2) * 2})`}><path d="M-64-25Q-144-125-115-137-59-145-30-64" fill="#ba886b" stroke={ink} strokeWidth="4" /><ellipse rx="65" ry="44" fill="#ba886b" stroke={ink} strokeWidth="4" /><circle cx="53" cy="-31" r="31" fill="#cf9b78" stroke={ink} strokeWidth="4" /><path d="m38-57 0-29 27 22" fill="#ba886b" stroke={ink} strokeWidth="3" /><circle cx="63" cy="-38" r="4" fill={ink} /><path d="m82-23 15 3-14 7M-28 28l-7 29m57-29 10 28" stroke={ink} strokeWidth="4" fill="none" />{step > 0 && step < 3 && (method === "hook" ? <g transform="translate(-20 -40)"><circle r="16" fill="#947c4e" stroke={ink} strokeWidth="2" />{[0, 1, 2, 3, 4, 5].map(i => <path key={i} d="M0-14v-12q-8-4-7 3" fill="none" stroke={ink} strokeWidth="2" transform={`rotate(${i * 60})`} />)}</g> : <Bean x={78} y={5} scale={.45} />)}</g>}
    {step === 3 && <><Bean x={630} y={method === "bury" ? 366 : 333} scale={.48} /><Sprout x={713} y={331} size={.65} />{method === "bury" && <path d="M599 344q32-29 65 0" fill="#c8a27e" stroke="#9d815d" strokeWidth="3" />}</>}
    <Caption>{step < 3 ? ["Семе покрај родителското растение", "Животното го презема семето", "Семето патува со животното"][step] : method === "eat" ? "Некои семиња остануваат со изметот" : method === "hook" ? "Кукичките се откачуваат на друго место" : "Неизеденото семе може да изрти"}</Caption>
  </Board>;
}

export function TravelScene({ mode, force, released, shape, run = 0 }: { mode: "wind" | "water" | "burst"; force: number; released: boolean; shape: "parachute" | "wing"; run?: number }) {
  const time = useFlowerTime(), playing = useFlowerPlaying();
  const started = useRef({ run: -1, time: 0, manual: false });
  if (released && started.current.run !== run) started.current = { run, time, manual: !playing };
  const progress = released ? started.current.manual ? 1 : phase(time - started.current.time, 7) : 0;
  const x = 160 + progress * force * 5.3;
  return <Board label={`Расејување: ${mode === "wind" ? shape === "parachute" ? "падобранче на ветер" : "крилце на ветер" : mode === "water" ? "кокосов плод на вода" : "распукување зрела мешунка"}; јачина ${force}${released ? ", семето патува" : ", семето чека"}`}>
    {mode === "water" ? <><path d="M0 240Q110 207 230 243T460 238 800 228V450H0Z" fill="#a4ccd0" /><path d="M0 244Q110 211 230 247T460 242 800 232" fill="none" stroke="#5d969d" strokeWidth="4" /><path d="M0 390 119 302 187 278 241 450H0Z" fill="#e3c28e" /><path d="M674 450 719 251 800 278V450Z" fill="#e3c28e" />{[0, 1, 2].map(i => <path key={i} d={`M${50 + phase(time * force / 100, 8, i / 3) * 650} ${292 + i * 34}h75l-13-8m13 8-13 8`} stroke="#5d969d" strokeWidth="3" fill="none" />)}<g transform={`translate(${x} ${223 + wave(time, 1.3) * 7}) rotate(${wave(time, .8) * 8})`}><ellipse rx="55" ry="43" fill="#a77d56" stroke={ink} strokeWidth="4" /><ellipse cy="-2" rx="39" ry="27" fill="#d1ad7d" stroke="#795d4e" strokeWidth="3" /><path d="M-42 6q45 17 81 0m-76-15q42 18 74 0" stroke="#876848" strokeWidth="2" fill="none" /><circle cx="24" cy="-11" r="3" fill={ink} /><circle cx="31" cy="-3" r="3" fill={ink} /></g><Caption>Пловечкиот плод го носи семето</Caption></> : mode === "wind" ? <><Ground y={359} /><path d="M133 360V215" stroke={green} strokeWidth="6" /><circle cx="133" cy="203" r="39" fill="#f1ece0" stroke="#9f8f80" strokeWidth="2" />{Array.from({ length: 16 }, (_, i) => <path key={i} d="M0 0V-40m-5 7 5-7 5 7" stroke="#9e8d80" strokeWidth="2" transform={`translate(133 203) rotate(${i * 22.5})`} />)}{force > 0 && [0, 1, 2].map(i => <path key={i} d={`M${45 + phase(time, 5, i / 3) * 600} ${86 + i * 74}q53-15 99 0l-12-10m12 10-17 8`} stroke="#a9a0ae" strokeWidth="3" fill="none" opacity=".7" />)}<g transform={`translate(${x} ${180 + wave(time, 1.1) * (released ? 12 : 0)}) rotate(${shape === "wing" && released ? time * 150 : 0})`}>{shape === "parachute" ? <><path d="M0 0v67m0-65-47 30m47-30 47 30m-47-30-22 37m22-37 22 37" stroke="#75616d" strokeWidth="2" /><path d="M-50 31q51-70 100 0" fill="#eee3d4" stroke="#a39299" strokeWidth="2" /><ellipse cy="70" rx="6" ry="15" fill="#8d654f" /></> : <><path d="M0 8Q-8-103 85-97 106-47 8 24Z" fill="#d1b47d" stroke={ink} strokeWidth="3" /><path d="M4 10 73-80" stroke="#a38660" strokeWidth="2" /><Bean x={0} y={15} scale={.42} /></>}</g><Caption>{shape === "parachute" ? "Влакненцата го забавуваат паѓањето" : "Крилцето помага плодот да се носи со ветер"}</Caption></> : <><Ground /><path d="M150 330V112q0-38 40-48" stroke={green} strokeWidth="9" fill="none" /><g transform="translate(252 185)"><path d={released ? "M-100-70Q8-103 112-1 1-23-86 18ZM-86 25Q2 2 111 7 38 87-67 74Z" : "M-100-70Q56-99 112 9 56 105-76 69Z"} fill={force >= 60 ? "#c9ad72" : "#8da66f"} stroke={ink} strokeWidth="4" />{!released && [0, 1, 2, 3].map(i => <circle key={i} cx={-51 + i * 37} cy={-12 + i * 10} r="15" fill="#8aa65f" stroke={ink} strokeWidth="2" />)}</g>{released && [0, 1, 2, 3].map(i => <Bean key={i} x={320 + progress * (120 + i * 85)} y={205 - Math.sin(progress * Math.PI) * (100 - i * 17) + progress * 110} scale={.32} fill="#b08b57" />)}<Caption>{force < 60 ? "Зелената мешунка сè уште е затворена" : released ? "Зрелата, сува мешунка ги исфрла семињата" : "Зрела и сува: подготвена да се распукне"}</Caption></>}
  </Board>;
}

export function GerminationScene({ stage, water = true, oxygen = true, warmth = true, light = true }: { stage: number; water?: boolean; oxygen?: boolean; warmth?: boolean; light?: boolean }) {
  const time = useFlowerTime(), shoot = Math.max(0, stage - 4), root = Math.max(0, stage - 2);
  const seedY = stage < 5 ? 287 : 290 - (stage - 4) * 39;
  const size = stage < 2 ? .9 + stage * .15 : 1.08 - Math.max(0, stage - 3) * .11;
  const rootLength = Math.min(69, 37 + Math.max(0, root - 1) * 8);
  return <Board label={`Грав: ${germinationStages[stage].name}; ${water ? "вода" : "без вода"}, ${oxygen ? "кислород" : "без кислород"}, ${warmth ? "соодветна топлина" : "студено"}${light ? "" : ", темно"}`}>
    <rect x="154" y="80" width="492" height="314" rx="24" fill={light ? "#ffffff80" : "#44304b24"} stroke="#9f90a2" strokeWidth="4" /><path d="M169 268q79-17 143 3t137-2 183 2v107H169Z" fill="#d9c0a0" /><path d="M173 268H630" stroke="#a38767" strokeDasharray="5 5" strokeWidth="2" />
    {water && [0, 1, 2, 3].map(i => <path key={i} d="M0-10C-22 12-9 24 0 24S22 12 0-10Z" fill="#79acb8" opacity=".8" transform={`translate(${211 + i * 119} ${312 + wave(time, 1, i) * 3}) scale(.6)`} />)}
    {root > 0 && <g fill="none" stroke="#eee4b7" strokeWidth="7" strokeLinecap="round"><path d={`M390 321Q371 ${321 + rootLength * .5} 383 ${321 + rootLength}`} stroke="#907757" strokeWidth="12" /><path data-growing-root="true" d={`M390 321Q371 ${321 + rootLength * .5} 383 ${321 + rootLength}`} />{stage >= 4 && [0, 1, 2].map(i => <path key={i} d={`M380 ${337 + i * 12}q${i % 2 ? 15 : -15} 4 ${i % 2 ? 27 : -27} ${9 + i * 2}`} strokeWidth="4" />)}</g>}
    {shoot > 0 && <path data-growing-shoot="true" d={`M390 322Q330 ${260 - shoot * 30} 391 ${seedY - 7}`} fill="none" stroke={light ? green : "#b7aa6e"} strokeWidth="10" strokeLinecap="round" />}
    <Bean x={397} y={seedY} scale={size} fill={stage >= 2 ? "#c6b47d" : "#a87861"} open={stage >= 2} />
    {stage === 2 && <path d="M420 268q14 22 10 43" stroke="#654b50" strokeWidth="4" fill="none" />}
    {stage >= 7 && <Sprout x={390} y={seedY - 5} size={1.4} color={light ? green : "#b7aa6e"} />}
    <g transform="translate(64 134)"><circle r="30" fill={water ? "#b9d7db" : "#e8ded0"} stroke={ink} strokeWidth="2" /><text y="10" textAnchor="middle" fontSize="28" fill={ink}>{water ? "💧" : "−"}</text></g><g transform="translate(737 134)"><circle r="30" fill={oxygen ? "#e4eacb" : "#e8ded0"} stroke={ink} strokeWidth="2" /><text y="9" textAnchor="middle" fontSize="26" fill={ink}>O₂</text></g><g transform="translate(737 244)"><circle r="30" fill={warmth ? "#f4d0a4" : "#d6dce8"} stroke={ink} strokeWidth="2" /><text y="10" textAnchor="middle" fontSize="27" fill={ink}>{warmth ? "✓" : "❄"}</text></g>
    <rect x="228" y="26" width="344" height="33" rx="15" fill="#eadfcd" /><rect x="228" y="26" width={344 * (1 - stage * .1)} height="33" rx="15" fill={gold} /><text x="400" y="50" textAnchor="middle" fontSize="23" fontWeight="800" fill={ink}>Резервна храна</text><Caption>{germinationStages[stage].name}</Caption>
  </Board>;
}

export function CycleScene({ plant, step, nextYear, winter = false, onStep }: { plant: "bean" | "tree" | "tulip"; step: number; nextYear: boolean; winter?: boolean; onStep?: (step: number) => void }) {
  const time = useFlowerTime(), perennial = plant !== "bean";
  const stages = cycleStages, selected = winter ? perennial ? "Растението останува живо" : "Остануваат семиња за нова генерација" : nextYear ? perennial ? "Истото растение расте повторно" : "Ново растение од ново семе" : stages[step].name;
  return <Board label={`${plant === "bean" ? "Едногодишен грав" : plant === "tree" ? "Повеќегодишно дрво" : "Повеќегодишно лале"}: ${selected}`}>
    <circle cx="399" cy="209" r="166" fill="#f2e7d7" stroke="#c4b59e" strokeWidth="3" strokeDasharray="7 8" />
    {stages.map((item, i) => {
      const a = (i === 3 ? 65 : i * 60 - 90) * Math.PI / 180, x = 399 + Math.cos(a) * 171, y = 209 + Math.sin(a) * 171;
      return <g data-cycle-step={i} onClick={() => onStep?.(i)} key={item.id} transform={`translate(${x} ${y})`}><circle r="29" fill={i === step && !nextYear ? berry : "#fffaf1"} stroke={ink} strokeWidth="3" /><text y="10" textAnchor="middle" fontSize="28" fontWeight="800" fill={i === step && !nextYear ? "#fff" : ink}>{i + 1}</text></g>;
    })}
    <path d="M267 340H538" stroke="#9d815d" strokeWidth="4" />
    {winter ? plant === "tree" ? <path d="M399 340V146m0 83-65-41m65 14 64-55m-64 8-33-40" stroke="#92765d" strokeWidth="13" fill="none" strokeLinecap="round" /> : plant === "tulip" ? <>
      <path d="M400 333v-59l-24-20" stroke="#a08e65" strokeWidth="5" fill="none" />
      <Bulb x={400} y={362} size={.7} />
      <path d="M335 345H469" stroke="#a98e6c" strokeWidth="3" strokeDasharray="7 6" />
    </> : <><path d="M399 340q-34-81-91-76m74 42-33-17" stroke="#9d876b" strokeWidth="8" fill="none" />{[0, 1, 2].map(i => <Bean key={i} x={363 + i * 50} y={351} scale={.36} />)}</> : nextYear ? plant === "tree" ? <><path d="M398 340V197m0 39-54-39m54 21 49-48" stroke="#92765d" strokeWidth="15" fill="none" /><path d="M294 203C262 142 306 96 349 115 378 66 441 85 451 123 508 121 529 188 486 216Z" fill="#8caa73" stroke={ink} strokeWidth="3" /><SmallFlower x={334} y={147} size={.45} /><SmallFlower x={458} y={163} size={.45} /></> : plant === "tulip" ? <>
      <path d="M400 333V198" stroke={green} strokeWidth="9" />
      <path d="M400 333Q339 306 350 229Q390 262 400 333M400 333Q461 306 450 229Q410 262 400 333" fill="#8ca575" stroke={ink} strokeWidth="3" />
      <Bulb x={400} y={362} size={.7} />
      <TulipCup x={400} y={173} size={.9} />
    </> : <Sprout x={400} y={338} size={1.25} /> : step <= 1 ? <><Bean x={399} y={287} scale={step === 0 ? 1.2 : .9} />{step === 1 && <path d="M410 307q-39 20-17 54" stroke={green} strokeWidth="8" fill="none" />}</> : plant === "tree" ? <><path d="M399 340V191m0 36-54-34m54 15 51-39" stroke="#92765d" strokeWidth="15" fill="none" /><path d="M291 202C262 147 300 101 351 116 380 66 436 83 455 127 511 129 529 186 483 217Z" fill="#8caa73" stroke={ink} strokeWidth="3" />{step === 3 && <><SmallFlower x={334} y={147} size={.55} /><SmallFlower x={458} y={163} size={.55} /></>}{step >= 4 && [0, 1, 2].map(i => <circle key={i} cx={330 + i * 67} cy={155 + i % 2 * 37} r="14" fill="#d78265" stroke={ink} strokeWidth="2" />)}</> : plant === "tulip" ? <>
      <path d={`M400 333V${step < 3 ? 242 : step === 3 ? 198 : 236}`} stroke={green} strokeWidth="9" />
      <path d="M400 333Q339 306 350 229Q390 262 400 333M400 333Q461 306 450 229Q410 262 400 333" fill="#8ca575" stroke={ink} strokeWidth="3" />
      <Bulb x={400} y={362} size={.7} />
      {step === 3 && <TulipCup x={400} y={173 + wave(time, .5) * 2} size={.9} />}
      {step >= 4 && <g><path d="M400 144C367 158 365 214 400 236C435 214 433 158 400 144Z" fill="#b7b781" stroke={ink} strokeWidth="3" /><path d="M400 149V230M386 157Q377 195 393 228M414 157Q423 195 407 228" fill="none" stroke="#7f8759" strokeWidth="2" /></g>}
    </> : <>
      <Sprout x={399} y={340} size={1.9} />
      {step === 3 && <SmallFlower x={398} y={172 + wave(time, .5) * 2} size={1.1} />}
      {step >= 4 && <g><path d="M401 175C345 189 338 284 370 295C411 286 444 217 401 175Z" fill="#9eae70" stroke={ink} strokeWidth="3" /><path d="M402 185Q410 238 372 284" fill="none" stroke="#6c8757" strokeWidth="3" />{[0, 1, 2].map(i => <ellipse key={i} cx={386 - i * 4} cy={209 + i * 29} rx="13" ry="15" fill="#b8c48f" stroke="#718354" strokeWidth="2" />)}</g>}
    </>}
    {step === 5 && !nextYear && !winter && [0, 1, 2].map(i => plant === "tulip" ? <ellipse key={i} cx={315 + i * 90 + phase(time, 6, i / 3) * 45} cy={326 + i % 2 * 19} rx="5" ry="8" fill="#795344" stroke={ink} strokeWidth="1.5" /> : <Bean key={i} x={315 + i * 90 + phase(time, 6, i / 3) * 45} y={326 + i % 2 * 19} scale={.28} />)}
    <Caption>{selected}</Caption><text x="63" y="55" fontSize="24" fontWeight="800" fill={berry}>{perennial ? "Повеќе години" : "Една сезона"}</text>
  </Board>;
}

export function GardenCover() {
  return <Board label="Ботаничка работна маса со цвет, семе, пчела и ново растение"><path d="M35 377H765" stroke="#c3ab8e" strokeWidth="5" /><Sprout x={176} y={375} size={2.9} /><SmallFlower x={176} y={153} size={1.65} /><g transform="translate(408 263) rotate(-13)"><rect x="-92" y="-124" width="184" height="249" rx="16" fill="#edc880" stroke={ink} strokeWidth="5" /><text y="-66" textAnchor="middle" fontSize="27" fontWeight="900" fill={ink}>СЕМЕ</text><Bean x={7} y={16} scale={1.7} /><path d="M-64 91H64" stroke="#a48758" strokeWidth="3" /></g><path d="M598 379q-29-72 12-127 24 39 6 127Z" fill="#b98e72" stroke={ink} strokeWidth="3" /><Sprout x={610} y={319} size={1.4} /><g transform="translate(602 101)"><ellipse cx="-12" cy="-18" rx="20" ry="29" fill="#d7e7e9" stroke={ink} strokeWidth="3" transform="rotate(-35)" /><ellipse cx="19" cy="-17" rx="20" ry="29" fill="#d7e7e9" stroke={ink} strokeWidth="3" transform="rotate(35)" /><ellipse rx="40" ry="25" fill={gold} stroke={ink} strokeWidth="4" /><path d="M-12-22v44m22-43v43" stroke={ink} strokeWidth="8" /><circle cx="35" cy="-3" r="18" fill="#f4c66d" stroke={ink} strokeWidth="3" /><circle cx="39" cy="-7" r="3" fill={ink} /></g></Board>;
}
