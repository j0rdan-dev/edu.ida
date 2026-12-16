import { useId, type ReactNode } from "react";
import {
  changeCases, investigationSamples, materialSamples, meltingFraction,
  sugarRecovery, workshopSampleNames, type WorkshopExperiment, type WorkshopTopicId,
} from "@/data/materialWorkshop";

const ink = "#284b58", teal = "#5aa99d", orange = "#e99c68", lilac = "#c6b1d4", cream = "#fff9ec";
const limit = (n: number, lo = 0, hi = 1) => Math.min(hi, Math.max(lo, Number.isFinite(n) ? n : lo));
const sampleName = (id: string) => workshopSampleNames[id] || (id === "icecream" ? "Сладолед" : "") || materialSamples.find(item => item.id === id)?.name || id;

function Label({ x = 240, y = 30, children, width = 286, color = ink }: { x?: number; y?: number; children: ReactNode; width?: number; color?: string }) {
  return <g><rect x={x - width / 2} y={y - 20} width={width} height="39" rx="19.5" fill={cream} stroke={`${color}30`} strokeWidth="1.5" /><text x={x} y={y + 6} fill={color} textAnchor="middle" fontSize={typeof children === "string" && children.length > 30 ? 17 : 20} fontWeight="800">{children}</text></g>;
}
function Arrow({ x, y, dx = 0, dy = 40, color = ink }: { x: number; y: number; dx?: number; dy?: number; color?: string }) {
  const a = Math.atan2(dy, dx), x2 = x + dx, y2 = y + dy;
  return <g fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d={`M${x} ${y}l${dx} ${dy}`} /><path d={`M${x2 - 11 * Math.cos(a - .5)} ${y2 - 11 * Math.sin(a - .5)}L${x2} ${y2} ${x2 - 11 * Math.cos(a + .5)} ${y2 - 11 * Math.sin(a + .5)}`} /></g>;
}
function Bench({ y = 248 }: { y?: number }) {
  return <g><path d={`M15 ${y}H465v13H15Z`} fill="#e4c7a0" stroke="#b89d7f" strokeWidth="1.5" /><path d={`M45 ${y + 13}v39m390-39v39`} stroke="#c9ad8d" strokeWidth="14" /><path d={`M29 ${y + 4}h128m196 4h88`} stroke="#f8e3bf" strokeWidth="2" /></g>;
}
function Hit({ x, y, width, height = 76, name, active, onClick, children }: { x: number; y: number; width: number; height?: number; name: string; active?: boolean; onClick: () => void; children: ReactNode }) {
  return <g className="ws-svg-button" role="button" tabIndex={0} aria-label={`На моделот: ${name}`} aria-pressed={Boolean(active)} onClick={onClick} onKeyDown={event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onClick(); } }}><rect x={x} y={y} width={width} height={height} rx="16" fill={active ? "#dfede3" : "#fffaf1"} stroke={active ? ink : "#c9c4b8"} strokeWidth={active ? 3 : 1.5} />{children}</g>;
}
function Frame({ title, description, children }: { title: string; description: string; children: ReactNode }) {
  const uid = useId();
  return <svg className="ws-scene" viewBox="0 0 480 300" xmlns="http://www.w3.org/2000/svg" role="img" aria-labelledby={`${uid}-title ${uid}-desc`}><title id={`${uid}-title`}>{title}</title><desc id={`${uid}-desc`}>{description}</desc><rect width="480" height="300" rx="22" fill="#f7f0df" /><path d="M0 251q112-17 234 0t246-5v54H0Z" fill="#e8dfcb" /><circle cx="435" cy="42" r="73" fill="#e4d5e4" opacity=".7" /><path d="M29 61h74m-37-36v73m308 165h74m-37-36v73" stroke="#e1d5bf" strokeWidth="1.5" strokeDasharray="3 7" />{children}</svg>;
}

function UseGlyph({ sample, x, y, scale = 1 }: { sample: string; x: number; y: number; scale?: number }) {
  let art: ReactNode;
  if (sample === "wood") art = <g><path d="M-32-36h64v42h-64Z" fill="#d7ac7a" stroke={ink} strokeWidth="3" /><path d="M-35 6h70v12h-70Zm5 12v29m60-29v29" fill="#d7ac7a" stroke={ink} strokeWidth="4" /><path d="M-13-30v30m26-30v30" stroke="#b98b5a" strokeWidth="3" /></g>;
  else if (sample === "paper") art = <g><path d="m-60 2 37 35H38L62 2Z" fill={lilac} stroke={ink} strokeWidth="2" /><path d="M-37 2 0-40 38 2Z" fill={cream} stroke={ink} strokeWidth="2" /><path d="M0-40v77m-60-35H62" stroke={ink} strokeWidth="2" /></g>;
  else if (sample === "glass") art = <g><rect x="-40" y="-42" width="80" height="84" rx="5" fill="#c0ded8" stroke={ink} strokeWidth="4" /><path d="M0-40v80m-38-1h76M-25-23l15-7m18 47 18-8" stroke={cream} strokeWidth="5" strokeLinecap="round" /></g>;
  else if (sample === "wool") art = <g><path d="m-23-40-29 13 8 28 19-8v50h50V-7L44 1l8-28-29-13q-23 18-46 0Z" fill={lilac} stroke={ink} strokeWidth="2" /><path d="M-22-39q22 29 44 0M-21 32h42m-47-44L-45-3m71-9 19 9" stroke="#a68ab7" strokeWidth="4" fill="none" /></g>;
  else if (sample === "rubber") art = <g><path d="M-29-43h47v54l28 11q15 17-4 21H-42q-11-14 0-23l13-7Z" fill={orange} stroke={ink} strokeWidth="2" /><path d="M-38 38h81M-29-32h46" stroke={ink} strokeWidth="5" /><path d="M-17-22v26" stroke="#f9cd9e" strokeWidth="6" strokeLinecap="round" /></g>;
  else if (sample === "plastic") art = <g><path d="M-44-29h88l-10 69h-68Z" fill={teal} stroke={ink} strokeWidth="2" /><ellipse cy="-29" rx="44" ry="10" fill="#b2d9c7" stroke={ink} strokeWidth="2" /><path d="M44-20q37-1 27 31-8 21-32 9" fill="none" stroke={ink} strokeWidth="5" /><path d="M-28-12v27" stroke="#9bd3bb" strokeWidth="6" strokeLinecap="round" /></g>;
  else art = <MaterialGlyph sample="cloth" />;
  return <g transform={`translate(${x} ${y}) scale(${scale})`}>{art}</g>;
}

