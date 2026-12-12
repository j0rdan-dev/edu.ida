import { useId, type ReactNode } from "react";
import { mirrorPoint } from "@/data/lightTheatre";
import { LightScene, LightTouch } from "./LightUI";
import { phase, useLightTime } from "./LightMotion";

type Point = { x: number; y: number };
const C = { ink: "#161b34", gold: "#ffd66d", coral: "#e98f8a", turquoise: "#71d1d1", white: "#fff7e9", muted: "#a9aec9" };
const text = { fill: C.white, fontSize: 27, fontWeight: 700 };

/** Light travels from the illuminated object, along each reflected segment, to an eye. */
function Rays({ points, color = C.gold, dashed = false }: { points: Point[]; color?: string; dashed?: boolean }) {
  const id = useId().replace(/:/g, ""), time = useLightTime();
  const lengths = points.slice(1).map((point, i) => Math.hypot(point.x - points[i].x, point.y - points[i].y));
  const total = lengths.reduce((sum, value) => sum + value, 0);
  let remaining = phase(time, 4) * total, dot = points[0];
  for (let i = 0; i < lengths.length; i++) {
    if (remaining <= lengths[i]) { const progress = lengths[i] ? remaining / lengths[i] : 0; dot = { x: points[i].x + (points[i + 1].x - points[i].x) * progress, y: points[i].y + (points[i + 1].y - points[i].y) * progress }; break; }
    remaining -= lengths[i];
  }
  return <g aria-hidden="true" pointerEvents="none"><defs><marker id={id} markerWidth="7" markerHeight="7" refX="6" refY="3.5" orient="auto" markerUnits="strokeWidth"><path d="M0 0 7 3.5 0 7Z" fill={color} /></marker></defs>{points.slice(1).map((point, i) => <line key={i} x1={points[i].x} y1={points[i].y} x2={point.x} y2={point.y} stroke={color} strokeWidth={dashed ? 2.5 : 4} strokeDasharray={dashed ? "9 8" : undefined} markerEnd={dashed ? undefined : `url(#${id})`} />)}{!dashed && dot && <circle cx={dot.x} cy={dot.y} r="7" fill={C.white} />}</g>;
}
function Eye({ x, y, looking = "left" }: Point & { looking?: "left" | "right" }) {
  return <g transform={`translate(${x} ${y}) scale(${looking === "left" ? -1 : 1} 1)`} aria-hidden="true"><path d="M-30 0Q0-30 30 0Q0 30-30 0" fill={C.white} stroke={C.turquoise} strokeWidth="4" /><circle r="12" fill={C.ink} /><circle cx="-3" cy="-4" r="4" fill={C.white} /></g>;
}
function Candle({ x, y = 158, virtual = false }: Point & { virtual?: boolean }) {
  return <g opacity={virtual ? 0.6 : 1} aria-hidden="true"><rect x={x - 20} y={y} width="40" height="122" rx="9" fill={virtual ? C.turquoise : C.coral} /><path d={`M${x} ${y - 47}Q${x + 30} ${y - 10} ${x} ${y - 4}Q${x - 25} ${y - 15} ${x} ${y - 47}`} fill={C.gold} /><path d={`M${x} ${y - 23}Q${x + 10} ${y - 10} ${x} ${y - 5}`} fill={C.white} /><rect x={x - 42} y={y + 120} width="84" height="12" rx="6" fill={C.gold} /></g>;
}
function Mirror({ x, y, angle = 90, length = 140, active = true, curved = false }: Point & { angle?: number; length?: number; active?: boolean; curved?: boolean }) {
  return <g transform={`translate(${x} ${y}) rotate(${angle})`} aria-hidden="true"><line x1={-length / 2} y1="7" x2={length / 2} y2="7" stroke={active ? "#536788" : "#536078"} strokeWidth="15" strokeLinecap="round" strokeDasharray={active ? undefined : "9 13"} />{active && (curved ? <path d={`M${-length / 2} 14Q0-14 ${length / 2} 14`} fill="none" stroke={C.turquoise} strokeWidth="10" strokeLinecap="round" /> : <line x1={-length / 2} y1="0" x2={length / 2} y2="0" stroke={C.turquoise} strokeWidth="8" strokeLinecap="round" />)}</g>;
}
/** The tangent bisects the incoming and outgoing directions, so each diagram obeys reflection. */
function reflectionAngle(before: Point, hit: Point, after: Point) {
  const incomingLength = Math.hypot(hit.x - before.x, hit.y - before.y), outgoingLength = Math.hypot(after.x - hit.x, after.y - hit.y);
  const x = (hit.x - before.x) / incomingLength + (after.x - hit.x) / outgoingLength;
  const y = (hit.y - before.y) / incomingLength + (after.y - hit.y) / outgoingLength;
  return Math.atan2(y, x) * 180 / Math.PI;
}
function Floor({ y = 360 }: { y?: number }) { return <path d={`M35 ${y}H765`} stroke="#4b506c" strokeWidth="3" />; }

