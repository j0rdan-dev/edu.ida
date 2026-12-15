import { useId, type ReactNode } from "react";
import { armModel, animals, boneParts, organs, type BodyTopicId } from "@/data/bodyExplorer";
import { bodyMovement } from "@/data/bodyMovement";
import MovementScene from "./MovementScene";

export function Skeleton({ selected = "", x = 240, y = 28, scale = 1 }: { selected?: string; x?: number; y?: number; scale?: number }) {
  const color = (id: string) => selected === id ? "#ffc56d" : "#f8f1dd";
  return <g transform={`translate(${x} ${y}) scale(${scale})`} fill="none" strokeLinecap="round" strokeLinejoin="round">
    <g stroke={color("skull")} fill={color("skull")}><path d="M-21 14C-24-17 24-17 21 14L14 29H-14Z" strokeWidth="3" /><path d="M-13 28h26v10h-26Z" strokeWidth="2" /><ellipse cx="-9" cy="10" rx="5" ry="6" fill="#205653" /><ellipse cx="9" cy="10" rx="5" ry="6" fill="#205653" /><path d="m0 16-4 6h8Z" fill="#205653" /><path d="M-8 33H8m-4-4v8m-8-8v8" stroke="#205653" strokeWidth="1.5" /></g>
    <g stroke={color("spine")} strokeWidth="9">{Array.from({ length: 16 }, (_, i) => <path key={i} d={`M-2 ${44 + i * 7}H2`} />)}</g>
    <g stroke={color("ribs")} strokeWidth="4"><path d="M-40 53Q-24 47 0 56Q24 47 40 53M0 57V118" />{[0, 1, 2, 3, 4, 5].map(i => <path key={i} d={`M-3 ${62 + i * 10}Q${-43 + i * 3} ${51 + i * 11} ${-35 + i * 2} ${72 + i * 9}Q-23 ${89 + i * 7} -3 ${73 + i * 10}M3 ${62 + i * 10}Q${43 - i * 3} ${51 + i * 11} ${35 - i * 2} ${72 + i * 9}Q23 ${89 + i * 7} 3 ${73 + i * 10}`} />)}</g>
    <path d="M-7 140Q-40 128-29 153L-15 167 0 154 15 167 29 153Q40 128 7 140M0 141V155" stroke="#f8f1dd" strokeWidth="8" />
    {[-1, 1].map(side => <g key={side} transform={`scale(${side} 1)`}><path d="M42 59 54 106M55 116 65 158M62 116 72 157" stroke={color("arm")} strokeWidth="7" /><circle cx="54" cy="111" r="4" stroke="#ffc56d" strokeWidth="3" /><g stroke={color("hand")} strokeWidth="3">{[0, 1, 2, 3].map(i => <path key={i} d={`M${66 + i * 4} 163l${i * 2 - 2} ${18 - Math.abs(1 - i) * 3}`} />)}<path d="m64 163-7 10" /></g><path d="M18 166 23 209" stroke={color("thigh")} strokeWidth="10" /><ellipse cx="23" cy="215" rx="6" ry="5" fill="#ffc56d" /><path d="m21 222-1 44m8-44 2 42" stroke={color("shin")} strokeWidth="6" /><g stroke={color("foot")} strokeWidth="3">{[0, 1, 2, 3, 4].map(i => <path key={i} d={`m${18 + i * 3} 269 ${i * 2 - 2} 10`} />)}</g></g>)}
  </g>;
}
export function Silhouette({ fill = "#d7ac8d", x = 240, y = 28, scale = 1 }: { fill?: string; x?: number; y?: number; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`} fill={fill} stroke={fill} strokeLinecap="round" strokeLinejoin="round"><ellipse cy="12" rx="24" ry="29" /><path d="M-8 37v13q-22-1-32 11l9 64-3 31q34 16 68 0l-3-31 9-64Q30 49 8 50V37Z" strokeWidth="9" /><path d="m-40 64-15 49-14 51m109-100 15 49 14 51" fill="none" strokeWidth="21" /><path d="m-19 162-3 56-2 53m43-109 3 56 2 53" fill="none" strokeWidth="25" /><path d="m-24 275-6 5m54-5 6 5" strokeWidth="22" /></g>;
}
function Brain({ x = 240, y = 42, scale = 1, active = true }: { x?: number; y?: number; scale?: number; active?: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}><path d="M0-18C-9-28-22-21-22-13C-34-11-31 2-26 5C-30 20-15 25-6 18L0 23 7 18C21 26 31 14 26 5C35-3 28-15 21-15C19-27 5-26 0-18Z" fill={active ? "#f5b7a3" : "#8caaa0"} stroke="#bf786a" strokeWidth="2" /><path d="M0-17V17m-7-33q-12 2-7 11m-9 2q17-4 13 12m-13-1q-2 13 12 8M8-14q12 2 7 11m9 1q-16-5-13 10m12-1q3 14-12 9" fill="none" stroke="#bf786a" strokeWidth="2.5" strokeLinecap="round" /></g>;
}
function Heart({ x = 253, y = 127, scale = 1 }: { x?: number; y?: number; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}><path d="M-2-13C-22-28-34-5-20 10L0 29 20 9C35-10 15-28 3-13V-28H-5Z" fill="#f47770" stroke="#923c51" strokeWidth="3" /><path d="M-6-6Q-12 4-4 17m12-26q11 8 1 22" fill="none" stroke="#ffc3a2" strokeWidth="3" /></g>;
}
function Lungs({ x = 240, y = 112, scale = 1 }: { x?: number; y?: number; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}><path d="M-6-29C-18-35-38-13-37 16Q-35 35-8 27ZM6-29C18-35 38-13 37 16Q35 35 8 27Z" fill="#f1a299" stroke="#bb6d74" strokeWidth="2" /><path d="M0-50V-15m0-2-17 15m17-15L17-2m-17 0-9 10m26-10 9 10" fill="none" stroke="#ffe9cc" strokeWidth="5" strokeLinecap="round" /></g>;
}
function Stomach({ x = 252, y = 174, scale = 1 }: { x?: number; y?: number; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}><path d="M-9-34V-7C-1 3 5-16 17-10C41 3 22 33 0 27Q-18 24-21 12L-29 17-34 8-20-1V-34Z" fill="#f5ba74" stroke="#b87c54" strokeWidth="2.5" /><path d="M12-3q20 10-2 22" fill="none" stroke="#d58c54" strokeWidth="3" strokeLinecap="round" /></g>;
}
function Kidneys({ x = 240, y = 193, scale = 1 }: { x?: number; y?: number; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>{[-1, 1].map(side => <g key={side} transform={`scale(${side} 1)`}><path d="M21-24C43-27 47 14 27 17Q10 16 17 3Q29-1 17-8Q11-18 21-24Z" fill="#bd706e" stroke="#7f4357" strokeWidth="3" /><path d="M20 4Q10 28 9 47" fill="none" stroke="#ffd37f" strokeWidth="3" /></g>)}<path d="M-13 42Q0 35 13 42Q17 63 0 65Q-17 63-13 42Z" fill="#e5b264" /></g>;
}
export function OrganBody({ selected = "" }: { selected?: string }) {
  return <><Silhouette fill="#add2bd" /><g opacity={selected === "brain" || !selected ? 1 : .3}><Brain /></g><g opacity={selected === "lungs" || !selected ? 1 : .3}><Lungs /></g><g opacity={selected === "heart" || !selected ? 1 : .3}><Heart scale={.65} /></g><g opacity={selected === "stomach" || !selected ? 1 : .3}><Stomach scale={.75} /></g><g opacity={selected === "kidneys" || !selected ? 1 : .3}><Kidneys scale={.75} /></g></>;
}
function Callout({ x, y, label, selected, onClick, line }: { x: number; y: number; label: string; selected: boolean; onClick?: () => void; line?: string }) {
  return <g role={onClick ? "button" : undefined} aria-label={onClick ? `Покажи: ${label}` : undefined} aria-pressed={onClick ? selected : undefined} onClick={onClick} className={onClick ? "be-tap" : undefined}>
    {line && <path d={line} fill="none" stroke={selected ? "#ffc56d" : "#87b5a5"} strokeWidth="2" strokeDasharray={selected ? undefined : "3 4"} />}
    <rect x={x} y={y} width="138" height="72" rx="15" fill={selected ? "#ffc56d" : "#234f4e"} stroke={selected ? "#ffe9bc" : "#72968b"} strokeWidth="1.5" />
    <text x={x + 69} y={y + 41} textAnchor="middle" fill={selected ? "#294741" : "#fff3d8"} fontSize={label.length > 15 ? 13 : 15} fontWeight="800">{label}</text>
  </g>;
}
function AnimalSkeleton({ kind, selected = "" }: { kind: string; selected?: string }) {
  const isFish = kind === "fish" || kind === "dolphin", bird = kind === "bird";
  const ink = (id: string) => id === selected ? "#ffc56d" : "#f8f1dd";
  return <g fill="none" strokeLinecap="round" strokeLinejoin="round"><path d={isFish ? (kind === "dolphin" ? "M78 135Q188 80 354 157" : "M78 135Q188 80 354 157L400 140 386 162 405 178 354 162") : bird ? "M170 74Q225 86 240 144L307 133" : "M100 121Q227 111 324 140L371 109"} stroke={ink("spine")} strokeWidth="10" strokeDasharray="3 9" />
    <path d={isFish ? "M88 126 47 132 48 148 96 153 117 138Z" : bird ? "M172 71 141 53 123 63 141 84 171 89Z" : "M103 110 65 109 57 135 94 146 118 130Z"} fill={ink("skull")} stroke={ink("skull")} strokeWidth="4" />
    {kind === "dolphin" && <path d="M352 157 397 136 385 158 404 179 351 163" stroke="#90b7a5" strokeWidth="2" strokeDasharray="4 4" />}
    {[0, 1, 2, 3, 4, 5, 6].map(i => <path key={i} d={isFish ? `M${140 + i * 17} ${116 + i * 2}q-15 18-9 ${58 - i * 4}` : bird ? `M${191 + i * 6} ${104 + i * 5}q-27 27 23 30` : `M${147 + i * 17} 123q-11 26 4 42`} stroke={ink("ribs")} strokeWidth="4" />)}
    {isFish ? <path d="m145 167 34 35 20-7-28-24" stroke="#e8ebd0" strokeWidth="6" /> : bird ? <><path d="m208 119 69-55 64 41m-101 41-22 61 32 27m-7-82 34 65-24 24" stroke="#e8ebd0" strokeWidth="7" /><path d="m250 234 21 3m-18 4 24 4" stroke="#e8ebd0" strokeWidth="3" /></> : <><path d="m132 147 5 46-18 41m43-83 22 40-4 42m116-85-11 42 23 46m8-83 24 40-2 40" stroke="#e8ebd0" strokeWidth="8" /><path d="m119 234-15 5m76-6 15 6m113-4 17 5m13-7 17 6" stroke="#e8ebd0" strokeWidth="4" /></>}
  </g>;
}
function Arm({ value, joint = "elbow", muscles = true }: { value: number; joint?: string; muscles?: boolean }) {
  const model = armModel(value);
  const knee = joint === "knee", hip = joint === "hip";
  if (!muscles && hip) {
    const angle = (90 - value * 1.1) * Math.PI / 180;
    const x = 250 + Math.cos(angle) * 140, y = 141 + Math.sin(angle) * 140;
    return <g><text x="30" y="38" fill="#ffc56d" fontSize="20" fontWeight="800">КОЛК</text><text x="30" y="64" fill="#c3dacf" fontSize="13">Една од можните насоки на движење</text><path d="M215 75Q182 65 185 103L218 143 244 122 268 145 295 103Q302 68 273 75" fill="none" stroke="#add2bd" strokeWidth="19" strokeLinejoin="round" /><path d={`M250 141 ${x} ${y}`} stroke="#fff1d1" strokeWidth="16" strokeLinecap="round" /><circle cx="250" cy="141" r="17" fill="#ffc56d" stroke="#fff1d1" strokeWidth="4" /><path d="M219 172q-15 55 22 96" stroke="#ffc56d" strokeWidth="3" fill="none" strokeDasharray="4 5" /><text x="35" y="304" fill="#fff1d1" fontSize="16">Карлица + бутна коска → подвижен спој</text></g>;
  }
  if (!muscles && knee) {
    const angle = (90 - value * 1.1) * Math.PI / 180;
    const x = 230 + Math.cos(angle) * 110, y = 173 + Math.sin(angle) * 110;
    return <g><text x="30" y="38" fill="#ffc56d" fontSize="20" fontWeight="800">КОЛЕНО</text><text x="30" y="64" fill="#c3dacf" fontSize="14">Свиткување ↔ исправување</text><path d={`M230 65V173L${x} ${y}`} fill="none" stroke="#add2bd" strokeWidth="46" strokeLinecap="round" strokeLinejoin="round" /><path d={`M230 68V159M228 185 ${x} ${y}M238 185 ${x + 8} ${y}`} fill="none" stroke="#fff1d1" strokeWidth="9" strokeLinecap="round" /><circle cx="230" cy="173" r="14" fill="#ffc56d" stroke="#fff1d1" strokeWidth="3" /><text x="35" y="309" fill="#fff1d1" fontSize="16">Бутна коска + потколеница</text></g>;
  }
  return <g><path d={`M217 65 230 212 ${model.x} ${model.y}`} stroke="#add2bd" fill="none" strokeWidth="49" strokeLinecap="round" strokeLinejoin="round" /><path d={`M217 65 230 205M${model.x} ${model.y} 231 220m8-2 ${model.x - 230} ${model.y - 220}`} fill="none" stroke="#fff1d1" strokeWidth="9" strokeLinecap="round" /><circle cx="230" cy="212" r="13" fill="#ffc56d" stroke="#fff1d1" strokeWidth="3" />
    {muscles && <><ellipse cx="207" cy="140" rx={model.bicepsWidth} ry={model.bicepsLength / 2} transform="rotate(-5 207 140)" fill="#f68b78" stroke="#ffc1a1" strokeWidth="2" /><ellipse cx="249" cy="138" rx={model.tricepsWidth} ry={model.tricepsLength / 2} transform="rotate(-5 249 138)" fill="#90c4ec" stroke="#c3e4ef" strokeWidth="2" /><path d="M201 97 218 69m-10 114 22 26m19-121-28-19m24 120-7 19" fill="none" stroke="#fff1d1" strokeWidth="3" /><text x="45" y="109" fill="#ffc1a1" fontSize="17" fontWeight="800">БИЦЕПС</text><text x="45" y="133" fill="#f8f1dd" fontSize="14">{value > 50 ? "пократок" : "подолг"}</text><path d="M138 116 186 132" stroke="#ffc1a1" /><text x="310" y="82" fill="#bce2fa" fontSize="17" fontWeight="800">ТРИЦЕПС</text><text x="310" y="106" fill="#f8f1dd" fontSize="14">{value > 50 ? "подолг" : "пократок"}</text><path d="M311 111 271 134" stroke="#bce2fa" /></>}
    {!muscles && <><text x="36" y="49" fill="#ffc56d" fontSize="20" fontWeight="800">{knee ? "КОЛЕНО" : hip ? "КОЛК" : "ЛАКТ"}</text><text x="36" y="77" fill="#c3dacf" fontSize="14">{hip ? "движење во повеќе насоки" : "свиткување ↔ исправување"}</text><path d="M174 225q-10 36 33 44" fill="none" stroke="#ffc56d" strokeWidth="3" strokeDasharray="4 5" /><path d="m201 260 9 10-14 1" fill="none" stroke="#ffc56d" strokeWidth="3" />{hip && <ellipse cx="217" cy="65" rx="29" ry="19" fill="none" stroke="#ffc56d" strokeWidth="6" />}</>}
  </g>;
}

export function BodyScene({ topic, choice = "", second = "", value = 0, step = 0, playing = true, onSelect, children }: { topic: BodyTopicId; choice?: string; second?: string; value?: number; step?: number; playing?: boolean; onSelect?: (id: string) => void; children?: ReactNode }) {
  const id = useId().replace(/:/g, "");
  let art: ReactNode, label = "";
  if (topic === "xray") {
    label = `Рендгенска лента: ${value}%. Коските се под кожата.`;
    art = <><defs><clipPath id={`${id}-reveal`}><rect width={value * 4.8} height="320" /></clipPath></defs><Silhouette /><g clipPath={`url(#${id}-reveal)`}><rect width="480" height="320" fill="#163f45" /><Skeleton /><text x="30" y="42" fill="#b9d9ce" fontSize="12">РЕНДГЕНСКИ МОДЕЛ</text></g><path d={`M${value * 4.8} 0V320`} stroke="#a2f0d1" strokeWidth="3" /><text x="30" y="282" fill="#fff1d1" fontSize="14">Потпора · облик · заштита</text></>;
  } else if (topic === "bones") {
    const part = boneParts.find(item => item.id === choice) || boneParts[0]; label = `${part.name}. ${part.text}`;
    const positions: Record<string, [number, number]> = { skull: [240, 39], ribs: [243, 112], spine: [240, 150], arm: [289, 120], hand: [311, 202], thigh: [217, 211], shin: [217, 264], foot: [265, 307] };
    art = <><Skeleton selected={choice} />{boneParts.map((part, i) => { const left = i % 2 === 0, y = Math.floor(i / 2) * 78 + 3, [x2, y2] = positions[part.id]; return <Callout key={part.id} x={left ? 9 : 333} y={y} label={part.name} selected={part.id === choice} onClick={onSelect ? () => onSelect(part.id) : undefined} line={`M${left ? 147 : 333} ${y + 36} ${x2} ${y2}`} />; })}</>;
  } else if (topic === "organs") {
    const organ = organs.find(item => item.id === choice) || organs[0]; label = `${organ.name}. ${organ.text}`;
    art = <><OrganBody selected={choice} />{organs.map((part, i) => { const left = i % 2 === 0, y = left ? Math.floor(i / 2) * 104 + 3 : Math.floor(i / 2) * 140 + 44; return <Callout key={part.id} x={left ? 9 : 333} y={y} label={part.name} selected={part.id === choice} onClick={onSelect ? () => onSelect(part.id) : undefined} line={`M${left ? 147 : 333} ${y + 36} 240 ${[42, 112, 133, 174, 193][i]}`} />; })}</>;
  } else if (topic === "animals") {
    const animal = animals.find(item => item.id === choice) || animals[0]; label = `${animal.name}: ${animal.inside ? "има" : "нема"} внатрешен коскен скелет. ${animal.support}`;
    art = <><text x="72" y="165" fontSize="100" textAnchor="middle">{animal.emoji}</text><path d="M140 150h40m-10-9 10 9-10 9" fill="none" stroke="#ffc56d" strokeWidth="3" /><g transform="translate(160 34) scale(.72)">{animal.inside ? <AnimalSkeleton kind={animal.id} /> : <><rect x="45" y="65" width="360" height="170" rx="75" fill="#477b6e" stroke="#92c7ae" strokeDasharray="5 7" /><text x="225" y="172" fontSize="90" textAnchor="middle">{animal.emoji}</text></>}</g><text x="240" y="270" textAnchor="middle" fill="#ffc56d" fontSize="18" fontWeight="800">{animal.inside ? "СО ВНАТРЕШЕН СКЕЛЕТ" : "БЕЗ ВНАТРЕШЕН КОСКЕН СКЕЛЕТ"}</text><text x="240" y="297" textAnchor="middle" fill="#c3dacf" fontSize="14">{animal.name} · {animal.move}</text></>;
  } else if (topic === "movement") {
    const movement = bodyMovement(choice);
    label = `${movement.name}: ${movement.habitat}. Чекор ${step}.`;
    art = <MovementScene key={movement.id} kind={movement.id} step={step} playing={playing} />;
  } else if (topic === "layers") {
    const action = second === "smile" ? "Смеење" : bodyMovement(second).name;
    label = `${choice === "skin" ? "Кожа" : choice === "muscle" ? "Мускули" : "Скелет"}. ${action}: коските и мускулите работат заедно.`;
    art = <><path d="M0 272Q100 255 240 272T480 272V320H0Z" fill="#447960" /><path d="M20 64h86m-68 16h40m280-17h66" stroke="#6e9d8e" strokeWidth="4" strokeLinecap="round" />
      <g className={second === "jump" ? "be-jump" : "be-sway"} transform={`translate(0 ${step % 2 ? -8 : 0})`}>
        {choice === "bones" ? <Skeleton /> : <><Silhouette fill={choice === "muscle" ? "#d77f73" : "#d7ac8d"} />{choice === "muscle" && <g fill="none" stroke="#f7b29b" strokeWidth="4">{[-1, 1].map(side => <g key={side} transform={`translate(240 28) scale(${side} 1)`}><path d="M8 65q22 8 18 31M8 103v35m9 35 3 35m-3 21-1 29m30-190 10 30m4 24 9 25" /></g>)}</g>}<circle cx="232" cy="36" r="2" fill="#294741" /><circle cx="248" cy="36" r="2" fill="#294741" /><path d={second === "smile" ? "M233 48q7 9 14 0" : "M235 50h10"} fill="none" stroke="#294741" strokeWidth="2" /></>}
      </g>
      <text x="24" y="307" fill="#fff1d1" fontSize="15">Кожа → мускули → скелет</text></>;
  } else if (topic === "growth") {
    const stage = Math.min(2, Math.round(value)); label = `Раст: ${["бебе", "дете", "возрасен"][stage]}. Скелетот расте, некои коски се спојуваат.`;
    art = <>{[.45, .7, .94].map((scale, i) => <g key={i} opacity={i === stage ? 1 : .3}><Skeleton x={85 + i * 150} y={289 - 277 * scale} scale={scale} /><text x={85 + i * 150} y="315" textAnchor="middle" fill="#fff1d1" fontSize="16">{["Бебе", "Дете", "Возрасен"][i]}</text></g>)}<text x="20" y="27" fill="#ffc56d" fontSize="16">{["Околу 300 коски*", "Коските растат и се спојуваат", "206 коски"][stage]}</text></>;
  } else if (topic === "joints" || topic === "muscles") {
    label = `${topic === "joints" ? ({ elbow: "Лакт", knee: "Колено", hip: "Колк" }[choice] || "Лакт") : "Бицепс и трицепс"}: ${value}% свиткување. ${value > 50 ? "Бицепсот е пократок, трицепсот е подолг." : "Бицепсот е подолг, трицепсот е пократок."}`;
    art = <Arm value={value} joint={choice} muscles={topic === "muscles"} />;
  } else if (topic === "compare") {
    label = `Човек и ${choice === "dolphin" ? "делфин" : choice === "bird" ? "птица" : "мачка"}: истакнат дел ${second}.`;
    art = <><Skeleton x={76} y={60} scale={.74} selected={second} /><g transform="translate(128 51) scale(.85)"><AnimalSkeleton kind={choice} selected={second} /></g><text x="76" y="25" textAnchor="middle" fill="#c3dacf" fontSize="15">ЧОВЕК</text><text x="312" y="25" textAnchor="middle" fill="#ffc56d" fontSize="15">{choice === "dolphin" ? "ДЕЛФИН" : choice === "bird" ? "ПТИЦА" : "МАЧКА"}</text><text x="240" y="309" textAnchor="middle" fill="#fff1d1" fontSize="16">Слична основа, различен облик.</text></>;
  } else if (topic === "measure") {
    label = `Мерење: ${choice}. Должина ${value} cm. Почетокот е на 0.`;
    const width = value * 7.4;
    art = <><text x="25" y="35" fill="#ffc56d" fontSize="16">ПРИМЕР · НЕ Е ВО ВИСТИНСКА ГОЛЕМИНА</text><path d={`M40 130H${40 + width}`} stroke="#add2bd" strokeWidth={choice === "palm" ? 45 : 36} strokeLinecap="round" /><path d={`M40 130H${40 + width}`} stroke="#fff1d1" strokeWidth="9" strokeLinecap="round" /><circle cx="40" cy="130" r="13" fill="#fff1d1" /><circle cx={40 + width} cy="130" r="13" fill="#fff1d1" /><rect x="40" y="178" width="370" height="58" rx="5" fill="#ffd17b" />{Array.from({ length: 51 }, (_, i) => <g key={i}><path d={`M${40 + i * 7.4} 178v${i % 5 ? 10 : 22}`} stroke="#715c33" strokeWidth="1.3" />{i % 5 === 0 && <text x={40 + i * 7.4} y="222" textAnchor="middle" fontSize="12" fill="#4b492d">{i}</text>}</g>)}<path d={`M${40 + width} 149v91M40 149v91`} stroke="#fff1d1" strokeWidth="2" strokeDasharray="4 4" /><text x={40 + width} y="265" textAnchor="middle" fill="#ffc56d" fontSize="24" fontWeight="800">{value} cm</text></>;
  } else if (topic === "heart") {
    label = `Срце: ${step % 2 ? "стегање — крвта се движи" : "опуштање — полнење"}. ${step} чекори.`;
    art = <><path d="M231 130C60 44 42 244 230 258C413 266 427 41 263 130" stroke="#91bdda" strokeWidth="17" fill="none" /><path d="M231 130C60 44 42 244 230 258" stroke="#ec8d82" strokeWidth="11" fill="none" strokeDasharray="6 11" /><g className="be-beat" transform={`translate(240 148) scale(${step % 2 ? 1.9 : 2.2})`}><Heart x={0} y={0} /></g>{[0, 1, 2, 3, 4, 5].map(i => { const angle = (i * 60 + step * 35) * Math.PI / 180; return <circle key={i} cx={240 + Math.cos(angle) * 153} cy={159 + Math.sin(angle) * 99} r="7" fill="#ffdb91" />; })}<text x="240" y="34" textAnchor="middle" fill="#fff1d1" fontSize="17">Приближно колку твојата тупаница ✊</text><text x="240" y="304" textAnchor="middle" fill="#ffc56d" fontSize="18">{step % 2 ? "СТЕГАЊЕ → КРВТА ПРОДОЛЖУВА" : "ОПУШТАЊЕ → ПОВТОРНО ПОЛНЕЊЕ"}</text></>;
  } else if (topic === "lungs") {
    label = `Бели дробови: ${value}% вдишување. ${value > 50 ? "Повеќе воздух, пошироки бели дробови." : "Помалку воздух, помал волумен."}`;
    art = <><Lungs x={240} y={165} scale={2 + value / 100} /><path d={`M110 ${268 + value * .12}Q240 ${248 + value * .3} 370 ${268 + value * .12}`} fill="none" stroke="#ffc56d" strokeWidth="6" /><text x="399" y="283" fill="#ffc56d" fontSize="12" textAnchor="middle">дијафрагма</text>{[0, 1, 2].map(i => <g key={i} transform={`translate(${214 + i * 26} ${26 + value * .35})`}><path d={value > 50 ? "M0-5V22m-6-6 6 7 6-7" : "M0 23V-4m-6 7 6-7 6 7"} stroke="#bce2fa" strokeWidth="3" fill="none" /></g>)}<text x="30" y="303" fill="#fff1d1" fontSize="16">{value > 50 ? "Воздух навнатре · дробовите се шират" : "Воздух нанадвор · дробовите се намалуваат"}</text></>;
  } else if (topic === "brain") {
    label = `Мозок: ${choice === "speak" ? "говор" : choice === "move" ? "движење" : "мислење и помнење"}. Испратени пораки: ${step}.`;
    const target = choice === "speak" ? [365, 172] : choice === "move" ? [363, 246] : [365, 92];
    art = <><Brain x={164} y={158} scale={3.2} /><path d={`M255 158Q294 158 ${target[0] - 25} ${target[1]}`} stroke="#ffc56d" strokeWidth={step % 2 ? 7 : 3} fill="none" strokeDasharray="7 7" className="be-signal" /><text x={target[0]} y={target[1] + 10} fontSize="65" textAnchor="middle">{choice === "speak" ? "💬" : choice === "move" ? "🖐️" : "💡"}</text><text x="240" y="302" textAnchor="middle" fill="#fff1d1" fontSize="17">Черепот го штити мозокот.</text></>;
  } else if (topic === "stomach") {
    const stage = Math.round(value); label = `Варење, чекор ${stage + 1}: ${["залак во устата", "низ хранопроводот", "во желудникот", "мешање со сокови"][stage]}.`;
    art = <><Stomach x={252} y={166} scale={3} /><path d="M207 20v60" stroke="#fff1d1" strokeWidth="15" strokeLinecap="round" />{stage < 2 ? <text x="207" y={stage ? 72 : 32} textAnchor="middle" fontSize="30">🍎</text> : Array.from({ length: stage === 2 ? 4 : 12 }, (_, i) => <circle key={i} className="be-food" cx={226 + (i * 23 + step * 11) % 70} cy={161 + (i * 17) % 65} r={stage === 2 ? 7 : 4} fill="#e7746a" />)}<text x="240" y="302" textAnchor="middle" fill="#fff1d1" fontSize="16">Потоа варењето продолжува во цревата.</text></>;
  } else if (topic === "kidneys") {
    label = `Бубрези, чекор ${step % 3 + 1}: ${["крвта пристигнува", "издвојување отпадни материи и вишок вода", "урината оди до мочниот меур"][step % 3]}.`;
    art = <><Kidneys x={240} y={119} scale={2.4} /><path d="M60 55H175m130 0h115M60 173H175m130 0h115" stroke="#ec8d82" fill="none" strokeWidth="9" /><text x="20" y="27" fill="#fff1d1" fontSize="14">● крвни клетки</text><text x="251" y="27" fill="#ffc56d" fontSize="14">◆ отпад + вишок вода</text>{[0, 1, 2, 3].map(i => <circle key={i} cx={65 + i * 32 + step % 2 * 6} cy={step % 3 === 0 ? 55 : 173} r="6" fill="#f58b79" />)}{step % 3 > 0 && [-1, 1].map(side => <path key={side} d="m-5 0 5-6 5 6-5 6Z" transform={`translate(${240 + side * (step % 3 === 1 ? 42 : 14)} ${step % 3 === 1 ? 180 : 249})`} fill="#ffd37f" />)}<text x="240" y="305" textAnchor="middle" fill="#fff1d1" fontSize="15">Крвта продолжува · урината се собира во меурот</text></>;
  } else {
    label = "Истражувај го човечкото тело."; art = <OrganBody />;
  }
  return <svg className="be-scene" viewBox="0 0 480 320" role="img" aria-label={label} xmlns="http://www.w3.org/2000/svg"><defs><pattern id={`${id}-grid`} width="24" height="24" patternUnits="userSpaceOnUse"><path d="M24 0H0V24" fill="none" stroke="#f2e5bb" strokeOpacity=".055" /></pattern></defs><rect width="480" height="320" rx="18" fill="#204c4b" /><rect width="480" height="320" rx="18" fill={`url(#${id}-grid)`} />{art}{children}</svg>;
}
