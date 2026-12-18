import { useId, type ReactNode } from "react";
import {
  apparentDiameter, cometModel, eclipseModel, meteorStage, moonModel, planetOrbit, planets, spaceGlossary,
  type SpaceExperiment, type SpaceTopicId,
} from "@/data/spaceObservatory";

const ink = "#eef4ff", muted = "#a7b6d8", amber = "#ffd17d", violet = "#a693ee", blue = "#9bd7f6", navy = "#111b35";
const TAU = Math.PI * 2;
const clamp = (value: number, low = 0, high = 100) => Math.min(high, Math.max(low, Number.isFinite(value) ? value : low));
type Change = (patch: Partial<SpaceExperiment>) => void;

function Caption({ x = 240, y = 28, children, width = 380, color = ink, size = 20 }: { x?: number; y?: number; children: ReactNode; width?: number; color?: string; size?: number }) {
  return <g pointerEvents="none"><rect x={x - width / 2} y={y - 21} width={width} height="38" rx="19" fill="#1c294a" stroke={`${color}38`} /><text x={x} y={y + 5} textAnchor="middle" fill={color} fontSize={size} fontWeight="800">{children}</text></g>;
}

function Note({ x = 240, y = 281, children, color = muted, size = 17 }: { x?: number; y?: number; children: ReactNode; color?: string; size?: number }) {
  return <text pointerEvents="none" x={x} y={y} textAnchor="middle" fill={color} fontSize={size} fontWeight="650">{children}</text>;
}

function Starfield() {
  return <g aria-hidden="true">{Array.from({ length: 38 }, (_, i) => {
    const x = 12 + (i * 73 + 17) % 456, y = 8 + (i * 43 + i * i * 7) % 280;
    return i % 9 === 0 ? <path key={i} d={`M${x - 4} ${y}h8m-4-4v8`} stroke={i % 2 ? violet : blue} strokeWidth="1.3" opacity=".6" /> : <circle key={i} cx={x} cy={y} r={i % 5 === 0 ? 1.8 : 1} fill={i % 3 ? "#d4defa" : amber} opacity={.25 + i % 4 * .12} />;
  })}</g>;
}

function Frame({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  const uid = useId().replace(/:/g, "");
  return <svg className="so-scene" viewBox="0 0 480 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby={`${uid}-title ${uid}-desc`}><title id={`${uid}-title`}>{title}</title><desc id={`${uid}-desc`}>{description}</desc><defs><radialGradient id={`${uid}-sky`} cx="80%" cy="15%" r="95%"><stop stopColor="#31274f" /><stop offset=".58" stopColor="#18243f" /><stop offset="1" stopColor="#101a33" /></radialGradient></defs><rect width="480" height="300" rx="22" fill={`url(#${uid}-sky)`} /><Starfield />{children}</svg>;
}

function Hit({ name, active = false, onSelect, children, x, y, width = 76, height = 76, ring = true }: { name: string; active?: boolean; onSelect: () => void; children?: ReactNode; x: number; y: number; width?: number; height?: number; ring?: boolean }) {
  return <g className="so-svg-button" role="button" tabIndex={0} aria-label={`На моделот: ${name}`} aria-pressed={active} onClick={onSelect} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onSelect(); } }}><rect x={x} y={y} width={width} height={height} rx="18" fill={ring ? active ? "#a693ee17" : "#111b3520" : "transparent"} stroke={ring && active ? amber : "transparent"} strokeWidth="2.5" />{children}</g>;
}

function Arrow({ x, y, dx, dy, color = amber, width = 3, dashed = false }: { x: number; y: number; dx: number; dy: number; color?: string; width?: number; dashed?: boolean }) {
  const a = Math.atan2(dy, dx), endX = x + dx, endY = y + dy;
  return <g fill="none" stroke={color} strokeWidth={width} strokeLinecap="round" strokeLinejoin="round"><path d={`M${x} ${y}l${dx} ${dy}`} strokeDasharray={dashed ? "5 7" : undefined} /><path d={`M${endX - 10 * Math.cos(a - .5)} ${endY - 10 * Math.sin(a - .5)}L${endX} ${endY} ${endX - 10 * Math.cos(a + .5)} ${endY - 10 * Math.sin(a + .5)}`} /></g>;
}

function Sun({ x, y, r = 39, time = 0 }: { x: number; y: number; r?: number; time?: number }) {
  const uid = useId().replace(/:/g, "");
  return <g transform={`translate(${x} ${y})`}><defs><radialGradient id={`${uid}-sun`} cx="34%" cy="31%"><stop stopColor="#ffefb0" /><stop offset=".5" stopColor="#ffd27a" /><stop offset="1" stopColor="#e7964d" /></radialGradient></defs><circle r={r * 1.22} fill="#ffd17d" opacity=".08" /><circle r={r * 1.1} fill="#ffd17d" opacity=".1" />{Array.from({ length: 12 }, (_, i) => <path key={i} transform={`rotate(${i * 30})`} d={`M${r * 1.3} 0h${r * (.11 + Math.sin(time * .6 + i) * .025)}`} stroke={amber} strokeWidth={Math.max(1.5, r * .045)} strokeLinecap="round" opacity=".7" />)}<circle r={r} fill={`url(#${uid}-sun)`} stroke="#fff0b0" strokeWidth="1.5" /><path d={`M${-r * .54} ${-r * .38}q${r * .45}-${r * .42} ${r * .87}-${r * .14}m${-r * .94} ${r * .4}q${-r * .1} ${r * .22} 0 ${r * .36}`} fill="none" stroke="#fff4bf" strokeWidth={r * .09} strokeLinecap="round" opacity=".65" /><ellipse cx={r * .4} cy={r * .35} rx={r * .18} ry={r * .11} fill="#edaf5e" opacity=".8" /></g>;
}

