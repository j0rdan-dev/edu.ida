import type { ReactNode } from "react";
import { crystallizationBalance, decantBalance, sieveGrainSizes, sieveResult } from "@/data/mixtureStudio";
import { useMixTime, wave, phase } from "./MixMotion";
import { MixScene, MixTouch } from "./MixUI";

const ink = "#172a48", blue = "#2547aa", lime = "#d7f15f", orange = "#f39d4e", waterBlue = "#b9e8f1", sand = "#c38c54";
const clamp = (value: number) => Number.isFinite(value) ? Math.min(100, Math.max(0, value)) : 0;
function Text({ x, y, children, small = false, fill = ink }: { x: number; y: number; children: ReactNode; small?: boolean; fill?: string }) {
  return <text x={x} y={y} textAnchor="middle" fontSize={small ? 25 : 30} fontWeight="800" fill={fill} stroke="white" strokeWidth="4" paintOrder="stroke">{children}</text>;
}
function Bench() {
  return <><g stroke="#e5ebf6" strokeWidth="1">{Array.from({ length: 15 }, (_, i) => <path key={i} d={`M${40 + i * 50} 25V382`} />)}</g><path d="M25 384H775" stroke="#cad6ef" strokeWidth="5" /><path d="M40 399H760" stroke="#e5ebf6" strokeWidth="10" strokeLinecap="round" /></>;
}
function Glass({ x, y, width = 200, height = 230, level = .75, children, cloudy = false }: { x: number; y: number; width?: number; height?: number; level?: number; children?: ReactNode; cloudy?: boolean }) {
  const fraction = Math.min(.88, Math.max(0, level)), top = y + height * (1 - fraction);
  return <g>{fraction > 0 && <><rect x={x + 5} y={top} width={width - 10} height={Math.max(0, height * fraction - 7)} rx="9" fill={cloudy ? "#dac29d" : waterBlue} fillOpacity=".8" /><path d={`M${x + 7} ${top}H${x + width - 7}`} stroke="#65b6ca" strokeWidth="3" /></>}<path d={`M${x} ${y}V${y + height - 15}Q${x} ${y + height} ${x + 15} ${y + height}H${x + width - 15}Q${x + width} ${y + height} ${x + width} ${y + height - 15}V${y}`} fill="none" stroke={blue} strokeWidth="6" strokeLinecap="round" /><path d={`M${x - 7} ${y}H${x + width + 7}`} stroke={blue} strokeWidth="5" strokeLinecap="round" />{children}</g>;
}
function Crystal({ x, y, size = 14, fill = orange }: { x: number; y: number; size?: number; fill?: string }) {
  if (size <= 0) return null;
  return <g><path d={`M${x - size} ${y - size * .5}L${x} ${y - size}L${x + size} ${y - size * .5}V${y + size * .5}L${x} ${y + size}L${x - size} ${y + size * .5}Z`} fill={fill} stroke={ink} strokeWidth="2" /><path d={`M${x - size} ${y - size * .5}L${x} ${y}L${x + size} ${y - size * .5}M${x} ${y}V${y + size}`} stroke={ink} strokeWidth="1.5" fill="none" /></g>;
}
function liquidPoint(top: number, bottom: number, fraction: number, radius: number) {
  const r = Math.min(radius, Math.max(0, (bottom - top - 2) / 2));
  return { cy: top + r + Math.max(0, bottom - top - r * 2) * fraction, r };
}