export function MaterialGlyph({ sample, x = 0, y = 0, scale = 1, amount = 0, action = "" }: { sample: string; x?: number; y?: number; scale?: number; amount?: number; action?: string }) {
  const f = limit(amount), squash = action === "squash", stretch = action === "stretch", twist = action === "twist", bend = action === "bend";
  let art: ReactNode;
  if (sample === "wood") {
    art = <g><path d="m-62-26 18-12 102 10 5 52-19 11-104-11Z" fill="#d6ac7c" stroke={ink} strokeWidth="2" /><path d="m-61-25 104 9 19-12m-19 12 1 51" fill="none" stroke="#a77853" strokeWidth="2" /><path d="M-50-10q26-11 47 2T35-3M-50 4q28 13 54 1t30 4M-48 17q28-8 43 3" fill="none" stroke="#b78c61" strokeWidth="2" /><ellipse cx="-12" cy="4" rx="11" ry="5" fill="none" stroke="#a77853" strokeWidth="2" /></g>;
  } else if (sample === "stone") {
    art = <g><path d="m-58 24 2-40 27-31 52 7 35 37-15 37-61 7Z" fill="#abaeb2" stroke={ink} strokeWidth="2" /><path d="m-56-16 54 15 25-39m-25 39 45 35m-45-35-16 48" fill="none" stroke="#92979e" strokeWidth="2" /><path d="m-30-25 20-7" stroke="#c8ccce" strokeWidth="5" strokeLinecap="round" /></g>;
  } else if (sample === "wire" || sample === "metal-tube" || sample === "rubber-tube") {
    const bw = bend ? f * 83 : twist ? Math.sin(f * Math.PI / 2) * 28 : 0;
    const line = twist ? `M-86 0C-50 ${-bw} -30 ${bw} 0 0S50 ${-bw} 86 0` : `M-86 0Q0 ${bw} 86 0`;
    art = <g fill="none" strokeLinecap="round"><path d={line} stroke={ink} strokeWidth={sample === "wire" ? 9 : 23} /><path d={line} transform="translate(0 -2)" stroke={sample === "rubber-tube" ? teal : "#c0c8cc"} strokeWidth={sample === "wire" ? 5 : 17} />{sample !== "wire" && <ellipse cx="86" cy="-1" rx="5" ry="10" fill="#586f75" stroke={ink} strokeWidth="2" />}</g>;
  } else if (sample === "elastic" || sample === "rubber") {
    const rx = 62 + (stretch || action === "elastic" ? f * 70 : 0), ry = 33 - (stretch ? f * 17 : 0);
    art = <g><ellipse rx={rx} ry={ry} fill="none" stroke={ink} strokeWidth="14" /><ellipse rx={rx} ry={ry} fill="none" stroke={orange} strokeWidth="9" /><path d={`M${-rx * .6} ${-ry * .75}q${rx * .55}-${ry * .65} ${rx * 1.1} 0`} stroke="#f5c299" strokeWidth="3" fill="none" strokeLinecap="round" /></g>;
  } else if (sample === "balloon") {
    const k = 1 + f * .68;
    art = <g transform={`scale(${k})`}><path d="M0 37q-42-10-42-45 0-37 42-38 42 1 42 38 0 35-42 45Z" fill={lilac} stroke={ink} strokeWidth="2" /><path d="m0 37-7 8h14Z" fill={lilac} stroke={ink} strokeWidth="2" /><path d="M0 46q-12 9 0 17" fill="none" stroke={ink} strokeWidth="1.5" /><path d="M-23-24q-12 15-7 25" stroke="#e5d6ed" strokeWidth="7" fill="none" strokeLinecap="round" /></g>;
  } else if (sample === "clay" || sample === "dough" || sample === "ball") {
    const h = squash ? 39 * (1 - f * .63) : 39, w = 57 * (39 / h), color = sample === "dough" ? "#ecd094" : orange;
    art = <g><path d={`M${-w} 5Q${-w * 1.1} ${-h} 0 ${-h}T${w} 5Q${w * .7} ${h} 0 ${h * .8}T${-w} 5Z`} fill={color} stroke={ink} strokeWidth="2" /><path d={`M${-w * .64} ${-h * .36}q${w * .58}-${h * .62} ${w * 1.2} 0`} fill="none" stroke={sample === "dough" ? "#f9e6bb" : "#f6c49c"} strokeWidth="7" strokeLinecap="round" /></g>;
  } else if (sample === "sponge" || sample === "foam") {
    const sx = squash ? 1 + .48 * f : stretch ? 1 + .65 * f : 1, sy = squash ? 1 - .58 * f : stretch ? 1 / sx : 1, pinch = twist ? f * 28 : 0;
    art = <g transform={`scale(${sx} ${sy})`}><path d={`M-66-33Q0 ${-33 + pinch} 66-33L66 33Q0 ${33 - pinch} -66 33Z`} fill={sample === "foam" ? "#d5d7e5" : "#e7c15c"} stroke={ink} strokeWidth="2" /><path d={`M-65-32 0 ${-32 + pinch} 66-32l12-11H-54Z`} fill={sample === "foam" ? "#e7e7ef" : "#f6db84"} stroke={ink} strokeWidth="1.5" /><path d="m66-32 12-11v62L66 33Z" fill={sample === "foam" ? "#b6bbd4" : "#cfaa4c"} stroke={ink} strokeWidth="1.5" />{[[-45,-17],[-12,-9],[30,-18],[-42,15],[-5,17],[43,12]].map(([cx,cy],i) => <ellipse key={i} cx={cx} cy={cy + (twist ? Math.sin((cx + 70) / 140 * Math.PI) * f * 7 : 0)} rx={4 + i % 3} ry={3 + i % 2} fill={sample === "foam" ? "#b2b6ce" : "#bd9942"} />)}</g>;
  } else if (sample === "cloth" || sample === "cotton" || sample === "wool" || sample === "sock") {
    const w = stretch ? 66 + f * 54 : 66, pull = twist ? f * 29 : bend ? f * 42 : 0;
    art = <g><path d={`M${-w}-31Q0 ${-31 + pull} ${w}-31l-6 65Q0 ${34 - pull} ${-w + 5} 34Z`} fill={sample === "wool" ? lilac : "#a9c8ba"} stroke={ink} strokeWidth="2" />{[-24,-8,8,24].map(v => <path key={v} d={`M${-w + 5} ${v}Q0 ${v + (v < 0 ? pull : -pull)} ${w - 4} ${v}`} fill="none" stroke={sample === "wool" ? "#a98abb" : "#80ad9a"} strokeWidth="2" />)}{[-48,-24,0,24,48].map(v => <path key={v} d={`M${v * w / 66}-30q${twist ? pull * .4 : 0} 31 0 63`} stroke="#eef0dc" strokeWidth="1.5" fill="none" />)}<path d={`M${-w} 35l-3 7m13-7-2 7m12-7-2 7m${w * 2 - 28}-7 2 7`} stroke={ink} strokeWidth="2" />{sample === "sock" && <path d={`M${w - 4} 8h25v27h-36`} fill="#a9c8ba" stroke={ink} strokeWidth="2" />}</g>;
  } else if (sample === "paper" || sample === "foil" || sample === "origami") {
    const dip = bend ? f * 66 : 0, w = stretch ? 63 + f * 7 : 63, color = sample === "foil" ? "#c9d2d5" : cream;
    art = <g><path d={`M${-w}-33Q0 ${-33 + dip} ${w}-33L${w - 5} 35Q0 ${35 + dip} ${-w + 5} 35Z`} fill={color} stroke={ink} strokeWidth="2" /><path d={`M${-w + 12}-18Q0 ${-18 + dip} ${w - 14}-18M${-w + 12}-4Q0 ${-4 + dip} ${w - 14}-4`} fill="none" stroke={sample === "foil" ? "#edf3f1" : "#c7cbd0"} strokeWidth="3" />{sample === "foil" && <path d="m-31-32 10 24-7 26m47-47-9 36 20 22" stroke="#a5b7be" strokeWidth="2" fill="none" />}</g>;
  } else if (sample === "plastic" || sample === "bottle") {
    const sy = squash ? 1 - f * .52 : 1, sx = squash ? 1 + f * .3 : 1;
    art = <g transform={`scale(${sx} ${sy})`}><path d="M-15-54h30v17l13 15v65q-28 12-56 0v-65l13-15Z" fill="#a9d2cf" stroke={ink} strokeWidth="2" /><rect x="-17" y="-61" width="34" height="13" rx="3" fill={teal} stroke={ink} strokeWidth="2" /><path d="M-27-7h54v29h-54Z" fill="#fff4cf" stroke={ink} strokeWidth="1.5" /><path d="M-14-34v10m-2 54v10" stroke="#dfefdf" strokeWidth="6" strokeLinecap="round" />{squash && f > .25 && <path d={`M-27-13 0 ${-13 + f * 11} 27-13M-27 29 0 ${29 - f * 11} 27 29`} stroke={teal} strokeWidth="3" fill="none" />}</g>;
  } else if (sample === "can") {
    const h = 80 * (1 - (squash ? f * .62 : 0));
    art = <g><path d={`M-43 ${-h/2}H43v${h}H-43Z`} fill="#bac8ce" stroke={ink} strokeWidth="2" /><ellipse cy={-h/2} rx="43" ry="10" fill="#dce3e3" stroke={ink} strokeWidth="2" /><path d={`M-42 ${h/2}q42 18 84 0M-29 ${-h/2 + 11}v${h - 14}m59 ${-h + 14}v${h - 14}`} fill="none" stroke="#91a8b2" strokeWidth="3" /><ellipse cx="8" cy={-h/2} rx="13" ry="4" fill="none" stroke={ink} strokeWidth="2" /></g>;
  } else if (sample === "glass" || sample === "water") {
    art = <g><path d="M-46-46h92L37 49h-74Z" fill="#d4e5df" fillOpacity=".6" stroke={ink} strokeWidth="2" /><path d="M-40-2h80l-5 48h-70Z" fill="#91c7c0" fillOpacity=".65" /><path d="M-30-28-5-33m-24 12 12-3" stroke={cream} strokeWidth="6" strokeLinecap="round" /></g>;
  } else if (sample === "sugar") {
    art = <g>{Array.from({ length: 18 }, (_, i) => <Sugar key={i} x={-35 + i % 6 * 14} y={16 - Math.floor(i / 6) * 12} scale={.85} />)}</g>;
  } else if (sample === "wax") {
    art = <g><path d="M-33-43h66v83h-66Z" fill="#e7d5a1" stroke={ink} strokeWidth="2" /><ellipse cy="-43" rx="33" ry="10" fill="#f8e8bf" stroke={ink} strokeWidth="2" /><path d="M0-43v-13" stroke={ink} strokeWidth="3" /><path d="M-19-29v53" stroke="#f6e8c4" strokeWidth="6" strokeLinecap="round" /></g>;
  } else {
    art = <g><rect x="-52" y="-34" width="104" height="68" rx="17" fill={orange} stroke={ink} strokeWidth="2" /><path d="M-32-16H32" stroke="#f5c59d" strokeWidth="7" strokeLinecap="round" /></g>;
  }
  return <g transform={`translate(${x} ${y}) scale(${scale})`} strokeLinejoin="round">{art}</g>;
}

