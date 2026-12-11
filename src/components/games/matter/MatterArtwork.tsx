import { useId } from "react";
import { Boxes, CircleDot, Droplet, FlaskConical, RefreshCw, Snowflake, Thermometer as ThermometerIcon, Waves, Wind } from "lucide-react";
import type { MatterIconName } from "@/data/matterLab";
import { particlePositions, type EvaporationFactor, type MatterState } from "@/data/matterModels";

export function MatterIcon({ name }: { name: MatterIconName }) {
  const Icon = { boxes: Boxes, particles: CircleDot, ice: Snowflake, vapor: Waves, thermometer: ThermometerIcon, chocolate: Boxes, wind: Wind, drop: Droplet, cycle: RefreshCw, jar: FlaskConical }[name];
  return <Icon aria-hidden="true" />;
}

export const stateLabels: Record<MatterState, string> = { solid: "Цврста", liquid: "Течна", gas: "Гасовита" };

export function MaterialSample({ kind }: { kind: string }) {
  const gas = kind === "air" || kind === "bubbles";
  return <svg className="matter-material-sample" viewBox="0 0 240 180" aria-hidden="true">
    <ellipse cx="120" cy="155" rx="75" ry="9" fill="hsl(225 28% 28% / .1)" />
    {kind === "stone" ? <path d="m55 122 24-66 52-17 48 42 7 48-64 19Z" fill="hsl(221 15% 63%)" stroke="hsl(225 21% 42%)" strokeWidth="3" /> : kind === "wood" ? <><path d="M68 51h105v91H68Z" fill="hsl(29 41% 58%)" stroke="hsl(28 36% 35%)" strokeWidth="3" /><ellipse cx="68" cy="97" rx="23" ry="45" fill="hsl(34 48% 71%)" stroke="hsl(28 36% 35%)" strokeWidth="3" /><ellipse cx="68" cy="97" rx="13" ry="28" fill="none" stroke="hsl(29 41% 48%)" strokeWidth="2" /><path d="M99 65h50m-47 30h61m-57 28h44" stroke="hsl(28 36% 42%)" strokeWidth="3" strokeLinecap="round" /></> : kind === "cotton" ? <path d="M58 123q-17-39 18-47-4-37 32-38 25-3 36 24 34-9 41 23 33 29 6 50-33 27-74 13-44 12-59-25" fill="white" stroke="hsl(220 25% 72%)" strokeWidth="3" /> : kind === "sand" ? <><path d="m49 146 64-80 77 80Z" fill="hsl(38 64% 73%)" stroke="hsl(34 46% 52%)" strokeWidth="2" />{Array.from({ length: 23 }, (_,i) => <circle key={i} cx={78+(i*23)%82} cy={111+(i*13)%29} r="2.5" fill="hsl(29 46% 49%)" />)}</> : gas ? kind === "air" ? <><ellipse cx="120" cy="73" rx="54" ry="62" fill="hsl(250 70% 81%)" stroke="hsl(250 45% 55%)" strokeWidth="3" /><path d="m120 135-7 12h14Zm0 13q-22 11-5 25" fill="none" stroke="hsl(250 45% 55%)" strokeWidth="3" /><path d="M87 48q10-19 24-19" stroke="white" strokeWidth="6" strokeLinecap="round" /></> : <><path d="M72 29 84 146h76l12-117" fill="hsl(195 70% 89% / .5)" stroke="hsl(220 31% 43%)" strokeWidth="3" />{[0,1,2,3,4].map(i => <circle key={i} cx={99+(i*17)%47} cy={51+i*18} r={7+i%2*3} fill="hsl(197 82% 79%)" stroke="hsl(196 65% 48%)" strokeWidth="2" />)}<circle cx="116" cy="69" r="17" fill="none" stroke="hsl(28 90% 58%)" strokeWidth="4" /></> : <><path d="M94 27h52v31l21 21v66q0 9-10 9H83q-10 0-10-9V79l21-21Z" fill="hsl(214 63% 95%)" stroke="hsl(220 31% 43%)" strokeWidth="3" /><path d="M77 97h86v47q0 6-7 6H84q-7 0-7-6Z" fill={kind === "milk" ? "hsl(47 51% 91%)" : "hsl(43 88% 67%)"} /><rect x="91" y="20" width="58" height="14" rx="4" fill="hsl(222 49% 60%)" /></>}
  </svg>;
}

