import type { ReactNode } from "react";
import { EcoScene, EcoTouch } from "./EcoUI";
import { useEcoTime } from "./EcoMotion";

const ink = "#123d45", leaf = "#398c55", water = "#64cbd5", sun = "#ffd447", coral = "#ee8165";
const wave = (time: number, speed = 1, size = 1) => Math.sin(time * speed) * size;
const loop = (time: number, duration = 8) => ((time / duration) % 1 + 1) % 1;

function Label({ x, y, children, small = false, fill = ink }: { x: number; y: number; children: ReactNode; small?: boolean; fill?: string }) {
  return <text x={x} y={y} fill={fill} fontSize={small ? 25 : 29} fontWeight="750" textAnchor="middle" stroke="#f3faf8" strokeWidth="5" paintOrder="stroke">{children}</text>;
}
function Sky({ winter = false, night = false }: { winter?: boolean; night?: boolean }) {
  return <><rect width="800" height="450" rx="24" fill={night ? "#233d55" : winter ? "#e4f3f6" : "#f3faf8"} /><circle cx="690" cy="63" r="32" fill={night ? "#f5ebbd" : sun} />{!night && <g fill="white" opacity=".8"><path d="M50 75a22 22 0 0 1 40-13a32 32 0 0 1 58 10a20 20 0 0 1 4 40H56a19 19 0 0 1-6-37" /><path d="M420 58a20 20 0 0 1 35-10a28 28 0 0 1 50 12a18 18 0 0 1 0 35h-78a18 18 0 0 1-7-37" /></g>}</>;
}
function Land({ winter = false }: { winter?: boolean }) {
  return <><path d="M0 230Q130 180 284 230T800 225V450H0Z" fill={winter ? "#edf7f7" : "#c8e5bc"} /><path d="M0 326Q220 286 420 333T800 325V450H0Z" fill={winter ? "#dbecee" : "#99c58d"} /><path d="M0 418Q215 385 410 423T800 410V450H0Z" fill={winter ? "#b9d7dd" : "#6faa74"} /></>;
}
function Tree({ x, y, size = 1, winter = false }: { x: number; y: number; size?: number; winter?: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`}><path d="M0 5V-138M0-74L-42-112M0-51L44-97M0-107L22-143" fill="none" stroke="#846449" strokeWidth="17" strokeLinecap="round" />{!winter && <g fill={leaf} stroke={ink} strokeWidth="3"><circle cx="-38" cy="-143" r="47" /><circle cx="13" cy="-174" r="54" /><circle cx="46" cy="-130" r="49" /><circle cx="-5" cy="-112" r="47" /></g>}<path d="M-24 6H26" stroke={ink} strokeWidth="4" strokeLinecap="round" /></g>;
}
function Hare({ x, y, size = 1, white = false, facing = 1, crouch = false }: { x: number; y: number; size?: number; white?: boolean; facing?: number; crouch?: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${size * facing} ${size})`} fill={white ? "#f5f6ef" : "#aa927b"} stroke={ink} strokeWidth="3"><ellipse cy="-23" rx="44" ry={crouch ? 24 : 31} /><circle cx="34" cy="-47" r="23" /><ellipse cx="30" cy="-85" rx="8" ry="30" transform="rotate(-12 30 -85)" /><ellipse cx="46" cy="-82" rx="8" ry="29" transform="rotate(10 46 -82)" /><path d="M-34-9Q-51 3-25 2H-4M23-9Q9 5 39 2" strokeWidth="6" strokeLinecap="round" /><circle cx="45" cy="-51" r="3" fill={ink} stroke="none" /><circle cx="57" cy="-42" r="3" fill={coral} stroke="none" /><circle cx="-43" cy="-24" r="12" fill="#f7f1e4" /><path d="M54-39l15 2m-16 2l13 6" fill="none" strokeWidth="1.5" /></g>;
}
function Deer({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`} fill="#bf9564" stroke={ink} strokeWidth="3"><ellipse cy="-38" rx="44" ry="24" /><path d="M22-47L38-93L51-89L47-37Z" /><ellipse cx="48" cy="-94" rx="23" ry="13" /><path d="M38-103L30-118M40-110L47-124M32-114L20-119M54-105L58-122M57-116L69-122" fill="none" strokeWidth="4" /><path d="M-27-24L-32 8M-10-20L-8 8M26-22L23 8M36-26L43 8" fill="none" strokeWidth="6" /><path d="M-40-43L-57-54" strokeWidth="7" strokeLinecap="round" /><ellipse cx="45" cy="-100" rx="3" ry="3" fill={ink} /><path d="M39-98L30-107L43-109M58-98L73-101L67-90" /><g fill="#f8e6b7" stroke="none"><circle cx="-23" cy="-43" r="4" /><circle cx="-7" cy="-48" r="4" /><circle cx="8" cy="-43" r="4" /></g></g>;
}
function Fish({ x, y, size = 1, color = coral, facing = 1 }: { x: number; y: number; size?: number; color?: string; facing?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${size * facing} ${size})`} fill={color} stroke={ink} strokeWidth="3"><path d="M-28 0L-57-24V24Z" /><ellipse rx="39" ry="23" /><path d="M-8-23L2-42L18-22M-8 22L6 35L17 22" /><circle cx="23" cy="-5" r="4" fill={ink} /><path d="M5-14Q-4 0 5 14" fill="none" /><path d="M35 7L46 7" /></g>;
}
function Frog({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`} fill="#77ac56" stroke={ink} strokeWidth="3"><ellipse cy="-22" rx="34" ry="29" /><path d="M-25-10Q-61-34-57-3L-32 4M25-10Q61-34 57-3L32 4" strokeWidth="6" /><path d="M-18-5L-22 10M18-5L22 10" strokeWidth="6" strokeLinecap="round" /><circle cx="-16" cy="-48" r="12" /><circle cx="16" cy="-48" r="12" /><circle cx="-16" cy="-49" r="5" fill={ink} /><circle cx="16" cy="-49" r="5" fill={ink} /><path d="M-12-27Q0-18 12-27" fill="none" /></g>;
}
function Flower({ x, y, size = 1 }: { x: number; y: number; size?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`} stroke={ink} strokeWidth="3"><path d="M0 12V88M0 57Q-50 22-34 62L0 73M0 44Q49 13 36 50L0 63" stroke={leaf} strokeWidth="8" fill={leaf} />{[0, 72, 144, 216, 288].map(a => <ellipse key={a} cy="-24" rx="19" ry="30" transform={`rotate(${a})`} fill={coral} />)}<circle r="21" fill={sun} /><circle r="7" fill="#c58a35" stroke="none" /></g>;
}
function Bee({ x, y, size = 1, time = 0 }: { x: number; y: number; size?: number; time?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${size})`} stroke={ink} strokeWidth="3"><g fill="white" transform={`scale(1 ${.85 + wave(time, 14, .15)})`}><ellipse cx="-11" cy="-21" rx="17" ry="13" transform="rotate(20 -11 -21)" /><ellipse cx="11" cy="-21" rx="17" ry="13" transform="rotate(-20 11 -21)" /></g><ellipse rx="31" ry="19" fill={sun} /><path d="M-16-16V16M-2-18V18M12-16V16" strokeWidth="7" /><circle cx="31" cy="-4" r="12" fill={ink} /><circle cx="35" cy="-8" r="3" fill="white" /><path d="M-13 16L-23 28M6 18L15 28M33-15L40-26" fill="none" /></g>;
}
function Swallow({ x, y, size = 1, time = 0, facing = 1 }: { x: number; y: number; size?: number; time?: number; facing?: number }) {
  const flap = wave(time, 6, 16);
  return <g transform={`translate(${x} ${y}) scale(${size * facing} ${size})`} fill={ink} stroke={ink} strokeWidth="3"><path d={`M-8 0Q-33 ${-47 - flap}-61 ${-56 - flap}Q-49-6-13 8M-5 5Q4 ${40 + flap} 36 ${48 + flap}Q31 12 8-1`} /><ellipse rx="26" ry="12" /><path d="M-23-6L-60-20L-47 2L-60 19L-22 7" /><circle cx="23" cy="-5" r="11" /><path d="M32-6L49-3L33 1" fill={sun} /><path d="M1 5Q22 11 26 2" stroke="#f3faf8" strokeWidth="7" /><circle cx="26" cy="-9" r="2" fill="white" /></g>;
}
function Arrow({ x, y, right = true, color = coral, size = 1 }: { x: number; y: number; right?: boolean; color?: string; size?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${right ? size : -size} ${size})`} fill={color}><path d="M-40-8H18V-23L49 0L18 23V8H-40Z" /></g>;
}

