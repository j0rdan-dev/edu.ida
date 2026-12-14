import type { ReactNode } from "react";
import type { ForceExperiment, ForceTopicId } from "@/data/forcePark";
import { Arrow, ForceWheel, Gear } from "./ForceArt";

type MachineProps = { topic: ForceTopicId; state: ForceExperiment; onSelect?: (value: string) => void };
const ink = "#55446b", gold = "#efbd58", coral = "#db9078", mint = "#9ebdb0";
const fmt = (n: number) => Number.isInteger(n) ? String(n) : n.toFixed(1).replace(".", ",");

function Caption({ children, y = 298 }: { children: ReactNode; y?: number }) { return <text x="240" y={y} textAnchor="middle" fill={ink} fontSize="14" fontWeight="800">{children}</text>; }
function Floor({ y = 268 }: { y?: number }) { return <><path d={`M32 ${y}H448`} stroke="#a6b7a0" strokeWidth="3" /><path d={`M42 ${y + 8}h10m26 0h10m280 0h10m26 0h10`} stroke="#c0cbb6" strokeWidth="2" /></>; }
function Load({ x, y, label = "6 N", width = 52, height = 46 }: { x: number; y: number; label?: string; width?: number; height?: number }) { return <g transform={`translate(${x} ${y})`}><rect x={-width / 2} width={width} height={height} rx="6" fill={coral} stroke="#aa746f" strokeWidth="2" /><path d={`M${-width / 2 + 7} 7H${width / 2 - 7}`} stroke="#edbda3" strokeWidth="3" /><text x="0" y={height / 2 + 7} textAnchor="middle" fill="#fff9e9" fontSize="16" fontWeight="800">{label}</text></g>; }

function PartTarget({ x, y, width = 76, height = 76, label, active, onClick }: { x: number; y: number; width?: number; height?: number; label: string; active: boolean; onClick?: () => void }) {
  return <g role={onClick ? "button" : undefined} aria-label={onClick ? `Покажи: ${label}` : undefined} aria-pressed={onClick ? active : undefined} tabIndex={onClick ? 0 : undefined} className={onClick ? "fp-part-hit" : undefined} onClick={onClick} onKeyDown={onClick ? event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onClick(); } } : undefined}><rect x={x} y={y} width={width} height={height} rx="15" fill={active ? "#efbd581c" : "transparent"} stroke={active ? ink : "transparent"} strokeWidth="2.5" strokeDasharray="5 4" /></g>;
}

function Bike({ active = "", onSelect, phase = 0 }: { active?: string; onSelect?: (value: string) => void; phase?: number }) {
  return <>
    <ForceWheel x={114} y={225} radius={44} angle={phase * 5.4} highlight={active === "wheel"} /><ForceWheel x={346} y={225} radius={44} angle={phase * 5.4} highlight={active === "wheel"} />
    <path d="m114 225 87-100 46 100H114l66-69h128l38 69m-38-69-17-49m-94 12h-24m24 0h23" fill="none" stroke={mint} strokeWidth="9" strokeLinecap="round" strokeLinejoin="round" /><path d="m301 133 26-20 17 2m-17-2 10 19" fill="none" stroke={active === "lever" ? coral : ink} strokeWidth="6" strokeLinecap="round" /><path d="m336 130-9 63-80 28" fill="none" stroke="#a092a7" strokeWidth="1.5" /><path d="M183 122h37" stroke={ink} strokeWidth="10" strokeLinecap="round" />
    <path d="M114 211 247 204a21 21 0 0 1 0 42l-133-8a13 13 0 0 1 0-27Z" fill="#d9d1d455" stroke="#9c8c9c" strokeWidth="3" /><Gear x={247} y={225} radius={22} teeth={12} angle={phase * 3.6} color={active === "gears" ? gold : "#c9becd"} highlight={active === "gears"} /><Gear x={114} y={225} radius={11} teeth={8} angle={phase * 5.4} color={gold} /><path className="fp-mechanism" style={{transform:`rotate(${phase * 3.6}deg)`,transformOrigin:"247px 225px"}} d="m247 225 18 11h13m-31-11-18-11h-13" fill="none" stroke={ink} strokeWidth="5" strokeLinecap="round" />
    {onSelect && <><PartTarget x={70} y={186} width={88} height={88} label="Тркало со оска" active={active === "wheel"} onClick={() => onSelect("wheel")} /><PartTarget x={207} y={185} width={80} height={88} label="Запчаници" active={active === "gears"} onClick={() => onSelect("gears")} /><PartTarget x={289} y={91} width={80} height={82} label="Лост на кочницата" active={active === "lever"} onClick={() => onSelect("lever")} /></>}
  </>;
}