export function MirrorImageScene({ distance, onMove }: { distance: number; onMove: () => void }) {
  const object = { x: 400 - distance * 10, y: 115 }, image = mirrorPoint(object.x, object.y), eye1 = { x: 70, y: 327 }, eye2 = { x: 70, y: 351 };
  const hit = (eye: Point) => ({ x: 400, y: image.y + (eye.y - image.y) * (400 - image.x) / (eye.x - image.x) });
  return <LightScene label={`Рамно огледало: предметот и ликот се на ${distance} cm од огледалото; ликот е исправен и со иста големина.`} interactive>
    <rect x="404" y="56" width="366" height="294" rx="18" fill="#24354b" opacity=".5" /><Floor /><Mirror x={400} y={199} length={300} />
    <text x="210" y="38" textAnchor="middle" {...text}>Предмет</text><text x="590" y="38" textAnchor="middle" {...text}>Виртуелен лик</text>
    {[eye1, eye2].map((eye, i) => <g key={i}><Rays points={[object, hit(eye), eye]} /><Rays points={[hit(eye), image]} color={C.coral} dashed /></g>)}
    <Candle x={image.x} y={158} virtual /><LightTouch label="Помести ја свеќата поблиску или подалеку" x={object.x - 65} y={105} height={190} onSelect={onMove}><Candle x={object.x} y={158} /></LightTouch>
    <Eye x={65} y={340} looking="right" /><g stroke={C.turquoise} strokeWidth="3"><path d={`M${object.x} 310V330M${object.x} 320H400M400 310V330M400 320H${image.x}M${image.x} 310V330`} /></g>
    <text x={(object.x + 400) / 2} y="352" textAnchor="middle" fill={C.turquoise} fontSize="25">{distance} cm</text><text x={(image.x + 400) / 2} y="352" textAnchor="middle" fill={C.turquoise} fontSize="25">{distance} cm</text>
    <text x="400" y="410" textAnchor="middle" fill={C.white} fontSize="26">Ист исправен лик · исто растојание</text>
  </LightScene>;
}