export type EnvironmentLevel = "individual" | "population" | "community" | "ecosystem";
export function EnvironmentScene({ level, onSelect }: { level: EnvironmentLevel; onSelect: (value: EnvironmentLevel) => void }) {
  const living = level === "community" || level === "ecosystem";
  return <EcoScene label="Единка, популација, животна заедница и екосистем" interactive>
    <Sky /><Land />
    <g opacity={living ? 1 : .28}><Tree x={95} y={283} size={.95} /><Tree x={210} y={245} size={.65} /><Flower x={684} y={310} size={.55} /><Frog x={575} y={344} size={.65} /></g>
    <g opacity={level === "ecosystem" ? 1 : .35}><path d="M470 351Q596 298 767 355Q802 395 693 416Q541 444 448 393Z" fill={water} stroke={ink} strokeWidth="3" /><path d="M500 374H580M624 393H712" stroke="white" strokeWidth="5" strokeLinecap="round" /><path d="M320 363Q341 327 365 362Z" fill="#afb7aa" stroke={ink} strokeWidth="3" /></g>
    <Deer x={168} y={371} size={1.05} />
    <g opacity={level === "individual" ? .25 : 1}><Deer x={340} y={277} size={.74} /><Deer x={467} y={279} size={.81} /><Deer x={392} y={351} size={.62} /></g>
    {level === "ecosystem" && <rect x="12" y="12" width="776" height="426" rx="22" fill="none" stroke={coral} strokeWidth="8" strokeDasharray="14 9" />}
    <EcoTouch label="Избери единка" x={93} y={260} width={150} height={150} selected={level === "individual"} onSelect={() => onSelect("individual")} />
    <EcoTouch label="Избери популација елени" x={282} y={172} width={246} height={189} selected={level === "population"} onSelect={() => onSelect("population")} />
    <EcoTouch label="Избери животна заедница" x={20} y={90} width={225} height={150} selected={level === "community"} onSelect={() => onSelect("community")} />
    <EcoTouch label="Избери екосистем со вода и почва" x={538} y={286} width={235} height={139} selected={level === "ecosystem"} onSelect={() => onSelect("ecosystem")} />
    <Label x={400} y={47}>{level === "individual" ? "Една единка" : level === "population" ? "Елени од ист вид = популација" : level === "community" ? "Сите живи организми" : "Живи организми + нежива средина"}</Label>
  </EcoScene>;
}

