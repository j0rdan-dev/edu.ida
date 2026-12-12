import { useId } from "react";
import { LightScene as Scene, LightTouch as Touch } from "./LightUI";
import { useLightTime, phase, wave } from "./LightMotion";
import { apertureTransmission, dropletRay, reflectedColor, reflectionGeometry, spectrum, type Point, type LightColor, type ObjectColor } from "./lightRayModel";

const gold = "#ffd66d", cream = "#fff7e9", turquoise = "#71d1d1", coral = "#e98f8a";
export type SourceKind = "sun" | "firefly" | "lamp" | "moon";
export type StraightMode = "apertures" | "tube";
export type RainbowView = "sky" | "droplet";
export type SurfaceKind = "mirror" | "paper" | "wood" | "cloth";
export const sourceNames: Record<SourceKind, string> = { sun: "Сонце", firefly: "Светулка", lamp: "Светилка", moon: "Месечина" };
export const lightNames: Record<LightColor, string> = { white: "Бела", red: "Црвена", green: "Зелена", blue: "Сина" };
export const objectNames: Record<ObjectColor, string> = { red: "Црвен цвет", green: "Зелен лист", white: "Бел лист", black: "Црна шапка" };
export const surfaceNames: Record<SurfaceKind, string> = { mirror: "Огледало", paper: "Хартија", wood: "Дрво", cloth: "Црна ткаенина" };
const sourceColors: Record<LightColor, string> = { white: cream, red: "#ff6c79", green: "#7fe197", blue: "#7cafff" };

