import { useId, type ReactNode } from "react";
import { useFlowerTime } from "./FlowerMotion";

const ink = "#42304c";
const berry = "#a33b69";
const leaf = "#59805a";
const gold = "#e4ac43";
const paper = "#fffaf1";
const clamp = (value: number, min = 0, max = 1) => Math.max(min, Math.min(max, value));
const loop = (time: number, duration = 6, offset = 0) => ((time / duration + offset) % 1 + 1) % 1;

function Scene({ label, children, night = false, onPartSelect }: { label: string; children: ReactNode; night?: boolean; onPartSelect?: (part: string) => void }) {
  const time = useFlowerTime();
  return <svg className="fl-scene" viewBox="0 0 800 450" role="img" aria-label={label} data-scene-time={time.toFixed(2)} onClick={onPartSelect ? event => { const part = (event.target as Element).closest("[data-flower-part]")?.getAttribute("data-flower-part"); if (part) onPartSelect(part); } : undefined}>
    <title>{label}</title>
    <rect width="800" height="450" rx="26" fill={night ? "#342c49" : paper} />
    <path d="M32 377Q180 357 313 378T772 371" fill="none" stroke={night ? "#71677c" : "#ded6c7"} strokeWidth="2" strokeDasharray="4 9" />
    {[45, 114, 717, 753].map((x, i) => <g key={x} opacity={night ? .4 : .22} stroke={night ? "#fffaf1" : leaf} strokeWidth="2" fill="none" transform={`translate(${x} ${i % 2 ? 54 : 316}) rotate(${i * 21})`}><path d="M0 20V-17M0 8Q-22-6-8-17Q2-11 0 8M0-1Q20-18 24-5Q16 10 0 9" /></g>)}
    {children}
  </svg>;
}

function Tag({ x, y, children, width = 240, dark = false }: { x: number; y: number; children: ReactNode; width?: number; dark?: boolean }) {
  return <g transform={`translate(${x} ${y})`}><rect x={-width / 2} y="-25" width={width} height="50" rx="18" fill={dark ? "#4b405d" : "#ffffff"} stroke={dark ? "#9a8ba4" : "#ded4c9"} strokeWidth="2" /><text textAnchor="middle" dominantBaseline="central" fontSize="28" fontWeight="750" fill={dark ? paper : ink}>{children}</text></g>;
}