export type MirrorMessage = "robot" | "hand" | "word" | "ambulance";
function Robot({ x = 210, y = 230 }: Partial<Point>) {
  return <g transform={`translate(${x} ${y})`}><path d="M-32 58-42 110M32 58 42 110" stroke={C.turquoise} strokeWidth="21" strokeLinecap="round" /><path d="M-50-15-87-57M50-15 88 20" stroke={C.coral} strokeWidth="20" strokeLinecap="round" /><circle cx="-90" cy="-63" r="19" fill={C.gold} /><rect x="-52" y="-42" width="104" height="107" rx="20" fill={C.turquoise} /><rect x="-48" y="-117" width="96" height="74" rx="18" fill={C.white} /><path d="M0-117V-139" stroke={C.gold} strokeWidth="6" /><circle cy="-145" r="10" fill={C.coral} /><circle cx="-22" cy="-84" r="9" fill={C.ink} /><path d="M14-83H34" stroke={C.ink} strokeWidth="7" /><path d="M-18-61H19" stroke={C.ink} strokeWidth="5" /><path d="m-23 13 30-18v14h23v14H7v14Z" fill={C.ink} /></g>;
}
function Hand() { return <g transform="translate(210 230)"><path d="M-48 83-71 20Q-89-20-67-25Q-54-26-41 4V-92Q-41-112-27-112Q-13-112-13-92V-125Q-13-145 2-145Q17-145 17-125V-108Q17-128 31-128Q46-128 46-108V-82Q46-98 60-98Q75-98 75-79V19Q75 62 43 84V111H-42Z" fill={C.coral} stroke={C.white} strokeWidth="4" /><circle cx="-2" cy="24" r="17" fill={C.gold} /><path d="M-12 105H47" stroke={C.turquoise} strokeWidth="15" /></g>; }
function Ambulance() { return <g transform="translate(210 230)"><rect x="-120" y="-88" width="240" height="159" rx="35" fill={C.white} /><path d="M-105-25-83-68H83L105-25Z" fill="#405b7a" /><rect x="-48" y="-107" width="96" height="22" rx="9" fill={C.turquoise} /><rect x="-48" y="-107" width="48" height="22" rx="9" fill={C.coral} /><rect x="-106" y="65" width="35" height="43" rx="10" fill="#62728d" /><rect x="71" y="65" width="35" height="43" rx="10" fill="#62728d" /><path d="M-118 43H118" stroke={C.coral} strokeWidth="9" /><g transform="scale(-1 1)"><text x="0" y="18" fontSize="25" fontWeight="800" textAnchor="middle" fill={C.ink}>БРЗА ПОМОШ</text></g><path d="M-105 52h33M72 52h33" stroke={C.gold} strokeWidth="12" /></g>; }
function MessageObject({ mode }: { mode: MirrorMessage }) {
  if (mode === "robot") return <Robot />;
  if (mode === "hand") return <Hand />;
  if (mode === "ambulance") return <Ambulance />;
  return <g><rect x="85" y="130" width="250" height="178" rx="20" fill={C.white} /><text x="210" y="218" fontSize="48" fontWeight="800" textAnchor="middle" fill={C.ink}>СОНЦЕ</text><path d="M130 265H282m-24-16 24 16-24 16" fill="none" stroke={C.coral} strokeWidth="7" /></g>;
}
export function MirrorMessageScene({ mode, onSelect }: { mode: MirrorMessage; onSelect: (mode: MirrorMessage) => void }) {
  const modes: MirrorMessage[] = ["robot", "hand", "word", "ambulance"], next = modes[(modes.indexOf(mode) + 1) % modes.length];
  return <LightScene label="Предмет и негов огледален лик: формите се одразени преку рамнината на огледалото." interactive>
    <rect x="415" y="70" width="350" height="285" rx="20" fill="#26344d" /><Mirror x={400} y={220} length={330} />
    <text x="210" y="44" textAnchor="middle" {...text}>{mode === "ambulance" ? "На возилото" : "Предмет"}</text><text x="590" y="44" textAnchor="middle" {...text}>{mode === "ambulance" ? "Во ретровизор" : "Во огледалото"}</text>
    <LightTouch label="Допри го предметот за следен пример" x={65} y={85} width={285} height={270} onSelect={() => onSelect(next)}><MessageObject mode={mode} /></LightTouch>
    <g transform="translate(800 0) scale(-1 1)" opacity=".85"><MessageObject mode={mode} /></g>
    <text x="400" y="410" textAnchor="middle" fill={C.white} fontSize="26">Допри го предметот за следен пример.</text>
  </LightScene>;
}