export type WaterKind = "sea" | "lake" | "river";
export type WaterZone = "shore" | "open" | "bottom";
export function AquaticScene({ kind, zone, onSelect }: { kind: WaterKind; zone: WaterZone; onSelect: (value: WaterZone) => void }) {
  const time = useEcoTime(), drift = kind === "river" ? loop(time, 6) * 60 : wave(time, .6, 10);
  return <EcoScene label={`${kind === "sea" ? "Морско" : kind === "lake" ? "Езерско" : "Речно"} живеалиште со крајбрежје, отворена вода и дно`} interactive>
    <Sky /><path d="M0 142Q160 132 310 145T800 140V450H0Z" fill={water} /><path d="M0 142Q80 137 150 140L232 302L272 450H0Z" fill="#dbcf9a" stroke={ink} strokeWidth="3" /><path d="M249 403Q480 372 800 397V450H260Z" fill="#b6a988" />
    <path d={`M240 ${145 + wave(time, 1, 3)}Q380 130 520 144T790 141`} fill="none" stroke="white" strokeWidth="6" />
    <g stroke={leaf} strokeWidth="9" strokeLinecap="round"><path d="M110 225V87M145 266V111M83 204V105" /><path d="M110 162L79 136M145 199L171 160" /></g><g fill="#876846"><ellipse cx="110" cy="94" rx="9" ry="27" /><ellipse cx="145" cy="112" rx="9" ry="27" /></g>
    <Fish x={415 + drift} y={216 + wave(time, .8, 6)} size={1.15} /><Fish x={639 - drift * .5} y={258 + wave(time, .6, 4)} size={.75} color="#f9d069" facing={-1} />
    <g stroke={leaf} strokeWidth="7" fill="none" strokeLinecap="round"><path d={`M584 405Q${567 + wave(time, .8, 8)} 353 584 316M610 406Q630 365 ${615 + wave(time, .9, 8)} 334M558 406Q540 376 550 351`} /></g>
    {kind === "sea" ? <g transform="translate(715 377)" fill={coral} stroke={ink} strokeWidth="3"><ellipse rx="25" ry="14" /><path d="M-23-4L-44-22M23-4L44-22M-20 7L-40 19M20 7L40 19M-29-13L-50-16L-43-34M29-13L50-16L43-34" fill="none" strokeWidth="5" /><circle cx="-8" cy="-15" r="5" /><circle cx="8" cy="-15" r="5" /></g> : <g transform="translate(716 376)" fill="#d5c3a0" stroke={ink} strokeWidth="3"><path d="M-30 9Q-17-48 18-41Q43-10 26 10Z" /><path d="M-14 9Q-5-25 11-24Q26-10 15 9M0 8Q1-7 9-8" fill="none" /></g>}
    {kind === "river" && [330, 500, 670].map(x => <Arrow key={x} x={x + loop(time, 4) * 35} y={171} color="#3c8e9c" size={.55} />)}
    <EcoTouch label="Избери крајбрежје" x={14} y={151} width={215} height={260} selected={zone === "shore"} onSelect={() => onSelect("shore")} />
    <EcoTouch label="Избери отворена вода" x={253} y={145} width={526} height={135} selected={zone === "open"} onSelect={() => onSelect("open")} />
    <EcoTouch label="Избери водно дно" x={270} y={294} width={509} height={136} selected={zone === "bottom"} onSelect={() => onSelect("bottom")} />
    <Label x={400} y={48}>{kind === "sea" ? "Море · солена вода" : kind === "lake" ? "Езеро · слатка, стоечка вода" : "Река · слатка, проточна вода"}</Label>
    <Label x={400} y={110}>{zone === "shore" ? "Крајбрежје" : zone === "open" ? "Отворена вода" : "На дното"}</Label>
  </EcoScene>;
}