export function PlanetGlyph({ id, x = 0, y = 0, r = 32, angle = 0 }: { id: string; x?: number; y?: number; r?: number; angle?: number }) {
  const uid = useId().replace(/:/g, ""), planet = planets.find(item => item.id === id) || planets[2];
  const color = planet?.color || blue;
  return <g transform={`translate(${x} ${y}) rotate(${angle})`} data-body={id}>
    <defs><clipPath id={`${uid}-disk`}><circle r={r} /></clipPath><radialGradient id={`${uid}-shine`} cx="28%" cy="24%"><stop stopColor="#ffffff" stopOpacity=".23" /><stop offset=".6" stopColor="#ffffff" stopOpacity="0" /><stop offset="1" stopColor="#000b25" stopOpacity=".4" /></radialGradient></defs>
    {id === "saturn" && <ellipse rx={r * 1.72} ry={r * .48} transform="rotate(-23)" fill="none" stroke="#d8c6a2" strokeWidth={r * .3} opacity=".65" />}
    <circle r={r} fill={color} stroke="#d6e9fa" strokeOpacity=".45" strokeWidth="1.3" />
    <g clipPath={`url(#${uid}-disk)`}>
      {id === "earth" ? <g fill="#83bba4"><path d={`M${-r * .87} ${-r * .58}l${r * .32}-${r * .1} ${r * .24} ${r * .2}-.1 ${r * .26}-${r * .19} ${r * .12}-${r * .05} ${r * .31}-${r * .24} ${r * .1}-${r * .25}-${r * .27}Z`} /><path d={`M${r * .18} ${-r * .92}l${r * .3} ${r * .18}-.1 ${r * .25} ${r * .38} ${r * .14}-.1 ${r * .3}-${r * .31} ${r * .03}-${r * .06} ${r * .32}-${r * .2} ${r * .29}-${r * .2}-${r * .11}-${r * .08}-${r * .47}-${r * .19}-${r * .14}Z`} /><path d={`M${-r * .42} ${r * .26}l${r * .25} ${r * .02} ${r * .17} ${r * .22}-${r * .16} ${r * .34}-${r * .17} ${r * .21}-.1-${r * .42}Z`} /><path d={`M${-r * .34} ${-r * .96}q${r * .4}-${r * .18} ${r * .8} .03L0 ${-r * .77}Z`} fill="#d4e9dd" /></g> : null}
      {id === "mercury" && [[-.47,-.33,.21],[.27,-.55,.16],[.45,.26,.24],[-.25,.43,.15],[-.54,.03,.09],[.05,.02,.1]].map(([cx, cy, cr], i) => <g key={i}><circle cx={r * cx} cy={r * cy} r={r * cr} fill="#7b7478" fillOpacity=".55" stroke="#ddcebb" strokeWidth={r * .035} /><path d={`M${r * (cx - cr * .7)} ${r * cy}q0 ${-r * cr * .9} ${r * cr * .95} ${-r * cr * .75}`} fill="none" stroke="#766d78" strokeWidth={r * .05} /></g>)}
      {id === "mars" && <g><path d={`M${-r} ${-r * .2}q${r * .8}-${r * .54} ${r * 1.4} .03l${r * .14} ${r * .34}-${r * .39} ${r * .18}-${r * .27}-${r * .13}-${r * .39} ${r * .14}Z`} fill="#ae625c" /><path d={`M${-r * .42} ${r * .42}l${r * .36}-${r * .14} ${r * .46} ${r * .21}-${r * .2} ${r * .29}Z`} fill="#b86b62" /><path d={`M${-r * .5} ${-r * .91}q${r * .5}-${r * .27} ${r} 0l-${r * .22} ${r * .12}-${r * .54} .03Z`} fill="#ead7cf" /><ellipse cx={r * .27} cy={r * .13} rx={r * .13} ry={r * .1} fill="#9f605c" /></g>}
      {["venus", "jupiter", "saturn", "uranus", "neptune"].includes(id) && <g fill="none" strokeLinecap="round">{[-.7,-.34,.04,.43,.77].map((k, i) => <path key={k} d={`M${-r * 1.1} ${r * k}q${r * .55} ${r * (i % 2 ? -.25 : .18)} ${r * 1.15} 0t${r * 1.15} ${-r * .08}`} stroke={id === "jupiter" ? ["#c48e69", "#f4d6ac", "#b9856a", "#efd0a9", "#b58169"][i] : id === "saturn" ? i % 2 ? "#f0dfb5" : "#b99f7d" : id === "venus" ? i % 2 ? "#f5d7a1" : "#c69264" : id === "uranus" ? "#c2e1de" : i % 2 ? "#7aa4d8" : "#4770ac"} strokeWidth={r * (id === "uranus" ? .07 : .14)} opacity={id === "uranus" ? .5 : .8} />)}</g>}
      {id === "jupiter" && <g transform={`translate(${r * .35} ${r * .35}) rotate(-12)`}><ellipse rx={r * .28} ry={r * .15} fill="#b76e61" /><ellipse rx={r * .17} ry={r * .08} fill="#d59776" /></g>}
      {id === "neptune" && <ellipse cx={-r * .2} cy={r * .27} rx={r * .24} ry={r * .1} fill="#31558f" />}
      <circle r={r} fill={`url(#${uid}-shine)`} />
    </g>
    {id === "saturn" && <g transform="rotate(-23)" fill="none"><path d={`M${-r * 1.72} 0A${r * 1.72} ${r * .48} 0 0 0 ${r * 1.72} 0`} stroke="#dfcead" strokeWidth={r * .3} /><path d={`M${-r * 1.72} 0A${r * 1.72} ${r * .48} 0 0 0 ${r * 1.72} 0`} stroke="#a99c8d" strokeWidth={r * .045} /><path d={`M${-r * 1.58} 0A${r * 1.58} ${r * .43} 0 0 0 ${r * 1.58} 0`} stroke="#f1e5ce" strokeWidth={r * .025} /></g>}
  </g>;
}

function Moon({ x, y, r = 26, rotation = 0 }: { x: number; y: number; r?: number; rotation?: number }) {
  return <g transform={`translate(${x} ${y}) rotate(${rotation})`}><circle r={r} fill="#c5c9da" stroke="#eef4ff" strokeOpacity=".5" strokeWidth="1.3" /><path d={`M${-r * .64} ${-r * .58}q${r * .4}-${r * .49} ${r * .9} .03`} fill="none" stroke="#eef0f7" strokeWidth={r * .08} strokeLinecap="round" /><ellipse cx={r * .26} cy={r * .18} rx={r * .36} ry={r * .31} fill="#a6adc7" opacity=".5" />{[[-.38,-.18,.18],[.23,-.52,.12],[.46,.48,.14],[-.29,.52,.1],[-.62,.34,.08]].map(([cx, cy, cr], i) => <circle key={i} cx={cx * r} cy={cy * r} r={cr * r} fill="#909bb7" fillOpacity=".5" stroke="#e1e3ef" strokeWidth={r * .028} />)}</g>;
}