export function ParticleVessel({ state, wide = false }: { state: MatterState; wide?: boolean }) {
  const id = useId();
  const width = wide ? 230 : 130;
  const left = 240 - width / 2;
  const depth = 8500 / width;
  return <svg className="matter-svg" viewBox="0 0 480 300" role="img" aria-label={`${stateLabels[state]} состојба во ${wide ? "широк" : "тесен"} сад: зголемен модел на честички`}>
    <defs><clipPath id={id}><rect x={left + 5} y="59" width={width - 10} height="183" rx="10" /></clipPath></defs>
    <ellipse cx="240" cy="263" rx={width / 2 + 23} ry="9" fill="hsl(225 28% 28% / .1)" />
    <g clipPath={`url(#${id})`}>
      {state === "liquid" && <rect x={left + 5} y={242 - depth} width={width - 10} height={depth} fill="hsl(197 88% 68% / .35)" />}
      {state === "solid" && <rect x="199" y="180" width="83" height="61" rx="6" fill="hsl(196 64% 82% / .5)" stroke="hsl(200 58% 66%)" strokeWidth="2" />}
      {particlePositions(state, width).map((point, i) => <g key={i} transform={`translate(${point.x} ${point.y})`}><circle className={`matter-particle is-${state}`} style={{ animationDelay: `${-i * .17}s` }} r="4.5" fill="hsl(223 75% 56%)" stroke="hsl(0 0% 100%)" strokeWidth="1" /></g>)}
    </g>
    <path d={`M${left} 55v179q0 14 14 14h${width - 28}q14 0 14-14V55`} fill="none" stroke="hsl(220 31% 43%)" strokeWidth="4" strokeLinecap="round" />
    {state === "gas" && <path d={`M${left - 5} 55h${width + 10}`} stroke="hsl(220 31% 43%)" strokeWidth="5" strokeLinecap="round" />}
    {[0,1,2,3].map(n => <path key={n} d={`M${left + width - 1} ${93 + n * 35}h-12`} stroke="hsl(220 31% 55%)" strokeWidth="2" />)}
    <text x="240" y="285" textAnchor="middle" fontSize="17" fontWeight="700" fill="hsl(225 29% 38%)">24 честички · иста количина</text>
  </svg>;
}

export function PhaseVessel({ liquid = 0, gas = false, boiling = false }: { liquid?: number; gas?: boolean; boiling?: boolean }) {
  const fraction = Math.min(1, Math.max(0, liquid));
  return <svg className="matter-svg" viewBox="0 0 480 300" role="img" aria-label={gas ? "Зголемен модел на невидлива водна пара" : boiling ? "Течна вода врие: меурчиња во водата и модел на водна пара над неа" : fraction === 0 ? "Мраз во сад" : fraction === 1 ? "Течна вода во сад" : "Мраз и течна вода заедно во садот"}>
    <ellipse cx="240" cy="266" rx="125" ry="10" fill="hsl(225 28% 28% / .1)" />
    {!gas && fraction > 0 && <path d={`M147 ${245 - fraction * 90}q45-9 90 0t96 0v${fraction * 90 - 2}H147Z`} fill="hsl(196 86% 65% / .6)" stroke="hsl(196 72% 46%)" strokeWidth="2" />}
    {!gas && fraction < 1 && <g transform={`translate(240 ${228 - fraction * 60}) scale(${1 - fraction * .7})`}>
      <path d="m-50-66 64-19 43 28-64 21Z" fill="hsl(189 81% 89%)" stroke="hsl(200 49% 56%)" strokeWidth="2" />
      <path d="M-50-66-7-36v64l-43-28Z" fill="hsl(197 71% 76%)" stroke="hsl(200 49% 56%)" strokeWidth="2" />
      <path d="m-7-36 64-21v62L-7 28Z" fill="hsl(193 70% 84%)" stroke="hsl(200 49% 56%)" strokeWidth="2" />
      <path d="m-37-54 17 10m30-19 20-7M7-23v23" stroke="white" strokeWidth="4" strokeLinecap="round" opacity=".8" />
    </g>}
    {gas && particlePositions("gas", 180).map((p, i) => <g key={i} transform={`translate(${p.x} ${p.y})`}><circle className="matter-particle is-gas" r="4.5" fill="hsl(223 75% 56%)" /></g>)}
    {boiling && [0,1,2,3,4].map(i => <circle key={i} className="matter-boiling-bubble" style={{ animationDelay: `${-i * .28}s` }} cx={176 + i * 31} cy={215 - (i % 2) * 25} r={5 + (i % 3)} fill="none" stroke="hsl(195 73% 39%)" strokeWidth="2" />)}
    {boiling && [0,1,2,3,4].map(i => <circle key={i} className="matter-vapor-dot is-active" style={{ animationDelay: `${-i * .24}s` }} cx={186 + i * 27} cy={110 - (i % 3) * 22} r="4.5" fill="hsl(223 75% 56%)" />)}
    <path d="M141 65v176q0 15 15 15h168q15 0 15-15V65m-207 0h18m180 0h18" fill="none" stroke="hsl(220 31% 43%)" strokeWidth="4" strokeLinecap="round" />
    {[0,1,2,3].map(n => <path key={n} d={`M339 ${100 + n * 35}h-17`} stroke="hsl(220 31% 55%)" strokeWidth="2" />)}
  </svg>;
}