export type Season = "spring" | "summer" | "winter";
export type FrogStage = "eggs" | "tadpole" | "adult";
export function TerrestrialScene({ season, stage, onSelect }: { season: Season; stage: FrogStage; onSelect: (value: FrogStage) => void }) {
  const time = useEcoTime(), cold = season === "winter";
  return <EcoScene label="Копнено живеалиште низ годишните времиња и водниот дел од животот на жабата" interactive>
    <Sky winter={cold} /><Land winter={cold} /><Tree x={120} y={300} winter={cold} size={1.1} /><Tree x={690} y={280} winter={cold} size={.8} />
    <path d="M175 298Q390 244 589 308Q657 362 494 403Q301 427 155 370Z" fill={cold ? "#c3e4eb" : water} stroke={ink} strokeWidth="3" />
    {cold && <path d="M197 307Q405 266 583 320L577 335Q367 312 181 345Z" fill="#effbfc" stroke="#8bbcc8" strokeWidth="3" />}
    <g opacity={stage === "eggs" ? 1 : .45}>{Array.from({ length: 12 }, (_, i) => <g key={i}><circle cx={254 + i % 4 * 21} cy={336 + Math.floor(i / 4) * 18} r="12" fill="white" fillOpacity=".7" stroke="#a9d1cc" strokeWidth="2" /><circle cx={254 + i % 4 * 21} cy={336 + Math.floor(i / 4) * 18} r="4" fill={ink} /></g>)}</g>
    <g opacity={stage === "tadpole" ? 1 : .45} transform={`translate(${448 + wave(time, .8, 10)} 351)`}><path d={`M-7 0Q-43 ${-24 + wave(time, 3, 9)}-66-5Q-35 23-8 9Z`} fill="#66816a" stroke={ink} strokeWidth="3" /><ellipse rx="19" ry="14" fill="#66816a" stroke={ink} strokeWidth="3" /><circle cx="8" cy="-4" r="3" fill={ink} /></g>
    <g opacity={stage === "adult" ? 1 : .45}><Frog x={644} y={360} size={1.28} /></g>
    <EcoTouch label="Избери јајца во вода" x={213} y={282} width={139} height={139} selected={stage === "eggs"} onSelect={() => onSelect("eggs")} />
    <EcoTouch label="Избери полноглавец во вода" x={374} y={282} width={145} height={139} selected={stage === "tadpole"} onSelect={() => onSelect("tadpole")} />
    <EcoTouch label="Избери возрасна жаба на копно" x={562} y={271} width={174} height={150} selected={stage === "adult"} onSelect={() => onSelect("adult")} />
    <Label x={400} y={48}>{cold ? "Зима · постудено, помалку храна" : season === "spring" ? "Пролет · раст и размножување" : "Лето · повеќе топлина и светлина"}</Label>
    <Label x={400} y={105}>{stage === "eggs" ? "Јајцата на жабата се во вода" : stage === "tadpole" ? "Полноглавецот дише со жабри" : "Возрасната жаба користи и копно и вода"}</Label>
  </EcoScene>;
}

export function CompetitionScene({ count, leaves }: { count: number; leaves: number }) {
  const time = useEcoTime(), available = Math.floor(leaves / count);
  return <EcoScene label={`${count} гасеници делат ${leaves} листови; по ${available} цели листови за секоја`}>
    <Sky /><Land /><path d="M400 420V125M400 205L240 145M400 260L562 170M400 324L250 260" stroke="#7f684e" strokeWidth="18" fill="none" strokeLinecap="round" />
    {Array.from({ length: leaves }, (_, i) => { const side = i % 2 ? 1 : -1, row = Math.floor(i / 2); return <g key={i} data-resource="leaf" transform={`translate(${400 + side * (80 + row % 3 * 39)} ${145 + row * 20}) rotate(${side * (20 + wave(time, .6, 2))})`}><path d="M0 0Q-45-51-76-24Q-58 21 0 0Z" fill={leaf} stroke={ink} strokeWidth="3" /><path d="M-5 0L-60-19" fill="none" stroke="#a7d495" strokeWidth="3" /></g>; })}
    {Array.from({ length: count }, (_, i) => { const x = 82 + i * (636 / Math.max(1, count - 1)); return <g key={i} data-organism="caterpillar" transform={`translate(${x} ${369 + wave(time + i, 1, 4)})`}><g fill={available >= 2 ? "#8fba4d" : "#d5b35f"} stroke={ink} strokeWidth="3">{[0, 16, 32, 48].map((p, k) => <circle key={p} cx={p - 24} cy={-Math.sin(k + time * .5) * 4} r="14" />)}<circle cx="34" cy="-6" r="17" /><path d="M27-20L24-30M40-20L44-29" fill="none" /><circle cx="39" cy="-9" r="3" fill={ink} /></g>{Array.from({ length: Math.min(4, available) }, (_, k) => <circle key={k} cx={-16 + k * 13} cy="34" r="5" fill={leaf} />)}</g>; })}
    <Label x={400} y={48}>Иста гранка · ограничени листови</Label><Label x={400} y={103}>{available} цели листови по гасеница во моделот</Label>
  </EcoScene>;
}