function Leaf({ x, y, scale = 1, flip = false }: { x: number; y: number; scale?: number; flip?: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${flip ? -scale : scale} ${scale})`}><path d="M0 0C-21-57-89-59-107-53C-90-8-47 20 0 0Z" fill="#8ca779" stroke={ink} strokeWidth="3" /><path d="M-5-2L-91-46M-35-17L-38-35M-58-28L-75-22" fill="none" stroke={leaf} strokeWidth="3" /></g>;
}

function PetalFlower({ x, y, scale = 1, color = "#d77a9c", variant = "round", seed = false }: { x: number; y: number; scale?: number; color?: string; variant?: "round" | "tube"; seed?: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M0 11C-8 68 12 112 1 171" stroke={ink} strokeWidth="14" fill="none" strokeLinecap="round" /><path d="M0 11C-8 68 12 112 1 171" stroke={leaf} strokeWidth="8" fill="none" strokeLinecap="round" />
    <Leaf x={2} y={106} scale={.55} /><Leaf x={1} y={132} scale={.46} flip />
    {seed ? <g><path d="M0-48C-56-74-82-27-65 16C-48 62 48 62 65 16C82-27 56-74 0-48Z" fill="#d57659" stroke={ink} strokeWidth="3" /><path d="M0-43Q-6-71 10-78" fill="none" stroke={ink} strokeWidth="6" /><path d="M-16-20Q-41 18-13 39Q3 18-16-20M16-20Q41 18 13 39Q-3 18 16-20" fill="#ffe0ad" /><path d="M-17-4Q-32 8-17 20Q-6 10-17-4M17-4Q32 8 17 20Q6 10 17-4" fill="#68453c" /></g> : variant === "tube" ? <g><path d="M-31 17C-15-18-46-62-71-74Q-34-106 0-81Q35-106 71-74C45-60 17-18 31 17Z" fill={color} stroke={ink} strokeWidth="3" /><path d="M-31 17Q0 43 31 17" fill="#abc08b" stroke={ink} strokeWidth="3" /><path d="M0 10V-65" stroke="#e4ac43" strokeWidth="5" /><ellipse cy="-66" rx="13" ry="7" fill={leaf} stroke={ink} strokeWidth="2" /></g> : <g>
      {[0, 72, 144, 216, 288].map(angle => <g key={angle} transform={`rotate(${angle})`}><path d="M-13 12C-81-23-69-94-21-88C8-87 27-48 13 12Z" fill={color} stroke={ink} strokeWidth="3" /><path d="M-9-2L-28-67" fill="none" stroke="#ffffff" strokeOpacity=".35" strokeWidth="3" /></g>)}
      <circle r="28" fill="#f6d986" stroke={ink} strokeWidth="3" />
      {[0, 72, 144, 216, 288].map(angle => <g key={angle} transform={`rotate(${angle})`}><path d="M0 9V-28" stroke="#b18545" strokeWidth="4" /><ellipse cy="-30" rx="8" ry="5" fill={gold} stroke={ink} strokeWidth="2" /></g>)}
      <path d="M0 8V-35" stroke={leaf} strokeWidth="7" /><ellipse cy="-37" rx="13" ry="7" fill="#97b781" stroke={ink} strokeWidth="2" />
    </g>}
  </g>;
}

function Bee({ x, y, time, scale = 1, carrying = false }: { x: number; y: number; time: number; scale?: number; carrying?: boolean }) {
  const wing = Math.sin(time * 17) * 8;
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <ellipse cx="-12" cy="-18" rx="18" ry="11" transform={`rotate(${-30 - wing} -12 -18)`} fill="#fffaf1" fillOpacity=".9" stroke={ink} strokeWidth="2" />
    <ellipse cx="10" cy="-18" rx="18" ry="11" transform={`rotate(${25 + wing} 10 -18)`} fill="#fffaf1" fillOpacity=".9" stroke={ink} strokeWidth="2" />
    <ellipse rx="28" ry="18" fill="#edbd55" stroke={ink} strokeWidth="3" /><path d="M-15-14V14M-2-17V17M11-15V15" stroke={ink} strokeWidth="7" /><circle cx="29" cy="-2" r="12" fill={ink} /><circle cx="33" cy="-5" r="3" fill={paper} /><path d="M32-13L36-24M26-13L24-24M-10 16L-16 26M9 16L15 26" stroke={ink} strokeWidth="3" strokeLinecap="round" />
    {carrying && <g fill={gold} stroke={ink} strokeWidth="1.5">{[-17, -2, 13].map((p, i) => <circle key={p} cx={p} cy={22 + i % 2 * 4} r="5" />)}</g>}
  </g>;
}

function Butterfly({ x, y, time, scale = 1, moth = false }: { x: number; y: number; time: number; scale?: number; moth?: boolean }) {
  const flap = .72 + Math.sin(time * 8) * .18;
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <g transform={`scale(${flap} 1)`} fill={moth ? "#d2bfaa" : "#ed9d65"} stroke={ink} strokeWidth="3"><path d="M-3 6C-67-55-53-79-22-48C-1-29-2-2-3 6M-4 6C-62-10-55 42-26 31Q-7 24-4 6M3 6C67-55 53-79 22-48C1-29 2-2 3 6M4 6C62-10 55 42 26 31Q7 24 4 6" /><circle cx="-29" cy="-26" r="7" fill={moth ? "#75604f" : berry} /><circle cx="29" cy="-26" r="7" fill={moth ? "#75604f" : berry} /></g>
    <path d="M0-21V23" stroke={ink} strokeWidth="8" strokeLinecap="round" /><path d="M-1-21L-12-34M1-21L12-34" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />
  </g>;
}

function GrassFlower({ x, y, scale = 1, receiving = false, stage = "flower" }: { x: number; y: number; scale?: number; receiving?: boolean; stage?: "bud" | "flower" | "grain" }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>
    <path d="M0 200Q-10 56 0-35M0 126Q-42 37-62 23M-2 155Q47 70 59 45M0 5L-38-23M0-17L30-48M0 37L35 7M0 65L-40 29" fill="none" stroke={leaf} strokeWidth="7" strokeLinecap="round" />
    {[-1, 1].map(side => [0, 1, 2].map(i => <g key={`${side}-${i}`} transform={`translate(${side * (24 + i * 7)} ${-21 + i * 37}) rotate(${side * 35})`}><ellipse rx={stage === "grain" ? 13 : 10} ry="24" fill={stage === "grain" ? "#c5a45a" : "#b7be8d"} stroke={ink} strokeWidth="2" />{stage === "flower" && (receiving ? <g stroke="#6e6852" fill="none" strokeWidth="2"><path d="M0-20V-43M0-31L-10-37M0-27L10-35M0-37L-8-43M0-36L9-44" /></g> : <g><path d="M0 12V35" stroke={ink} strokeWidth="2" /><ellipse cy="35" rx="6" ry="12" fill={gold} stroke={ink} strokeWidth="2" /></g>)}</g>))}
  </g>;
}

export function FlowerPurposeScene({ kind, stage }: { kind: "apple" | "tulip" | "grass" | "cluster"; stage: number }) {
  const time = useFlowerTime();
  const current = Math.round(clamp(stage, 0, 2));
  const descriptions = ["Пупката го чува цветот", "Цветот служи за размножување", "По оплодувањето се развиваат семиња"];
  return <Scene label={`${kind === "apple" ? "Јаболкница" : kind === "tulip" ? "Лале" : kind === "grass" ? "Трева" : "Соцветие"}: ${descriptions[current]}`}>
    <ellipse cx="400" cy="365" rx="196" ry="17" fill="#e4ddcb" />
    <g transform={`translate(0 ${Math.sin(time * .8) * 2})`}>
      {kind === "apple" && <g>
        <path d="M397 362Q419 269 382 160M399 303L288 240M401 288L525 234" fill="none" stroke={ink} strokeWidth="20" strokeLinecap="round" /><path d="M397 362Q419 269 382 160M399 303L288 240M401 288L525 234" fill="none" stroke="#9e785d" strokeWidth="12" strokeLinecap="round" />
        <Leaf x={320} y={255} scale={.62} /><Leaf x={463} y={258} scale={.64} flip />
        {current === 0 ? <g><path d="M382 183C298 145 331 68 384 74C439 71 462 149 382 183Z" fill="#d9a4b2" stroke={ink} strokeWidth="3" /><path d="M382 181Q321 172 332 132Q370 133 382 181M382 181Q444 172 434 132Q392 133 382 181" fill={leaf} stroke={ink} strokeWidth="3" /></g> : <PetalFlower x={382} y={157} scale={1.23} color="#efc7ce" seed={current === 2} />}
      </g>}
      {kind === "tulip" && <g><path d="M400 365V194" stroke={ink} strokeWidth="13" /><path d="M400 365V194" stroke={leaf} strokeWidth="7" /><Leaf x={400} y={310} scale={.9} /><Leaf x={401} y={334} scale={.85} flip />
        {current === 2 ? <g><path d="M400 75C337 85 345 214 400 237C455 214 463 85 400 75Z" fill="#d0ac6c" stroke={ink} strokeWidth="3" /><path d="M400 86V229M376 91Q363 161 391 225M424 91Q437 161 409 225" fill="none" stroke="#84653e" strokeWidth="3" />{[0, 1, 2, 3, 4].map(i => <ellipse key={i} cx={400 + i % 2 * 16 - 8} cy={112 + i * 22} rx="7" ry="10" fill="#654632" transform={`rotate(${i % 2 ? 22 : -22} 400 ${112 + i * 22})`} />)}</g> : <g><path d={current === 0 ? "M400 58C317 93 331 222 400 236C469 222 483 93 400 58Z" : "M400 219C315 220 290 119 315 74L367 106L400 61L434 106L485 74C511 119 486 220 400 219Z"} fill="#cf6288" stroke={ink} strokeWidth="3" /><path d="M400 221Q361 137 400 64Q440 139 400 221Z" fill="#e89ab1" stroke={ink} strokeWidth="3" />{current === 1 && <g><path d="M380 183V128M420 183V128M400 184V117" stroke={ink} strokeWidth="4" /><ellipse cx="380" cy="124" rx="8" ry="13" fill={gold} /><ellipse cx="420" cy="124" rx="8" ry="13" fill={gold} /><ellipse cx="400" cy="113" rx="11" ry="6" fill={leaf} /></g>}</g>}
      </g>}
      {kind === "grass" && <g><GrassFlower x={366} y={132} scale={1.15} stage={current === 0 ? "bud" : current === 2 ? "grain" : "flower"} /><GrassFlower x={455} y={190} scale={.8} receiving stage={current === 0 ? "bud" : current === 2 ? "grain" : "flower"} />{current === 0 && <path d="M366 44Q323 81 361 174Q408 129 366 44Z" fill="#b9c294" stroke={ink} strokeWidth="3" />}</g>}
      {kind === "cluster" && <g><path d="M400 364V153M400 228L296 140M400 228L504 140M400 200L347 99M400 200L453 99" stroke={leaf} strokeWidth="10" fill="none" /><Leaf x={399} y={316} scale={.8} /><Leaf x={402} y={340} scale={.68} flip />{[[296, 140], [347, 99], [400, 70], [453, 99], [504, 140], [348, 171], [453, 171]].map(([x, y], i) => <g key={i}>{current === 0 ? <ellipse cx={x} cy={y} rx="19" ry="27" fill="#ac8fa7" stroke={ink} strokeWidth="3" /> : current === 1 ? <PetalFlower x={x} y={y} scale={.37} color="#baa1c5" /> : <g><ellipse cx={x} cy={y + 10} rx="21" ry="28" fill="#b89968" stroke={ink} strokeWidth="3" /><path d={`M${x} ${y - 15}V${y + 36}`} stroke={ink} strokeWidth="2" /><ellipse cx={x + 7} cy={y + 8} rx="5" ry="8" fill="#614332" /></g>}</g>)}</g>}
    </g>
    <Tag x={400} y={411} width={current === 2 ? 694 : 570}>{current === 0 ? "Пупка" : current === 1 ? kind === "cluster" ? "Многу ситни цветови → соцветие" : "Цвет" : "Плод со семиња"}</Tag>
  </Scene>;
}

const outerLabels: Record<string, string> = { petals: "Венечни ливчиња", sepals: "Чашкини ливчиња", stamen: "Прашник", pistil: "Толчник (плодник)", stalk: "Цветна дршка", receptacle: "Цветна ложа" };
const innerLabels: Record<string, string> = { stigma: "Устенце", style: "Столпче", ovary: "Плодница", ovule: "Семенов зачеток", anther: "Прашничка кеса", filament: "Прашнички конец" };

export function FlowerAnatomyScene({ part, inside = false, onSelect }: { part: string; inside?: boolean; onSelect?: (part: string) => void }) {
  const selected = inside ? innerLabels[part] : outerLabels[part];
  const id = useId().replace(/:/g, "");
  const active = (...parts: string[]) => parts.includes(part);
  const edge = (...parts: string[]) => active(...parts) ? gold : ink;
  const width = (...parts: string[]) => active(...parts) ? 8 : 3;
  const opacity = (...parts: string[]) => active(...parts) || inside ? 1 : .42;
  const anchors: Record<string, [number, number]> = { petals: [240, 174], sepals: [311, 294], stamen: [267, 152], pistil: [389, 158], stalk: [391, 350], receptacle: [390, 305], stigma: [390, 71], style: [390, 159], ovary: [424, 267], ovule: [407, 270], anther: [267, 113], filament: [279, 197] };
  const anchor = anchors[part] || [390, 180];
  return <Scene label={`${inside ? "Внатрешност на цвет" : "Делови на цвет"}: ${selected || part}. Допрете дел или користете ги изборите под приказот.`} onPartSelect={onSelect}>
    <defs><marker id={`${id}-point`} viewBox="0 0 10 10" refX="5" refY="5" markerWidth="7" markerHeight="7"><circle cx="5" cy="5" r="4" fill={berry} /></marker></defs>
    <g data-flower-part={inside ? undefined : "petals"} opacity={inside ? .15 : opacity("petals")} fill="#d58aa5" stroke={edge("petals")} strokeWidth={width("petals")} strokeLinejoin="round">
      <path d="M364 274C258 263 171 152 185 101C255 70 324 149 364 274Z" /><path d="M395 272C294 193 279 57 339 42C396 65 426 162 395 272Z" /><path d="M399 276C507 260 596 156 581 104C508 73 436 151 399 276Z" /><path d="M384 270C468 192 480 58 423 42C363 65 353 167 384 270Z" />
      <path d="M210 125Q289 166 351 255M554 127Q477 170 414 253" stroke="#fffaf1" strokeOpacity=".5" strokeWidth="3" fill="none" />
    </g>
    <g data-flower-part={inside ? undefined : "stalk"} opacity={opacity("stalk")}><path d="M390 297V376" stroke={edge("stalk")} strokeWidth={active("stalk") ? 25 : 18} strokeLinecap="round" /><path d="M390 297V376" stroke={leaf} strokeWidth="12" strokeLinecap="round" /></g>
    <g data-flower-part={inside ? undefined : "sepals"} opacity={inside ? .55 : opacity("sepals")} fill="#95ad7b" stroke={edge("sepals")} strokeWidth={width("sepals")}><path d="M389 304Q302 304 274 263Q344 254 389 304Z" /><path d="M392 304Q483 304 510 263Q439 254 392 304Z" /><path d="M389 305Q351 290 349 263Q390 270 391 304Z" /></g>
    <g data-flower-part={inside ? "filament" : "stamen"} opacity={opacity("stamen", "anther", "filament")}>
      {[0, 1, 2, 3].map(i => { const x = [266, 311, 465, 511][i], y = [117, 87, 91, 126][i]; return <g key={i}><path d={`M${350 + i * 24} 286Q${x + (i < 2 ? 16 : -16)} 221 ${x} ${y + 12}`} fill="none" stroke={edge("stamen", "filament")} strokeWidth={active("stamen", "filament") ? 10 : 6} /><ellipse data-flower-part={inside ? "anther" : "stamen"} cx={x} cy={y} rx="13" ry="26" transform={`rotate(${i < 2 ? -22 : 22} ${x} ${y})`} fill={gold} stroke={edge("stamen", "anther")} strokeWidth={width("stamen", "anther")} /><path d={`M${x - 2} ${y - 17}L${x + 3} ${y + 17}`} stroke="#b87a2c" strokeWidth="2" /></g>; })}
    </g>
    <g data-flower-part={inside ? "ovary" : "pistil"} opacity={opacity("pistil", "stigma", "style", "ovary", "ovule")}>
      <path d="M374 80V206C323 217 316 285 358 298C378 307 405 307 425 298C466 282 456 218 406 206V80Z" fill="#bfd3a4" stroke={edge("pistil")} strokeWidth={width("pistil")} />
      {active("ovary") && <path d="M374 206C323 217 316 285 358 298C378 307 405 307 425 298C466 282 456 218 406 206Z" fill="none" stroke={gold} strokeWidth="8" />}
      <path data-flower-part={inside ? "style" : "pistil"} d="M383 89V205M397 89V205" stroke={active("style") ? gold : "#86a76e"} strokeWidth={active("style") ? 9 : 4} fill="none" />
      <path data-flower-part={inside ? "stigma" : "pistil"} d="M368 64C355 45 373 40 389 54C405 37 427 47 415 64Q407 82 390 79Q372 81 368 64Z" fill="#83a16d" stroke={edge("pistil", "stigma")} strokeWidth={width("pistil", "stigma")} />
      <path d="M389 211V294" stroke="#789b61" strokeWidth="3" />
      {[[369, 242], [410, 242], [371, 274], [408, 274]].map(([x, y], i) => <g data-flower-part={inside ? "ovule" : "pistil"} key={i}><path d={`M389 ${y - 7}L${x} ${y}`} stroke={leaf} strokeWidth="2" /><ellipse cx={x} cy={y} rx="13" ry="17" transform={`rotate(${i % 2 ? 20 : -20} ${x} ${y})`} fill="#fff4ca" stroke={edge("ovule")} strokeWidth={width("ovule")} /><circle cx={x} cy={y + 3} r="4" fill={berry} /></g>)}
    </g>
    <ellipse data-flower-part={inside ? undefined : "receptacle"} cx="390" cy="307" rx="33" ry="12" fill={leaf} stroke={edge("receptacle")} strokeWidth={width("receptacle")} opacity={opacity("receptacle")} />
    <path d={`M${anchor[0]} ${anchor[1]}L625 ${Math.min(345, Math.max(114, anchor[1] + 15))}V383`} fill="none" stroke={berry} strokeWidth="3" strokeDasharray="6 5" markerStart={`url(#${id}-point)`} />
    <text x="400" y="27" textAnchor="middle" fontSize="23" fontWeight="750" fill={berry}>Допрете дел од цветот</text><Tag x={400} y={412} width={570}>{selected || "Истражи го цветот"}</Tag>
  </Scene>;
}

export function PollinationScene({ mode, transfer, strength }: { mode: "insects" | "wind"; transfer: number; strength: number }) {
  const time = useFlowerTime();
  const progress = clamp(transfer / 100);
  const windy = mode === "wind";
  const intensity = clamp(strength / 100);
  const source = windy ? { x: 185, y: 176 } : { x: 235, y: 209 };
  const destination = windy ? { x: 636, y: 112 } : { x: 594, y: 182 };
  const bend = { x: (source.x + destination.x) / 2, y: windy ? 60 : 4 };
  const x = (1 - progress) ** 2 * source.x + 2 * (1 - progress) * progress * bend.x + progress ** 2 * destination.x;
  const y = (1 - progress) ** 2 * source.y + 2 * (1 - progress) * progress * bend.y + progress ** 2 * destination.y;
  return <Scene label={windy ? `Ветерот пренесува полен до устенцето. Пренос ${transfer} проценти; јачина ${strength}.` : `Инсектот носи полен од прашничка кеса до устенце. Пренос ${transfer} проценти.`}>
    {windy ? <><GrassFlower x={181} y={168} /><GrassFlower x={587} y={168} receiving />
      <g opacity={intensity > 0 ? .55 : .2} stroke="#86988e" strokeWidth="3" fill="none">{[72, 114, 249].map((py, i) => <path key={py} d={`M${276 + Math.sin(time * intensity + i) * 12} ${py}h157q35 0 15-17m2 17-15 12`} />)}</g>
      <g fill={gold} stroke={ink} strokeWidth="1.5">{Array.from({ length: 19 }, (_, i) => {const fraction = intensity === 0 ? (i % 5) * .013 : loop(time * intensity, 3.9, i / 19);return <circle key={i} cx={source.x + fraction * 430} cy={source.y + Math.sin(i * 4.2 + fraction * 5) * (28 + intensity * 47)} r={i % 4 === 0 ? 5 : 3.5} opacity={.35 + intensity * .6} />;})}</g>
    </> : <><PetalFlower x={207} y={218} scale={.97} color="#dd9caf" /><PetalFlower x={594} y={218} scale={.97} color="#dd9caf" />
      <path d={`M${source.x} ${source.y}Q${bend.x} ${bend.y} ${destination.x} ${destination.y}`} fill="none" stroke="#d7c5b2" strokeWidth="3" strokeDasharray="7 10" />
      <Bee x={x} y={y - 16 + Math.sin(time * 3) * (progress > 0 && progress < 1 ? 4 : 0)} time={time} carrying scale={1.14} />
    </>}
    <circle cx={source.x} cy={source.y} r="19" fill="none" stroke={berry} strokeWidth="3" strokeDasharray="4 5" />
    <circle cx={destination.x} cy={destination.y} r="19" fill="none" stroke={leaf} strokeWidth="4" />
    {windy && <circle cx={x} cy={y} r="9" fill={gold} stroke={ink} strokeWidth="3" />}
    {progress === 1 && <g fill={gold} stroke={ink} strokeWidth="1.5">{[-6, 4, 12].map((offset, i) => <circle key={offset} cx={destination.x + offset} cy={destination.y - i % 2 * 7} r="4" />)}</g>}
    <Tag x={192} y={410} width={294}>Прашничка кеса</Tag><Tag x={602} y={410} width={237}>Устенце</Tag>
    <path d="M355 408H438M426 398L438 408L426 418" fill="none" stroke={ink} strokeWidth="3" strokeLinecap="round" />
  </Scene>;
}

export function PollenRouteScene({ route, transfer }: { route: "self" | "cross" | "other"; transfer: number }) {
  const time = useFlowerTime();
  const id = useId().replace(/:/g, "");
  const progress = clamp(transfer / 100);
  const same = route === "self";
  const compatible = route !== "other";
  const source = { x: same ? 312 : 248, y: 187 };
  const destination = { x: same ? 359 : 602, y: same ? 142 : compatible ? 156 : 124 };
  const bend = { x: same ? 285 : 402, y: same ? 24 : -19 };
  const x = (1 - progress) ** 2 * source.x + 2 * (1 - progress) * progress * bend.x + progress ** 2 * destination.x;
  const y = (1 - progress) ** 2 * source.y + 2 * (1 - progress) * progress * bend.y + progress ** 2 * destination.y;
  return <Scene label={`${same ? "Самоопрашување: полен на истиот цвет" : compatible ? "Вкрстено опрашување: друг цвет од ист вид" : "Полен од друг вид: некомпатибилен"}. Пренос ${transfer} проценти.`}>
    <defs><marker id={`${id}-arrow`} viewBox="0 0 12 12" refX="10" refY="6" markerWidth="7" markerHeight="7" orient="auto"><path d="M1 1L10 6L1 11" fill="none" stroke={berry} strokeWidth="2" /></marker></defs>
    {same ? <PetalFlower x={359} y={203} scale={1.65} color="#d6a1b3" /> : <><PetalFlower x={216} y={197} scale={1.12} color="#d6a1b3" /><PetalFlower x={602} y={197} scale={1.12} color={compatible ? "#d6a1b3" : "#f2b16c"} variant={compatible ? "round" : "tube"} /></>}
    <path d={`M${source.x} ${source.y}Q${bend.x} ${bend.y} ${destination.x} ${destination.y}`} fill="none" stroke={berry} strokeWidth="3" strokeDasharray="7 7" markerEnd={`url(#${id}-arrow)`} />
    <g transform={`translate(${x} ${y})`} data-pollen-transfer={transfer}><circle r="12" fill={gold} stroke={ink} strokeWidth="3" />{[0, 60, 120, 180, 240, 300].map(angle => <path key={angle} d="M0-10V-16" transform={`rotate(${angle})`} stroke={ink} strokeWidth="2" />)}</g>
    {progress === 1 && <g transform={`translate(${destination.x + 35} ${destination.y - 30})`}><circle r="24" fill={compatible ? "#e4edda" : "#f5d9d4"} stroke={compatible ? leaf : berry} strokeWidth="3" />{compatible ? <path d="M-12 0L-3 10L14-12" fill="none" stroke={leaf} strokeWidth="5" strokeLinecap="round" /> : <path d="M-9-9L9 9M9-9L-9 9" fill="none" stroke={berry} strokeWidth="5" strokeLinecap="round" />}</g>}
    <g fill={gold} opacity=".65">{[0, 1, 2].map(i => <circle key={i} cx={source.x - 12 + i * 7} cy={source.y + 8 + Math.sin(time * 1.2 + i) * 2} r="3" />)}</g>
    <Tag x={400} y={411} width={same ? 400 : 635}>{same ? "Истиот цвет" : compatible ? "Друг цвет · ист вид растение" : "Друг вид · некомпатибилен полен"}</Tag>
  </Scene>;
}

export function PollinatorStudyScene({ night, visits }: { night: boolean; visits: number[] }) {
  const time = useFlowerTime();
  const positions = [160, 400, 640];
  return <Scene label={`${night ? "Ноќно" : "Дневно"} набљудување на опрашувачи. Посети на трите растенија: ${positions.map((_, i) => visits[i] || 0).join(", ")}.`} night={night}>
    {night ? <g fill="#fff0ce"><path d="M708 36A35 35 0 1 0 751 80A31 31 0 0 1 708 36Z" />{[[85, 63], [212, 42], [533, 56], [604, 95]].map(([x, y], i) => <path key={i} d={`M${x - 5} ${y}h10M${x} ${y - 5}v10`} stroke="#fff0ce" strokeWidth="3" />)}</g> : <g><circle cx="722" cy="64" r="24" fill="#f2c65f" /><g stroke="#e4ac43" strokeWidth="3">{[0, 45, 90, 135].map(angle => <path key={angle} transform={`rotate(${angle} 722 64)`} d="M722 25V15M722 103V113" />)}</g></g>}
    {positions.map((x, i) => <g key={i}><ellipse cx={x} cy="359" rx="79" ry="12" fill={night ? "#51485c" : "#e5ddc9"} /><PetalFlower x={x} y={231} scale={i === 2 ? .75 : .77} color={i === 0 ? "#d585ad" : i === 1 ? "#efa674" : "#fff0d3"} variant={i === 2 ? "tube" : "round"} />
      <g transform={`translate(${x + 67} 291)`}><circle r="31" fill={night ? "#51445e" : "#ffffff"} stroke={night ? "#c5b3cb" : "#d4c6b8"} strokeWidth="2" /><text dominantBaseline="central" textAnchor="middle" fontSize="29" fontWeight="800" fill={night ? paper : ink}>{visits[i] || 0}</text></g>
      <Tag x={x} y={411} width={200} dark={night}>Цвет {i + 1}</Tag>
    </g>)}
    {!night && <><Bee x={160 + Math.sin(time * .9) * 18} y={128 + Math.cos(time * 1.3) * 7} time={time} scale={1.05} carrying /><Butterfly x={400 + Math.sin(time * .7 + 1) * 23} y={141 + Math.cos(time) * 9} time={time} scale={.9} /><Bee x={639 + Math.sin(time + 1.9) * 21} y={131 + Math.cos(time * .8) * 9} time={time} scale={.78} carrying /></>}
    {night && <><Butterfly x={634 + Math.sin(time * .8) * 22} y={119 + Math.cos(time * 1.2) * 8} time={time} scale={1.05} moth /><Butterfly x={401 + Math.sin(time * .7 + 2) * 27} y={150 + Math.cos(time) * 7} time={time} scale={.75} moth /></>}
  </Scene>;
}

export function FertilizationScene({ step }: { step: number }) {
  const time = useFlowerTime();
  const selected = Math.round(clamp(step, 0, 3));
  const id = useId().replace(/:/g, "");
  const labels = ["1 · Полен на устенцето", "2 · Поленова цевка низ столпчето", "3 · Машка клетка + јајце-клетка", "4 · Семенов зачеток → семе"];
  return <Scene label={`Оплодување: ${labels[selected]}. ${selected === 3 ? "Плодницата се развива во плод; оплодените семенови зачетоци во семиња." : "Приказ на толчник во пресек."}`}>
    <defs><clipPath id={`${id}-ovary`}><path d="M349 211C270 218 255 331 322 355C349 370 400 370 425 355C493 332 475 218 399 211Z" /></clipPath></defs>
    <g opacity={selected === 3 ? .12 : .2} fill="#d58aa5" stroke={ink} strokeWidth="3"><path d="M321 326C193 282 153 176 208 139Q298 148 321 326Z" /><path d="M430 326C558 282 598 176 543 139Q453 148 430 326Z" /></g>
    <path d="M375 351V389" stroke={leaf} strokeWidth="18" />
    <path d="M359 90V212C279 217 264 326 324 353C349 366 399 366 424 353C486 324 471 218 391 212V90Z" fill={selected === 3 ? "#efb176" : "#bdd1a0"} stroke={ink} strokeWidth="4" />
    <path d="M363 212C291 222 286 312 334 339C356 350 393 350 416 338C462 312 453 225 387 212" fill={selected === 3 ? "#ffd8a2" : "#f2eac5"} stroke={selected === 3 ? "#c8894d" : "#88a36c"} strokeWidth="3" />
    <path d="M354 82C337 59 357 45 374 65C392 45 414 59 397 82Q390 98 375 96Q360 98 354 82Z" fill="#93ae78" stroke={ink} strokeWidth="3" opacity={selected === 3 ? .3 : 1} />
    <path d="M375 106V335" fill="none" stroke="#a3b67d" strokeWidth="3" />
    {[[346, 265], [410, 289], [350, 320]].map(([x, y], i) => <g key={i}><path d={`M375 ${y - 16}Q${x + 8} ${y - 26} ${x} ${y}`} fill="none" stroke={leaf} strokeWidth="3" /><ellipse cx={x} cy={y} rx={selected === 3 ? 16 : 19} ry={selected === 3 ? 24 : 25} transform={`rotate(${i % 2 ? 25 : -25} ${x} ${y})`} fill={selected === 3 ? "#966649" : "#fffaf1"} stroke={ink} strokeWidth="3" />{selected === 3 ? <path d={`M${x - 3} ${y + 13}Q${x + 11} ${y - 5} ${x} ${y - 15}`} fill="none" stroke="#e3bf8d" strokeWidth="4" /> : <circle cx={x} cy={y + 7} r="7" fill={berry} />}</g>)}
    {selected < 3 && <g><circle cx="370" cy="68" r="12" fill={gold} stroke={ink} strokeWidth="3" />{[0, 72, 144, 216, 288].map(angle => <path key={angle} d="M370 57V51" transform={`rotate(${angle} 370 68)`} stroke={ink} strokeWidth="2" />)}</g>}
    {(selected === 1 || selected === 2) && <g><path d={selected === 1 ? "M370 79Q365 108 371 145T370 215" : "M370 79Q365 108 371 145T370 224Q384 245 397 269L408 290"} fill="none" stroke="#a33b69" strokeWidth="10" strokeLinecap="round" /><path d={selected === 1 ? "M370 79Q365 108 371 145T370 215" : "M370 79Q365 108 371 145T370 224Q384 245 397 269L408 290"} fill="none" stroke="#f8c5d1" strokeWidth="4" strokeLinecap="round" /><circle cx={selected === 1 ? 370 : 404} cy={selected === 1 ? 193 + Math.sin(time * 1.2) * 5 : 279} r="5" fill={berry} /></g>}
    {selected === 2 && <g><path d="M429 290L535 249" fill="none" stroke={berry} strokeWidth="3" strokeDasharray="6 5" /><circle cx="621" cy="218" r="91" fill="#fff4df" stroke={ink} strokeWidth="3" /><circle cx="642" cy="225" r="26" fill="#e7b4c8" stroke={berry} strokeWidth="3" /><circle cx="642" cy="225" r="8" fill={berry} /><circle cx={595 + Math.sin(time * 1.4) * 3} cy="222" r="11" fill={gold} stroke={ink} strokeWidth="2" /><path d="M608 220H613M608 215L614 220L608 225" fill="none" stroke={ink} strokeWidth="2" /><text x="621" y="342" textAnchor="middle" fill={ink} fontSize="28" fontWeight="750">Оплодување</text></g>}
    {selected === 0 && <><path d="M387 62L526 81" fill="none" stroke={berry} strokeWidth="3" /><Tag x={638} y={86} width={254}>Опрашување</Tag></>}
    {selected === 1 && <><path d="M380 169H535" fill="none" stroke={berry} strokeWidth="3" /><Tag x={643} y={169} width={278}>Поленова цевка</Tag></>}
    {selected === 3 && <><path d="M429 333L555 333" fill="none" stroke={berry} strokeWidth="3" /><Tag x={638} y={333} width={207}>Плод</Tag><path d="M409 281L547 195" fill="none" stroke={berry} strokeWidth="3" /><Tag x={638} y={187} width={207}>Семе</Tag></>}
    <Tag x={400} y={417} width={744}>{labels[selected]}</Tag>
  </Scene>;
}