export type SelectedMirror = "first" | "second";
export function MirrorPairScene({ first, second, selected, onSelect }: { first: boolean; second: boolean; selected: SelectedMirror; onSelect: (value: SelectedMirror) => void }) {
  const original = { x: 270, y: 126 }, reflectedX = mirrorPoint(original.x, original.y), reflectedY = { x: original.x, y: mirrorPoint(original.y, original.x, 225).x }, double = mirrorPoint(reflectedY.x, reflectedY.y);
  const toy = (point: Point, sx: number, sy: number, virtual: boolean) => <g transform={`translate(${point.x} ${point.y}) scale(${sx} ${sy})`} opacity={virtual ? .55 : 1}><path d="M-36 27 0-40 36 27Z" fill={virtual ? C.turquoise : C.coral} /><circle cx="-20" cy="-6" r="12" fill={C.gold} /><rect x="-48" y="27" width="96" height="18" rx="6" fill={C.white} /></g>;
  const count = first && second ? 3 : Number(first) + Number(second);
  return <LightScene label={`${Number(first) + Number(second)} огледала, ${count} огледални лика. Две огледала се под прав агол.`} interactive>
    <path d="M400 45V407M95 225H705" stroke="#424a67" strokeWidth="2" strokeDasharray="7 9" />
    {first && <><Rays points={[original, reflectedX]} color={C.coral} dashed />{toy(reflectedX, -1, 1, true)}</>}{second && <><Rays points={[original, reflectedY]} color={C.coral} dashed />{toy(reflectedY, 1, -1, true)}</>}{first && second && <>{toy(double, -1, -1, true)}<text x={double.x} y={double.y + 80} textAnchor="middle" fill={C.turquoise} fontSize="25">Лик од две одбивања</text></>}
    {toy(original, 1, 1, false)}<text x={original.x} y="56" textAnchor="middle" {...text}>Предмет</text>
    <LightTouch label="Избери прво огледало" x={335} y={54} height={170} selected={selected === "first"} onSelect={() => onSelect("first")}><Mirror x={400} y={137} length={165} active={first} /></LightTouch>
    <LightTouch label="Избери второ огледало" x={142} y={160} width={190} selected={selected === "second"} onSelect={() => onSelect("second")}><Mirror x={237} y={225} angle={0} length={190} active={second} /></LightTouch>
    {first && second && <path d="M375 200H350V225" fill="none" stroke={C.gold} strokeWidth="4" />}<text x="400" y="438" textAnchor="middle" fill={C.white} fontSize="26">{count === 3 ? "2 огледала под 90° → 3 лика" : `${Number(first) + Number(second)} огледало → ${count} лик`}</text>
  </LightScene>;
}