export type Adaptation = "cactus" | "giraffe" | "butterfly";
export function AdaptationScene({ animal, reveal, onSelect }: { animal: Adaptation; reveal: boolean; onSelect: (value: Adaptation) => void }) {
  const time = useEcoTime();
  return <EcoScene label="Кактус, жирафа и пеперутка: особини што помагаат во живеалиштето" interactive>
    <Sky /><Land /><path d="M0 310Q140 270 268 323V450H0Z" fill="#eddaad" />
    <g opacity={animal === "cactus" ? 1 : .45}><path d="M124 375V180Q124 150 148 150Q173 150 173 180V256H195V215Q195 194 215 194Q234 194 234 215V278Q234 296 173 296V375Z" fill="#5fa978" stroke={ink} strokeWidth="4" /><path d="M126 234H103V201Q103 184 86 184Q68 184 68 201V253Q68 272 126 272" fill="#5fa978" stroke={ink} strokeWidth="4" /><path d="M145 167V367M158 174V367" stroke="#a4d594" strokeWidth="4" />{reveal && animal === "cactus" && <g fill={water} stroke={ink} strokeWidth="2">{[218, 258, 298, 338].map(y => <path key={y} d={`M147 ${y - 12}q-16 21 0 24q16-3 0-24`} />)}</g>}</g>
    <g opacity={animal === "giraffe" ? 1 : .45}><Tree x={466} y={326} size={.85} /><g transform={`translate(358 350)`} fill="#efc66a" stroke={ink} strokeWidth="3"><ellipse cx="-10" cy="-42" rx="48" ry="29" /><path d="M12-58L33-188L57-187L41-31Z" /><ellipse cx="51" cy="-196" rx="29" ry="15" /><path d="M40-209L35-224M56-210L59-226M-40-23L-46 31M-13-18L-9 31M18-20L21 31M32-24L40 31" fill="none" strokeWidth="8" /><path d="M-54-48Q-83-30-76-11" fill="none" strokeWidth="4" /><circle cx="61" cy="-202" r="3" fill={ink} /><g fill="#b4814d" stroke="none"><ellipse cx="38" cy="-155" rx="8" ry="13" /><ellipse cx="31" cy="-113" rx="8" ry="12" /><ellipse cx="-25" cy="-48" rx="12" ry="10" /><ellipse cx="2" cy="-44" rx="10" ry="12" /></g></g>{reveal && animal === "giraffe" && <path d="M408 151Q431 144 441 160" fill="none" stroke={coral} strokeWidth="8" strokeDasharray="8 5" />}</g>
    <g opacity={animal === "butterfly" ? 1 : .45}><Flower x={668} y={292} size={.9} /><g transform={`translate(${628 + wave(time, .8, 6)} 190)`} stroke={ink} strokeWidth="3"><g fill={sun} transform={`scale(${.85 + wave(time, 5, .1)} 1)`}><path d="M0 0Q-84-88-76-22Q-72 18-6 12M0 8Q-64 10-48 48Q-26 66 0 16M0 0Q84-88 76-22Q72 18 6 12M0 8Q64 10 48 48Q26 66 0 16" /><circle cx="-44" cy="-21" r="11" fill={coral} /><circle cx="44" cy="-21" r="11" fill={coral} /></g><path d="M0-12V24" strokeWidth="9" />{reveal && animal === "butterfly" ? <path d="M0 25Q-4 48 27 65L40 93" fill="none" stroke={ink} strokeWidth="5" /> : <path d="M0 25q25 8 9 20q-18 0-4-11" fill="none" stroke={ink} strokeWidth="4" />}</g></g>
    <EcoTouch label="Избери кактус" x={43} y={135} width={209} height={263} selected={animal === "cactus"} onSelect={() => onSelect("cactus")} />
    <EcoTouch label="Избери жирафа" x={279} y={119} width={185} height={280} selected={animal === "giraffe"} onSelect={() => onSelect("giraffe")} />
    <EcoTouch label="Избери пеперутка" x={548} y={130} width={208} height={268} selected={animal === "butterfly"} onSelect={() => onSelect("butterfly")} />
    <Label x={400} y={47}>{animal === "cactus" ? "Сочно стебло · складира вода" : animal === "giraffe" ? "Долг врат · достигнува високи листови" : "Цевчест јазик · достигнува нектар"}</Label>
  </EcoScene>;
}