function Sugar({ x, y, scale = 1 }: { x: number; y: number; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}><path d="m-6-3 6-4 7 3-1 8-7 3-6-4Z" fill="#fff9dc" stroke="#a99f7c" strokeWidth="1" /><path d="m-6-3 6 4 7-5M0 1v7" fill="none" stroke="#d9ceaa" strokeWidth="1" /></g>;
}
function Bowl({ x = 240, y = 238, fill = "#c0d9d0", children }: { x?: number; y?: number; fill?: string; children?: ReactNode }) {
  return <g transform={`translate(${x} ${y})`}><ellipse cy="9" rx="117" ry="11" fill="#284b5812" /><path d="M-108-34q5 53 37 62H71q32-9 37-62Z" fill="#d6e2da" stroke={ink} strokeWidth="2" /><ellipse cy="-34" rx="108" ry="22" fill={fill} stroke={ink} strokeWidth="2" />{children}<path d="M-77-13q6 21 18 27" stroke="#f8fae9" strokeWidth="5" fill="none" strokeLinecap="round" /></g>;
}
function MeltMaterial({ sample, fraction, crushed = false, time = 0 }: { sample: string; fraction: number; crushed?: boolean; time?: number }) {
  const f = limit(fraction), ice = sample === "ice", chocolate = sample === "chocolate", color = ice ? "#a8d8d9" : chocolate ? "#8d604d" : sample === "wax" ? "#e7d6a5" : sample === "icecream" ? "#e8b5bb" : "#e7c65f", liquid = ice ? "#9ccdcc" : chocolate ? "#986b51" : sample === "wax" ? "#e6cd93" : sample === "icecream" ? "#e8bcc5" : "#ecd16e";
  const wobble = Math.sin(time * 2) * f * 1.5;
  return <g><Bowl fill="#e6e7dc"><ellipse cy={-33 + wobble} rx={94 * Math.sqrt(f)} ry={18 * Math.sqrt(f)} fill={liquid} stroke={f > .1 ? `${ink}30` : "none"} />{f < .99 && (crushed ? [-44, 0, 42].map((x, i) => <g key={i} transform={`translate(${x} ${-58 + (i % 2) * 9}) rotate(${i * 11 - 8}) scale(${Math.cbrt(1 - f)})`}><path d="m-21-25 17-8 28 10-4 35-32 7-12-14Z" fill={color} stroke={ink} strokeWidth="2" /><path d="m-21-25 26 10 19-8M5-15v31" stroke="#fff7df" strokeWidth="3" fill="none" opacity=".7" /></g>) : <g transform={`translate(0 ${-61 + f * 20}) scale(${Math.cbrt(1 - f)})`}><path d="m-61-48 23-16 98 13 1 66-26 16-96-14Z" fill={color} stroke={ink} strokeWidth="2" /><path d="m-61-48 96 13 25-16m-25 16v66" fill="none" stroke={ice ? "#eff9ec" : "#b99572"} strokeWidth="2" />{chocolate ? <path d="M-39-43v59m26-55v59m26-55v59M-59-15l93 13" fill="none" stroke="#694d42" strokeWidth="3" /> : <path d="m-39-32 25 3m-25 10 13 2" stroke="#fff9e6" strokeWidth="6" strokeLinecap="round" opacity=".6" />}</g>)}</Bowl><Label y={30} width={300}>{f === 0 ? "Цврста состојба" : f === 1 ? "Течна состојба" : "Цврсто и течно заедно"}</Label></g>;
}