export type PeriscopeMirror = "upper" | "lower";
export function PeriscopeScene({ upper, lower, selected, onSelect }: { upper: boolean; lower: boolean; selected: PeriscopeMirror; onSelect: (value: PeriscopeMirror) => void }) {
  const source = { x: 160, y: 104 }, top = { x: 390, y: 104 }, bottom = { x: 390, y: 315 }, eye = { x: 664, y: 315 };
  const path = !upper ? [source, top, { x: 390, y: 25 }] : !lower ? [source, top, bottom, { x: 285, y: 315 }] : [source, top, bottom, eye];
  return <LightScene label={`Перископ: горното огледало ${upper ? "ја насочува светлината надолу" : "ја насочува светлината нагоре"}; долното ${lower ? "кон окото" : "подалеку од окото"}.`} interactive>
    <rect x="0" y="196" width="800" height="254" fill="#1e4156" /><path d="M0 196Q50 180 100 196T200 196T300 196T400 196T500 196T600 196T700 196T800 196" fill="none" stroke={C.turquoise} strokeWidth="3" />
    <text x="85" y="248" fill={C.turquoise} fontSize="26">Под вода</text><path d="M266 365Q275 278 337 272H735V382H315Z" fill="#29374f" stroke="#61718a" strokeWidth="4" /><circle cx="587" cy="366" r="22" fill="#1e4156" stroke="#61718a" strokeWidth="4" />
    <path d="M290 71H430V351H640V277H466V40H290Z" fill="#29364c" stroke="#697b91" strokeWidth="5" /><path d="M306 80H424V338H636" fill="none" stroke="#91a7b3" strokeWidth="3" />
    <g transform="translate(125 104)"><path d="M-68 23H64L45 51H-51Z" fill={C.coral} /><path d="M-15 20V-44L43 15Z" fill={C.white} /><path d="M-17-50V24" stroke={C.gold} strokeWidth="5" /></g>
    <Rays points={path} /><LightTouch label="Избери горно огледало" x={325} y={39} selected={selected === "upper"} onSelect={() => onSelect("upper")}><Mirror x={390} y={104} angle={upper ? 45 : -45} length={110} /></LightTouch>
    <LightTouch label="Избери долно огледало" x={325} y={250} selected={selected === "lower"} onSelect={() => onSelect("lower")}><Mirror x={390} y={315} angle={lower ? 45 : -45} length={110} /></LightTouch>
    <Eye x={664} y={315} /><text x="400" y="426" textAnchor="middle" fill={C.white} fontSize="26">{upper && lower ? "Предмет → горно → долно → око" : "Завртено огледало: зракот не стигнува."}</text>
  </LightScene>;
}