export function SievingScene({ aperture, progress, onAperture }: { aperture: number; progress: number; onAperture: (value: number) => void }) {
  const time = useMixTime(), p = clamp(progress) / 100, opening = Math.min(4, Math.max(1, aperture)), result = sieveResult(opening);
  const shaking = p > 0 && p < 1 ? wave(time, 9) * 5 : 0;
  return <MixScene label={`Сито со отвор ${opening}: ${result.passed} зрна можат да поминат, ${result.retained} се задржуваат`} interactive><Bench />
    {[1, 2, 3, 4].map((value, i) => <MixTouch key={value} label={`Избери отвор ${value}`} x={40 + i * 185} y={18} width={165} height={130} selected={opening === value} onSelect={() => onAperture(value)}><rect x={85 + i * 185} y={39} width="75" height="57" rx="5" fill="white" stroke={blue} strokeWidth="3" /><rect x={122 + i * 185 - (12 + value * 8) / 2} y={67 - (12 + value * 8) / 2} width={12 + value * 8} height={12 + value * 8} fill={lime} stroke={blue} strokeWidth="2" /><Text x={122 + i * 185} y={130} small>Отвор {value}</Text></MixTouch>)}
    <path d={`M55 ${228 + shaking}H745M55 ${241 + shaking}H745`} stroke={blue} strokeWidth="9" strokeLinecap="round" />
    {Array.from({ length: Math.floor(680 / (16 + opening * 8)) + 1 }, (_, i) => <path key={i} d={`M${58 + i * (16 + opening * 8)} ${226 + shaking}v24`} stroke={blue} strokeWidth="4" />)}
    <path d="M57 350Q400 398 743 350V374Q400 416 57 374Z" fill="#dce5fb" stroke={blue} strokeWidth="4" />
    {sieveGrainSizes.map((size, i) => {
      const passes = size < opening, x = 88 + i * 56 + shaking * (1 - p), y = passes ? 203 + p * 143 + (p > 0 && p < 1 ? wave(time, 3, i) * 4 : 0) : 219 - size * 6 + shaking;
      return <circle key={i} data-sieve-size={size} data-sieve-passes={passes} cx={x} cy={y} r={6 + size * 4} fill={size === 1 ? orange : size === 2 ? "#d5f15f" : "#6b80b7"} stroke={ink} strokeWidth="2" />;
    })}
    <Text x={350} y={430} small>{p < .8 ? "Помалите зрна минуваат" : `${result.passed} долу · ${result.retained} на ситото`}</Text>
  </MixScene>;
}

export function DecantScene({ settling, pouring, onSettle }: { settling: number; pouring: number; onSettle: () => void }) {
  const time = useMixTime(), s = clamp(settling) / 100, p = clamp(pouring) / 100, balance = decantBalance(settling, pouring), transferred = balance.transferredSand / 12;
  const sourceTop = 360 - 258 * balance.retainedWater / 100 * .8, receiverTop = 360 - 258 * balance.pouredWater / 100 * .8;
  return <MixScene label={`Декантација: ${Math.round(balance.pouredWater)} делови вода во другата чаша, ${Math.round(balance.retainedWater)} остануваат со песокот`} interactive><Bench />
    <Text x={205} y={62}>Вода + песок</Text><Text x={615} y={62}>Одлеана течност</Text>
    <Glass x={100} y={102} width={220} height={258} level={balance.retainedWater / 100 * .8} cloudy={s < .6}>
      {Array.from({ length: 12 }, (_, i) => {
        const suspended = liquidPoint(sourceTop, 353, (i * 29 % 100) / 100, 7 * Math.sqrt(1 - transferred));
        return <circle key={i} data-decant-sand="source" cx={127 + (i * 43 % 170) + wave(time, 1.3, i) * (1 - s) * 5} cy={suspended.cy * (1 - s) + (340 + i % 3 * 4) * s} r={suspended.r} fill={sand} stroke={ink} strokeWidth="1" />;
      })}
    </Glass>
    <Glass x={510} y={102} width={220} height={258} level={balance.pouredWater / 100 * .8} cloudy={transferred > .15}>
      {Array.from({ length: 12 }, (_, i) => <circle key={i} data-decant-sand="receiver" cx={535 + (i * 43 % 170)} {...liquidPoint(receiverTop, 353, .75 + i % 3 * .08, 7 * Math.sqrt(transferred))} fill={sand} stroke={ink} strokeWidth="1" />)}
    </Glass>
    {p > 0 && <><path d="M325 144Q418 99 501 158" fill="none" stroke="#65b6ca" strokeWidth={5 + p * 11} strokeLinecap="round" />{[0, 1, 2].map(i => <circle key={i} cx={376 + phase(time, 2, i / 3) * 100} cy={120 + phase(time, 2, i / 3) * 25} r="5" fill={blue} />)}</>}
    <MixTouch label={s >= .8 ? "Повторно измешај песок и вода" : "Остави песокот да се исталожи"} x={95} y={99} width={230} height={263} selected={s >= .8} onSelect={onSettle} />
    <Text x={210} y={391} small>Останува вода: {Math.round(balance.retainedWater)}</Text><Text x={618} y={391} small>Префрлена: {Math.round(balance.pouredWater)}</Text>
    <Text x={350} y={433} small>{p > .8 ? "Силно одлевање = вознемирен талог" : s >= .8 ? "Песок долу — одлевај нежно" : "Допри ја чашата: таложење"}</Text>
  </MixScene>;
}