function Satellite({ x, y, scale = 1, angle = 0 }: { x: number; y: number; scale?: number; angle?: number }) {
  return <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`} stroke="#d5e4f5" strokeWidth="1.8" strokeLinejoin="round"><path d="M-45-18h30v36h-30Zm60 0h30v36H15Z" fill="#588ac7" /><path d="M-35-18v36m10-36v36m40-18h30m-90 0h30m40-18v36m10-36v36" stroke="#b4d5f1" strokeWidth="1" /><path d="M-15 0H15" strokeWidth="4" /><rect x="-13" y="-17" width="26" height="34" rx="6" fill="#cbd4dc" /><path d="M0-17v-14m-8 0h16M7 17l9 16" fill="none" /><path d="M5 27q13-16 24-2-10 14-24 2Z" fill="#f1e1bb" /><circle cy="-5" r="5" fill="#eebf79" /></g>;
}

function CometGlyph({ x, y, tailX = 1, tailY = -.3, length = 90, scale = 1 }: { x: number; y: number; tailX?: number; tailY?: number; length?: number; scale?: number }) {
  const angle = Math.atan2(tailY, tailX) * 180 / Math.PI;
  return <g transform={`translate(${x} ${y}) rotate(${angle}) scale(${scale})`}><path d={`M0 0Q${length * .43} -28 ${length} -17Q${length * .7} 0 ${length} 17Q${length * .43} 28 0 0Z`} fill="#a9cce4" opacity=".23" /><path d={`M0 0Q${length * .55} -11 ${length} 0Q${length * .6} 11 0 0Z`} fill="#a5daf0" opacity=".5" /><path d={`M0 0q${length * .45} 23 ${length * .83} 21`} fill="none" stroke="#cebce8" strokeWidth="8" strokeLinecap="round" opacity=".25" /><circle r="15" fill="#b7d6e3" opacity=".2" /><circle r="10" fill="#d4e9ed" opacity=".6" /><path d="m-7-3 5-5 8 3 2 7-7 5-8-5Z" fill="#cad9dd" stroke="#edf5f7" strokeWidth="1.3" /><path d="m-4-2 5-2 2 4" stroke="#819eaf" strokeWidth="1.5" fill="none" /></g>;
}

function Rock({ x, y, scale = 1, glowing = false }: { x: number; y: number; scale?: number; glowing?: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>{glowing && <circle r="19" fill="#ffd17d" opacity=".15" />}<path d="m-12-5 7-8 13 3 6 10-8 12-14-3Z" fill={glowing ? "#e8a064" : "#a2a6bc"} stroke={glowing ? "#ffe5a1" : "#e0dfec"} strokeWidth="1.5" /><path d="m-9-5 9 5 8-10M0 0l6 12" fill="none" stroke={glowing ? "#a36355" : "#6e7895"} strokeWidth="1.5" /></g>;
}

function illuminatedPath(r: number, value: number) {
  const angle = clamp(value) / 100 * TAU, cosine = Math.cos(angle), waxing = Math.sin(angle) >= 0;
  const limb: string[] = [], edge: string[] = [];
  for (let i = 0; i <= 36; i++) {
    const y = -r + i / 36 * r * 2, extent = Math.sqrt(Math.max(0, r * r - y * y));
    limb.push(`${waxing ? extent : -extent},${y}`);
    edge.unshift(`${waxing ? cosine * extent : -cosine * extent},${y}`);
  }
  return `M${limb.join("L")}L${edge.join("L")}Z`;
}

function MoonFace({ x, y, r, value }: { x: number; y: number; r: number; value: number }) {
  return <g transform={`translate(${x} ${y})`} data-illuminated={moonModel(value).illuminated}><circle r={r} fill="#313c59" stroke="#9caed0" strokeWidth="1.5" /><path d={illuminatedPath(r, value)} fill="#e0e3eb" /><g opacity=".18"><circle cx={-r * .31} cy={-r * .19} r={r * .16} fill="#5d6c8c" /><circle cx={r * .3} cy={r * .31} r={r * .24} fill="#5d6c8c" /><circle cx={r * .23} cy={-r * .5} r={r * .09} fill="#5d6c8c" /></g></g>;
}

function Universe({ state, onChange, time }: { state: SpaceExperiment; onChange: Change; time: number }) {
  const bodies = [{ id: "sun", name: "Сонце", kind: "ѕвезда", x: 28, y: 59 }, { id: "earth", name: "Земја", kind: "планета", x: 252, y: 59 }, { id: "moon", name: "Месечина", kind: "сателит", x: 28, y: 178 }, { id: "comet", name: "Комета", kind: "комета", x: 252, y: 178 }];
  return <><Caption width={350}>Голем простор, многу небесни тела</Caption>{bodies.map(({ id, name, kind, x, y }) => <Hit key={id} name={name} x={x} y={y} width={200} height={107} active={state.selection === id} onSelect={() => onChange({ selection: id })}>{id === "sun" ? <Sun x={x + 100} y={y + 40} r={27} time={time} /> : id === "earth" ? <PlanetGlyph id="earth" x={x + 100} y={y + 40} r={31} /> : id === "moon" ? <Moon x={x + 100} y={y + 40} r={28} /> : <CometGlyph x={x + 64} y={y + 40} tailX={1} tailY={-.1} length={86} />}<Note x={x + 100} y={y + 94} color={state.selection === id ? amber : ink} size={19}>{name === "Комета" ? name : `${name} · ${kind}`}</Note></Hit>)}</>;
}

function Starlight({ state, onChange, time }: { state: SpaceExperiment; onChange: Change; time: number }) {
  const moon = state.selection === "moon", target = moon ? { x: 394, y: 105, r: 24 } : { x: 286, y: 148, r: 38 };
  const outgoing = state.value >= 50, t = outgoing ? (state.value - 50) / 50 : state.value / 50;
  const rayX = outgoing ? target.x + target.r * .75 + (416 - target.x - target.r * .75) * t : 123 + (target.x - target.r - 123) * t;
  const rayY = outgoing ? target.y + target.r * .65 + (230 - target.y - target.r * .65) * t : 138 + (target.y - 138) * t;
  return <><Caption width={352}>Сонцето свети. Другите одбиваат.</Caption><path d={`M119 122 ${target.x - target.r} ${target.y - 13}v26L119 154Z`} fill={amber} opacity=".08" /><Arrow x={123} y={138} dx={target.x - target.r - 123} dy={target.y - 138} /><Arrow x={target.x + target.r * .75} y={target.y + target.r * .65} dx={416 - target.x - target.r * .75} dy={230 - target.y - target.r * .65} color={blue} /><Hit name="Сонце" x={20} y={70} width={123} height={145} active={state.selection === "sun"} onSelect={() => onChange({ selection: "sun" })}><Sun x={82} y={138} r={38} time={time} /><Note x={82} y={204} color={amber} size={20}>Сонце</Note></Hit><Hit name="Земја" x={236} y={95} width={102} height={125} active={state.selection === "earth"} onSelect={() => onChange({ selection: "earth" })}><PlanetGlyph id="earth" x={286} y={148} r={38} /><path d="M286 110a38 38 0 0 1 0 76Z" fill={navy} opacity=".7" /><Note x={286} y={210} color={blue} size={20}>Земја</Note></Hit><Hit name="Месечина" x={347} y={58} width={105} height={106} active={moon} onSelect={() => onChange({ selection: "moon" })}><Moon x={394} y={105} r={24} /><path d="M394 81a24 24 0 0 1 0 48Z" fill={navy} opacity=".75" /><Note x={399} y={153} color={ink} size={17}>Месечина</Note></Hit><g transform="translate(424 234) rotate(-25)" stroke="#d4dff5" strokeWidth="2"><path d="M-19-10h35v20h-35Z" fill={violet} /><path d="M-2 10v20m0-12-11 16m11-16 11 16" fill="none" /></g><circle cx={rayX} cy={rayY} r="5" fill={outgoing ? blue : amber} stroke={ink} strokeWidth="1.5" /><Note x={122} y={252} color={amber} size={18}>сопствена светлина</Note><Note x={284} y={284} color={blue} size={18}>одразена сончева светлина</Note></>;
}

function SunDistance({ state, onChange, time }: { state: SpaceExperiment; onChange: Change; time: number }) {
  const starX = 160 + state.value * 2.2, distance = 1 + state.value / 10, apparentR = 23 * apparentDiameter(distance);
  return <><Caption width={408} size={19}>Вистинската големина не се менува</Caption><path d="M84 126H428" stroke="#7e91bc" strokeWidth="2" strokeDasharray="4 8" /><path d={`M85 126 ${starX} 95 ${starX} 157Z`} fill={blue} opacity=".07" /><Hit name="Ѕвезда: оддалечи ја или приближи ја" x={starX - 43} y={62} width={86} height={121} ring={false} onSelect={() => onChange({ value: state.value < 50 ? 100 : 0 })}><Sun x={starX} y={126} r={29} time={time} /><Note x={starX} y={180} color={blue} size={18}>истата ѕвезда</Note></Hit><g transform="translate(66 135) rotate(-15)" fill="#9e9dd3" stroke="#d9d8f0" strokeWidth="2"><path d="M-30-12h55v24h-55Z" /><path d="M25-16h12v32H25Z" /><path d="M-4 12v23m0-13-17 24m17-24 17 24" fill="none" /></g><rect x="78" y="201" width="324" height="88" rx="17" fill="#1c294a" stroke="#6578a1" /><Note x={240} y={223} color={ink} size={17}>Привидна големина од исто место</Note><Sun x={169} y={253} r={23} /><g data-apparent-radius={apparentR} data-distance={distance}><Sun x={311} y={253} r={apparentR} /></g><path d="M240 233v44" stroke="#55658b" /><Note x={169} y={283} size={13}>одблиску</Note><Note x={311} y={283} size={13}>{distance.toFixed(1)} пати подалеку</Note></>;
}

function SolarSystem({ state, onChange }: { state: SpaceExperiment; onChange: Change }) {
  const selected = planets.find(item => item.id === state.selection) || planets[2], days = (state.value + state.step * 100) * 20;
  return <><Caption width={341}>Осум планети околу една ѕвезда</Caption><g transform="translate(240 153)">{planets.map((planet, i) => <ellipse key={planet.id} rx={35 + i * 26} ry={23 + i * 13} fill="none" stroke={selected.id === planet.id ? "#ceb98a" : "#526183"} strokeWidth={selected.id === planet.id ? 2 : 1} opacity={selected.id === planet.id ? .85 : .4} />)}<Sun x={0} y={0} r={20} />{planets.map((planet, i) => {
    const orbit = planetOrbit(planet.id, days), angle = orbit.angle + i * 2.4, unitX = Math.cos(angle), unitY = -Math.sin(angle), x = unitX * (35 + i * 26), y = unitY * (23 + i * 10), r = [7,9,10,8,16,13,11,10][i];
    return <g key={planet.id} data-orbit-body={planet.id} data-orbit-x={unitX} data-orbit-y={unitY} data-orbit-period={planet.periodDays}><Hit name={planet.name} x={x - 36} y={y - 36} width={72} height={72} ring={false} active={selected.id === planet.id} onSelect={() => onChange({ selection: planet.id })}>{selected.id === planet.id && <circle cx={x} cy={y} r={r + 7} fill="none" stroke={amber} strokeWidth="2.5" />}</Hit></g>;
  })}{planets.map((planet, i) => { const angle = planetOrbit(planet.id, days).angle + i * 2.4; return <g key={planet.id} aria-hidden="true" style={{ cursor: "pointer" }} onClick={event => { event.stopPropagation(); onChange({ selection: planet.id }); }}><PlanetGlyph id={planet.id} x={Math.cos(angle) * (35 + i * 26)} y={-Math.sin(angle) * (23 + i * 10)} r={[7,9,10,8,16,13,11,10][i]} /></g>; })}</g><Note x={240} y={280} color={amber} size={18}>{selected.name} · {selected.periodDays < 1000 ? `${selected.periodDays} дена` : `${Math.round(selected.periodDays / 365.25)} земни години`} за една обиколка</Note><Note x={240} y={298} size={12}>Растојанијата и големините се поедноставени.</Note></>;
}

function PlanetProfile({ state, onChange }: { state: SpaceExperiment; onChange: Change }) {
  const planet = planets.find(item => item.id === state.selection) || planets[2], inside = state.mode === "inside", kind = planet.kind;
  return <><Caption x={240} width={250} color={amber}>{planet.name}</Caption><Hit name={inside ? "Поглед на површината" : "Поглед во внатрешноста"} x={22} y={57} width={222} height={220} active={inside} ring={false} onSelect={() => onChange({ mode: inside ? "surface" : "inside" })}>{inside ? <g transform="translate(133 159)"><circle r="86" fill={planet.color} stroke="#e4e6f0" strokeWidth="2" /><path d="M0-86a86 86 0 0 1 0 172Z" fill={kind === "rocky" ? "#dc9b70" : kind === "gas" ? "#dfc3a3" : "#9cd1d5"} />{[64,40,19].map((r, i) => <path key={r} d={`M0-${r}a${r} ${r} 0 0 1 0 ${r * 2}Z`} fill={(kind === "rocky" ? ["#c88162", "#a56c5c", "#f0c987"] : kind === "gas" ? ["#c09c87", "#a78d8a", "#e3c39a"] : ["#71b2c5", "#788fb4", "#d3bc98"])[i]} />)}<path d="M0-86V86" stroke="#e5edf4" strokeOpacity=".7" strokeWidth="2" /><Note x={0} y={111} size={15}>поедноставен пресек</Note></g> : <PlanetGlyph id={planet.id} x={133} y={160} r={planet.id === "saturn" ? 62 : 86} />}</Hit><text x="267" y="94" fill={blue} fontSize="19" fontWeight="800">{kind === "rocky" ? "КАРПЕСТА" : kind === "gas" ? "ГАСОВИТ ЏИН" : "ЛЕДЕН ЏИН"}</text><path d="M266 110H445" stroke="#586a92" />{inside ? <><Note x={354} y={146} color={ink} size={19}>{kind === "rocky" ? "карпи + метал" : kind === "gas" ? "главно водород" : "гасови + врели"}</Note><Note x={354} y={173} color={ink} size={19}>{kind === "rocky" ? "цврста површина" : kind === "gas" ? "и хелиум" : "густи материи"}</Note><Note x={354} y={213} size={17}>{kind === "rocky" ? "Слоевите се различни." : "Без цврста надворешна"}</Note>{kind !== "rocky" && <Note x={354} y={236} size={17}>површина за одење.</Note>}</> : <><Note x={354} y={150} color={ink} size={20}>{planets.indexOf(planet) + 1}. од Сонцето</Note><Note x={354} y={183} color={muted} size={18}>{planet.diameterKm.toLocaleString("mk-MK")} km</Note><Note x={354} y={205} size={15}>приближен пречник</Note><Note x={354} y={246} color={amber} size={17}>Допри ја планетата</Note><Note x={354} y={268} color={amber} size={17}>за да ѕирнеш внатре.</Note></>}</>;
}

function PlanetSizes({ state, onChange }: { state: SpaceExperiment; onChange: Change }) {
  const left = planets.find(item => item.id === state.selection) || planets[2], right = planets.find(item => item.id === state.secondary) || planets[4];
  const max = Math.max(left.diameterKm, right.diameterKm), maxR = [left.id, right.id].includes("saturn") ? 58 : 78, radius = (n: number) => n / max * maxR, leftR = radius(left.diameterKm), rightR = radius(right.diameterKm);
  return <><Caption width={333}>Спореди ги вистинските пречници</Caption><path d="M27 237H453" stroke="#7685ad" strokeWidth="2" /><Hit name={`${left.name}: замени ги местата`} x={23} y={58} width={206} height={197} ring={false} onSelect={() => onChange({ selection: right.id, secondary: left.id })}><PlanetGlyph id={left.id} x={125} y={237 - leftR} r={leftR} /><path d={`M${125 - leftR} ${247}h${leftR * 2}`} stroke={blue} strokeWidth="3" /><Note x={125} y={278} color={blue} size={20}>{left.name}</Note></Hit><Hit name={`${right.name}: замени ги местата`} x={251} y={58} width={206} height={197} ring={false} onSelect={() => onChange({ selection: right.id, secondary: left.id })}><PlanetGlyph id={right.id} x={353} y={237 - rightR} r={rightR} /><path d={`M${353 - rightR} 247h${rightR * 2}`} stroke={amber} strokeWidth="3" /><Note x={353} y={278} color={amber} size={20}>{right.name}</Note></Hit><Note x={240} y={76} size={17}>{left.diameterKm === right.diameterKm ? "иста големина" : `${Math.max(left.diameterKm, right.diameterKm) / Math.min(left.diameterKm, right.diameterKm) >= 10 ? Math.round(max / Math.min(left.diameterKm, right.diameterKm)) : (max / Math.min(left.diameterKm, right.diameterKm)).toFixed(1)} пати поголем пречник`}</Note></>;
}

function PlanetOrder({ state, onChange }: { state: SpaceExperiment; onChange: Change }) {
  return <><Caption width={373}>Мојот редослед од Сонцето нанадвор</Caption><path d="M47 119H434v113H47" fill="none" stroke="#617499" strokeWidth="3" strokeDasharray="3 9" /><Sun x={22} y={118} r={15} />{planets.map((planet, i) => {
    const x = 77 + (i < 4 ? i % 4 : 3 - i % 4) * 105, y = i < 4 ? 114 : 226, placed = planets.find(item => item.id === state.order[i]), selected = state.selection === (placed?.id || planet.id);
    return <Hit key={i} name={placed ? `Место ${i + 1}: ${placed.name}` : `Место ${i + 1}: избери ${planet.name}`} x={x - 46} y={y - 55} width={93} height={101} active={selected} onSelect={() => onChange({ selection: placed?.id || planet.id })}><g data-order-slot={i + 1} data-order-body={placed?.id || "empty"}><circle cx={x} cy={y - 11} r="32" fill={placed ? "#a693ee14" : "#17243e"} stroke={placed ? violet : "#617499"} strokeWidth="2" strokeDasharray={placed ? undefined : "4 5"} />{placed ? <PlanetGlyph id={placed.id} x={x} y={y - 11} r={placed.id === "saturn" ? 19 : 24} /> : <text x={x} y={y - 3} textAnchor="middle" fill={muted} fontSize="25" fontWeight="800">{i + 1}</text>}{placed && <g><circle cx={x - 26} cy={y - 39} r="12" fill="#263454" stroke="#b2bbd6" /><text x={x - 26} y={y - 34} textAnchor="middle" fill={ink} fontSize="14" fontWeight="800">{i + 1}</text></g>}<Note x={x} y={y + 37} color={selected ? amber : ink} size={17}>{placed?.name || `Место ${i + 1}`}</Note></g></Hit>;
  })}<Note y={294} size={13}>Оддалеченоста се прикажува со редослед, не со мерка.</Note></>;
}

function Satellites({ state, onChange }: { state: SpaceExperiment; onChange: Change }) {
  const angle = state.value / 100 * TAU, natural = state.selection !== "artificial", moonX = 240 + Math.cos(angle) * 136, moonY = 143 - Math.sin(angle) * 60;
  return <><Caption width={377} size={natural ? 20 : 18}>{natural ? "Природен сателит: Месечината" : "Вештачки сателит: направен од луѓе"}</Caption><ellipse cx="240" cy="143" rx="136" ry="60" fill="none" stroke="#6f82aa" strokeWidth="2" strokeDasharray="4 7" /><PlanetGlyph id="earth" x={240} y={143} r={50} /><Hit name="Сателит: следна положба" x={moonX - 40} y={moonY - 40} width={80} height={80} ring={false} active onSelect={() => onChange({ value: (state.value + 20) % 100 })}>{natural ? <Moon x={moonX} y={moonY} r={22} /> : <Satellite x={moonX} y={moonY} scale={.66} angle={-state.value * 3.6} />}</Hit><Hit name="Природен" x={25} y={224} width={196} height={72} active={natural} onSelect={() => onChange({ selection: "natural", mode: "natural" })}><Moon x={53} y={260} r={15} /><Note x={139} y={267} color={natural ? amber : ink} size={18}>природен</Note></Hit><Hit name="Вештачки" x={259} y={224} width={196} height={72} active={!natural} onSelect={() => onChange({ selection: "artificial", mode: "artificial" })}><Satellite x={293} y={260} scale={.44} /><Note x={376} y={267} color={!natural ? amber : ink} size={18}>вештачки</Note></Hit><Arrow x={343} y={179} dx={18} dy={-17} color={blue} /></>;
}

function MoonMotion({ state, onChange }: { state: SpaceExperiment; onChange: Change }) {
  const model = moonModel(state.value), x = 246 + model.x * 128, y = 154 + model.y * 84, towardEarth = Math.atan2(154 - y, 246 - x), markX = x + Math.cos(towardEarth) * 15, markY = y + Math.sin(towardEarth) * 15;
  if (state.mode === "system") {
    const earthAngle = (state.value + state.step * 100) / 100 * TAU, earthX = 240 - Math.cos(earthAngle) * 145, earthY = 152 - Math.sin(earthAngle) * 78, moonAngle = earthAngle * 365.25 / 27.3, moonX = earthX - Math.cos(moonAngle) * 30, moonY = earthY - Math.sin(moonAngle) * 25;
    return <><Caption width={392}>Земјата и Месечината околу Сонцето</Caption><ellipse cx="240" cy="152" rx="145" ry="78" fill="none" stroke="#677ca6" strokeWidth="2" strokeDasharray="4 7" /><Sun x={240} y={152} r={29} /><g data-system-earth-x={earthX} data-system-earth-y={earthY} data-system-moon-x={moonX} data-system-moon-y={moonY}><ellipse cx={earthX} cy={earthY} rx="30" ry="25" fill="none" stroke="#b9b4db" strokeWidth="1.3" strokeDasharray="3 5" /><Hit name="Земја и Месечина: следна положба" x={earthX - 36} y={earthY - 36} width={72} height={72} ring={false} onSelect={() => onChange({ value: (state.value + 12.5) % 100 })}><PlanetGlyph id="earth" x={earthX} y={earthY} r={20} /><Moon x={moonX} y={moonY} r={8} rotation={Math.atan2(earthY - moonY, earthX - moonX) * 180 / Math.PI} /></Hit></g><Arrow x={365} y={191} dx={-24} dy={24} color={blue} /><Note y={267} color={ink} size={18}>Месечината ја следи Земјата на пат околу Сонцето.</Note><Note y={290} size={15}>Една земјина година · растојанијата се скратени.</Note></>;
  }
  return <><Caption width={395}>Се врти и се движи околу Земјата</Caption><ellipse cx="246" cy="154" rx="128" ry="84" fill="none" stroke="#677ca6" strokeWidth="2" strokeDasharray="4 7" /><PlanetGlyph id="earth" x={246} y={154} r={48} /><path d={`M246 154 ${x} ${y}`} fill="none" stroke={amber} strokeDasharray="4 5" opacity=".45" /><Hit name="Месечина: следна положба" x={x - 38} y={y - 38} width={76} height={76} ring={false} onSelect={() => onChange({ value: (state.value + 12.5) % 100 })}><g data-moon-facing-angle={towardEarth} data-moon-marker-x={markX - x} data-moon-marker-y={markY - y}><Moon x={x} y={y} r={27} rotation={towardEarth * 180 / Math.PI} /><circle cx={markX} cy={markY} r="5" fill={amber} stroke={navy} strokeWidth="1.5" /></g></Hit><g><circle cx="61" cy="256" r="5" fill={amber} /><Note x={257} y={263} color={ink} size={18}>Истата страна е свртена кон Земјата.</Note></g><Note y={288} size={15}>Околу 27,3 дена за една обиколка и едно вртење.</Note><Arrow x={365} y={194} dx={-28} dy={24} color={blue} /></>;
}

function MoonPhases({ state, onChange }: { state: SpaceExperiment; onChange: Change }) {
  const model = moonModel(state.value), x = 197 + model.x * 78, y = 153 + model.y * 78;
  return <><Caption width={366}>{model.phaseName}</Caption><path d="M36 85H272M36 150H272M36 215H272" stroke={amber} strokeWidth="2" strokeDasharray="8 9" opacity=".3" /><Sun x={19} y={151} r={22} /><circle cx="197" cy="153" r="78" fill="none" stroke="#6f82aa" strokeWidth="1.5" /><PlanetGlyph id="earth" x={197} y={153} r={24} /><path d="M197 129a24 24 0 0 1 0 48Z" fill={navy} opacity=".75" /><Hit name="Месечина: следна мена" x={x - 36} y={y - 36} width={72} height={72} ring={false} onSelect={() => onChange({ value: (state.value + 12.5) % 100 })}><Moon x={x} y={y} r={15} /><path d={`M${x} ${y - 15}a15 15 0 0 1 0 30Z`} fill={navy} opacity=".85" /></Hit><rect x="306" y="71" width="155" height="193" rx="22" fill="#17243f" stroke="#526c98" /><Note x={383} y={99} color={blue} size={17}>Поглед од Земјата</Note><MoonFace x={383} y={165} r={54} value={state.value} /><Note x={383} y={244} color={ink} size={18}>{Math.round(model.illuminated * 100)}% осветлен дел</Note><Note x={157} y={263} size={15}>поглед одозгора</Note><Note y={289} color={amber} size={17}>Сончевата светлина создава различни мени.</Note></>;
}

function MoonSurface({ state, onChange, time }: { state: SpaceExperiment; onChange: Change; time: number }) {
  const selected = state.selection, value = state.value / 100, night = selected === "night";
  return <><Caption width={335}>{selected === "crater" ? "Кратери на површината" : night ? "Месечева ноќ: многу ладно" : "Месечев ден: многу жешко"}</Caption><Moon x={240} y={157} r={100} /><path d="M240 57a100 100 0 0 1 0 200Z" fill={navy} opacity=".75" /><Hit name="Месечев ден" x={139} y={62} width={99} height={72} active={selected === "day"} ring={false} onSelect={() => onChange({ selection: "day" })}><path d="M167 121h39m-30-16 19 32m-19 0 19-32" stroke={amber} strokeWidth="2.5" strokeLinecap="round" opacity={selected === "day" ? .8 + Math.sin(time) * .12 : .4} /></Hit><Hit name="Месечева ноќ" x={242} y={66} width={101} height={177} active={night} ring={false} onSelect={() => onChange({ selection: "night" })}><path d="M281 109v35m-15-25 30 16m-30 0 30-16" stroke={blue} strokeWidth="2.5" opacity={night ? .9 : .35} /></Hit><Hit name="Кратер" x={141} y={126} width={80} height={80} active={selected === "crater"} ring={false} onSelect={() => onChange({ selection: "crater" })}><ellipse cx="183" cy="165" rx="27" ry="19" fill="#7f8da8" stroke={selected === "crater" ? amber : "#d5dbe8"} strokeWidth={selected === "crater" ? 4 : 2} /><path d="M161 167q20-17 44-3" stroke="#5b6e90" strokeWidth="4" fill="none" /></Hit><g transform="translate(409 104)"><rect x="-10" y="0" width="20" height="97" rx="10" fill="#1a2b49" stroke="#9eabc8" strokeWidth="2" /><circle cy="97" r="16" fill={night ? blue : amber} /><path d={`M0 98V${night ? 75 - value * 12 : 48 - value * 39}`} stroke={night ? blue : amber} strokeWidth="9" strokeLinecap="round" /><Note x={0} y={137} color={night ? blue : amber} size={17}>{night ? "ладно" : "жешко"}</Note></g><path d="M34 155H111" stroke={amber} strokeWidth="3" /><Arrow x={66} y={126} dx={45} dy={0} /><Arrow x={66} y={184} dx={45} dy={0} /><Note y={283} color={ink} size={18}>{selected === "crater" ? "Допри кратер, осветлена или темна страна." : "Страната осветлена од Сонцето има ден."}</Note></>;
}

function LunarEclipse({ state, onChange }: { state: SpaceExperiment; onChange: Change }) {
  const { y, coverage, shadowTop, shadowBottom, moonRadius } = eclipseModel(state.value), uid = useId().replace(/:/g, "");
  return <><defs><clipPath id={`${uid}-moon-shadow`}><circle cx="387" cy={y} r={moonRadius} /></clipPath></defs><Caption width={391}>Земјата меѓу Сонцето и Месечината</Caption><path d="M85 109 273 117 480 118V190L273 191 85 199Z" fill="#c3d1ed" opacity=".07" /><path d={`M263 117 277 ${shadowTop}H480V${shadowBottom}H277L263 191Z`} fill="#080e22" opacity=".8" /><path d="M92 101 240 117m-148 90 148-16" stroke={amber} strokeWidth="1.5" opacity=".3" /><Sun x={70} y={154} r={35} /><PlanetGlyph id="earth" x={239} y={154} r={38} /><path d="M239 116a38 38 0 0 1 0 76Z" fill={navy} opacity=".75" /><path d="M387 66V243" stroke="#657da5" strokeDasharray="4 7" /><g data-eclipse-coverage={coverage} data-moon-y={y}><Hit name="Месечина: порамни ја со Земјата" x={350} y={y - 37} width={74} height={74} ring={false} active={coverage !== "none"} onSelect={() => onChange({ value: 50 })}><Moon x={387} y={y} r={moonRadius} /><g clipPath={`url(#${uid}-moon-shadow)`}><rect x="365" y={shadowTop} width="44" height={shadowBottom - shadowTop} fill="#75525e" opacity=".85" /><rect x="365" y={shadowTop} width="44" height={shadowBottom - shadowTop} fill="#11182d" opacity=".4" /></g></Hit></g><Note x={70} y={232} color={amber} size={19}>Сонце</Note><Note x={239} y={232} color={blue} size={19}>Земја</Note><Note x={240} y={278} color={coverage !== "none" ? amber : ink} size={17}>{coverage === "full" ? "Целата Месечина е во Земјината сенка." : coverage === "partial" ? "Дел од Месечината е во Земјината сенка." : "Месечината е надвор од сенката."}</Note><Note x={240} y={299} size={12}>Поедноставено порамнување; големините не се во размер.</Note></>;
}

function CometScene({ state, onChange }: { state: SpaceExperiment; onChange: Change }) {
  const model = cometModel(state.value), x = 166 + model.x * 100, y = 154 + model.y * 100, tailLength = 80 / (1 + model.distance * 1.2);
  return <><Caption width={361}>Кометата орбитира околу Сонцето</Caption><ellipse cx="231" cy="154" rx="100" ry={Math.sqrt(1 - .65 ** 2) * 100} fill="none" stroke="#6981ac" strokeWidth="2" strokeDasharray="5 7" /><Sun x={166} y={154} r={31} /><path d={`M166 154 ${x} ${y}`} stroke={amber} strokeWidth="1.5" strokeDasharray="3 8" opacity=".3" /><g data-comet-x={model.x} data-comet-y={model.y} data-comet-screen-x={x} data-comet-screen-y={y} data-sun-screen-x="166" data-sun-screen-y="154" data-tail-x={model.tailX} data-tail-y={model.tailY}><Hit name="Комета: следна положба" x={x - 36} y={y - 36} width={72} height={72} ring={false} onSelect={() => onChange({ value: (state.value + 10) % 100 })}><CometGlyph x={x} y={y} tailX={model.tailX} tailY={model.tailY} length={tailLength} /></Hit></g><Note y={281} color={blue} size={18}>Опашката е насочена подалеку од Сонцето.</Note></>;
}

function MeteorScene({ state, onChange }: { state: SpaceExperiment; onChange: Change }) {
  const clip = `${useId().replace(/:/g, "")}-meteor-air`;
  const stage = meteorStage(state.value), progress = state.value / 100, shower = state.mode === "shower";
  const surfaceAt = (x: number) => { const t = (x + 10) / 500; return 295 - 360 * t * (1 - t); };
  const flight = clamp((state.value - 35) / 45, 0, 1), approach = clamp(state.value / 35, 0, 1);
  const x = stage === "space" ? 75 + approach * 155 : 230 + flight * 70;
  const surfaceY = surfaceAt(x), airTopY = surfaceY - 40, scale = stage === "space" ? .86 : .86 - flight * .51;
  const y = stage === "space" ? 66 + approach * (surfaceAt(230) - 40 - 66) : airTopY + flight * (40 - 12 * .35);
  const airPath = "M-10 255Q240 75 490 255L490 295Q240 115-10 295Z";
  return <>
    <Caption width={390}>{stage === "space" ? "Во вселената: мало камено тело" : stage === "atmosphere" ? "Во воздухот: метеорски блесок" : "До површината: метеорит"}</Caption>
    <defs><clipPath id={clip}><path d={airPath} /></clipPath></defs>
    <path d={airPath} fill="#8bc9e0" opacity=".16" />
    <path d="M-10 295Q240 115 490 295" fill="#334c62" stroke="#9bd7f6" strokeWidth="3" />
    <path d="M0 279q130-105 269-33l66-3q64 15 145 50v7H0Z" fill="#28414f" />
    <Note x={400} y={193} color={blue} size={17}>воздух</Note><Note x={396} y={275} color="#b3cfbb" size={17}>Земја</Note>
    {shower && <g clipPath={`url(#${clip})`}>{[0, 1, 2].map(i => {
      const offset = (progress * 1.7 + i * .23) % 1, sx = 170 + i * 65 + offset * 20, sy = surfaceAt(sx) - 32 + offset * 18;
      return <g key={i} opacity={offset > .2 && offset < .9 ? .8 : .2}><path d={`M${sx - 30} ${sy - 18}l30 18`} stroke={amber} strokeWidth="3" strokeLinecap="round" /><Rock x={sx} y={sy} scale={.32} glowing /></g>;
    })}</g>}
    <g data-meteor-stage={stage} data-meteor-x={x} data-meteor-y={y} data-meteor-scale={scale} data-meteor-surface-y={surfaceY} data-meteor-air-top-y={airTopY}>
      <Rock x={x} y={y} scale={scale} />
      {stage === "atmosphere" && <g clipPath={`url(#${clip})`}><path d={`M${x - 54} ${y - 19}L${x} ${y}`} stroke={amber} strokeWidth="15" opacity=".16" strokeLinecap="round" fill="none" /><path d={`M${x - 42} ${y - 15}L${x} ${y}`} stroke="#ffd17d" strokeWidth="5" strokeLinecap="round" /><Rock x={x} y={y} glowing scale={scale} /></g>}
    </g>
    <Hit name="Патување на мало небесно тело: следен дел" x={16} y={49} width={320} height={197} ring={false} onSelect={() => onChange({ value: (state.value + 20) > 100 ? 0 : state.value + 20 })} />
    <Note x={196} y={284} color={amber} size={17}>Ова не е ѕвезда што паѓа.</Note>
  </>;
}

function SpaceStory({ state, onChange }: { state: SpaceExperiment; onChange: Change }) {
  const step = Math.min(2, state.step), destinations = [{ id: "earth", name: "Земја" }, { id: "moon", name: "Месечина" }, { id: "comet", name: "Комета" }];
  return <><Caption width={334}>{step === 0 ? "Од каде тргнува мојата приказна?" : step === 1 ? "Што забележувам по пат?" : "Го раскажувам вселенското патување"}</Caption><path d="M53 151q100-133 190 0t186 0" fill="none" stroke="#907cbe" strokeWidth="3" strokeDasharray="5 9" />{destinations.map(({ id, name }, i) => { const x = 80 + i * 160; return <Hit key={id} name={name} x={x - 67} y={81} width={134} height={141} active={state.selection === id} onSelect={() => onChange({ selection: id })}>{id === "earth" ? <PlanetGlyph id="earth" x={x} y={137} r={37} /> : id === "moon" ? <Moon x={x} y={137} r={33} /> : <CometGlyph x={x - 30} y={137} length={70} tailX={1} tailY={-.35} />}<Note x={x} y={207} color={state.selection === id ? amber : ink} size={20}>{name}</Note></Hit>; })}<g transform={`translate(${72 + step * 160} 252) rotate(-28)`}><path d="M-21 0q18-21 43 0-25 20-43 0Z" fill="#dce5ee" stroke="#9eafd4" strokeWidth="2" /><path d="m-13-8-10-12 28 3m-17 25-10 12 28-3" fill={violet} /><circle cx="7" r="6" fill="#557fae" /><path d="m-23-6-16 6 16 6" fill={amber} /></g><Note x={333} y={279} color={blue} size={17}>почеток → пат → откритие</Note></>;
}

function WordIllustration({ word, value }: { word: string; value: number }) {
  const id = word.toLowerCase(), planet = planets.find(item => item.id === id || item.name.toLocaleLowerCase("mk-MK") === id);
  if (planet) return <PlanetGlyph id={planet.id} x={240} y={159} r={planet.id === "saturn" ? 62 : 83} />;
  if (id.includes("moon") || id.includes("месеч")) return <Moon x={240} y={160} r={80} />;
  if (id.includes("comet") || id.includes("комет")) return <><Sun x={69} y={167} r={30} /><CometGlyph x={258} y={159} tailX={1} tailY={-.2} length={130} scale={1.2} /></>;
  if (id.includes("meteor") || id.includes("метеор")) return <><path d="M77 255q163-130 326 0" fill="none" stroke={blue} strokeWidth="25" opacity=".2" /><path d="M174 91 285 202" stroke={amber} strokeWidth="15" strokeLinecap="round" opacity=".35" /><path d="M206 123 285 202" stroke={amber} strokeWidth="5" strokeLinecap="round" /><Rock x={285} y={202} scale={1.45} glowing /></>;
  if (id.includes("star") || id.includes("ѕвезд") || id.includes("sun") || id.includes("сонц")) return <Sun x={240} y={159} r={77} />;
  if (id.includes("satellite") || id.includes("сателит")) return <><PlanetGlyph id="earth" x={215} y={166} r={59} /><ellipse cx="240" cy="156" rx="128" ry="76" fill="none" stroke="#6f82aa" strokeWidth="2" strokeDasharray="5 7" /><Satellite x={240 + Math.cos(value / 100 * TAU) * 128} y={156 - Math.sin(value / 100 * TAU) * 76} scale={.8} /></>;
  return <><Sun x={91} y={112} r={29} /><PlanetGlyph id="earth" x={225} y={168} r={54} /><Moon x={306} y={97} r={22} /><PlanetGlyph id="saturn" x={365} y={219} r={30} /><CometGlyph x={100} y={232} length={72} tailX={1} tailY={-.3} /></>;
}

export function SpaceCover() {
  return <svg className="so-cover-art" viewBox="0 0 480 360" role="img" aria-label="Вселенска опсерваторија со планети, Месечина и телескоп." xmlns="http://www.w3.org/2000/svg"><rect width="480" height="360" rx="24" fill="#111b35" /><ellipse cx="336" cy="95" rx="181" ry="119" fill="#4c386f" opacity=".35" /><Starfield /><path d="M32 200q170-235 416-35" fill="none" stroke="#9b8dc0" strokeOpacity=".35" strokeWidth="2" strokeDasharray="5 9" /><Sun x={103} y={102} r={39} /><PlanetGlyph id="earth" x={247} y={151} r={56} /><Moon x={336} y={64} r={23} /><PlanetGlyph id="saturn" x={376} y={198} r={30} /><CometGlyph x={49} y={212} tailX={1} tailY={-.45} length={81} /><path d="M0 307q124-40 240-5t240-4v62H0Z" fill="#222b48" /><g transform="translate(159 276) rotate(-29)" stroke="#d9e3f3" strokeWidth="2" strokeLinejoin="round"><path d="M-42-20h99v40h-99Z" fill="#a495d8" /><path d="M57-27h18v54H57Z" fill="#d7c7ec" /><path d="M-52-12h10v24h-10Z" fill="#d7c7ec" /><path d="M-4 21v41m0-30-29 42m29-42 29 42" fill="none" strokeWidth="5" /><path d="M-22-10h51" stroke="#d5c7f1" strokeWidth="5" strokeLinecap="round" /></g><circle cx="380" cy="303" r="12" fill="#917db1" /><path d="M373 303h14m-7-7v14" stroke="#d5c7e8" strokeWidth="2" /></svg>;
}

export function SpaceScene({ topic, experiment: state, time, onChange }: { topic: SpaceTopicId; experiment: SpaceExperiment; time: number; onChange: Change }) {
  let art: ReactNode;
  let description = "Интерактивен модел на вселената. Допри означен објект или користи ги видливите контроли.";
  if (topic === "universe") { art = <Universe state={state} onChange={onChange} time={time} />; description = `Вселенски тела: ѕвезда, планета, сателит, комета и метеор. Избран е ${state.selection}.`; }
  else if (topic === "starlight") { art = <Starlight state={state} onChange={onChange} time={time} />; description = "Жолтите стрелки покажуваат светлина од Сонцето. Планетата и Месечината одбиваат сончева светлина; не произведуваат своја."; }
  else if (topic === "sun-distance") { art = <SunDistance state={state} onChange={onChange} time={time} />; description = `Две еднакви ѕвезди во модел. Подалечната изгледа помала. Оддалеченоста е ${state.value} од 100.`; }
  else if (topic === "solar-system") { art = <SolarSystem state={state} onChange={onChange} />; description = `Осум планети се движат по орбити околу Сонцето со различни брзини. Поминале ${Math.round((state.value + state.step * 100) * 20)} земни дена. Почетните положби се илустративни. Избрана планета: ${planets.find(p => p.id === state.selection)?.name}.`; }
  else if (topic === "planet-profiles") { art = <PlanetProfile state={state} onChange={onChange} />; description = `Планета ${planets.find(p => p.id === state.selection)?.name}; ${state.mode === "inside" ? "поедноставен пресек на составот" : "изглед однадвор"}. Допри ја планетата за промена на погледот.`; }
  else if (topic === "planet-sizes") { art = <PlanetSizes state={state} onChange={onChange} />; description = `Планетите ${planets.find(p => p.id === state.selection)?.name} и ${planets.find(p => p.id === state.secondary)?.name} се прикажани со пречници во ист размер.`; }
  else if (topic === "planet-order") { art = <PlanetOrder state={state} onChange={onChange} />; description = `Редослед на осумте планети од Сонцето. Поставени се ${state.order.length} од осум планети. Секоја патека е означена со реден број.`; }
  else if (topic === "satellites") { art = <Satellites state={state} onChange={onChange} />; description = `${state.selection === "artificial" ? "Вештачки сателит направен од луѓе" : "Природниот сателит Месечина"} кружи околу Земјата.`; }
  else if (topic === "moon-motion") { art = <MoonMotion state={state} onChange={onChange} />; description = state.mode === "system" ? "Земјата и Месечината заедно кружат околу Сонцето. Месечината истовремено кружи и околу Земјата." : "Месечината истовремено се врти околу оската и орбитира околу Земјата. Жолта ознака останува на страната свртена кон Земјата."; }
  else if (topic === "moon-phases") { art = <MoonPhases state={state} onChange={onChange} />; const moon = moonModel(state.value); description = `${moon.phaseName}. Од Земјата гледаме ${Math.round(moon.illuminated * 100)} проценти од видливата Месечина осветлени од Сонцето. Мени не се Земјината сенка.`; }
  else if (topic === "moon-surface") { art = <MoonSurface state={state} onChange={onChange} time={time} />; description = `Површината на Месечината има кратери. Осветлената страна има многу жежок ден; темната многу ладна ноќ. Избрано: ${state.selection === "crater" ? "кратер" : state.selection === "day" ? "ден" : "ноќ"}.`; }
  else if (topic === "lunar-eclipse") { art = <LunarEclipse state={state} onChange={onChange} />; description = `Сонцето, Земјата и Месечината во модел на затемнување. ${eclipseModel(state.value).coverage === "full" ? "Целата Месечина е во Земјината сенка." : eclipseModel(state.value).coverage === "partial" ? "Дел од Месечината навлегува во Земјината сенка." : "Месечината е надвор од Земјината сенка."}`; }
  else if (topic === "comet") { art = <CometScene state={state} onChange={onChange} />; description = "Комета се движи по издолжена орбита околу Сонцето. Нејзината опашка секогаш покажува подалеку од Сонцето; не мора да е зад насоката на движење."; }
  else if (topic === "meteor") { art = <MeteorScene state={state} onChange={onChange} />; description = `Мало тело патува кон Земјата. ${meteorStage(state.value) === "space" ? "Во вселената сè уште нема светла трага." : meteorStage(state.value) === "atmosphere" ? "Во воздухот создава метеорски блесок." : "Мал преживеан дел стигнал до површината и се нарекува метеорит."} ${state.mode === "shower" ? "Се гледаат повеќе метеорски траги." : "Се следи едно тело."}`; }
  else if (topic === "space-story") { art = <SpaceStory state={state} onChange={onChange} />; description = `Моја вселенска приказна, дел ${state.step + 1} од три. Избрано место: ${state.selection}.`; }
  else { const entry = spaceGlossary.find(item => item.id === state.selection) || spaceGlossary[0]; art = <><Caption width={380}>{entry.word}</Caption><WordIllustration word={entry.id} value={state.value} /><Note y={283} color={blue} size={17}>Збор · слика · моја реченица</Note></>; description = `${entry.word}: ${entry.meaning}`; }
  return <Frame title="Вселенска опсерваторија" description={description}>{art}</Frame>;
}