export function Thermometer({ temperature }: { temperature: number }) {
  const y = 260 - (temperature + 10) / 120 * 215;
  return <svg className="matter-thermometer" viewBox="0 0 180 320" role="img" aria-label={`Термометар: ${temperature} Целзиусови степени`}>
    <path d="M68 259V40a17 17 0 0 1 34 0v219a30 30 0 1 1-34 0" fill="hsl(218 61% 96%)" stroke="hsl(225 30% 44%)" strokeWidth="3" />
    <rect x="79" y={y} width="12" height={279 - y} rx="6" fill={temperature <= 0 ? "hsl(201 82% 53%)" : "hsl(15 85% 62%)"} />
    <circle cx="85" cy="282" r="21" fill={temperature <= 0 ? "hsl(201 82% 53%)" : "hsl(15 85% 62%)"} />
    {Array.from({ length: 25 }, (_, i) => { const value = -10 + i * 5; const ty = 260 - i / 24 * 215; return <g key={i}><path d={`M109 ${ty}h${i % 2 ? 6 : 12}`} stroke="hsl(225 27% 43%)" strokeWidth="1.5" />{i % 4 === 2 && <text x="128" y={ty + 5} fontSize="15" fill="hsl(225 27% 32%)">{value}</text>}</g>; })}
    <text x="130" y="25" fontSize="19" fontWeight="800" fill="hsl(225 27% 32%)">°C</text>
  </svg>;
}

export function EvaporationScene({ condensation, cold, step }: { condensation: boolean; cold: boolean; step: number }) {
  return <svg className="matter-svg" viewBox="0 0 480 300" role="img" aria-label={condensation ? "Водна пара од воздухот создава капки на надворешната страна на студена чаша" : "Вода испарува од површината на садот"}>
    {condensation ? <>
      <path d="M184 73 195 244h97l12-171" fill="hsl(204 75% 92% / .55)" stroke="hsl(220 31% 43%)" strokeWidth="3" />
      <path d="m191 160 6 81h92l6-81Z" fill="hsl(196 81% 69% / .5)" />
      {cold && <><rect x="210" y="165" width="27" height="26" rx="4" transform="rotate(-12 210 165)" fill="hsl(190 74% 88%)" stroke="hsl(196 65% 65%)" /><rect x="249" y="177" width="28" height="27" rx="4" transform="rotate(17 249 177)" fill="hsl(190 74% 88%)" stroke="hsl(196 65% 65%)" /></>}
      {[0,1,2,3,4,5].map(i => <circle key={i} className="matter-air-dot" style={{ animationDelay: `${-i * .21}s` }} cx={i < 3 ? 111 + i * 17 : 343 + (i - 3) * 18} cy={104 + (i % 3) * 42} r="4.5" fill="hsl(223 75% 56%)" />)}
      {cold && step > 0 && [0,1,2,3,4,5].slice(0, step * 2).map(i => <path key={i} d={`M${i % 2 ? 301 : 183} ${111 + Math.floor(i / 2) * 36}q-10 15 0 16 10-1 0-16`} fill="hsl(196 85% 57%)" />)}
      <path d="m148 139 25 1m-8-6 8 6-8 6M340 176l-25 1m8-6-8 6 8 6" fill="none" stroke="hsl(223 65% 59%)" strokeWidth="2" />
      <text x="240" y="280" textAnchor="middle" fontSize="17" fontWeight="700" fill="hsl(225 29% 38%)">Капките доаѓаат од воздухот</text>
    </> : <>
      <path d="M112 208q128 15 256 0l-21 42H133Z" fill="hsl(218 57% 94%)" stroke="hsl(220 31% 43%)" strokeWidth="3" />
      <ellipse cx="240" cy={213 + step * 5} rx={111 - step * 3} ry={12 - step * 2} fill="hsl(196 86% 65% / .8)" />
      {Array.from({ length: 8 }, (_, i) => <circle key={i} className={`matter-vapor-dot${step ? " is-active" : ""}`} style={{ animationDelay: `${-i * .24}s` }} cx={158 + i * 24} cy={step ? 165 - (i % 3) * 35 : 192} r="4.5" fill="hsl(223 75% 56%)" opacity={step ? .75 : .2} />)}
      <text x="240" y="65" textAnchor="middle" fontSize="19" fontWeight="800" fill="hsl(225 29% 38%)">25 °C · без вриење</text>
      <text x="240" y="280" textAnchor="middle" fontSize="17" fill="hsl(225 29% 38%)">Водата испарува и на собна температура</text>
    </>}
  </svg>;
}