type FilterPart = "paper" | "residue" | "filtrate";
export function FiltrationScene({ sample, progress, part, onPart }: { sample: "sand" | "salt" | "both"; progress: number; part: FilterPart; onPart: (value: FilterPart) => void }) {
  const time = useMixTime(), p = clamp(progress) / 100, hasSand = sample !== "salt", hasSalt = sample !== "sand";
  return <MixScene label={`Филтрација: ${hasSand ? "песокот останува на хартијата" : "нема нерастворен песок"}; ${hasSalt ? "растворената сол поминува во филтратот" : "водата поминува во филтратот"}`} interactive><Bench />
    <path d="M663 77V377M613 379H710M668 222H468" fill="none" stroke="#8192b4" strokeWidth="9" strokeLinecap="round" />
    <path d="M287 104H513L421 239V276H379V239Z" fill="#d8e7f7" fillOpacity=".7" stroke={blue} strokeWidth="5" />
    <path d="M312 116H488L400 242Z" fill="white" stroke={part === "paper" ? blue : "#9aaac8"} strokeWidth={part === "paper" ? 7 : 3} />
    {p > 0 && p < 1 && <path d="M336 131H464L400 220Z" fill={waterBlue} fillOpacity=".8" />}
    {hasSand && p > 0 && Array.from({ length: 9 }, (_, i) => <circle key={i} data-filter-residue="sand" cx={357 + i % 5 * 21} cy={153 + Math.floor(i / 5) * 22} r={7 + p * 2} fill={sand} stroke={ink} strokeWidth="1" />)}
    {hasSalt && p > 0 && p < 1 && [0, 1, 2, 3].map(i => <circle key={i} cx={366 + i * 23} cy={129 + phase(time, 3, i / 4) * 82} r="4" fill={orange} />)}
    <Glass x={306} y={284} width={188} height={95} level={p * .78}>
      {hasSalt && p > 0 && Array.from({ length: 8 }, (_, i) => <circle key={i} data-filter-filtrate="salt" cx={329 + (i * 31 % 135)} {...liquidPoint(379 - p * .78 * 95, 372, (i % 3 + 1) / 4, 5)} fill={orange} stroke={ink} strokeWidth="1" />)}
    </Glass>
    {p > 0 && p < 1 && <path d={`M400 ${250 + phase(time, 1.5) * 60}v8`} stroke="#65b6ca" strokeWidth="8" strokeLinecap="round" />}
    <path d="M200 183L344 171M598 164L472 172" fill="none" stroke={blue} strokeWidth="3" strokeDasharray="6 5" />
    <MixTouch label="Допри ја хартијата во инката" x={319} y={74} width={162} height={173} selected={part === "paper"} onSelect={() => onPart("paper")} />
    <MixTouch label="Избери остаток на филтерот" x={30} y={105} width={174} height={153} selected={part === "residue"} onSelect={() => onPart("residue")}><Crystal x={117} y={158} size={21} fill={hasSand && p > 0 ? sand : "#e4eaf5"} /><Text x={117} y={217} small>Остаток</Text></MixTouch>
    <MixTouch label="Избери филтерна хартија" x={595} y={105} width={174} height={153} selected={part === "paper"} onSelect={() => onPart("paper")}><path d="M638 132H727L682 184Z" fill="white" stroke={blue} strokeWidth="3" /><Text x={682} y={217} small>Хартија</Text></MixTouch>
    <MixTouch label="Избери филтрат" x={305} y={258} width={190} height={135} selected={part === "filtrate"} onSelect={() => onPart("filtrate")} />
    <Text x={350} y={428} small>{p === 0 ? "Пушти ја смесата низ филтерот" : hasSalt ? "Солта поминува со водата" : "Песокот останува на хартијата"}</Text>
  </MixScene>;
}