function ButterBath({ step, stir, time }: { step: number; stir: boolean; time: number }) {
  const warm = step === 1, bath = step !== 0, wiggle = stir && warm ? Math.sin(time * 4) * 7 : 0;
  return <g><Bench y={263} /><Label width={366}>{step === 0 ? "Набљудуваме путер во собата" : warm ? "Топла водена бања" : "Ладна водена бања"}</Label>{bath && <g><path d="M96 127h288l-12 119H108Z" fill="#d7e3d8" stroke={ink} strokeWidth="2" /><path d="M100 161h280l-8 82H108Z" fill={warm ? "#b6d3bb" : "#9ccbd0"} /><ellipse cx="240" cy="161" rx="140" ry="13" fill={warm ? "#cbd9bc" : "#b8dfde"} />{warm ? [0,1].map(i => <path key={i} d={`M${129 + i * 222} 120q${Math.sin(time * 2 + i) * 6}-13 0-27`} fill="none" stroke="#b0bfb0" strokeWidth="4" strokeLinecap="round" />) : <path d="M345 78v42m-18-31 36 20m-36 0 36-20" stroke="#78afb8" strokeWidth="3" strokeLinecap="round" />}</g>}<path d="M172 86h136l-9 140H181Z" fill="#e8e8d7" fillOpacity=".85" stroke={ink} strokeWidth="2.5" />{warm ? <g><path d="M179 183h122l-3 40H182Z" fill="#e9cc6a" /><ellipse cx="240" cy="183" rx="61" ry="10" fill="#f2d87f" /><path d={`M240 183q${wiggle} -7 27-2m-51 9q17 7 33 1`} fill="none" stroke="#d1b052" strokeWidth="2" /></g> : step === 0 ? <g transform="translate(240 190) scale(.7)"><path d="m-57-35 21-15 92 13v57h-113Z" fill="#e9cb68" stroke={ink} strokeWidth="2" /><path d="m-57-35 92 13 21-15m-21 15v42" fill="none" stroke="#b8a14e" strokeWidth="2" /></g> : <g><path d="M182 187q58-16 116 0v34H182Z" fill="#e5c666" stroke={ink} strokeWidth="1.5" /><ellipse cx="240" cy="187" rx="58" ry="10" fill="#ecd575" /><path d="M204 184q36-7 72 0" stroke="#f8e49a" strokeWidth="5" strokeLinecap="round" fill="none" /></g>}{stir && <g transform={`rotate(${-13 + wiggle} 262 181)`}><path d="M262 181V66" stroke={ink} strokeWidth="9" strokeLinecap="round" /><path d="M262 181V66" stroke="#b98d63" strokeWidth="5" strokeLinecap="round" /></g>}<text x="240" y="292" textAnchor="middle" fontSize="17" fill={ink}>{bath ? "Водата останува надвор од чашката." : "Путерот е во својот внатрешен сад."}</text></g>;
}