export type MirrorUse = "salon" | "car" | "road" | "shop" | "dentist";
export type MirrorSurface = "none" | "plane" | "convex";
function SelectableMirror({ label, point, angle, active, curved, length = 130, onToggle }: { label: string; point: Point; angle: number; active: boolean; curved?: boolean; length?: number; onToggle: () => void }) {
  return <LightTouch label={label} x={point.x - 65} y={point.y - 65} selected={active} onSelect={onToggle}><Mirror {...point} angle={angle} active={active} curved={curved} length={length} /></LightTouch>;
}
function Salon({ surface, onToggle }: { surface: MirrorSurface; onToggle: () => void }) {
  const hair = { x: 345, y: 215 }, rear = { x: 220, y: 120 }, front = { x: 620, y: 150 }, eye = { x: 425, y: 235 }, active = surface !== "none";
  return <><Floor /><path d="M311 360V310Q380 271 445 310V360" fill={C.coral} /><ellipse cx="380" cy="244" rx="57" ry="68" fill="#e9ba9c" /><path d="M331 258Q300 192 351 174Q403 148 430 204Q389 184 358 223L350 268Z" fill="#915952" /><path d="m333 210 17 16-18 14 17 15" fill="none" stroke={C.turquoise} strokeWidth="9" /><circle cx="422" cy="235" r="7" fill={C.ink} /><path d="M431 245 448 257 428 263" fill="none" stroke="#b17664" strokeWidth="5" /><Mirror {...front} angle={reflectionAngle(rear, front, eye)} length={180} /><path d="M185 184 167 270" stroke={C.coral} strokeWidth="15" strokeLinecap="round" />
    <SelectableMirror label="Постави или тргни го задното огледало" point={rear} angle={reflectionAngle(hair, rear, front)} active={active} onToggle={onToggle} />
    <Rays points={active ? [hair, rear, front, eye] : [hair, { x: 115, y: 40 }]} /><text x="400" y="407" textAnchor="middle" fill={C.white} fontSize="26">{active ? "Плетенка → 2 огледала → око" : "За плетенката треба второ огледало."}</text></>;
}
function Car({ surface, onToggle }: { surface: MirrorSurface; onToggle: () => void }) {
  const object = { x: 160, y: 175 }, mirror = { x: 438, y: 135 }, eye = { x: 580, y: 275 }, active = surface !== "none";
  return <><path d="M35 337H765M35 370H765" stroke="#67718d" strokeWidth="3" /><g transform="translate(140 215)"><rect x="-90" y="-42" width="180" height="80" rx="24" fill={C.coral} /><path d="M-59-42-32-82H38L69-42" fill={C.turquoise} /><circle cx="-55" cy="44" r="20" fill={C.white} /><circle cx="57" cy="44" r="20" fill={C.white} /></g><path d="M300 310V88Q540 28 724 135V339H300Z" fill="none" stroke="#586a82" strokeWidth="13" /><path d="M301 310H734" stroke="#52617b" strokeWidth="35" /><circle cx="580" cy="258" r="48" fill="#e9ba9c" /><path d="M536 242Q545 181 608 216L618 241" fill="#8b6458" /><circle cx="654" cy="298" r="39" fill="none" stroke={C.turquoise} strokeWidth="12" /><Eye {...eye} />
    <SelectableMirror label="Постави или тргни го ретровизорот" point={mirror} angle={reflectionAngle(object, mirror, eye)} active={active} onToggle={onToggle} length={145} />
    <Rays points={active ? [object, mirror, eye] : [object, { x: 730, y: object.y + (mirror.y - object.y) * (730 - object.x) / (mirror.x - object.x) }]} /><text x="400" y="411" textAnchor="middle" fill={C.white} fontSize="26">{active ? "Ретровизорот открива возило зад нас." : "Зад возачот има дел што не го гледа."}</text></>;
}
function SmallCar({ x, y, fill = C.coral, scale = 1 }: Point & { fill?: string; scale?: number }) { return <g transform={`translate(${x} ${y}) scale(${scale})`}><rect x="-40" y="-22" width="80" height="44" rx="15" fill={fill} /><rect x="-20" y="-16" width="32" height="32" rx="7" fill="#425c7b" /><path d="M-24-24V-32M24-24V-32M-24 24V32M24 24V32" stroke={C.white} strokeWidth="10" /></g>; }
function SafetyMirror({ use, surface, onToggle }: { use: "road" | "shop"; surface: MirrorSurface; onToggle: () => void }) {
  const active = surface !== "none", convex = surface === "convex", hit = { x: 200, y: 95 }, eye = { x: 165, y: 334 }, object = { x: 600, y: 95 };
  const angle = reflectionAngle(object, hit, eye);
  return <><path d="M25 185H695M260 187V390" stroke="#66728b" strokeWidth="3" />{use === "road" ? <><rect x="317" y="184" width="365" height="176" rx="12" fill="#536079" /><path d="M340 210H650M340 245H650M340 280H650" stroke="#707b93" strokeWidth="8" /><SmallCar x={610} y={95} /><SmallCar x={680} y={155} fill={C.turquoise} /><SmallCar x={165} y={334} fill={C.gold} /></> : <><rect x="315" y="183" width="365" height="160" rx="10" fill="#55617b" /><path d="M330 235H665M330 285H665" stroke={C.white} strokeWidth="5" />{Array.from({ length: 8 }, (_, i) => <rect key={i} x={335 + i * 42} y="194" width="27" height="32" rx="4" fill={i % 2 ? C.coral : C.turquoise} />)}<circle cx="604" cy="83" r="23" fill={C.coral} /><path d="M604 106V151M582 127H625" stroke={C.coral} strokeWidth="13" strokeLinecap="round" /><circle cx="695" cy="139" r="20" fill={C.turquoise} /><path d="M695 160V196" stroke={C.turquoise} strokeWidth="13" /><Eye {...eye} /></>}
    {active && <path d={convex ? "M200 95 740 38V179Z" : "M200 95 740 76V120Z"} fill={C.gold} opacity=".13" />}
    <SelectableMirror label="Допри го безбедносното огледало за да го поставиш или тргнеш" point={hit} angle={angle} active={active} curved={convex} onToggle={onToggle} />
    <Rays points={active ? [object, hit, eye] : [object, { x: 35, y: object.y }]} />
    {active && <g transform="translate(99 247)"><rect x="-63" y="-36" width="126" height="72" rx="30" fill="#334b66" stroke={C.turquoise} strokeWidth="4" />{use === "road" ? <><SmallCar x={convex ? -23 : 0} y={0} scale={convex ? .4 : .7} />{convex && <SmallCar x={32} y={7} fill={C.turquoise} scale={.35} />}</> : <><circle cx={convex ? -21 : 0} cy="-9" r={convex ? 9 : 15} fill={C.coral} /><path d={convex ? "M-21 0V19" : "M0 6V26"} stroke={C.coral} strokeWidth={convex ? 11 : 18} />{convex && <><circle cx="27" cy="-6" r="8" fill={C.turquoise} /><path d="M27 2V20" stroke={C.turquoise} strokeWidth="10" /></>}</>}</g>}
    <text x="400" y="409" textAnchor="middle" fill={C.white} fontSize="26">{!active ? "Ѕидот го сокрива погледот зад аголот." : convex ? "Испакнато: поширок поглед, помали ликови." : "Рамно: се гледа потесен дел."}</text>
  </>;
}
function Dentist({ surface, onToggle }: { surface: MirrorSurface; onToggle: () => void }) {
  const tooth = { x: 282, y: 246 }, mirror = { x: 417, y: 247 }, eye = { x: 653, y: 120 }, active = surface !== "none";
  return <><ellipse cx="263" cy="226" rx="160" ry="135" fill="#a85f68" /><ellipse cx="290" cy="249" rx="139" ry="88" fill="#3e2440" />{Array.from({ length: 6 }, (_, i) => <g key={i}><rect x={174 + i * 36} y={171 + Math.abs(i - 2.5) * 8} width="30" height="44" rx="10" fill={C.white} /><rect x={174 + i * 36} y={277 - Math.abs(i - 2.5) * 6} width="30" height="40" rx="10" fill={C.white} /></g>)}<rect x="267" y="224" width="31" height="46" rx="9" fill={C.gold} /><path d="M426 264 560 359" stroke="#96adbb" strokeWidth="15" strokeLinecap="round" /><path d="M581 350 623 389" stroke={C.turquoise} strokeWidth="38" strokeLinecap="round" /><Eye {...eye} />
    <SelectableMirror label="Постави или тргни го стоматолошкото огледало" point={mirror} angle={reflectionAngle(tooth, mirror, eye)} active={active} onToggle={onToggle} length={100} />
    <Rays points={active ? [tooth, mirror, eye] : [tooth, { x: 737, y: tooth.y + (mirror.y - tooth.y) * (737 - tooth.x) / (mirror.x - tooth.x) }]} /><text x="400" y="410" textAnchor="middle" fill={C.white} fontSize="26">{active ? "Скриен заб → огледалце → око" : "Огледалцето открива потешко видлив заб."}</text></>;
}
export function MirrorUsesScene({ use, surface, onToggle }: { use: MirrorUse; surface: MirrorSurface; onToggle: () => void }) {
  const content: Record<MirrorUse, ReactNode> = { salon: <Salon surface={surface} onToggle={onToggle} />, car: <Car surface={surface} onToggle={onToggle} />, road: <SafetyMirror use="road" surface={surface} onToggle={onToggle} />, shop: <SafetyMirror use="shop" surface={surface} onToggle={onToggle} />, dentist: <Dentist surface={surface} onToggle={onToggle} /> };
  return <LightScene label={`Примена на огледала: ${use === "salon" ? "фризер" : use === "car" ? "возило" : use === "road" ? "свијок" : use === "shop" ? "продавница" : "стоматолог"}; ${surface === "none" ? "без огледало" : surface === "convex" ? "испакнато огледало" : "рамно огледало"}.`} interactive>{content[use]}</LightScene>;
}