export function SandFilterScene({ fine, progress, hidden, onFine }: { fine: boolean; progress: number; hidden: boolean; onFine: (value: boolean) => void }) {
  const p = clamp(progress) / 100, time = useMixTime();
  return <MixScene label={`Песочен филтер со ${fine ? "фин" : "покрупен"} песок. Оваа вода не се пие.`} interactive><Bench />
    <path d="M116 58H388V276Q388 300 328 319V351H176V319Q116 300 116 276Z" fill="#e7f2fb" stroke={blue} strokeWidth="5" />
    <path d="M125 161H379V213H125Z" fill="#c2c9d9" /><path d="M125 213H379V274H125Z" fill={fine ? "#e7c179" : "#d7a25a"} /><path d="M130 274H374L319 309H185Z" fill="white" />
    {Array.from({ length: 12 }, (_, i) => <ellipse key={i} cx={144 + i % 6 * 42} cy={180 + Math.floor(i / 6) * 21} rx="17" ry="11" fill={i % 2 ? "#a6b5cf" : "#dce3ef"} stroke={ink} strokeWidth="1" />)}
    {Array.from({ length: fine ? 48 : 18 }, (_, i) => <circle key={i} cx={137 + i * 31 % 224} cy={224 + i * 17 % 43} r={fine ? 3 : 7} fill={sand} />)}
    {p < 1 && <rect x="125" y={73 + p * 55} width="254" height={Math.max(0, 83 * (1 - p))} fill={waterBlue} fillOpacity=".8" />}
    {Array.from({ length: 12 }, (_, i) => <circle key={i} cx={142 + i * 23 % 220} cy={94 + (i * 17 % 53) + p * (fine || i < 7 ? 82 : 130)} r={i < 7 ? 6 : 3} fill={sand} />)}
    <Text x={252} y={49} small>Матна вода</Text><Text x={252} y={203} small>Камчиња</Text><Text x={252} y={264} small>Песок</Text>
    {[false, true].map((value, i) => <MixTouch key={String(value)} label={value ? "Избери фин песок" : "Избери покрупен песок"} x={454 + i * 167} y={30} width={150} height={130} selected={fine === value} onSelect={() => onFine(value)}><g>{Array.from({ length: value ? 20 : 6 }, (_, j) => <circle key={j} cx={480 + i * 167 + j * 29 % 105} cy={56 + j * 17 % 48} r={value ? 4 : 10} fill={sand} stroke={ink} strokeWidth="1" />)}</g><Text x={529 + i * 167} y={139} small>{value ? "Поситен" : "Покрупен"}</Text></MixTouch>)}
    <Glass x={526} y={226} width={205} height={151} level={p * .78} cloudy={!fine && p > .3}>
      {!fine && p > 0 && Array.from({ length: 5 }, (_, i) => <circle key={i} cx={551 + i * 31} {...liquidPoint(377 - p * .78 * 151, 370, (i % 3 + 1) / 4, 3)} fill={sand} />)}
      {hidden && p > 0 && [0, 1, 2].map(i => { const dot = liquidPoint(377 - p * .78 * 151, 370, (i % 2 + 1) / 3, 6); return <g key={i} data-filter-microbe="remaining"><ellipse cx={567 + i * 53} cy={dot.cy} rx={dot.r * 1.6} ry={dot.r} fill="#8863b9" stroke={ink} strokeWidth="1" />{dot.r > 2 && <path d={`M${557 + i * 53} ${dot.cy}l-6-5m28 3l7 4`} stroke="#8863b9" strokeWidth="2" />}</g>; })}
    </Glass>
    {p > 0 && <path d="M253 353Q399 398 522 286" fill="none" stroke="#65b6ca" strokeWidth="6" strokeDasharray={p < 1 ? `${8 + phase(time, 2) * 10} 9` : undefined} />}
    <Text x={628} y={202} small>{hidden ? "Микроби: можни!" : "Филтрат"}</Text>
    <rect x="168" y="405" width="464" height="38" rx="9" fill={lime} /><Text x={400} y={433}>Оваа вода не се пие.</Text>
  </MixScene>;
}