function Crane({ active = "", onSelect, phase = 0 }: { active?: string; onSelect?: (value: string) => void; phase?: number }) {
  return <>
    <path d="M149 253V80h34v173m-34-4 34-36-34-33 34-33-34-34 34-30" fill="none" stroke="#a897a5" strokeWidth="6" /><path d="M85 91h288l-59-31H141Z" fill="#efbd5850" stroke={active === "lever" ? ink : "#b09566"} strokeWidth="5" /><path d="m141 62 55 29 40-29 40 29 40-29" fill="none" stroke="#bda378" strokeWidth="3" /><rect x="88" y="92" width="47" height="38" rx="4" fill="#b0a0b9" /><rect x="139" y="114" width="58" height="48" rx="5" fill={mint} stroke="#7c9f92" strokeWidth="2" /><rect x="147" y="121" width="31" height="22" rx="3" fill="#fff9e9" />
    <path d={`M328 87v${116 - phase * .4}m28-${116 - phase * .4}v${90 + phase * .4}`} stroke={active === "pulley" ? ink : "#8a7a89"} strokeWidth="3" /><ForceWheel x={342} y={87} radius={14} angle={phase * .4 / 14 * 180 / Math.PI} highlight={active === "pulley"} /><path d={`M328 ${202 - phase * .4}v14q0 12 11 12t11-12`} fill="none" stroke={ink} strokeWidth="5" /><Load x={339} y={230 - phase * .4} label="Товар" width={66} height={37} />
    <rect x="115" y="245" width="104" height="22" rx="7" fill={coral} stroke="#aa746f" strokeWidth="2" /><ForceWheel x={134} y={270} radius={16} highlight={active === "wheel"} /><ForceWheel x={200} y={270} radius={16} highlight={active === "wheel"} />
    {onSelect && <><PartTarget x={305} y={48} width={76} height={83} label="Макара" active={active === "pulley"} onClick={() => onSelect("pulley")} /><PartTarget x={104} y={223} width={119} height={76} label="Тркало со оска" active={active === "wheel"} onClick={() => onSelect("wheel")} /><PartTarget x={195} y={44} width={96} height={76} label="Лост на кранот" active={active === "lever"} onClick={() => onSelect("lever")} /></>}
  </>;
}

function Scissors({ active = "", onSelect, phase = 0 }: { active?: string; onSelect?: (value: string) => void; phase?: number }) {
  const angle = Math.sin(phase / 100 * Math.PI * 2) * 12;
  return <>
    <g className="fp-mechanism" transform={`rotate(${angle} 240 175)`}>
      <path d="m229 180-69-108q11-5 23 5l72 90-9 16Z" fill={active === "wedge" ? "#e9c77d" : "#c8cad0"} stroke="#8c8696" strokeWidth="2" /><path d="m169 91 62 81" stroke="#fff9e9" strokeWidth="3" />
      <path d="m251 177 38 46" stroke={active === "lever" ? ink : coral} strokeWidth="15" strokeLinecap="round" /><ellipse cx="307" cy="240" rx="29" ry="36" transform="rotate(-36 307 240)" fill="none" stroke={coral} strokeWidth="13" />
    </g>
    <g className="fp-mechanism" transform={`rotate(${-angle} 240 175)`}>
      <path d="m251 180 69-108q-11-5-23 5l-72 90 9 16Z" fill={active === "wedge" ? "#efbd58" : "#e0dfe0"} stroke="#8c8696" strokeWidth="2" /><path d="m311 91-62 81" stroke="#fff9e9" strokeWidth="3" />
      <path d="M229 177 191 223" stroke={active === "lever" ? ink : coral} strokeWidth="15" strokeLinecap="round" /><ellipse cx="173" cy="240" rx="29" ry="36" transform="rotate(36 173 240)" fill="none" stroke={coral} strokeWidth="13" />
    </g><circle cx="240" cy="175" r="12" fill={ink} /><path d="m235 170 10 10" stroke="#fff9e9" strokeWidth="2.5" />
    {onSelect && <><PartTarget x={134} y={199} width={84} height={84} label="Лост на ножиците" active={active === "lever"} onClick={() => onSelect("lever")} /><PartTarget x={265} y={69} width={80} height={92} label="Клин на сечилото" active={active === "wedge"} onClick={() => onSelect("wedge")} /></>}
  </>;
}