function InvestigationAfter({ sample, amount }: { sample: string; amount: number }) {
  if (sample === "sugar") {
    const count = Math.round(18 + amount * 54), scale = .85 * Math.sqrt(18 / count);
    return <g transform="translate(351 161)"><ellipse cy="46" rx="73" ry="12" fill="#d8d9c8" stroke={ink} strokeWidth="1.5" />{Array.from({ length: count }, (_, i) => <Sugar key={i} x={-57 + i % 12 * 10} y={38 - Math.floor(i / 12) * 7} scale={scale} />)}</g>;
  }
  if (sample === "water") return <g transform="translate(351 159)"><path d="M-54-56H54L46 60H-46Z" fill="#deeadf" stroke={ink} strokeWidth="2" /><path d="M-50-5H50L45 57H-45Z" fill="#a4d0c8" opacity={1 - amount} /><g opacity={amount}><path d="m-33-28 15-10 49 8v69l-14 10-50-8Z" fill="#b3d9da" stroke={ink} strokeWidth="2" /><path d="m-33-28 50 9 14-11m-14 11v68m-33-59 13 3" fill="none" stroke={cream} strokeWidth="3" /></g><path d="M-38-42v17" stroke={cream} strokeWidth="5" strokeLinecap="round" /></g>;
  if (sample === "wax") return <g transform="translate(351 173)"><ellipse cy="36" rx="75" ry="15" fill="#d9dacb" stroke={ink} strokeWidth="1.5" /><ellipse cy="28" rx={61 * Math.sqrt(amount)} ry={16 * Math.sqrt(amount)} fill="#e8d2a0" stroke={amount ? ink : "none"} strokeWidth="1.5" />{amount < .99 && <g transform={`translate(0 ${20 * amount}) scale(${Math.cbrt(1 - amount)})`}><MaterialGlyph sample="wax" scale={.8} /></g>}</g>;
  return <MaterialGlyph sample={sample} x={351} y={158} scale={.79} amount={sample === "wood" ? 0 : amount} action={sample === "foil" ? "bend" : "squash"} />;
}