export function ChocolateBath({ temperature, melted }: { temperature: number; melted: number }) {
  return <svg className="matter-svg" viewBox="0 0 480 300" role="img" aria-label={`Чоколадо во одделен сад над водена бања на ${temperature} степени`}>
    <path d="M84 145v105q0 14 16 14h280q16 0 16-14V145" fill="hsl(213 64% 94%)" stroke="hsl(220 31% 43%)" strokeWidth="3" />
    <path d="M89 166q40-8 80 0t80 0 80 0 62 0v84q0 9-12 9H101q-12 0-12-9Z" fill="hsl(194 78% 70% / .55)" />
    <path d="M132 108q0 104 108 104t108-104" fill="hsl(42 22% 83%)" stroke="hsl(38 24% 43%)" strokeWidth="3" />
    <ellipse cx="240" cy="108" rx="108" ry="27" fill="hsl(42 29% 94%)" stroke="hsl(38 24% 43%)" strokeWidth="3" />
    {melted > 0 && <ellipse cx="240" cy="109" rx={61 + melted * 10} ry={16 + melted * 3} fill="hsl(22 44% 26%)" />}
    {Array.from({ length: Math.max(0, 6 - melted * 2) }, (_, i) => <g key={i} transform={`translate(${181 + (i % 3) * 40} ${91 + Math.floor(i / 3) * 22})`}><rect width="34" height={23 - melted * 4} rx={3 + melted * 2} fill="hsl(24 41% 34%)" stroke="hsl(22 43% 22%)" strokeWidth="2" /><path d="M6 6h21" stroke="hsl(27 36% 49%)" strokeWidth="3" strokeLinecap="round" /></g>)}
    {temperature >= 35 && <g className="matter-heat-waves" fill="none" stroke="hsl(17 85% 65%)" strokeWidth="3" strokeLinecap="round"><path d="M125 239q-12-14 0-28t0-28m230 56q-12-14 0-28t0-28" /></g>}
    <text x="240" y="51" textAnchor="middle" fontSize="18" fontWeight="800" fill="hsl(25 37% 28%)">Чоколадото е во свој сад</text>
    <text x="240" y="291" textAnchor="middle" fontSize="17" fontWeight="700" fill="hsl(225 29% 38%)">Водена бања · {temperature} °C</text>
  </svg>;
}

export function ComparisonVessel({ amount, enhanced, factor }: { amount: number; enhanced: boolean; factor: EvaporationFactor }) {
  const wide = enhanced && factor === "surface";
  const width = wide ? 176 : 98;
  const left = 140 - width / 2;
  const depth = 6500 / width * amount / 100;
  return <svg className="matter-comparison-svg" viewBox="0 0 280 220" role="img" aria-label={`Сад со ${amount}% од почетната вода${wide ? ", поголема допирна површина" : ""}`}>
    <path d={`M${left} ${wide ? 134 : 91}v${wide ? 47 : 90}q0 9 10 9h${width - 20}q10 0 10-9V${wide ? 134 : 91}`} fill="hsl(214 65% 95%)" stroke="hsl(220 31% 43%)" strokeWidth="3" />
    <rect x={left + 4} y={187 - depth} width={width - 8} height={depth} rx="4" fill="hsl(197 87% 66% / .65)" />
    {factor === "heat" && <><circle cx="55" cy="54" r="20" fill={enhanced ? "hsl(33 95% 66%)" : "hsl(218 34% 82%)"} /><text x="94" y="61" fontSize="19" fontWeight="800" fill="hsl(225 29% 38%)">{enhanced ? "40" : "20"} °C</text></>}
    {factor === "wind" && <g transform="translate(222 58)"><circle r="22" fill="hsl(215 42% 92%)" stroke="hsl(225 29% 48%)" strokeWidth="2" /><g className={enhanced ? "matter-fan is-on" : "matter-fan"}>{[0,120,240].map(a => <path key={a} d="M0 0q-17-24-5-18Q14-16 0 0" transform={`rotate(${a})`} fill="hsl(221 55% 58%)" />)}</g><circle r="4" fill="hsl(225 29% 38%)" /></g>}
    {[0,1,2,3,4].slice(0, enhanced ? 5 : 2).map(i => <circle key={i} className="matter-vapor-dot is-active" style={{ animationDelay: `${-i * .25}s` }} cx={left + 18 + i * (width - 36) / 4} cy={112 - (i % 2) * 21} r="3.5" fill="hsl(223 75% 56%)" opacity=".55" />)}
    <text x="140" y="216" textAnchor="middle" fontSize="16" fill="hsl(225 29% 38%)">{wide ? "Поширок сад" : "Иста почетна количина"}</text>
  </svg>;
}