export function CrystallizationScene({ water, onWater }: { water: number; onWater: (value: number) => void }) {
  const time = useMixTime(), balance = crystallizationBalance(water), level = balance.water / 100 * .82, top = 360 - level * 260;
  return <MixScene label={`Преостаната вода ${balance.water}; растворена сол ${balance.dissolved.toFixed(1)} и кристали ${balance.crystals.toFixed(1)}, вкупно 8 моделски делови сол`} interactive><Bench />
    <Glass x={103} y={100} width={411} height={260} level={level}>
      {Array.from({ length: 8 }, (_, i) => <circle key={i} data-crystal-dissolved="salt" cx={144 + i * 43} {...liquidPoint(top, 353, .2 + i % 3 * .3, 8 * Math.sqrt(balance.dissolved / 8))} fill={orange} stroke={ink} strokeWidth="1.2" />)}
      {Array.from({ length: 8 }, (_, i) => <Crystal key={i} x={143 + i * 46} y={337 - i % 2 * 11} size={20 * Math.sqrt(balance.crystals / 8)} />)}
    </Glass>
    {balance.water > 0 && [0, 1, 2, 3].map(i => { const f = phase(time, 4, i / 4); return <g key={i} opacity={.7 * (1 - f)}><path d={`M${171 + i * 82} ${Math.max(40, top) - 12 - f * 60}q-10-15 0-28t0-28`} stroke="#65b6ca" strokeWidth="5" fill="none" /><circle cx={171 + i * 82} cy={Math.max(35, top) - 30 - f * 60} r="4" fill="#65b6ca" /></g>; })}
    <MixTouch label={balance.water === 0 ? "Додај повторно вода" : "Испари уште вода"} x={103} y={100} width={411} height={260} onSelect={() => onWater(balance.water > 50 ? 50 : balance.water > 0 ? 0 : 100)} />
    <Text x={308} y={67}>Водата испарува</Text>
    <rect x="560" y="92" width="205" height="108" rx="12" fill="#e5eefb" stroke={blue} strokeWidth="2" /><Text x={662} y={133} small>Растворени</Text><Text x={662} y={178}>{balance.dissolved.toFixed(1)}</Text>
    <rect x="560" y="222" width="205" height="108" rx="12" fill="#fff0dd" stroke={blue} strokeWidth="2" /><Text x={662} y={263} small>Кристали</Text><Text x={662} y={308}>{balance.crystals.toFixed(1)}</Text>
    <Text x={350} y={431} small>{balance.crystals > 0 && balance.water > 0 ? "Кристали пред да исчезне водата" : balance.water === 0 ? "Водата замина. Солта остана." : "Допри го садот: испари вода"}</Text>
  </MixScene>;
}