export function WorkshopCover() {
  return <svg className="ws-cover-art" viewBox="0 0 480 360" role="img" aria-label="Весела работилница со материјали, пружина, мраз и шеќер." xmlns="http://www.w3.org/2000/svg"><rect width="480" height="360" rx="25" fill="#f5ead5" /><path d="M29 12h422v246H29Z" fill="#efe1c8" stroke="#d9c4a3" strokeWidth="2" />{Array.from({ length: 35 }, (_, i) => <circle key={i} cx={57 + i % 7 * 61} cy={37 + Math.floor(i / 7) * 43} r="2" fill="#ccbda5" />)}<path d="M18 282h444v18H18Z" fill="#c89c72" stroke={ink} strokeWidth="2" /><path d="M53 301v59m373-59v59" stroke="#b8855c" strokeWidth="18" /><rect x="39" y="225" width="124" height="56" rx="12" fill={teal} stroke={ink} strokeWidth="2" /><path d="M60 225v-13q0-15 18-15h44q18 0 18 15v13" fill="none" stroke={ink} strokeWidth="5" /><rect x="85" y="244" width="31" height="13" rx="3" fill="#e9ce7b" stroke={ink} strokeWidth="2" /><MaterialGlyph sample="elastic" x={116} y={117} scale={.75} amount={.5} action="stretch" /><path d="M87 74v17m56-17v17" stroke={ink} strokeWidth="5" strokeLinecap="round" /><MaterialGlyph sample="wood" x={319} y={111} scale={.9} /><MaterialGlyph sample="cloth" x={389} y={215} scale={.55} /><g transform="translate(253 204)"><path d="M-47-52h94L39 75h-78Z" fill="#d9e9dd" stroke={ink} strokeWidth="3" /><path d="M-42-1h84l-4 72h-76Z" fill="#8fc9bf" /><path d="M-26-34v27" stroke={cream} strokeWidth="7" strokeLinecap="round" /><g transform="translate(0 19) rotate(-12)"><path d="m-22-16 13-7 29 9-5 27-29-2Z" fill="#c6e2df" stroke={ink} strokeWidth="2" /><path d="m-22-16 23 7 19-5M1-9l-1 21" fill="none" stroke={cream} strokeWidth="2" /></g></g><MaterialGlyph sample="clay" x={346} y={267} scale={.65} amount={.45} action="squash" /><path d="m175 51 10-22 12 23 25 4-19 17 3 25-21-12-22 12 5-25-19-17Z" fill={orange} stroke={ink} strokeWidth="2" /><circle cx="371" cy="42" r="12" fill={lilac} stroke={ink} strokeWidth="2" /><path d="m411 123 8-8m-4-4v16m-8-8h16" stroke={teal} strokeWidth="3" strokeLinecap="round" /><Sugar x={191} y={271} scale={1.3} /><Sugar x={205} y={276} scale={.9} /></svg>;
}