function Label({ x, y, children, size = 23, fill = cream, anchor = "middle" }: { x: number; y: number; children: React.ReactNode; size?: number; fill?: string; anchor?: "start" | "middle" | "end" }) {
  return <text x={x} y={y} fill={fill} fontSize={size} textAnchor={anchor} fontWeight="650">{children}</text>;
}
function Ray({ from, to, color = gold, time, opacity = 1, dashed = false, width = 5 }: { from: Point; to: Point; color?: string; time: number; opacity?: number; dashed?: boolean; width?: number }) {
  const dx = to.x - from.x, dy = to.y - from.y, distance = Math.hypot(dx, dy), angle = Math.atan2(dy, dx) * 180 / Math.PI;
  const p = phase(time, Math.max(1.1, distance / 180));
  return <g opacity={opacity} aria-hidden="true">
    <line x1={from.x} y1={from.y} x2={to.x} y2={to.y} stroke={color} strokeWidth={width} strokeLinecap="round" strokeDasharray={dashed ? "9 8" : undefined} />
    <path d="M -9 -6 L 3 0 L -9 6" transform={`translate(${from.x + dx * .6} ${from.y + dy * .6}) rotate(${angle})`} fill="none" stroke={color} strokeWidth="4" />
    <circle cx={from.x + dx * p} cy={from.y + dy * p} r="5" fill={cream} />
  </g>;
}
function Eye({ x, y, lit = true, scale = 1 }: { x: number; y: number; lit?: boolean; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} aria-hidden="true"><path d="M -48 0 Q 0 -44 48 0 Q 0 44 -48 0" fill={lit ? cream : "#858899"} stroke={turquoise} strokeWidth="5" /><circle r="18" fill={turquoise} /><circle r="9" fill="#161b34" /><circle cx="-5" cy="-6" r="4" fill="white" /></g>;
}
function Lamp({ x, y, lit = true, color = gold, rotation = 0 }: { x: number; y: number; lit?: boolean; color?: string; rotation?: number }) {
  return <g transform={`translate(${x} ${y}) rotate(${rotation})`} aria-hidden="true"><rect x="-58" y="-25" width="80" height="50" rx="13" fill={turquoise} /><path d="M 15 -34 L 57 -50 L 57 50 L 15 34 Z" fill="#557d97" stroke={turquoise} strokeWidth="4" /><ellipse cx="57" cy="0" rx="11" ry="47" fill={lit ? color : "#34384e"} /><rect x="-37" y="-8" width="28" height="16" rx="7" fill={lit ? gold : "#17283b"} /></g>;
}
function Sun({ x, y, small = false }: { x: number; y: number; small?: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${small ? .6 : 1})`} aria-hidden="true">{Array.from({ length: 12 }, (_, i) => <line key={i} x1="0" y1="-58" x2="0" y2="-75" transform={`rotate(${i * 30})`} stroke={gold} strokeWidth="7" strokeLinecap="round" />)}<circle r="44" fill={gold} /><path d="M -18 10 Q 0 26 18 10" fill="none" stroke="#9d6842" strokeWidth="4" /><circle cx="-16" cy="-9" r="3" fill="#9d6842" /><circle cx="16" cy="-9" r="3" fill="#9d6842" /></g>;
}
function Firefly({ x, y, small = false, lit = true }: { x: number; y: number; small?: boolean; lit?: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${small ? .65 : 1})`} aria-hidden="true"><ellipse cx="-22" cy="-9" rx="26" ry="42" transform="rotate(-35 -22 -9)" fill={turquoise} opacity=".65" /><ellipse cx="22" cy="-9" rx="26" ry="42" transform="rotate(35 22 -9)" fill={turquoise} opacity=".65" /><ellipse cy="18" rx="24" ry="43" fill="#65697e" /><ellipse cy="36" rx="21" ry="24" fill={lit ? "#e5f49d" : "#474e54"} /><circle cy="-28" r="21" fill="#8bb3ae" /><path d="M -10 -45 L -22 -60 M 10 -45 L 22 -60" stroke={turquoise} strokeWidth="4" /><circle cx="-8" cy="-30" r="4" fill="#161b34" /><circle cx="8" cy="-30" r="4" fill="#161b34" /></g>;
}
function Moon({ x, y, lit = true, small = false }: { x: number; y: number; lit?: boolean; small?: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${small ? .7 : 1})`} aria-hidden="true"><circle r="53" fill={lit ? "#e2e0d7" : "#363c56"} stroke="#747d98" strokeWidth="3" />{[[-18,-20,12],[22,12,15],[-17,25,8]].map(([cx,cy,r],i) => <circle key={i} cx={cx} cy={cy} r={r} fill={lit ? "#b7b7b9" : "#414761"} />)}</g>;
}

export function SourcesScene({ kind, illuminated, onSelect, onIllumination }: { kind: SourceKind; illuminated: boolean; onSelect: (kind: SourceKind) => void; onIllumination: (value: boolean) => void }) {
  const time = useLightTime(), moon = kind === "moon";
  return <Scene label={`${sourceNames[kind]}: ${moon ? "одбива сончева светлина" : "самостојно зрачи светлина"}`} interactive>
    <g data-source={kind} data-illuminated={illuminated}>
      {moon ? <><Sun x={80} y={110} small />{illuminated && <Ray from={{ x: 125, y: 120 }} to={{ x: 350, y: 150 }} time={time} />}<Moon x={400} y={150} lit={illuminated} /><Touch label={illuminated ? "Заслони ја Месечината" : "Осветли ја Месечината"} x={335} y={85} selected={illuminated} onSelect={() => onIllumination(!illuminated)} /></> : <>{kind === "sun" ? <Sun x={400} y={145} /> : kind === "firefly" ? <Firefly x={400} y={135 + wave(time, .7) * 4} /> : <Lamp x={390} y={150} />}{[-75, 0, 75].map((dy, i) => <Ray key={i} from={{ x: 460, y: 150 }} to={{ x: 610, y: 150 + dy }} time={time} />)}</>}
      {(!moon || illuminated) && <Ray from={{ x: 460, y: 150 }} to={{ x: 660, y: 150 }} time={time} color={moon ? turquoise : gold} />}<Eye x={715} y={150} lit={!moon || illuminated} />
      <Label x={400} y={246}>{moon ? illuminated ? "Сонце → Месечина → око" : "Без осветлување нема одбиен зрак" : kind === "lamp" ? "Вештачки извор" : "Природен извор"}</Label>
      {(["sun", "firefly", "lamp", "moon"] as const).map((id, i) => { const x = 40 + i * 185; return <g key={id}><rect x={x} y="280" width="165" height="150" rx="22" fill={kind === id ? "#35445e" : "#242a43"} stroke={kind === id ? gold : "#535a75"} strokeWidth="3" />{id === "sun" ? <Sun x={x + 82} y={335} small /> : id === "firefly" ? <Firefly x={x + 82} y={329} small /> : id === "lamp" ? <g transform={`translate(${x + 82} 335) scale(.6)`}><Lamp x={0} y={0} /></g> : <Moon x={x + 82} y={335} small />}<Label x={x + 82} y={411} size={21}>{sourceNames[id]}</Label><Touch label={`Избери: ${sourceNames[id]}`} x={x} y={280} width={165} height={150} selected={kind === id} onSelect={() => onSelect(id)} /></g>; })}
    </g>
  </Scene>;
}

function Cat({ x, y, lit }: { x: number; y: number; lit: boolean }) {
  return <g transform={`translate(${x} ${y})`} aria-hidden="true"><path d="M -42 30 Q -85 20 -73 -24 Q -64 -47 -57 -23" fill="none" stroke={lit ? coral : "#39384a"} strokeWidth="17" strokeLinecap="round" /><ellipse cy="23" rx="43" ry="55" fill={lit ? coral : "#39384a"} /><path d="M -37 -15 L -39 -68 L -9 -45 L 15 -45 L 41 -66 L 39 -8 Q 0 25 -37 -15" fill={lit ? "#f0b09e" : "#434052"} /><path d="M -16 -18 L -6 -18 M 13 -18 L 23 -18" stroke={lit ? "#262641" : "#565366"} strokeWidth="5" strokeLinecap="round" /><path d="M 0 -9 L 8 -9 L 4 -4 M -35 -3 L -58 -8 M -35 3 L -60 6 M 36 -3 L 60 -8 M 36 3 L 61 7" fill="none" stroke={lit ? "#6a4a55" : "#4b475b"} strokeWidth="3" /><path d="M -22 55 L -22 77 M 23 55 L 23 77" stroke={lit ? coral : "#39384a"} strokeWidth="18" strokeLinecap="round" /></g>;
}
export function SeeingScene({ lamp, barrier, onLamp, onBarrier }: { lamp: boolean; barrier: boolean; onLamp: (value: boolean) => void; onBarrier: (value: boolean) => void }) {
  const time = useLightTime(), seen = lamp && !barrier;
  return <Scene label={seen ? "Светлината од ламбата се одбива од мачето и стигнува до окото" : lamp ? "Препреката го запира зракот кон окото" : "Без извор мачето не е осветлено"} interactive>
    <g data-lamp={lamp} data-barrier={barrier} data-object-visible={seen}>
      <path d="M 40 367 H 760" stroke="#3e4462" strokeWidth="5" /><Lamp x={115} y={100} lit={lamp} rotation={28} />
      {lamp && <><path d="M 168 112 L 367 225 L 415 295 Z" fill={gold} opacity=".08" /><Ray from={{ x: 166, y: 126 }} to={{ x: 397, y: 270 }} time={time} /><Ray from={{ x: 420, y: 260 }} to={barrier ? { x: 539, y: 207 } : { x: 670, y: 150 }} time={time} color={coral} /></>}
      <Cat x={401} y={278} lit={lamp} /><Eye x={715} y={130} lit={seen} />
      <g opacity={barrier ? 1 : .35}><rect x="536" y="130" width="30" height="175" rx="8" fill="#71d1d1" stroke={cream} strokeWidth="3" /><path d="M 533 305 H 572" stroke={turquoise} strokeWidth="8" />{!barrier && <path d="M 525 123 L 575 313" stroke={coral} strokeWidth="5" />}</g>
      <Touch label={lamp ? "Исклучи ја светилката" : "Вклучи ја светилката"} x={40} y={28} width={180} height={165} selected={lamp} onSelect={() => onLamp(!lamp)} />
      <Touch label={barrier ? "Тргни ја препреката" : "Постави препрека"} x={488} y={115} width={130} height={205} selected={barrier} onSelect={() => onBarrier(!barrier)} />
      <Label x={120} y={225} size={22}>Извор</Label><Label x={400} y={412}>Предмет</Label><Label x={710} y={211}>Око</Label>
      <Label x={400} y={45} fill={seen ? gold : turquoise}>{seen ? "Извор → предмет → око" : lamp ? "Зракот не стигнува до окото" : "Темна просторија"}</Label>
    </g>
  </Scene>;
}

export function StraightScene({ mode, offset, onOffset }: { mode: StraightMode; offset: number; onOffset: (value: number) => void }) {
  const time = useLightTime(), blocked = !apertureTransmission(offset);
  const tubeT = Math.sqrt(Math.min(1, 38 / Math.max(1, offset))), tubeStop = 365 + 110 * tubeT - 5 * tubeT * tubeT;
  return <Scene label={blocked ? "Снопот удира во препреката и не стигнува до окото" : "Правиот сноп стигнува до окото"} interactive>
    <g data-mode={mode} data-ray-blocked={blocked} data-aperture-offset={offset}>
      <Lamp x={83} y={220} /><Eye x={730} y={220 + (mode === "tube" ? offset : 0)} lit={!blocked} scale={.85} />
      {mode === "apertures" ? <>{[280, 425, 570].map((x, i) => { const center = 220 + (i === 1 ? offset : 0); return <g key={x}><path d={`M ${x - 12} 75 H ${x + 12} V ${center - 20} H ${x - 12} Z M ${x - 12} ${center + 20} H ${x + 12} V 390 H ${x - 12} Z`} fill={i === 1 ? turquoise : "#82889f"} /><path d={`M ${x - 12} ${center - 20} H ${x + 12} M ${x - 12} ${center + 20} H ${x + 12}`} stroke={cream} strokeWidth="3" /><Label x={x} y={422} size={21}>{i + 1}</Label></g>; })}<Touch label="Помести го средниот картон" x={360} y={120} width={130} height={260} selected={blocked} onSelect={() => onOffset(blocked ? 0 : 100)} /></> : <><path d={`M 185 165 H 365 Q 420 165 470 ${165 + offset} H 663 V ${275 + offset} H 470 Q 420 275 365 275 H 185 Z`} fill="#5f6989" /><path d={`M 185 182 H 365 Q 420 182 470 ${182 + offset} H 663 V ${258 + offset} H 470 Q 420 258 365 258 H 185 Z`} fill="#11162c" /><Touch label={blocked ? "Исправи го цревото" : "Свиткај го цревото"} x={340} y={120} width={280} height={255} selected={blocked} onSelect={() => onOffset(blocked ? 0 : 100)} /></>}
      <Ray from={{ x: 145, y: 220 }} to={{ x: blocked ? mode === "tube" ? tubeStop : 413 : 687, y: 220 }} time={time} />
      {blocked && <g><circle cx={mode === "tube" ? tubeStop : 413} cy="220" r={10 + wave(time, 2) * 2} fill={gold} /><Label x={400} y={51} fill={gold}>Светлината не го следи свиокот</Label></g>}
      {!blocked && <Label x={400} y={51} fill={gold}>Еден прав пат до окото</Label>}
    </g>
  </Scene>;
}

export function PrismScene({ light, inserted, onInserted }: { light: "white" | "red" | "blue"; inserted: boolean; onInserted: (value: boolean) => void }) {
  const time = useLightTime(), id = useId().replace(/:/g, ""), color = sourceColors[light];
  const exits = spectrum.map((_, i) => { const y = 190 + i * 2; return { x: 400 + (y - 70) * 155 / 285, y }; });
  const exit = light === "red" ? exits[0] : exits[4];
  return <Scene label={inserted ? light === "white" ? "Призмата ја разложува белата светлина во непрекинат спектар" : "Еднобојната светлина се прекршува без да даде цел спектар" : "Без призма снопот останува прав"} interactive>
    <defs><linearGradient id={`${id}-spectrum`} x1="0" y1="0" x2="0" y2="1">{spectrum.map((c, i) => <stop key={c} offset={`${i * 100 / 6}%`} stopColor={c} />)}</linearGradient></defs>
    <g data-prism-inserted={inserted} data-source-color={light}>
      <Lamp x={100} y={173} color={color} /><Ray from={{ x: 160, y: 173 }} to={{ x: inserted ? 362 : 740, y: 173 }} color={color} time={time} />
      <g opacity={inserted ? 1 : .28}><path d="M 400 70 L 295 355 L 555 355 Z" fill="#71d1d1" fillOpacity=".13" stroke={turquoise} strokeWidth="5" /><path d="M 400 70 L 424 121 L 331 355" stroke={cream} opacity=".2" strokeWidth="3" /><Label x={423} y={396} fill={turquoise}>Стаклена призма</Label></g>
      {inserted && (light === "white" ? <><path d={`M 362 173 L ${exits[0].x} ${exits[0].y} L 735 273 L 735 387 L ${exits[6].x} ${exits[6].y} Z`} fill={`url(#${id}-spectrum)`} opacity=".45" />{spectrum.map((c, i) => <g key={c}><Ray from={{ x: 362, y: 173 }} to={exits[i]} color={c} time={time} width={2} /><Ray from={exits[i]} to={{ x: 735, y: 273 + i * 19 }} color={c} time={time} width={3} /></g>)}<Label x={663} y={225} size={20} fill={spectrum[0]}>црвена</Label><Label x={676} y={430} size={20} fill={spectrum[6]}>виолетова</Label></> : <><Ray from={{ x: 362, y: 173 }} to={exit} color={color} time={time} /><Ray from={exit} to={{ x: 735, y: light === "red" ? 273 : 350 }} color={color} time={time} /></>)}
      <Touch label={inserted ? "Отстрани ја призмата" : "Вметни ја призмата"} x={295} y={70} width={260} height={285} selected={inserted} onSelect={() => onInserted(!inserted)} />
      <Label x={120} y={270} size={21}>{lightNames[light]} светлина</Label>
      <Label x={400} y={38} size={22}>{inserted ? light === "white" ? "Боите биле во белата светлина" : "Промена на насоката, без цел спектар" : "Допрѝ ја призмата за да ја внесеш во снопот"}</Label>
    </g>
  </Scene>;
}

export function RainbowScene({ view, aligned, onAligned, onView }: { view: RainbowView; aligned: boolean; onAligned: (value: boolean) => void; onView: (value: RainbowView) => void }) {
  const time = useLightTime(), rays = [dropletRay(1.331), dropletRay(1.343)];
  return <Scene label={view === "sky" ? aligned ? "Сонцето е зад набљудувачот, а дождот пред него: се гледа виножито" : "Сонце и дожд не се доволни без соодветна положба" : "Во капката: прекршување, внатрешно одбивање и повторно прекршување"} interactive>
    <g data-rainbow-view={view} data-rainbow-visible={aligned}>
      {view === "sky" ? <>
        <path d="M 0 368 Q 210 332 400 367 T 800 350 V 450 H 0 Z" fill="#295454" />
        <Sun x={aligned ? 80 : 680} y={92} small />
        <g fill="#8298b0"><ellipse cx="638" cy="100" rx="98" ry="40" /><ellipse cx="583" cy="111" rx="55" ry="31" /><ellipse cx="699" cy="113" rx="66" ry="31" /></g>
        {Array.from({ length: 12 }, (_, i) => <path key={i} d={`M ${535 + (i % 6) * 37} ${162 + Math.floor(i / 6) * 98 + phase(time, 2.6, i * .16) * 35} l -8 22`} stroke="#93cbe6" strokeWidth="4" strokeLinecap="round" />)}
        {aligned && <>{spectrum.map((color, i) => <path key={color} d={`M ${448 + i * 7} 298 A ${151 - i * 7} ${151 - i * 7} 0 0 1 ${750 - i * 7} 298`} fill="none" stroke={color} strokeWidth="9" />)}<Ray from={{ x: 118, y: 114 }} to={{ x: 586, y: 223 }} time={time} /><Ray from={{ x: 586, y: 223 }} to={{ x: 310, y: 308 }} color={spectrum[0]} time={time} width={3} /></>}
        <g stroke={cream} strokeWidth="10" strokeLinecap="round"><circle cx="293" cy="306" r="23" fill={coral} stroke="none" /><path d="M 293 333 V 391 M 293 349 L 321 332 M 293 349 L 272 370 M 293 391 L 271 426 M 293 391 L 315 426" /></g><Eye x={310} y={305} scale={.32} />
        <Label x={157} y={234} size={21}>{aligned ? "Сонцето зад нас" : "Сонцето е пред нас"}</Label><Label x={645} y={334} size={21}>{aligned ? "Дождот пред нас" : "Дожд без видлив свод"}</Label>
        <Touch label={aligned ? "Премести го Сонцето пред набљудувачот" : "Премести го Сонцето зад набљудувачот"} x={aligned ? 15 : 615} y={27} selected={aligned} onSelect={() => onAligned(!aligned)} />
        <Touch label="Истражи ја дождовната капка" x={560} y={140} width={170} height={150} onSelect={() => onView("droplet")} />
      </> : <>
        <circle cx="430" cy="200" r="140" fill={turquoise} fillOpacity=".12" stroke={turquoise} strokeWidth="4" /><path d="M 369 86 Q 410 65 455 78" fill="none" stroke={cream} strokeWidth="6" opacity=".6" />
        <Ray from={{ x: 70, y: rays[0].entry.y }} to={rays[0].entry} color={cream} time={time} />
        {rays.map((ray, i) => <g key={i}><Ray from={ray.entry} to={ray.bounce} color={i ? spectrum[6] : spectrum[0]} time={time} width={3} /><Ray from={ray.bounce} to={ray.exit} color={i ? spectrum[6] : spectrum[0]} time={time} width={3} /><Ray from={ray.exit} to={ray.end} color={i ? spectrum[6] : spectrum[0]} time={time} width={3} /></g>)}
        <Label x={224} y={47} size={21}>1. Прекршување</Label><Label x={663} y={211} size={21}>2. Одбивање</Label><Label x={280} y={406} size={21}>3. Прекршување</Label>
        <Touch label="Врати се кон виножитото на небото" x={620} y={25} width={155} height={140} onSelect={() => onView("sky")}><path d="M 645 93 A 45 45 0 0 1 735 93" stroke={gold} fill="none" strokeWidth="9" /><Label x={690} y={135} size={20}>Небо</Label></Touch>
        <Label x={430} y={438} size={21} fill={turquoise}>Различните бои излегуваат под различен агол</Label>
      </>}
    </g>
  </Scene>;
}

export function SurfacesScene({ surface, detail, onSelect }: { surface: SurfaceKind; detail: boolean; onSelect: (value: SurfaceKind) => void }) {
  const time = useLightTime(), rough = surface !== "mirror", dark = surface === "cloth";
  const tilts = rough ? [-.24, .18, -.08, .29, -.19] : [0, 0, 0, 0, 0];
  return <Scene label={`${surfaceNames[surface]}: ${dark ? "најголем дел се впива, мал дел се одбива" : rough ? "нерамнините ја одбиваат светлината во разни насоки" : "паралелните зраци се одбиваат насочено"}`} interactive>
    <g data-surface={surface} data-surface-detail={detail}>
      <path d="M 140 272 H 650 V 305 H 140 Z" fill={surface === "wood" ? "#a97e63" : surface === "paper" ? "#dfdacb" : dark ? "#25283c" : "#b1e0e5"} stroke={rough ? "#9b9caa" : turquoise} strokeWidth="3" />
      {detail && rough && <path d="M 140 272 l 25 -12 l 26 17 l 30 -11 l 29 10 l 30 -17 l 25 15 l 30 -3 l 22 -15 l 27 18 l 30 -11 l 28 17 l 25 -19 l 30 14 l 28 -12 l 26 10 l 25 -13 l 25 12" fill="none" stroke={dark ? "#9291a8" : "#7c8499"} strokeWidth="5" />}
      {tilts.map((tilt, i) => { const point = { x: 245 + i * 82, y: 270 }, incoming = { x: .5, y: Math.sqrt(.75) }, normal = { x: Math.sin(tilt), y: -Math.cos(tilt) }, product = incoming.x * normal.x + incoming.y * normal.y, reflected = { x: incoming.x - 2 * product * normal.x, y: incoming.y - 2 * product * normal.y }; return <g key={i}><Ray from={{ x: point.x - 90, y: point.y - 156 }} to={point} time={time} width={3} /><Ray from={point} to={{ x: point.x + reflected.x * 170, y: point.y + reflected.y * 170 }} time={time} color={turquoise} opacity={dark ? .2 : surface === "wood" ? .65 : .9} width={3} />{dark && <path d={`M ${point.x} 282 l -5 7 l 10 7 l -5 7`} stroke={coral} strokeWidth="3" fill="none" />}</g>; })}
      <Label x={400} y={44} fill={dark ? coral : turquoise}>{dark ? "Повеќе впивање, слабо одбивање" : rough ? "Расеано одбивање" : "Насочено одбивање"}</Label>
      {(["mirror", "paper", "wood", "cloth"] as const).map((id, i) => { const x = 40 + i * 185; return <g key={id}><rect x={x} y="315" width="165" height="125" rx="20" fill={surface === id ? "#35445e" : "#242a43"} stroke={surface === id ? gold : "#535a75"} strokeWidth="3" /><rect x={x + 22} y="334" width="121" height="47" rx="7" fill={id === "mirror" ? "#a7dfe3" : id === "paper" ? cream : id === "wood" ? "#aa7b57" : "#0e1224"} />{id === "mirror" && <path d={`M ${x + 45} 374 l 31 -33 M ${x + 80} 374 l 31 -33`} stroke={cream} strokeWidth="4" />}{id === "wood" && <path d={`M ${x + 31} 350 q 35 18 101 0 M ${x + 31} 367 q 35 -12 101 0`} stroke="#7a563e" fill="none" strokeWidth="3" />}<Label x={x + 82} y={416} size={id === "cloth" ? 18 : 21}>{surfaceNames[id]}</Label><Touch label={`Испитај: ${surfaceNames[id]}`} x={x} y={310} width={165} height={130} selected={surface === id} onSelect={() => onSelect(id)} /></g>; })}
    </g>
  </Scene>;
}

function ColoredObject({ object, x, y, color, scale = 1 }: { object: ObjectColor; x: number; y: number; color: string; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} aria-hidden="true">{object === "red" ? <><path d="M 0 20 V 75 M 0 53 Q 40 25 42 54 Q 21 66 0 53" fill="#568a75" stroke="#568a75" strokeWidth="6" />{Array.from({ length: 6 }, (_, i) => <ellipse key={i} cx="0" cy="-28" rx="20" ry="31" transform={`rotate(${i * 60})`} fill={color} stroke="#8990a0" strokeWidth="2" />)}<circle r="20" fill={color} stroke="#8990a0" strokeWidth="2" /></> : object === "green" ? <><path d="M -53 47 Q -64 -43 60 -64 Q 74 49 -53 47" fill={color} stroke="#8990a0" strokeWidth="3" /><path d="M -53 47 L 40 -39 M -21 17 L -27 -20 M 3 -4 L 38 -2" fill="none" stroke="#8990a0" strokeWidth="3" /></> : object === "white" ? <><path d="M -53 -65 H 35 L 57 -43 V 65 H -53 Z" fill={color} stroke="#8990a0" strokeWidth="3" /><path d="M 35 -65 V -43 H 57" fill="none" stroke="#8990a0" strokeWidth="3" /></> : <><path d="M -40 18 L -28 -59 H 28 L 43 18 Z" fill={color} stroke="#8990a0" strokeWidth="3" /><ellipse cy="22" rx="74" ry="17" fill={color} stroke="#8990a0" strokeWidth="3" /><path d="M -33 -2 H 34" stroke="#8990a0" strokeWidth="6" /></>}</g>;
}
export function ObjectColorsScene({ light, object, onObject }: { light: LightColor; object: ObjectColor; onObject: (value: ObjectColor) => void }) {
  const time = useLightTime(), result = reflectedColor(light, object), reflected = result.dim ? "#5d6177" : result.css;
  return <Scene label={`${objectNames[object]} под ${lightNames[light].toLowerCase()} светлина: ${result.dim ? "изгледа многу темно" : "одбива дел од светлината кон окото"}`} interactive>
    <g data-light-color={light} data-object-color={object} data-reflected-channels={result.channels.join(",")}>
      <Lamp x={108} y={155} color={sourceColors[light]} /><Ray from={{ x: 165, y: 155 }} to={{ x: 369, y: 185 }} color={sourceColors[light]} time={time} /><ColoredObject object={object} x={415} y={177} color={result.visible ? result.css : "#171a29"} />
      {result.visible && <Ray from={{ x: 465, y: 174 }} to={{ x: 656, y: 118 }} color={reflected} time={time} opacity={result.dim ? .25 : 1} />}<Eye x={709} y={104} lit={!result.dim} />
      <Label x={400} y={40} fill={result.dim ? coral : turquoise}>{result.dim ? "Повеќе впиена, помалку одбиена светлина" : "До окото стигнува одбиената светлина"}</Label>
      <Label x={400} y={286} size={21}>Ист предмет, различно осветлување</Label>
      {(["red", "green", "white", "black"] as const).map((id, i) => { const x = 40 + i * 185, sample = reflectedColor(light, id); return <g key={id}><rect x={x} y="310" width="165" height="130" rx="20" fill={object === id ? "#35445e" : "#242a43"} stroke={object === id ? gold : "#535a75"} strokeWidth="3" /><ColoredObject object={id} x={x + 82} y={359} scale={.49} color={sample.visible ? sample.css : "#171a29"} /><Label x={x + 82} y={424} size={20}>{objectNames[id]}</Label><Touch label={`Осветли: ${objectNames[id]}`} x={x} y={310} width={165} height={130} selected={object === id} onSelect={() => onObject(id)} /></g>; })}
    </g>
  </Scene>;
}

export function ReflectionScene({ angle, angles, onAngle }: { angle: number; angles: boolean; onAngle: (value: number) => void }) {
  const time = useLightTime(), ray = reflectionGeometry(angle), arc = (side: number) => { const r = 64, radians = angle * Math.PI / 180; return `M 400 221 A ${r} ${r} 0 0 ${side > 0 ? 1 : 0} ${400 + side * Math.sin(radians) * r} ${285 - Math.cos(radians) * r}`; };
  const halfAngle = angle * Math.PI / 360, labelOffset = angle < 20 ? 70 : Math.sin(halfAngle) * 110, labelY = angle < 20 ? 185 : 285 - Math.cos(halfAngle) * 110;
  return <Scene label={`Упаден агол ${angle} степени, агол на одбивање ${angle} степени; двата се мерат од нормалата`} interactive>
    <g data-incidence-angle={angle} data-reflection-angle={angle}>
      <path d="M 90 289 H 710" stroke={turquoise} strokeWidth="9" /><path d="M 90 304 H 710" stroke="#637190" strokeWidth="15" />{Array.from({ length: 21 }, (_, i) => <path key={i} d={`M ${99 + i * 30} 310 l -9 12`} stroke="#637190" strokeWidth="3" />)}
      <line x1="400" y1="51" x2="400" y2="286" stroke={cream} strokeDasharray="8 8" strokeWidth="3" /><Label x={400} y={34} size={21}>Нормала</Label>
      {angles && <>{Array.from({ length: 19 }, (_, i) => { const a = (i - 9) * 10 * Math.PI / 180, r = 205; return <line key={i} x1={400 + Math.sin(a) * (r - 9)} y1={285 - Math.cos(a) * (r - 9)} x2={400 + Math.sin(a) * r} y2={285 - Math.cos(a) * r} stroke="#727b9b" strokeWidth="2" />; })}<path d={arc(-1)} stroke={gold} strokeWidth="4" fill="none" /><path d={arc(1)} stroke={coral} strokeWidth="4" fill="none" /><Label x={400 - labelOffset} y={labelY} fill={gold} size={24}>{angle}°</Label><Label x={400 + labelOffset} y={labelY} fill={coral} size={24}>{angle}°</Label></>}
      <Ray from={ray.incoming} to={ray.point} time={time} /><Ray from={ray.point} to={ray.outgoing} color={coral} time={time} dashed={angle === 0} />
      <circle cx={ray.incoming.x} cy={ray.incoming.y} r="12" fill={gold} /><circle cx="400" cy="285" r="8" fill={cream} />
      {([25, 45, 65] as const).map((a, i) => { const x = 92 + i * 235; return <g key={a}><rect x={x} y="330" width="145" height="100" rx="20" fill={angle === a ? "#35445e" : "#242a43"} stroke={angle === a ? gold : "#535a75"} strokeWidth="3" /><Label x={x + 72} y={391} size={32}>{a}°</Label><Touch label={`Намести упаден агол ${a} степени`} x={x} y={310} width={145} height={130} selected={angle === a} onSelect={() => onAngle(a)} /></g>; })}
    </g>
  </Scene>;
}