export function MagnetScene({ position, collected, onMove }: { position: number; collected: boolean; onMove: () => void }) {
  const p = clamp(position) / 100, time = useMixTime(), x = 450 - p * 210, y = 40 + p * 23, attracted = Math.min(1, Math.max(0, (p - .35) / .35));
  return <MixScene label={`Магнетна сепарација: ${collected ? "6 железни зрна во одделен сад" : "железото се приближува до магнетот"}; 6 песочни и 3 бакарни зрна остануваат`} interactive><Bench />
    <path d="M78 297Q240 375 402 297L382 358Q240 408 98 358Z" fill="#dce5fb" stroke={blue} strokeWidth="5" /><path d="M506 297Q640 365 774 297L756 358Q640 400 524 358Z" fill="#dce5fb" stroke={blue} strokeWidth="5" />
    <Text x={238} y={286} small>Смеса</Text><Text x={641} y={286} small>Железо</Text>
    {Array.from({ length: 6 }, (_, i) => <circle key={i} cx={142 + i * 34} cy={346 + i % 2 * 8} r="10" fill={sand} stroke={ink} strokeWidth="2" />)}
    {[0, 1, 2].map(i => <g key={i} data-magnet-material="copper"><rect x={171 + i * 51} y={319 + i % 2 * 10} width="21" height="17" rx="3" fill="#e77d43" stroke={ink} strokeWidth="2" /></g>)}
    {Array.from({ length: 6 }, (_, i) => {
      const startX = 139 + i * 36, startY = 326 + i % 2 * 16, targetX = x - 46 + i % 3 * 18 + (i >= 3 ? 71 : 0), targetY = y + 126 + i % 3 * 9;
      const ironX = collected ? 556 + i * 31 : startX + (targetX - startX) * attracted, ironY = collected ? 337 + i % 2 * 10 : startY + (targetY - startY) * attracted;
      return <path key={i} data-magnet-material="iron" d={`M${ironX - 8} ${ironY - 5}l14-5 5 10-14 5Z`} fill="#64789f" stroke={ink} strokeWidth="2" />;
    })}
    <path d={`M${x - 61} ${y + 121}V${y + 58}a61 61 0 0 1 122 0v63h-31V${y + 58}a30 30 0 0 0-60 0v63Z`} fill={blue} stroke={ink} strokeWidth="4" /><path d={`M${x - 61} ${y + 95}h31v26h-31Zm91 0h31v26h-31Z`} fill={orange} stroke={ink} strokeWidth="2" />
    {p >= .7 && !collected && [-1, 1].map(side => <path key={side} d={`M${x + side * 73} ${y + 105}q${side * (16 + wave(time, 3) * 4)} 21 0 43`} fill="none" stroke={orange} strokeWidth="3" strokeDasharray="5 6" />)}
    <MixTouch label={p >= .7 ? "Оддалечи го магнетот" : "Приближи го магнетот"} x={x - 80} y={y - 7} width={160} height={181} selected={p >= .7} onSelect={onMove} />
    <Text x={240} y={390} small>6 песок · 3 бакар</Text><Text x={640} y={390} small>{collected ? "6 железо" : "Празен сад"}</Text>
    <Text x={350} y={432} small>{collected ? "Магнетот го одвои само железото" : "Допри го магнетот и набљудувај"}</Text>
  </MixScene>;
}