export function WorkshopScene({ id, state: s, onChange, time = 0 }: { id: WorkshopTopicId; state: WorkshopExperiment; onChange: (state: WorkshopExperiment) => void; time?: number }) {
  const set = (change: Partial<WorkshopExperiment>, mark: string) => onChange({ ...s, ...change, seen: s.seen.includes(mark) ? s.seen : [...s.seen, mark] });
  const selectSample = (sample: string) => set({ sample, amount: 0, step: 0, mode: "manual" }, `sample:${sample}`);
  const name = sampleName(s.sample), amount = limit(s.amount / 100);
  let art: ReactNode = null, title = "Работилница на материјалите", description = "Промени услов и набљудувај го материјалот.";
  if (id === "materials") {
    title = "Од што е направено?";
    description = `Избран материјал: ${name}. Допри пример за да го избереш.`;
    const cols = 4, cellW = 106, cellH = 113;
    art = <g>{materialSamples.map((item, i) => { const x = 17 + i % cols * 114, y = 26 + Math.floor(i / cols) * 128; return <Hit key={item.id} x={x} y={y} width={cellW} height={cellH} name={item.name} active={s.sample === item.id} onClick={() => selectSample(item.id)}>{s.mode === "use" ? <UseGlyph sample={item.id} x={x + cellW / 2} y={y + 48} scale={.65} /> : <MaterialGlyph sample={item.id} x={x + cellW / 2} y={y + 48} scale={item.id === "plastic" ? .53 : .57} />}<text x={x + cellW / 2} y={y + 98} textAnchor="middle" fill={ink} fontSize="17" fontWeight="800">{item.id === "rubber" ? "Гума" : item.name}</text>{s.sample === item.id && <circle cx={x + cellW - 14} cy={y + 14} r="5" fill={teal} />}</Hit>; })}<g transform="translate(410 249)"><circle r="28" fill="#e5d4aa" /><path d="M-10 1q7-19 23-14-1 20-20 24m-3 6L6-5" fill="#95b79c" stroke={ink} strokeWidth="2" /></g></g>;
  } else if (id === "same-mass") {
    title = "Нова форма, иста маса";
    description = "Целиот пластелин останува на вагата. При менување само на формата, отчитувањето останува 100 грама.";
    art = <g><Bench /><Label>Целото парче е тука.</Label><path d="M138 220h204l17 54H121Z" fill={teal} stroke={ink} strokeWidth="2.5" /><rect x="188" y="233" width="104" height="32" rx="6" fill={cream} stroke={ink} strokeWidth="2" /><text x="240" y="257" fontSize="23" fontWeight="800" textAnchor="middle" fill={ink}>100 g</text><path d="M150 214h180v10H150Z" fill="#d8dace" stroke={ink} strokeWidth="2" /><MaterialGlyph sample="clay" x={240} y={174} action="squash" amount={amount * .83} /><text x="240" y="294" textAnchor="middle" fontSize="17" fill={ink}>Сменивме форма; ништо не одземаме.</text></g>;
  } else if (id === "butter") {
    title = "Путерот во водена бања";
    description = s.step === 0 ? "Путерот е во своја чашка во собата." : s.step === 1 ? "Топлата вода е околу внатрешниот сад. Путерот во него е стопен." : "Ладната вода го лади садот. Путерот повторно се стврднува во формата на чашката.";
    art = <ButterBath step={s.step} stir={s.selected === "stir"} time={time} />;
  } else if (id === "ice" || id === "warm-materials") {
    const f = meltingFraction(s.amount), sample = id === "ice" ? "ice" : s.sample;
    title = "Загревањето ја менува состојбата";
    description = `${sampleName(sample)}: ${f === 0 ? "цврсто" : f === 1 ? "течно" : "се топи; има цврст и течен дел"}.`;
    art = <g><Bench y={265} /><MeltMaterial sample={sample} fraction={f} crushed={id === "ice" && s.step === 1} time={time} /><text x="240" y="293" textAnchor="middle" fontSize="17" fill={ink}>Истиот материјал останува во садот.</text></g>;
  } else if (id === "investigation") {
    const item = investigationSamples.find(item => item.id === s.sample) || investigationSamples[0];
    title = "Набљудувај и спореди";
    description = `${item.name}. ${item.action}. ${amount > 0 ? item.result : "Почетна состојба."}`;
    art = <g><Bench /><Label>{item.name}</Label><g opacity=".6"><MaterialGlyph sample={item.id} x={114} y={159} scale={.72} /></g><Arrow x={207} y={161} dx={48} dy={0} color={orange} /><InvestigationAfter sample={item.id} amount={amount} /><text x="113" y="283" textAnchor="middle" fontSize="18" fill={ink}>пред</text><text x="354" y="283" textAnchor="middle" fontSize="18" fill={ink}>по дејството</text></g>;
  } else if (id === "reversible") {
    const item = changeCases.find(item => item.id === s.sample) || changeCases[0], after = s.step > 0 && !(s.step === 2 && item.reversible);
    title = "Може ли да се врати промената?";
    description = `${item.name}. ${after ? item.after : item.before}. ${s.step === 2 && !item.reversible ? "Обратното дејство не ја врати почетната состојба." : ""}`;
    art = <g><Bench /><Label>{s.step === 0 ? "Пред промената" : s.step === 1 ? "По промената" : item.reversible ? "Ја вративме промената" : "Не се врати почетниот изглед"}</Label><ChangeGlyph sample={item.id} after={after} x={240} y={158} time={time} /><text x="240" y="286" textAnchor="middle" fontSize="18" fontWeight="800" fill={ink}>{item.name}</text></g>;
  } else if (id === "sugar") {
    const dissolved = amount, evaporated = limit(s.step / 100), dry = evaporated >= .99, recovered = sugarRecovery(s.amount, s.step), crystals = Math.round(25 * (1 - dissolved + recovered)), water = 1 - evaporated;
    title = "Шеќерот е сѐ уште тука";
    description = `${Math.round(dissolved * 100)} од 100 чекори на растворање; ${Math.round(evaporated * 100)} од 100 чекори на испарување. ${dry ? "Шеќерни кристали останаа во садот." : dissolved > 0 ? "Растворениот шеќер не се гледа како зрнца, но е во водата." : "Шеќерот е на дното на водата."}`;
    art = <g><Bench /><Label>{dry ? "Шеќерни кристали во садот" : recovered > 0 ? "Раствор и шеќерни кристали" : dissolved === 0 ? "Шеќер и вода" : "Шеќерот е во растворот"}</Label><path d="M145 77h190l-11 156H156Z" fill="#dce8de" stroke={ink} strokeWidth="2.5" /><path d={`M${156 + 9 * water} ${229 - 117 * water}H${324 - 9 * water}L323 230H157Z`} fill="#a6d0c4" opacity={water > 0 ? .9 : 0} /><ellipse cx="240" cy={229 - 117 * water} rx={84 - 9 * water} ry={7 * water} fill="#c6dfcc" />{Array.from({ length: crystals }, (_, i) => <Sugar key={i} x={177 + i % 9 * 15} y={220 - Math.floor(i / 9) * 11} scale={.8} />)}<path d="M169 90v15" stroke={cream} strokeWidth="7" strokeLinecap="round" />{evaporated > 0 && !dry && [0, 1, 2].map(i => <path key={i} d={`M${206 + i * 32} 76q${Math.sin(time * 2 + i) * 7} -16 0-31`} fill="none" stroke="#b9ccc2" strokeWidth="4" strokeLinecap="round" />)}<text x="240" y="285" textAnchor="middle" fontSize="18" fill={ink}>{dry ? "Водата испари; шеќерот остана." : "Растворен шеќер ≠ исчезнат шеќер"}</text></g>;
  } else if (id === "burning") {
    title = "Горењето создава нови материјали";
    description = `Само виртуелен приказ: ${name}. ${amount === 0 ? "Пред горење." : amount < .65 ? "Материјалот потемнува и се создава чад." : "Остануваат јагленосани делови и пепел; не можеме да ги претвориме назад со ладење."}`;
    art = <g><Bench y={264} /><Label>Само виртуелен приказ</Label><path d="M112 253V89q128-35 256 0v164Z" fill="#c8cbc1" stroke={ink} strokeWidth="2" /><path d="M129 242V103q111-27 222 0v139Z" fill="#f0e2cc" stroke={ink} strokeWidth="2" /><path d="M129 240h222" stroke={ink} strokeWidth="6" /><g transform="translate(240 189)"><BurnGlyph sample={s.sample} amount={amount} time={time} /></g><text x="240" y="291" textAnchor="middle" fontSize="19" fontWeight="800" fill={ink}>{amount === 0 ? name : amount < .65 ? "јагленосување и чад" : "пепел и нови материи"}</text></g>;
  }
  if (!art) return null;
  return <Frame title={title} description={description}>{art}</Frame>;
}