export function CamouflageScene({ season, coat, reveal, onSelect }: { season: "summer" | "winter"; coat: "brown" | "white"; reveal: boolean; onSelect: (value: "brown" | "white") => void }) {
  const winter = season === "winter", matched = winter ? coat === "white" : coat === "brown";
  return <EcoScene label="Планински зајак: споредба на сезонско крзно врз летна или снежна подлога" interactive>
    <Sky winter={winter} /><Land winter={winter} /><Tree x={106} y={298} winter={winter} /><Tree x={708} y={283} winter={winter} size={.7} />
    <g opacity={matched && !reveal ? .75 : 1}><Hare x={400} y={344} size={1.9} white={coat === "white"} crouch /></g>
    {[70, 170, 260, 547, 638, 745].map((x, i) => <path key={x} d={`M${x} ${360 + i % 3 * 13}l12-26 8 22 12-18`} fill="none" stroke={winter ? "#c3dbe0" : "#6f9265"} strokeWidth="7" strokeLinecap="round" />)}
    {reveal && <ellipse cx="407" cy="290" rx="134" ry="121" fill="none" stroke={coral} strokeWidth="7" strokeDasharray="12 9" />}
    <EcoTouch label="Допри го зајакот за споредба на крзното" x={267} y={170} width={278} height={243} selected={reveal} onSelect={() => onSelect(coat === "brown" ? "white" : "brown")} />
    <Label x={400} y={48}>{matched ? "Помал контраст со подлогата" : "Поголем контраст со подлогата"}</Label><Label x={400} y={100} small>Допрете го зајакот за споредба</Label>
  </EcoScene>;
}

export type DormancyAnimal = "hedgehog" | "snail";
export function DormancyScene({ animal, harsh }: { animal: DormancyAnimal; harsh: boolean }) {
  const time = useEcoTime(), pulse = wave(time, harsh ? .7 : 2.3, harsh ? 1.7 : 4);
  return <EcoScene label={animal === "hedgehog" ? "Еж: активност и хибернација со забавени животни процеси" : "Полжав: активност и естивација при жештина и суша"}>
    <Sky winter={animal === "hedgehog" && harsh} /><Land winter={animal === "hedgehog" && harsh} />
    <path d="M170 384Q160 178 400 183Q640 179 630 384Z" fill={animal === "hedgehog" ? "#ad9875" : "#debd83"} stroke={ink} strokeWidth="4" /><path d="M245 384Q245 250 400 248Q554 248 554 384Z" fill="#5e6652" />
    {animal === "hedgehog" ? <g transform={`translate(${harsh ? 399 : 426 + wave(time, .7, 18)} ${359 + pulse})`} stroke={ink} strokeWidth="3"><path d="M-91 15L-91-14L-106-28L-82-34L-87-59L-60-54L-48-78L-28-66L-6-86L7-68L35-79L43-57L70-55L62-32L82-18L66 13Z" fill="#8a7258" />{harsh ? <ellipse cy="-13" rx="60" ry="41" fill="#a28767" /> : <><path d="M48-23Q104-31 117 1Q93 22 48 13Z" fill="#d3b796" /><circle cx="103" cy="-2" r="4" fill={ink} /><circle cx="118" cy="2" r="5" fill={ink} /><path d="M-55 14L-56 28M37 14L42 28" strokeWidth="9" /></>}</g> : <g transform={`translate(${harsh ? 390 : 395 + wave(time, .5, 23)} ${358 + pulse})`} stroke={ink} strokeWidth="3"><path d={harsh ? "M-57 22Q-87 5-52-9H58Q78 13 53 23Z" : "M-90 20Q-46-7 40 5L81-16Q102-21 104-1L93 22Z"} fill="#b9b18a" /><circle cy="-24" r="60" fill="#c18c5b" /><path d="M30-1Q-58 23-44-46Q-20-95 27-52Q45-20 10-15Q-13-15-12-37Q-9-52 5-44" fill="none" stroke="#815c44" strokeWidth="8" />{!harsh && <path d="M80-10L76-44M94-9L105-41" strokeWidth="5" />}{harsh && <path d="M-51 21H53" stroke="#e9e2c1" strokeWidth="12" />}</g>}
    <g transform="translate(677 267)"><rect x="-60" y="-72" width="120" height="152" rx="22" fill="white" stroke={ink} strokeWidth="3" /><path d={`M-43 17h17l9-${harsh ? 22 : 45}l13 ${harsh ? 34 : 65}l12-${harsh ? 20 : 33}h34`} fill="none" stroke={coral} strokeWidth="6" strokeLinecap="round" /><text textAnchor="middle" y="-35" fill={ink} fontSize="24" fontWeight="700">{harsh ? "побавно" : "побрзо"}</text></g>
    <Label x={400} y={48}>{harsh ? animal === "hedgehog" ? "Студ + малку храна → хибернација" : "Жештина + суша → естивација" : "Поволни услови → активно животно"}</Label><Label x={400} y={103}>{harsh ? "Живо е · животните процеси се забавени" : "Се движи и бара храна"}</Label>
  </EcoScene>;
}