export default function MachineScenes({ topic, state, onSelect }: MachineProps) {
  const { value, other, choice } = state;
  if (topic === "lever") {
    const arm = Math.max(1, Math.min(4, value));
    const effortX = 300 + arm * 36;
    return <>
      <Floor /><path d="m275 266 25-55 25 55Z" fill={mint} stroke="#76968a" strokeWidth="2" /><circle cx="300" cy="211" r="9" fill={ink} />
      <g transform={`rotate(${other * .12} 300 211)`} className="fp-mechanism"><rect x="239" y="201" width={effortX - 225} height="14" rx="7" fill={gold} stroke="#ae905d" strokeWidth="2" /><Load x={264} y={155} />{Array.from({ length: arm }, (_, i) => <path key={i} d={`M${300 + (i + 1) * 36} 205v7`} stroke="#ae905d" strokeWidth="2" />)}<circle cx={effortX} cy="208" r="5" fill={coral} /></g>
      <Arrow x1={effortX} y1={93} x2={effortX} y2={162} color={coral} /><text x={effortX - 14} y="128" textAnchor="end" fill={coral} fontSize="14" fontWeight="800">{fmt(6 / arm)} N</text><Arrow x1={264} y1={123} x2={264} y2={88} color={ink} />
      <path d="M264 242h36m0 0h0m0 0v-5m-36 5v-5" stroke="#ac9bb4" strokeWidth="2" /><text x="282" y="257" textAnchor="middle" fill={ink} fontSize="12">1</text><path d={`M300 281H${effortX}m0 0v-6m${300 - effortX} 6v-6`} stroke="#ac9bb4" strokeWidth="2" /><text x={(300 + effortX) / 2} y="298" textAnchor="middle" fill={ink} fontSize="13" fontWeight="800">Крак на силата: {arm}</text>
      <text x="48" y="59" fill={ink} fontSize="17" fontWeight="800">Лост</text><text x="48" y="82" fill="#80758a" fontSize="13">Товарот останува 6 N.</text><path d="M84 124h78m-4-6 8 6-8 6" stroke="#c5b6c7" strokeWidth="3" fill="none" />
    </>;
  }
  if (topic === "pulley") {
    const travel = value * .6;
    const angle = travel / 33 * 180 / Math.PI;
    return <>
      <rect x="147" y="33" width="186" height="15" rx="5" fill="#b8a7bb" /><path d="M240 48v27" stroke={ink} strokeWidth="7" /><path d={`M207 ${200 - travel}V83a33 33 0 0 1 66 0V${141 + travel}`} fill="none" stroke="#806d81" strokeWidth="4" /><ForceWheel x={240} y={83} radius={33} angle={angle} /><Load x={207} y={200 - travel} /><path d={`M261 ${141 + travel}h24m-12-4v15`} stroke={coral} strokeWidth="7" strokeLinecap="round" />
      <Arrow x1={319} y1={135} x2={319} y2={203} color={coral} label="6 N" /><Arrow x1={151} y1={203} x2={151} y2={155} color={ink} /><text x="45" y="89" fill={ink} fontSize="15" fontWeight="800">Неподвижна</text><text x="45" y="110" fill={ink} fontSize="15" fontWeight="800">макара</text>
      <Caption y={277}>Јаже надолу: {fmt(value / 5)} cm · товар нагоре: {fmt(value / 5)} cm</Caption><Caption>Иста сила, променета насока.</Caption>
    </>;
  }
  if (topic === "ramp") {
    const length = Math.max(2, Math.min(6, value));
    const dx = Math.sqrt(length * length - 1) * 62, dy = -62, line = Math.hypot(dx, dy), t = other / 100;
    const x = 48 + dx * t + dy / line * 24, y = 257 + dy * t - dx / line * 24;
    const endX = 48 + dx;
    return <>
      <Floor y={259} /><path d={`M48 257 ${endX} 195v62Z`} fill="#d6e0d0" stroke="#98af9b" strokeWidth="2" /><path d={`M48 257 ${endX} 195`} stroke={gold} strokeWidth="10" strokeLinecap="round" /><path d={`M${endX} 195H442v64H${endX}`} fill="#e4d7d7" stroke="#b9a6b1" strokeWidth="2" /><path d={`M${endX} 195H442`} stroke="#b498ad" strokeWidth="5" />
      <g transform={`translate(${x} ${y}) rotate(${Math.atan2(dy, dx) * 180 / Math.PI})`} className="fp-mechanism"><rect x="-23" y="-24" width="46" height="46" rx="6" fill={coral} stroke="#a77270" strokeWidth="2" /><text y="5" textAnchor="middle" fill="#fff9e9" fontSize="14" fontWeight="800">10 N</text></g>
      <path d="M444 196v61m-6-61h12m-12 61h12" stroke={ink} strokeWidth="2" /><text x="429" y="233" textAnchor="end" fill={ink} fontSize="14" fontWeight="800">1 m</text><Arrow x1={94} y1={124} x2={94 + dx / line * 80} y2={124 + dy / line * 80} color={coral} label={`${fmt(10 / length)} N`} />
      <Caption y={288}>Должина на патот: {length} m · иста височина: 1 m</Caption><text x="35" y="43" fill={ink} fontSize="15" fontWeight="800">Помала сила по подолг пат</text>
    </>;
  }
  if (topic === "wedge") {
    const wide = choice === "wide", half = wide ? 40 : 22, tipY = 143 + value * .99;
    const split = Math.max(0, tipY - 158) / 100 * half;
    return <>
      <Floor y={270} /><g className="fp-mechanism" transform={`translate(${-split} 0)`}><path d="M104 163h136v103H111q-13-49-7-103Z" fill="#c99b77" stroke="#9d795f" strokeWidth="2" /><path d="M117 179q42 12 112-1m-116 23q53-9 114 4m-114 27q57-12 114-1m-112 20q49-10 113-2" fill="none" stroke="#b48668" strokeWidth="3" /></g><g className="fp-mechanism" transform={`translate(${split} 0)`}><path d="M240 163h136q6 54-7 103H240Z" fill="#dab08b" stroke="#9d795f" strokeWidth="2" /><path d="M252 180q63 10 110-2m-110 25q54-6 114 5m-115 25q59-11 112-1m-111 20q58-10 106-2" fill="none" stroke="#c29471" strokeWidth="3" /></g>
      <g className="fp-mechanism" transform={`translate(240 ${tipY})`}><path d={`M${-half}-105H${half}L0 0Z`} fill={gold} stroke="#b58f53" strokeWidth="2" /><path d="M0-101V-12" stroke="#ffe4a4" strokeWidth="3" /></g><Arrow x1={240} y1={25} x2={240} y2={69} color={coral} /><Arrow x1={131} y1={211} x2={88 - split} y2={211} color={ink} /><Arrow x1={349} y1={211} x2={392 + split} y2={211} color={ink} />
      <Caption>{wide ? "Широк" : "Тенок"} клин · силата се пренесува кон страните</Caption>
    </>;
  }
  if (topic === "gears") {
    const teeth = choice === "large" ? 24 : choice === "small" ? 6 : 12, radius = teeth * 4, driveAngle = value * 45;
    const drivenX = 150 + 48 + radius;
    return <>
      <rect x="69" y="54" width={drivenX + radius - 42} height="199" rx="24" fill="#e7dfe5" stroke="#d1c4d3" strokeWidth="2" /><Gear x={150} y={157} radius={48} teeth={12} angle={driveAngle} color={gold} /><Gear x={drivenX} y={157} radius={radius} teeth={teeth} angle={180 / teeth - driveAngle * 12 / teeth} color={coral} />
      <path d="M126 93q29-19 51 1m-1-11 3 14-14-2" stroke={ink} strokeWidth="3" fill="none" strokeLinecap="round" /><path d={radius > 60 ? "M415 187q20-30 0-60m-5 10 5-13 9 10" : `M${drivenX + 24} ${157 - radius - 17}q-29-19-51 1m1-11-3 14 14-2`} stroke={ink} strokeWidth="3" fill="none" strokeLinecap="round" />
      <text x="150" y="231" textAnchor="middle" fill={ink} fontSize="13" fontWeight="800">12 заби</text><text x={drivenX} y={radius > 60 ? 42 : 231} textAnchor="middle" fill={ink} fontSize="13" fontWeight="800">{teeth} заби</text>
      <Caption y={284}>Погон: {fmt(value / 8)} вртења</Caption><Caption>Друг запчаник: {fmt(value / 8 * 12 / teeth)} вртења, обратно</Caption>
    </>;
  }
  if (topic === "wheel") {
    const travel = value * 1.5, x = 144 + travel, angle = travel / 31 * 180 / Math.PI;
    return <>
      <Floor y={271} /><path d="M60 282H420" stroke="#d2c4b8" strokeWidth="2" strokeDasharray="5 5" /><g transform={`translate(${travel} 0)`} className="fp-mechanism"><path d="M72 150h143l-18 69H90Z" fill={gold} stroke="#b2925e" strokeWidth="2" /><path d="M83 163h119m-113 15h109m-104 15h101" stroke="#d3a44d" strokeWidth="2" /><rect x="108" y="106" width="58" height="44" rx="7" fill={coral} stroke="#a77270" strokeWidth="2" /><path d="M128 107v42" stroke="#edb79b" strokeWidth="4" /><path d="m215 157 30-37h21" fill="none" stroke={ink} strokeWidth="6" strokeLinecap="round" /><path d="M96 239h96" stroke={choice === "axle" ? coral : "#9b889f"} strokeWidth={choice === "axle" ? 10 : 7} /><ForceWheel x={96} y={239} radius={28} angle={angle} highlight={choice === "wheel"} /><ForceWheel x={192} y={239} radius={28} angle={angle} highlight={choice === "wheel"} /></g>
      <Arrow x1={90} y1={73} x2={177} y2={73} color={coral} label="Напред" /><PartTarget x={x - 85} y={201} width={76} height={76} label="Тркало" active={choice === "wheel"} onClick={onSelect ? () => onSelect("wheel") : undefined} />
      <path d={`M${x + 17} 235 392 170v-59`} fill="none" stroke={choice === "axle" ? coral : "#9b889f"} strokeWidth="2" /><circle cx={x + 17} cy="235" r="4" fill={choice === "axle" ? coral : "#9b889f"} /><rect x="345" y="35" width="100" height="76" rx="15" fill="#fff9e9" stroke={choice === "axle" ? ink : "#cbbfcf"} strokeWidth="2" /><text x="395" y="79" textAnchor="middle" fill={ink} fontSize="16" fontWeight="800">Оска</text><PartTarget x={345} y={35} width={100} height={76} label="Оска" active={choice === "axle"} onClick={onSelect ? () => onSelect("axle") : undefined} />
      <Caption>Тркалото се врти додека количката оди напред.</Caption>
    </>;
  }
  if (topic === "screw") {
    const pitch = choice === "coarse" ? 4 : 2, depth = value * pitch, travel = depth * 2.05;
    const spacing = choice === "coarse" ? 17 : 9;
    return <>
      <rect x="91" y="204" width="278" height="72" rx="8" fill="#d5ac87" stroke="#a98365" strokeWidth="2" /><path d="M104 220q31-8 76 1m111 0q31-7 65 0m-249 21q58 12 110 0m48 0q48 12 94 0m-250 20q93-10 152 0t92 0" fill="none" stroke="#c39773" strokeWidth="3" /><path d="M221 205v72m38-72v72" stroke="#f7ddbc" strokeWidth="3" strokeDasharray="4 4" />
      <g transform={`translate(0 ${travel})`} className="fp-mechanism"><path d="M228 84h24v102l-12 18-12-18Z" fill="#c8c5cc" stroke="#8c8495" strokeWidth="2" />{Array.from({ length: Math.floor(101 / spacing) }, (_, i) => <path key={i} d={`m226 ${94 + i * spacing} 28-8`} stroke="#8f8499" strokeWidth="3" strokeLinecap="round" />)}<path d="M216 65h48v19h-48Z" fill={gold} stroke="#ae905c" strokeWidth="2" /><path d="M226 67v14m28-14v14" stroke="#c89e53" strokeWidth="2" /></g>
      <g transform="translate(395 95)"><circle r="35" fill="#e9e0e7" stroke="#d2c4d3" strokeWidth="2" /><g className="fp-mechanism" style={{ transform: `rotate(${value * 360}deg)` }}><circle r="25" fill={gold} stroke="#ad8b55" strokeWidth="2" /><path d="M-16 0H16" stroke={ink} strokeWidth="6" strokeLinecap="round" /></g><text y="55" textAnchor="middle" fill={ink} fontSize="12">Поглед одгоре</text></g><Arrow x1={180} y1={101} x2={180} y2={157} color={coral} /><text x="43" y="44" fill={ink} fontSize="15" fontWeight="800">Едно вртење → {pitch} mm подлабоко</text>
      <Caption y={299}>{value} вртења · навлегување: {depth} mm</Caption>
    </>;
  }
  if (topic === "compound") {
    return <><Floor y={287} />{choice === "crane" ? <Crane active={state.mode} onSelect={onSelect} phase={state.step} /> : choice === "scissors" ? <Scissors active={state.mode} onSelect={onSelect} phase={state.step} /> : <Bike active={state.mode} onSelect={onSelect} phase={state.step} />}<text x="35" y="43" fill={ink} fontSize="16" fontWeight="800">Истражи ги деловите</text></>;
  }
  if (topic === "everyday") return <EverydayScene context={choice} index={value} phase={state.step} />;
  return null;
}