function BurnGlyph({ sample, amount, time }: { sample: string; amount: number; time: number }) {
  const char = limit(amount * 1.6), ash = limit((amount - .55) / .45);
  return <g>{ash < .98 && <g opacity={1 - ash}><MaterialGlyph sample={sample === "wood" ? "wood" : "paper"} scale={1 - ash * .5} /><path d={sample === "wood" ? "m-62-26 18-12 102 10 5 52-19 11-104-11Z" : "M-63-33H63l-5 68H-58Z"} fill="#534d49" opacity={char * .86} stroke={ink} strokeWidth="1.5" />{amount > .15 && <path d="m-49-9 17 8-6 20m25-35 11 14-9 18m36-25-9 16 14 9" stroke="#292c2e" strokeWidth="2" fill="none" />}</g>}{ash > 0 && <g opacity={ash}><path d="M-76 36q5-14 22-11 11-20 33-7 22-14 39-1 29-14 37 9 24-1 29 12Z" fill="#a9aaa3" stroke={ink} strokeWidth="1.5" />{[-52,-31,-12,13,36,58].map((x,i) => <path key={x} d={`m${x} ${21 + (i % 2) * 7} 8-4 5 5-8 4Z`} fill={i % 2 ? "#656b68" : "#c5c4b8"} />)}</g>}{amount > .05 && amount < .99 && [0,1,2].map(i => { const drift = Math.sin(time * 1.6 + i) * 5; return <path key={i} d={`M${-37 + i * 35} -24q${-12 + drift}-12 0-25t${drift}-23`} stroke="#8e9690" strokeWidth={5 + i} fill="none" strokeLinecap="round" opacity={.48 + .1 * Math.sin(time + i)} />; })}</g>;
}
function ChangeGlyph({ sample, after, x, y, time }: { sample: string; after: boolean; x: number; y: number; time: number }) {
  let art: ReactNode;
  if (sample === "wood-fire") art = after ? <BurnGlyph sample="wood" amount={1} time={time} /> : <MaterialGlyph sample="wood" />;
  else if (sample === "paper-cut") art = after ? <g>{[-52,0,52].map((x,i) => <g key={x} transform={`translate(${x} ${i%2 ? 14 : -7}) rotate(${i*8-8})`}><path d="M-20-34h40v68h-40Z" fill={cream} stroke={ink} strokeWidth="2" /><path d="M-9-20H10m-19 13H10" stroke="#c7cbd0" strokeWidth="2" /></g>)}</g> : <MaterialGlyph sample="paper" />;
  else if (sample === "origami") art = after ? <g><path d="m-81 0 27 41H58L83 0Z" fill={lilac} stroke={ink} strokeWidth="2" /><path d="M-44-1 0-47 46 0Z" fill={cream} stroke={ink} strokeWidth="2" /><path d="M0-47v88m-81-41h164" stroke={ink} strokeWidth="2" /></g> : <MaterialGlyph sample="paper" />;
  else if (sample === "balloon") art = <MaterialGlyph sample="balloon" amount={after ? .7 : 0} />;
  else if (sample === "elastic") art = <MaterialGlyph sample="elastic" amount={after ? .7 : 0} action="stretch" />;
  else if (sample === "clay") art = <MaterialGlyph sample="clay" amount={after ? .65 : 0} action="squash" />;
  else if (sample === "wire") art = <MaterialGlyph sample="wire" amount={after ? .9 : 0} action="bend" />;
  else if (sample === "butter") art = after ? <g><ellipse cy="23" rx="92" ry="25" fill="#e9ce6b" stroke={ink} strokeWidth="2" /><path d="M-61 16q61-14 122 0" stroke="#f8e38e" strokeWidth="6" fill="none" strokeLinecap="round" /></g> : <g><path d="m-59-23 17-15 104 12v59H-59Z" fill="#e7c65f" stroke={ink} strokeWidth="2" /><path d="M-59-23 44-11l18-15M44-11v44" stroke="#c4a747" strokeWidth="2" fill="none" /></g>;
  else if (sample === "sugar") art = <g><path d="M-65-56H65L55 66H-55Z" fill="#b8d8cd" stroke={ink} strokeWidth="2" />{!after && Array.from({length:20},(_,i)=><Sugar key={i} x={-40+i%7*13} y={51-Math.floor(i/7)*12} scale={.7}/>)}<path d="M-47-39v15" stroke={cream} strokeWidth="6" strokeLinecap="round" /></g>;
  else art = <MaterialGlyph sample={sample} />;
  return <g transform={`translate(${x} ${y})`}>{art}</g>;
}