export function WaterCycleScene({ phase, snow = false, onSelect }: { phase: number; snow?: boolean; onSelect?: (phase: number) => void }) {
  const id = useId();
  const paths = ["M148 255Q102 158 265 106", "M278 95Q316 74 361 97", "M395 130 380 224", "M367 254Q299 316 174 296"];
  return <svg className="matter-cycle-svg" viewBox="0 0 600 360" role={onSelect ? "group" : "img"} aria-label="Воден циклус: испарување, кондензација, врнежи и враќање преку реките">
    <defs><linearGradient id={`${id}-sky`} x2="0" y2="1"><stop stopColor="hsl(202 76% 90%)" /><stop offset="1" stopColor="hsl(180 49% 96%)" /></linearGradient><marker id={`${id}-arrow`} viewBox="0 0 10 10" refX="8" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="m0 0 10 5-10 5Z" fill="context-stroke" /></marker></defs>
    <rect width="600" height="360" rx="18" fill={`url(#${id}-sky)`} />
    <circle cx="83" cy="70" r="32" fill="hsl(43 96% 66%)" /><circle cx="83" cy="70" r="43" fill="none" stroke="hsl(43 95% 70%)" strokeDasharray="5 8" strokeWidth="4" />
    <path d="m227 278 140-142 148 142Z" fill="hsl(230 24% 61%)" /><path d="m291 214 76-78 77 78-46-15-29 17-35-19Z" fill="hsl(211 67% 96%)" />
    <path d="M0 263q117-65 227 0t373-17v114H0Z" fill="hsl(156 31% 66%)" /><path d="M0 307q120-69 240-6t360 16v43H0Z" fill="hsl(194 74% 66%)" />
    <path d="M380 225q-44 34-29 47t-68 29l-47 23" fill="none" stroke="hsl(194 74% 66%)" strokeWidth="13" strokeLinecap="round" />
    {[460,503,540].map((x,i) => <g key={x}><path d={`M${x} ${275+i*5}v25`} stroke="hsl(31 30% 40%)" strokeWidth="5" /><path d={`m${x-18} ${283+i*5} 18-42 18 42Z`} fill="hsl(157 40% 37%)" /></g>)}
    <g fill={phase >= 1 ? "hsl(0 0% 99%)" : "hsl(208 45% 93%)"} stroke="hsl(213 26% 76%)" strokeWidth="2"><path d="M335 108q-23-14-9-31 14-15 29-5 2-31 30-31 27 0 34 24 26-9 37 13 13 31-19 34Z" /></g>
    {phase >= 1 && [0,1,2,3,4].map(i => <circle key={i} cx={348 + i * 17} cy={88 + (i % 2) * 10} r="3" fill="hsl(196 78% 61%)" />)}
    {phase === 2 && Array.from({ length: 12 }, (_,i) => <g key={i} transform={`translate(${342 + (i % 4) * 26} ${140 + Math.floor(i / 4) * 24})`}><path className="matter-rain" style={{ animationDelay: `${-i * .09}s` }} d={snow ? "M-4 0h8M0-4v8" : "M0 0l-4 10"} stroke={snow ? "white" : "hsl(211 77% 52%)"} strokeWidth="3" strokeLinecap="round" /></g>)}
    {paths.map((path,i) => <path key={path} className={phase === i ? "matter-cycle-route is-active" : "matter-cycle-route"} d={path} fill="none" stroke={phase === i ? "hsl(257 68% 57%)" : "hsl(215 27% 55% / .35)"} strokeWidth={phase === i ? 5 : 2} strokeDasharray={phase === i ? "8 7" : "4 7"} markerEnd={`url(#${id}-arrow)`} />)}
    {phase === 0 && [0,1,2,3,4].map(i => <circle key={i} className="matter-vapor-dot is-active" style={{ animationDelay: `${-i * .23}s` }} cx={150 + i * 16} cy={217 - i * 25} r="4" fill="hsl(248 71% 60%)" />)}
    {onSelect && [{label:"Испарување",x:27,y:14,w:112,h:112},{label:"Кондензација",x:323,y:23,w:146,h:105},{label:"Врнежи",x:334,y:131,w:122,h:112},{label:"Враќање",x:235,y:245,w:135,h:110}].map((item,i) => <g key={item.label} className="matter-scene-choice" role="button" tabIndex={0} aria-label={`На сликата: ${item.label}`} aria-pressed={phase === i} onClick={() => onSelect(i)} onKeyDown={event => { if(event.key === "Enter" || event.key === " ") { event.preventDefault(); onSelect(i); } }}><title>{item.label} · допри за да истражиш</title><rect className="matter-scene-hit" x={item.x} y={item.y} width={item.w} height={item.h} rx="14" /><circle cx={item.x+19} cy={item.y+19} r="15" fill={phase === i ? "hsl(257 68% 57%)" : "hsl(211 30% 26%)"} /><text x={item.x+19} y={item.y+25} fill="white" textAnchor="middle" fontSize="18" fontWeight="800" pointerEvents="none">{i+1}</text></g>)}
  </svg>;
}

