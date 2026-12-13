import { useEffect, useRef, useState } from "react";
import { bodyMovement, bodyMovementPose, type BodyMovementId } from "@/data/bodyMovement";

function useMovementTime(playing: boolean) {
  const [time, setTime] = useState(0);
  const elapsed = useRef(0);
  useEffect(() => {
    if (!playing) return;
    let frame = 0, previous: number | null = null, painted = 0;
    const tick = (now: number) => {
      if (previous !== null && !document.hidden) elapsed.current += Math.min((now - previous) / 1000, .1);
      previous = now;
      if (now - painted >= 1000 / 30) { setTime(elapsed.current); painted = now; }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [playing]);
  return time;
}

type Point = { x: number; y: number };
function limb(start: Point, upper: number, lower: number, angle: number, bend: number) {
  const joint = { x: start.x + Math.sin(angle) * upper, y: start.y + Math.cos(angle) * upper };
  const end = { x: joint.x + Math.sin(angle + bend) * lower, y: joint.y + Math.cos(angle + bend) * lower };
  return { path: `M${start.x} ${start.y}L${joint.x} ${joint.y}L${end.x} ${end.y}`, end };
}
function WalkingChild({ phase, running }: { phase: number; running: boolean }) {
  const wave = Math.sin(phase), reach = running ? .95 : .56;
  const frontLeg = limb({ x: 0, y: -51 }, 25, 26, wave * reach, -Math.max(0, -wave) * (running ? 1.65 : .85));
  const backLeg = limb({ x: -6, y: -51 }, 25, 26, -wave * reach, -Math.max(0, wave) * (running ? 1.65 : .85));
  const frontArm = limb({ x: 5, y: -88 }, 20, 19, -wave * reach, running ? -1.25 : -.3);
  const backArm = limb({ x: -5, y: -88 }, 20, 19, wave * reach, running ? -1.25 : -.3);
  const shoe = (foot: Point, fill: string) => <path d={`M${foot.x - 6} ${foot.y - 4}q8-2 13 2l7 3q2 5-3 5h-17Z`} fill={fill} stroke="#243f43" strokeWidth="1.5" />;
  return <g transform={`translate(0 ${-(running ? Math.abs(Math.cos(phase)) * 7 : Math.abs(Math.sin(phase)) * 2)}) rotate(${running ? 10 : 2} 0 -55)`} strokeLinecap="round" strokeLinejoin="round">
    <path d={backArm.path} fill="none" stroke="#b77e63" strokeWidth="10" />
    <path d={backLeg.path} fill="none" stroke="#b77e63" strokeWidth="12" />{shoe(backLeg.end, "#d5b891")}
    <path d={frontLeg.path} fill="none" stroke="#e6b18b" strokeWidth="12" />{shoe(frontLeg.end, "#faf0d7")}
    <path d="M-15-68h30l-2 21H2l-2-10-3 10h-14Z" fill="#3f617b" />
    <path d="M-14-94q13-6 27 1l6 27q-17 8-36 0Z" fill={running ? "#f4c66d" : "#f39177"} stroke={running ? "#dbad53" : "#d17163"} strokeWidth="2" />
    <path d="M0-106v10" stroke="#e6b18b" strokeWidth="11" />
    <path d={frontArm.path} fill="none" stroke="#e6b18b" strokeWidth="10" /><circle cx={frontArm.end.x} cy={frontArm.end.y} r="6" fill="#e6b18b" />
    <path d="M-2-89 2-78" stroke={running ? "#f4c66d" : "#f39177"} strokeWidth="14" />
    <path d="M-16-120q1-23 23-20 16 3 14 22l6 5-7 5q-1 14-17 14-20-3-19-26Z" fill="#e6b18b" />
    <path d="M-17-116q-9-20 8-27 18-8 29 8l-9 5-14-6-4 15Z" fill="#584332" />
    <circle cx="13" cy="-119" r="2.4" fill="#273f3d" /><circle cx="-4" cy="-113" r="4" fill="#ce9477" /><path d="M11-106q4 3 8-1" fill="none" stroke="#8d5445" strokeWidth="1.7" />
    <path d="M-8-81v12" stroke="#ffe7b7" strokeWidth="2.5" opacity=".65" />
  </g>;
}
function Frog({ phase, lift }: { phase: number; lift: number }) {
  const stretch = lift / 76, crouch = 1 - stretch;
  return <g transform={`scale(${1 + crouch * .08} ${.82 + stretch * .2})`} strokeLinecap="round" strokeLinejoin="round">
    <path d={`M-12-19Q${-39 - stretch * 18} ${-4 + stretch * 14} ${-28 - stretch * 30} ${-4 + stretch * 27}L${-5 - stretch * 21} 0`} fill="none" stroke="#639a58" strokeWidth="13" />
    <ellipse cx="-7" cy="-23" rx="30" ry="23" fill="#99c779" stroke="#62915b" strokeWidth="2" />
    <path d={`M14-16 25 ${-2 + stretch * 10}l15 ${-stretch * 6}`} fill="none" stroke="#b5d995" strokeWidth="8" />
    <path d={`M-14-13q-22 ${-7 + Math.sin(phase) * 3}-15 12l22 0`} fill="none" stroke="#b1d38a" strokeWidth="10" />
    <ellipse cx="19" cy="-30" rx="22" ry="17" fill="#aed38b" />
    <circle cx="10" cy="-46" r="10" fill="#aed38b" /><circle cx="29" cy="-43" r="10" fill="#aed38b" />
    {[10, 29].map((x, i) => <g key={x}><circle cx={x + 2} cy={-47 + i * 3} r="6.5" fill="#fff7de" /><ellipse cx={x + 4} cy={-47 + i * 3} rx="2.7" ry="4" fill="#2b4e42" /></g>)}
    <path d="M20-25q9 6 17-1" fill="none" stroke="#507849" strokeWidth="2" /><circle cx="-18" cy="-31" r="4" fill="#80ae62" /><circle cx="-6" cy="-39" r="3" fill="#80ae62" />
    <path d="M-8-1h18m25-1 8 0m-2-3 6 6" stroke="#b9db95" strokeWidth="3" />
  </g>;
}
function Fish({ phase }: { phase: number }) {
  return <g strokeLinejoin="round">
    <g transform={`rotate(${Math.sin(phase) * 19} -31 0)`}><path d="M-29-2-64-26q-9 25 0 50l35-23Z" fill="#f2b160" stroke="#d28a4a" strokeWidth="2" /><path d="m-58-15 24 15-24 13" fill="none" stroke="#ffdb8f" strokeWidth="2" /></g>
    <path d="m-10-19 5-19 23 17" fill="#e1a352" stroke="#c48d4c" strokeWidth="2" />
    <path d="M-37 0Q-17-35 22-22 44-15 45 0 37 22 12 25-22 28-37 0Z" fill="#ffd17a" stroke="#d79d57" strokeWidth="2" />
    <path d="M-24-2q20-14 43-8" fill="none" stroke="#ffe7ab" strokeWidth="5" strokeLinecap="round" />
    <path d="M24-17q-12 17 0 34" fill="none" stroke="#d79d57" strokeWidth="2" />
    <path d="M-5 4 3 24 16 11Z" fill="#eaab5b" transform={`rotate(${Math.sin(phase + 1) * 15} 0 5)`} />
    <circle cx="32" cy="-7" r="6" fill="#fff9e6" /><circle cx="34" cy="-7" r="3" fill="#294844" /><path d="m39 5 5 0" stroke="#b67c47" strokeWidth="2" />
    {[-75, -92, -110].map((x, i) => <circle key={x} cx={x} cy={Math.sin(phase + i) * 8} r={3 - i * .5} fill="none" stroke="#a9dfdd" strokeWidth="1.5" opacity={.65 - i * .15} />)}
  </g>;
}
function Butterfly({ phase }: { phase: number }) {
  const flap = .28 + Math.abs(Math.sin(phase)) * .72;
  return <g transform={`rotate(${Math.sin(phase * .5) * 5})`}>
    <g transform={`translate(0 -5) scale(1 ${flap})`}><path d="M0 0Q-42-68-54-32-63 0-12 9-51 7-43 34-23 54 6 9Z" fill="#d0b2dc" stroke="#8d739e" strokeWidth="2" /></g>
    <g transform={`translate(0 -4) scale(1 ${flap})`}><path d="M4 0Q-16-76-41-57-67-30-6 7-57 3-44 38-10 52 10 9Z" fill="#f19585" stroke="#bd6e71" strokeWidth="2.5" /><path d="M-34-43q-15 17 15 31m-13 30q11-4 20-9" fill="none" stroke="#ffda9b" strokeWidth="5" strokeLinecap="round" /><circle cx="-31" cy="-32" r="6" fill="#fff0c5" /><circle cx="-30" cy="25" r="4" fill="#fff0c5" /></g>
    <path d="M-19 7 18-7" stroke="#5e4c57" strokeWidth="9" strokeLinecap="round" /><circle cx="20" cy="-9" r="8" fill="#725966" />
    <path d="m23-13 11-15m-16 15 5-20" stroke="#d4bdc7" strokeWidth="2" strokeLinecap="round" /><circle cx="35" cy="-29" r="2.5" fill="#ffc56d" /><circle cx="23" cy="-34" r="2.5" fill="#ffc56d" /><circle cx="24" cy="-10" r="2" fill="#fff6dd" />
  </g>;
}
function Snail({ phase }: { phase: number }) {
  const reach = Math.sin(phase) * 6, head = 29 + reach;
  return <g strokeLinecap="round" strokeLinejoin="round">
    <path d={`M-47-4q15-13 43-9L${head - 8}-18q1-18 13-17 14 4 8 20l-5 13 13 3q-20 8-67 7Z`} fill="#a6c7a0" stroke="#688f73" strokeWidth="2" />
    <path d={`M-41 4q12 ${Math.sin(phase) * 5} 22 0t24 0 29 0`} fill="none" stroke="#deebbd" strokeWidth="3" />
    <path d={`M${head + 6}-25l7-19m-15 17 1-20`} fill="none" stroke="#a6c7a0" strokeWidth="5" />
    {[{ x: head + 13, y: -45 }, { x: head - 8, y: -46 }].map((eye, i) => <g key={i}><circle cx={eye.x} cy={eye.y} r="5" fill="#f8edcb" /><circle cx={eye.x + 2} cy={eye.y} r="2.5" fill="#31534b" /></g>)}
    <circle cx={-16 + reach * .25} cy="-26" r="27" fill="#eac08b" stroke="#b48a62" strokeWidth="2.5" />
    <path d="M-34-23q-7-26 18-24 25 3 16 25-12 20-26 3-8-17 8-20 14 0 11 11-3 8-9 2" transform={`translate(${reach * .25} 0)`} fill="none" stroke="#ba8b66" strokeWidth="3.5" />
    <path d={`M${head + 7}-14q5 3 9-2`} stroke="#5e8266" strokeWidth="1.7" fill="none" />
  </g>;
}
function Habitat({ kind }: { kind: BodyMovementId }) {
  if (kind === "swim") return <g><path d="M0 67q60-12 120 0t120 0 120 0 120 0V287H0Z" fill="#346c75" /><path d="M0 80q60-12 120 0t120 0 120 0 120 0M0 100q60-12 120 0t120 0 120 0 120 0" stroke="#83c1c1" strokeWidth="2" opacity=".5" fill="none" /><path d="M0 264q86-17 180 0t180-1 120 0V286H0Z" fill="#627e64" />{[33, 52, 433, 452].map((x, i) => <path key={x} d={`M${x} 273q${i % 2 ? 16 : -16}-30 0-51m0 51q-22-13-15-30`} fill="none" stroke="#9cbea0" strokeWidth="5" strokeLinecap="round" />)}<circle cx="365" cy="248" r="4" fill="#a5c4ad" /></g>;
  return <g><path d="M0 239Q90 211 170 240T350 237 480 241V286H0Z" fill="#3c6857" /><path d="M0 258q120-16 240 0t240 0V286H0Z" fill="#5b7e5c" />
    <g fill="#9cbba5" opacity=".65"><path d="M53 70q-5-14 9-16 6-17 20-6 19-1 16 13 18 12 2 17H60Z" /><path d="M356 92q-6-14 8-16 6-15 19-5 18-1 16 11 17 12 1 17h-37Z" /></g>
    <g fill="none" stroke="#a6bc80" strokeWidth="2" strokeLinecap="round"><path d="m29 249-3-12m4 9 6-8m398 14 3-13m-2 7-7-6" /></g>
    {kind === "fly" && <g><path d="M47 257v-31m385 31v-41" stroke="#b2ca8b" strokeWidth="3" /><g fill="#f5c68f">{[0, 60, 120].map(angle => <ellipse key={angle} cx="47" cy="221" rx="6" ry="14" transform={`rotate(${angle} 47 221)`} />)}</g><circle cx="47" cy="221" r="5" fill="#bc8277" /><g fill="#e4b4c1">{[0, 60, 120].map(angle => <ellipse key={angle} cx="432" cy="211" rx="7" ry="15" transform={`rotate(${angle} 432 211)`} />)}</g><circle cx="432" cy="211" r="5" fill="#f3cc7e" /></g>}
  </g>;
}

export default function MovementScene({ kind, step, playing }: { kind: BodyMovementId; step: number; playing: boolean }) {
  const time = useMovementTime(playing);
  const movement = bodyMovement(kind), pose = bodyMovementPose(kind, time, step);
  return <g className="be-movement" data-movement={kind} data-playing={playing}>
    <Habitat kind={kind} />
    <text x="23" y="31" fill="#b9d4bb" fontSize="13" fontWeight="800" letterSpacing="1.5">{movement.habitat === "копно" ? "НА КОПНО" : movement.habitat === "вода" ? "ВО ВОДА" : "ВО ВОЗДУХ"}</text>
    <g transform={`translate(433 26) scale(${pose.direction} 1)`} stroke="#ffc56d" strokeWidth="2.5" strokeLinecap="round" fill="none"><path d="M-24 0h27m-7-6 7 6-7 6" /></g>
    {movement.habitat === "копно" && <ellipse cx={pose.x} cy={pose.ground + 5} rx={kind === "crawl" ? 46 : kind === "jump" ? 32 - pose.lift * .18 : 24} ry="5" fill="#163e3e" opacity={.28 - pose.lift * .0015} />}
    <g data-movement-position transform={`translate(${pose.x} ${pose.y})`}>
      <g data-movement-facing={pose.direction === 1 ? "right" : "left"} transform={`scale(${pose.direction} 1)`}>
        {kind === "walk" || kind === "run" ? <WalkingChild phase={pose.phase} running={kind === "run"} /> : kind === "jump" ? <Frog phase={pose.phase} lift={pose.lift} /> : kind === "swim" ? <Fish phase={pose.phase} /> : kind === "fly" ? <Butterfly phase={pose.phase} /> : <Snail phase={pose.phase} />}
        {kind === "run" && <path d="M-43-73h-17m13 13h-22m22 13h-13" stroke="#d5d6a8" strokeWidth="2" opacity=".6" strokeLinecap="round" />}
        {kind === "crawl" && <path d="M-51 8h-28m-7 0h-5" stroke="#c4dfbf" strokeWidth="2" strokeLinecap="round" opacity=".6" />}
      </g>
    </g>
    <path d="M16 285H464" stroke="#c1d1aa" strokeOpacity=".25" />
    <text x="23" y="307" fill="#fff1d1" fontSize="16" fontWeight="800">{movement.name}</text>
    <text x="455" y="306" textAnchor="end" fill="#b9d4bb" fontSize="13">{kind === "walk" ? "чекор по чекор" : kind === "run" ? "брзи чекори" : kind === "jump" ? "одраз → лет → доскок" : kind === "swim" ? "опашка + перки" : kind === "fly" ? "замав со крилјата" : "бавно ползење"}</text>
  </g>;
}