function EverydayScene({ context, index, phase = 0 }: { context: string; index: number; phase?: number }) {
  const which = Math.max(0, Math.min(2, index));
  const key = context === "garden" ? ["wheelbarrow", "shovel", "pruner"][which] : context === "sport" ? ["bicycle", "ski-ramp", "skateboard"][which] : ["jar", "scissors", "rolling-pin"][which];
  const labels: Record<string, [string, string]> = { jar: ["Тегла", "Капакот има навој."], scissors: ["Ножици", "Лостови и клинови работат заедно."], "rolling-pin": ["Сукало", "Рачките се оска на вртливиот валјак."], wheelbarrow: ["Количка", "Лост и тркало со оска."], shovel: ["Лопата", "Клин во земјата, лост при подигање."], pruner: ["Градинарски ножици", "Лостови и остри клинови."], bicycle: ["Велосипед", "Тркала, запчаници и лостови."], "ski-ramp": ["Скијачка рампа", "Пример за коса рамнина."], skateboard: ["Скејтборд", "Тркала со оски под даската."] };
  return <><Floor y={271} /><text x="240" y="45" textAnchor="middle" fill={ink} fontSize="18" fontWeight="800">{labels[key][0]}</text>
    {key === "jar" && <><path d="M184 114h112v139q-56 21-112 0Z" fill="#d4e0cd" stroke="#8da99a" strokeWidth="3" /><path d="M196 147v93" stroke="#fff9e9" strokeWidth="8" strokeLinecap="round" /><ellipse cx="240" cy="115" rx="56" ry="12" fill="#bed0bd" stroke="#8da99a" strokeWidth="2" /><path d="M183 113v22m114-22v22m-114-10 114-7m-114 15 114-7" stroke="#7e9d8c" strokeWidth="3" /><g className="fp-mechanism" transform={`translate(0 ${-phase * .24})`}><rect x="181" y="90" width="118" height="25" rx="8" fill={gold} stroke="#b59a60" strokeWidth="2" /><path d="M193 95v15m16-15v15m16-15v15m16-15v15m16-15v15m16-15v15m16-15v15" stroke="#cfaa5b" strokeWidth="3" /><circle cx={240 + Math.cos(phase * .036 * Math.PI) * 42} cy={101 + Math.sin(phase * .036 * Math.PI) * 6} r="3" fill={ink} /></g><path d="M214 71q29-20 57 0m-2-12 5 14-15-1" fill="none" stroke={ink} strokeWidth="3" /></>}
    {key === "scissors" && <g transform="translate(28 8) scale(.88)"><Scissors phase={phase} /></g>}
    {key === "rolling-pin" && <g transform="rotate(-16 240 170)"><path d="M114 161h250v24H114Z" fill="#b5896a" stroke="#8f6d59" strokeWidth="2" /><rect x="157" y="131" width="165" height="83" rx="21" fill="#dfbd8f" stroke="#b29169" strokeWidth="2" /><ellipse cx="172" cy="172" rx="16" ry="37" fill="#edcfa2" stroke="#b29169" strokeWidth="2" /><circle cx={172 + Math.cos(phase * .036 * Math.PI) * 12} cy={172 + Math.sin(phase * .036 * Math.PI) * 30} r="4" fill={ink} /><path d="M203 140v64m18-64v64m74-64v64" stroke="#d0ac7d" strokeWidth="2" /></g>}
    {key === "wheelbarrow" && <g className="fp-mechanism" transform={`translate(${phase * .35} 0)`}><ForceWheel x={147} y={240} radius={28} angle={phase * .35 / 31 * 180 / Math.PI} /><path d="M119 138h204l-56 68H162Z" fill={gold} stroke="#ad8d5b" strokeWidth="3" /><path d="m150 237 52-37h117l49-58h28m-130 63 21 63m-69-62-10 62" fill="none" stroke={ink} strokeWidth="7" strokeLinecap="round" /><path d="m147 139 25-23 43 4 31-17 37 35" fill="#a5bf9c" stroke="#7c9a7b" strokeWidth="2" /></g>}
    {key === "shovel" && <g className="fp-mechanism" transform={`rotate(${24 - Math.sin(phase / 100 * Math.PI) * 28} 240 172)`}><path d="M240 90v119" stroke="#b18968" strokeWidth="14" /><path d="M211 65h58v31q-29 17-58 0Z" fill="none" stroke={ink} strokeWidth="9" /><path d="M210 199h60l3 38-33 36-33-36Z" fill="#afbec0" stroke="#7b9198" strokeWidth="3" /><path d="M240 210v43" stroke="#e0e6de" strokeWidth="4" /></g>}
    {key === "pruner" && <g transform="translate(240 170) rotate(-25)"><g className="fp-mechanism" transform={`rotate(${Math.sin(phase / 100 * Math.PI * 2) * 11})`}><path d="M-8 5q-23-83 37-96-37 37-11 73Z" fill="#c5c9cb" stroke="#8d8997" strokeWidth="3" /><path d="M-5 7-53 83" stroke={coral} strokeWidth="19" strokeLinecap="round" /></g><g className="fp-mechanism" transform={`rotate(${-Math.sin(phase / 100 * Math.PI * 2) * 11})`}><path d="M7-8q42-76 68-46-15-9-43 56Z" fill="#ece9e5" stroke="#8d8997" strokeWidth="3" /><path d="m9 7 22 83" stroke={coral} strokeWidth="19" strokeLinecap="round" /></g><path d="m-13 26 30 4-27 13 33 3" fill="none" stroke="#9b8b9f" strokeWidth="3" /><circle r="10" fill={ink} /></g>}
    {key === "bicycle" && <g transform="translate(27 13) scale(.9)"><Bike phase={phase} /></g>}
    {key === "ski-ramp" && <><path d="M105 126q73 31 144 109h145v33H105Z" fill="#d9e5de" stroke="#9eafa8" strokeWidth="3" /><path d="M105 126q73 31 144 109h145" fill="none" stroke="#fff9e9" strokeWidth="8" /><g className="fp-mechanism" transform={`translate(${phase * 2.1} ${Math.min(1, phase / 65) * 115})`}><path d="m133 104 20 12m-4-31-6 19 18 16" fill="none" stroke={coral} strokeWidth="8" strokeLinecap="round" /><circle cx="154" cy="70" r="10" fill="#dfb18c" /><path d="m130 120 40 17m-30-30-18 19m43-22-8 27" stroke={ink} strokeWidth="3" strokeLinecap="round" /></g></>}
    {key === "skateboard" && <g className="fp-mechanism" transform={`translate(${phase * .4} 0)`}><path d="M120 193q-25-1-28-15m28 15h240q25-1 28-15" fill="none" stroke={gold} strokeWidth="18" strokeLinecap="round" /><path d="M151 204v18m178-18v18M133 222h36m142 0h36" stroke={ink} strokeWidth="6" /><ForceWheel x={137} y={232} radius={17} angle={phase * .4 / 20 * 180 / Math.PI} /><ForceWheel x={169} y={232} radius={17} angle={phase * .4 / 20 * 180 / Math.PI} /><ForceWheel x={311} y={232} radius={17} angle={phase * .4 / 20 * 180 / Math.PI} /><ForceWheel x={343} y={232} radius={17} angle={phase * .4 / 20 * 180 / Math.PI} /><path d="M141 180h194" stroke="#d1a650" strokeWidth="5" strokeLinecap="round" /></g>}
    <Caption>{labels[key][1]}</Caption>
  </>;
}