export function MigrationScene({ season, travel }: { season: "spring" | "autumn"; travel: number }) {
  const time = useEcoTime(), p = travel / 100, south = season === "autumn", route = south ? p : 1 - p;
  const u = route <= .5 ? route * 2 : route * 2 - 1;
  const points = route <= .5 ? [[164, 147], [367, 93], [423, 245]] : [[423, 245], [479, 397], [636, 318]];
  const x = (1 - u) ** 2 * points[0][0] + 2 * (1 - u) * u * points[1][0] + u ** 2 * points[2][0];
  const y = (1 - u) ** 2 * points[0][1] + 2 * (1 - u) * u * points[1][1] + u ** 2 * points[2][1];
  return <EcoScene label={`Сезонски пат на ластовицата ${south ? "кон југ наесен" : "кон север напролет"}`}>
    <rect width="800" height="450" rx="24" fill="#d9f1ed" /><path d="M77 41L279 30L376 87L300 177L335 249L260 315L111 292L42 196Z" fill="#a4c98e" stroke={ink} strokeWidth="3" /><path d="M499 172L631 121L743 184L751 301L655 414L501 382L445 288Z" fill="#d3c68e" stroke={ink} strokeWidth="3" /><path d="M307 142Q450 93 490 230T643 321" fill="none" stroke="white" strokeWidth="19" /><path d="M164 147Q367 93 423 245T636 318" fill="none" stroke={coral} strokeWidth="6" strokeDasharray="12 9" />
    <circle cx="164" cy="147" r="19" fill={leaf} stroke="white" strokeWidth="5" /><circle cx="636" cy="318" r="19" fill={sun} stroke="white" strokeWidth="5" />
    <g transform="translate(150 229)"><path d="M-47 0Q0 39 47 0Z" fill="#ac8563" stroke={ink} strokeWidth="3" /><path d="M-40 7L34 20M-32 17L24 8" stroke="#e5c99c" strokeWidth="4" /></g><g fill={ink}>{[0, 1, 2].map(i => <g key={i} transform={`translate(${574 + i * 36} ${245 + i % 2 * 20})`}><ellipse rx="8" ry="5" /><path d="M0-3l-11-10M0-3l11-10" fill="none" stroke={ink} strokeWidth="3" /></g>)}</g>
    <Swallow x={x} y={y + wave(time, 1.4, 5)} size={1.2} time={time} facing={south ? 1 : -1} /><Swallow x={x - (south ? 58 : -58)} y={y - 39 + wave(time + 1, 1.4, 5)} size={.65} time={time + .4} facing={south ? 1 : -1} />
    <Label x={205} y={101}>Север · место за гнездење</Label><Label x={588} y={390}>Југ · зимувалиште</Label><Label x={400} y={45}>{south ? "Есен · кон југ" : "Пролет · кон север"}</Label>
    <Label x={400} y={435} small>Шематска карта · патот не е точна географска траса</Label>
  </EcoScene>;
}