type Recipe = "sand-salt" | "iron-sugar" | "beans";
const methodLabels = { water: "Вода", sieve: "Сито", decant: "Одлевање", filter: "Филтер", evaporate: "Испарување", magnet: "Магнет" } as const;
export function SeparationScene({ recipe, step, lastMethod, selectedMethod, onMethod }: { recipe: Recipe; step: number; lastMethod: string | null; selectedMethod: string; onMethod: (method: string) => void }) {
  const ironRecipe = recipe === "iron-sugar", beanRecipe = recipe === "beans", waterAdded = !beanRecipe && step >= (ironRecipe ? 2 : 1), filtered = !beanRecipe && step >= (ironRecipe ? 3 : 2), dry = !beanRecipe && step >= (ironRecipe ? 4 : 3), completeBeans = beanRecipe && step >= 1;
  const count = ironRecipe ? 4 : 3;
  return <MixScene label={`Постапки за ${beanRecipe ? "грав и вода" : ironRecipe ? "железо, шеќер и креда" : "сол и песок"}. Избран метод ${methodLabels[selectedMethod as keyof typeof methodLabels] ?? selectedMethod}; чекор ${step}.`} interactive><Bench />
    <Text x={207} y={48} small>{beanRecipe ? "Грав + вода" : ironRecipe ? "Железо · шеќер · креда" : "Сол + песок"}</Text>
    <Glass x={52} y={90} width={310} height={204} level={beanRecipe ? completeBeans ? .1 : .74 : dry ? 0 : waterAdded ? .7 : 0}>
      {beanRecipe ? Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx={92 + i * 43} cy={completeBeans ? 198 : 267 + i % 2 * 8} rx="13" ry="8" fill="#a26362" stroke={ink} strokeWidth="2" />) : <>
        {!filtered && Array.from({ length: 7 }, (_, i) => <Crystal key={i} x={88 + i * 39} y={270 + i % 2 * 4} size={10} fill={ironRecipe ? "#d7e0e8" : sand} />)}
        {!dry && Array.from({ length: 7 }, (_, i) => <circle key={i} cx={88 + i * 39} cy={waterAdded ? 170 + i % 3 * 32 : 258 + i % 3 * 7} r={waterAdded ? 5 : 8} fill={orange} stroke={ink} strokeWidth="1" />)}
        {dry && Array.from({ length: 7 }, (_, i) => <Crystal key={i} x={88 + i * 39} y={271 + i % 2 * 5} size={15} fill={orange} />)}
        {ironRecipe && step === 0 && [0, 1, 2].map(i => <path key={i} d={`M${122 + i * 62} 278l17-8 5 9-17 8Z`} fill="#64789f" stroke={ink} strokeWidth="2" />)}
      </>}
    </Glass>
    {completeBeans && <><path d="M65 210H349" stroke={blue} strokeWidth="6" strokeDasharray="9 7" /><rect x="58" y="229" width="298" height="58" fill={waterBlue} fillOpacity=".8" /><path d="M52 221V279Q52 294 67 294H347Q362 294 362 279V221M59 229H355" fill="none" stroke={blue} strokeWidth="4" /><Text x={207} y={267} small>Вода</Text><Text x={209} y={335} small>Гравот остана на ситото</Text></>}
    {!beanRecipe && <>
      {ironRecipe && <path d="M58 349Q120 375 181 349" fill="none" stroke={blue} strokeWidth="4" />}<path d="M213 349Q274 375 338 349" fill="none" stroke={blue} strokeWidth="4" />
      {ironRecipe && step >= 1 && [0, 1, 2].map(i => <path key={i} d={`M${86 + i * 31} 346l16-7 4 8-16 7Z`} fill="#64789f" stroke={ink} strokeWidth="2" />)}
      {filtered && Array.from({ length: 7 }, (_, i) => <Crystal key={i} x={225 + i * 17} y={345 + i % 2 * 5} size={7} fill={ironRecipe ? "#d7e0e8" : sand} />)}
      {ironRecipe && <Text x={120} y={392} small>{step >= 1 ? "Железо" : "—"}</Text>}<Text x={277} y={392} small>{filtered ? ironRecipe ? "Креда" : "Песок" : "—"}</Text>
      {dry && <Text x={208} y={326} small>{ironRecipe ? "Шеќерни кристали" : "Кристали сол"}</Text>}
    </>}
    {Object.entries(methodLabels).map(([method, label], i) => {
      const x = 475 + i % 2 * 157, y = 19 + Math.floor(i / 2) * 130;
      return <MixTouch key={method} label={`Избери постапка ${label.toLowerCase()}`} x={x} y={y} width={145} height={130} selected={method === selectedMethod} onSelect={() => onMethod(method)}><rect x={x + 45} y={y + 16} width="55" height="44" rx="8" fill={method === selectedMethod ? lime : "#e2eafa"} stroke={blue} strokeWidth="2" /><text x={x + 72} y={y + 48} textAnchor="middle" fill={blue} fontWeight="900" fontSize="30">{["+", "⋮", "↘", "▽", "↑", "∩"][i]}</text><Text x={x + 72} y={y + 97} small>{label}</Text></MixTouch>;
    })}
    <Text x={350} y={434} small>{beanRecipe ? completeBeans ? "Вода и грав се раздвоени" : "Допри постапка, па примени ја" : `${step} / ${count} чекори${lastMethod ? ` · Последно: ${methodLabels[lastMethod as keyof typeof methodLabels] ?? lastMethod}` : ""}`}</Text>
  </MixScene>;
}