export function MiniCycleJar({ warm, cold, step }: { warm: boolean; cold: boolean; step: number }) {
  return <svg className="matter-svg" viewBox="0 0 480 340" role="img" aria-label="Тегла со вода и ладен капак: капките се создаваат од долната страна на капакот и паѓаат назад" >
    <path d="M149 96v186q0 17 18 17h146q18 0 18-17V96" fill="hsl(210 70% 96% / .5)" stroke="hsl(220 31% 43%)" strokeWidth="3" />
    <path d="M155 242q42-8 85 0t85 0v39q0 12-14 12H169q-14 0-14-12Z" fill="hsl(195 86% 66% / .6)" />
    <path d="M130 83q110 16 220 0v14q-110 13-220 0Z" fill={cold ? "hsl(194 65% 86%)" : "hsl(220 22% 83%)"} stroke="hsl(220 31% 43%)" strokeWidth="3" />
    {cold && [0,1,2].map(i => <g key={i} transform={`translate(${183+i*37} ${48-i%2*12}) rotate(${i*12-10})`}><rect width="31" height="30" rx="4" fill="hsl(191 77% 87%)" stroke="hsl(198 56% 61%)" strokeWidth="2" /><path d="m6 7 10-1" stroke="white" strokeWidth="3" strokeLinecap="round" /></g>)}
    {warm && step > 0 && [0,1,2,3,4,5].map(i => <circle key={i} className="matter-vapor-dot is-active" style={{ animationDelay: `${-i * .27}s` }} cx={180+i*23} cy={200-(i%3)*33} r="4.5" fill="hsl(223 75% 56%)" />)}
    {warm && cold && step >= 2 && [0,1,2,3,4].map(i => <path key={i} d={`M${174+i*33} 105q-8 13 0 14 8-1 0-14`} fill="hsl(196 86% 58%)" />)}
    {warm && cold && step >= 3 && <g className="matter-jar-rain"><path d="M223 163q-11 17 0 18 11-1 0-18m41 44q-8 13 0 14 8-1 0-14" fill="hsl(196 86% 56%)" /></g>}
    <text x="240" y="326" textAnchor="middle" fontSize="18" fontWeight="800" fill="hsl(225 29% 38%)">{warm ? "Топла вода · 40 °C" : "Вода · 20 °C"}</text>
    {cold && <><path d="M320 54h34" stroke="hsl(220 31% 48%)" strokeWidth="1.5" /><text x="359" y="59" fontSize="16" fill="hsl(225 29% 38%)">мраз</text></>}
    {warm && cold && step >= 2 && <><path d="M308 118h44" stroke="hsl(220 31% 48%)" strokeWidth="1.5" /><text x="359" y="123" fontSize="16" fill="hsl(225 29% 38%)">капки</text></>}
  </svg>;
}