export type Partnership = "bee" | "ants" | "tick";
export function SymbiosisScene({ relation, exchange, onSelect }: { relation: Partnership; exchange: number; onSelect: (value: Partnership) => void }) {
  const time = useEcoTime(), p = exchange / 100;
  return <EcoScene label={relation === "bee" ? "Пчелата добива нектар, цветот се опрашува" : relation === "ants" ? "Мравките добиваат засолниште и го штитат дрвото" : "Крлежот се храни на домаќинот и му штети"} interactive>
    <Sky /><Land />
    <g opacity={relation === "bee" ? 1 : .4}><Flower x={105} y={269} size={.95} /><Bee x={205 - (relation === "bee" ? p * 39 : 0)} y={205 + wave(time, 1, 5)} size={1.15} time={time} />{relation === "bee" && p > .3 && <g fill={sun} stroke={ink} strokeWidth="1.5">{[0, 1, 2].map(i => <circle key={i} cx={119 + i * 12} cy={251 + i % 2 * 9} r="5" />)}</g>}<Arrow x={141} y={338} color={leaf} size={.6} /><Arrow x={141} y={370} right={false} color={coral} size={.6} /><Label x={141} y={407} small>Корист + / +</Label></g>
    <g opacity={relation === "ants" ? 1 : .4}><Tree x={370} y={320} size={.78} /><path d="M370 258a13 18 0 1 0 0 1" fill="#3d5540" /><g transform={`translate(${454 - (relation === "ants" ? p * 36 : 0)} 298) scale(.65)`} stroke={ink} strokeWidth="4" fill={ink}>{[-20, 0, 22].map(x => <ellipse key={x} cx={x} rx="13" ry="10" />)}<path d="M-20-7L-36-23M0-7L-4-26M20-7L36-23M-20 7L-36 23M0 7L-4 26M20 7L36 23M29-5L45-17M29-3L48-5" fill="none" /></g><g transform={`translate(${442 + (relation === "ants" ? p * 45 : 0)} ${210 + (relation === "ants" ? p * 18 : 0)})`} fill={coral} stroke={ink} strokeWidth="2"><circle r="7" /><circle cx="11" r="7" /><circle cx="22" r="7" /></g><Arrow x={400} y={338} color={leaf} size={.6} /><Arrow x={400} y={370} right={false} color={coral} size={.6} /><Label x={400} y={407} small>Корист + / +</Label></g>
    <g opacity={relation === "tick" ? 1 : .4}><Deer x={635} y={337} size={.96} /><circle cx="651" cy="284" r="8" fill={coral} stroke={ink} strokeWidth="2" /><path d="M649 277L621 212M658 280L714 213" fill="none" stroke={coral} strokeWidth="2" strokeDasharray="5 4" /><circle cx="666" cy="175" r="58" fill="white" stroke={ink} strokeWidth="3" /><g transform={`translate(666 ${176 + wave(time, .8, 2)}) scale(.55)`} stroke={ink} strokeWidth="5" fill="#a5644f"><ellipse rx={40 + (relation === "tick" ? p * 8 : 0)} ry={51 + (relation === "tick" ? p * 8 : 0)} /><circle cy="-46" r="16" /><path d="M-28-29L-58-49M28-29L58-49M-38-5L-69-12M38-5L69-12M-35 17L-65 35M35 17L65 35M-23 38L-47 65M23 38L47 65" fill="none" /></g>{relation === "tick" && p > 0 && <circle cx={651 + p * 15} cy={284 - p * 108} r="9" fill={coral} stroke="white" strokeWidth="3" />}<Arrow x={659} y={355} color={coral} size={.6} /><Label x={659} y={407} small>Штета − / корист +</Label></g>
    <EcoTouch label="Пример: пчела и цвет" x={21} y={108} width={239} height={315} selected={relation === "bee"} onSelect={() => onSelect("bee")} />
    <EcoTouch label="Пример: мравки и дрво" x={280} y={108} width={239} height={315} selected={relation === "ants"} onSelect={() => onSelect("ants")} />
    <EcoTouch label="Пример: крлеж и домаќин" x={539} y={108} width={239} height={315} selected={relation === "tick"} onSelect={() => onSelect("tick")} />
    <Label x={400} y={44}>{relation === "tick" ? "Паразитизам · корист за едниот, штета за другиот" : "Заемна корист · двата вида добиваат"}</Label>
    <Label x={400} y={89} small>Допри еден од трите примери</Label>
  </EcoScene>;
}

export function PredatorScene({ cover, pursuit }: { cover: boolean; pursuit: number }) {
  const time = useEcoTime(), p = pursuit / 100;
  return <EcoScene label={`Лисица предатор и зајак плен; ${cover ? "грмушките нудат засолниште" : "отворена ливада без засолниште"}`}>
    <Sky /><Land /><Tree x={687} y={244} size={.75} />
    <path d="M128 354Q360 287 664 351" fill="none" stroke={cover ? "#7fa57b" : coral} strokeWidth="5" strokeDasharray="12 9" />
    <g transform={`translate(${143 + p * (cover ? 212 : 320)} ${348 + wave(time, 2, p > 0 ? 4 : 0)})`} stroke={ink} strokeWidth="3" fill="#dc8153"><path d="M-37-20Q-87-54-112-34Q-91 7-37 4Z" /><path d="M-112-34Q-99-44-81-39L-84-18Q-101-23-112-34" fill="#f5ebd7" /><ellipse cy="-22" rx="48" ry="27" /><path d="M31-28L43-72L58-51L76-63L76-28L100-13L72 6L42-4Z" /><path d="M-24-4L-30 22M20-4L30 22" strokeWidth="9" strokeLinecap="round" /><path d="M65-24L96-13L72 2" fill="#f5ebd7" /><circle cx="74" cy="-32" r="4" fill={ink} /><circle cx="99" cy="-13" r="4" fill={ink} /></g>
    <Hare x={490 + p * (cover ? 93 : 170)} y={350 + wave(time, 2.2, p > 0 ? 7 : 0)} size={1.05} crouch={cover} />
    {cover && <g fill={leaf} stroke={ink} strokeWidth="3"><circle cx="582" cy="340" r="43" /><circle cx="632" cy="332" r="51" /><circle cx="676" cy="354" r="40" /><path d="M539 372Q615 397 713 373" fill="none" strokeWidth="6" /></g>}
    <Label x={174 + p * (cover ? 212 : 320)} y={247} small>Предатор</Label><Label x={596} y={222} small>Плен</Label>
    <Label x={400} y={48}>{cover && p > .5 ? "Грмушките нудат засолниште" : "Лисицата лови · зајакот избегнува"}</Label><Label x={400} y={417} small>Една потера не предвидува сигурен победник</Label>
  </EcoScene>;
}
