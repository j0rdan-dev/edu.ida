import type { ReactNode } from "react";

export function HealthChild({ x = 240, y = 146, scale = 1, mood = "happy", action = "", phase = 0 }: { x?: number; y?: number; scale?: number; mood?: string; action?: string; phase?: number }) {
  const swing = phase % 2 ? 14 : -14;
  return <g transform={`translate(${x} ${y}) scale(${scale})`} strokeLinecap="round" strokeLinejoin="round">
    <ellipse cy="124" rx="49" ry="7" fill="#647f9130" />
    <g fill="none" strokeWidth="16" stroke="#d69b77"><path d={action === "move" ? `M-14 64-23 89l${swing} 27` : "M-14 64-16 113"} /><path d={action === "move" ? `M14 64 23 89l${-swing} 27` : "M14 64 16 113"} /></g>
    <path d="m-18 114-7 6h20m20-6 8 6H6" stroke="#657bba" strokeWidth="12" fill="none" />
    <path d="M-28 45h56l-3 25H4L0 58-4 70h-21Z" fill="#7388b7" />
    <path d="M-27-3q27-10 54 0l7 49q-34 12-68 0Z" fill="#efa996" stroke="#cf8b81" strokeWidth="2" />
    <path d={action === "elbow" ? "M-28 7-34 30 10-7" : action === "drink" ? "M28 7 45 12 24-24" : action === "move" ? `M-28 8-39 ${27 + swing}m67-8 18 ${20 - swing}` : "M-28 8-41 43m69-35 13 35"} stroke="#d69b77" strokeWidth="13" fill="none" />
    <path d="M0-17V-3" stroke="#d69b77" strokeWidth="13" />
    <ellipse cy="-43" rx="32" ry="35" fill="#e7b38c" /><path d="M-31-35q-16-44 22-48 35-2 41 28l-21-10-15 6-11-7-9 31Z" fill="#6d5747" />
    {mood === "sleep" ? <path d="M-19-41q7 6 12 0m14 0q7 6 12 0" fill="none" stroke="#4d555e" strokeWidth="2.5" /> : <g fill="#4d555e"><circle cx="-13" cy="-41" r="3" /><circle cx="13" cy="-41" r="3" /></g>}
    <ellipse cx="-22" cy="-29" rx="6" ry="3" fill="#dc8f83" opacity=".55" /><ellipse cx="22" cy="-29" rx="6" ry="3" fill="#dc8f83" opacity=".55" />
    <path d={mood === "ill" ? "M-10-20q10-6 20 0" : "M-9-23q9 9 18 0"} stroke="#976b65" fill="none" strokeWidth="2.5" />
    {mood === "ill" && <><path d="M-21-51 8-47" stroke="#fff5cf" strokeWidth="9" /><circle cx="26" cy="-22" r="3" fill="#df857f" /></>}
    {action === "mask" && <><path d="M-26-34q26-8 52 0l-5 23q-21 13-42 0Z" fill="#c2dbdf" stroke="#7fa6ba" strokeWidth="2" /><path d="M-17-26H17m-16 7h15" stroke="#90b8c7" strokeWidth="2" /></>}
    {action === "drink" && <path d="m21-30 14-3 5 20-15 2Z" fill="#b0d7e5" stroke="#6fa0bb" strokeWidth="2" />}
  </g>;
}
export function HealthHouse({ x, y, kind = "home", scale = 1 }: { x: number; y: number; kind?: string; scale?: number }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}><rect x="-41" y="-10" width="82" height="76" rx="7" fill={kind === "clinic" ? "#f9dfbd" : "#e8b5a4"} stroke="#bb9690" strokeWidth="2" /><path d="m-50-9 50-36L50-9Z" fill="#7289bc" /><rect x="-11" y="27" width="23" height="39" rx="3" fill="#9eaec7" /><rect x="-31" y="9" width="16" height="18" rx="3" fill="#fff2c4" /><rect x="17" y="9" width="16" height="18" rx="3" fill="#fff2c4" />{kind === "clinic" && <path d="M-4-18v23m-12-12h24" stroke="#e29a8c" strokeWidth="7" />}</g>;
}
export function HealthMicrobe({ x, y, scale = 1, kind = "virus", color = "#d98e9c" }: { x: number; y: number; scale?: number; kind?: string; color?: string }) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}><g className="hh-wiggle">{kind === "virus" ? <>{Array.from({ length: 10 }, (_, i) => <g key={i} transform={`rotate(${i * 36})`}><path d="M0-21V-35" stroke={color} strokeWidth="4" /><circle cy="-36" r="4" fill={color} /></g>)}<circle r="25" fill={color} stroke="#a47086" strokeWidth="2" /><path d="M-14-5q8-14 14 0t14 0m-18 13q9 7 16-3" fill="none" stroke="#f7d4cd" strokeWidth="3" /></> : <><rect x="-36" y="-20" width="72" height="40" rx="21" fill={color} stroke="#7b9c9b" strokeWidth="2" /><path d="M-19-2q6-12 12 0t12 0 12 0M35 3q22-18 32-4t28 0" fill="none" stroke="#e4efd6" strokeWidth="3" />{[-20, 0, 20].map(a => <path key={a} d={`M${a}-20v-8m0 48v8`} stroke={color} strokeWidth="3" />)}</>}</g></g>;
}
export function HealthHand({ x, y, mirror = false, active = "", clean = false }: { x: number; y: number; mirror?: boolean; active?: string; clean?: boolean }) {
  return <g transform={`translate(${x} ${y}) scale(${mirror ? -1 : 1} 1)`}><path d="M-30 98-40 30q-3-13 8-15 9-1 15 15l-1-69q1-14 11-12 8 2 8 12l4 50 2-75q1-13 11-11 9 1 8 14l-1 70 8-63q2-12 11-10 9 2 6 15l-5 67 9-37q3-11 12-7 9 4 5 15L57 72 30 98Z" fill="#edc09c" stroke="#c19480" strokeWidth="2.5" strokeLinejoin="round" /><path d="M-17 40q16-13 40 3M-15 66q18-9 34-1" fill="none" stroke="#d5a58c" strokeWidth="2" />{active === "palm" && <ellipse cy="44" rx="23" ry="28" fill="#f2ce7e" opacity=".65" />}{active === "between" && <path d="M-3 5 10 16 26 6 39 20" fill="none" stroke="#91bfcc" strokeWidth="9" opacity=".7" />}{active === "nails" && <g fill="#fff3d9">{[[-9, -39], [14, -65], [36, -44]].map(([cx, cy]) => <ellipse key={cx} cx={cx} cy={cy} rx="6" ry="9" />)}</g>}{!clean && [0, 1, 2, 3, 4].map(i => <circle key={i} cx={-12 + i * 11} cy={27 + (i % 3) * 13} r="3.5" fill="#9a9c6b" />)}</g>;
}
export function HealthHit({ x, y, width = 136, height = 72, name, active, onClick }: { x: number; y: number; width?: number; height?: number; name: string; active: boolean; onClick?: () => void }) {
  return <g className={onClick ? "hh-hit" : undefined} role={onClick ? "button" : undefined} aria-label={onClick ? `Покажи: ${name}` : undefined} aria-pressed={onClick ? active : undefined} tabIndex={onClick ? 0 : undefined} onKeyDown={onClick ? event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onClick(); } } : undefined} onClick={onClick}><rect x={x} y={y} width={width} height={height} rx="15" fill={active ? "#7b91bc" : "#fff9eb"} stroke={active ? "#6176a4" : "#c9cdd2"} strokeWidth="1.5" /><text x={x + width / 2} y={y + height / 2 + 5} textAnchor="middle" fill={active ? "#fffaf0" : "#59647d"} fontSize={name.length > 16 ? 12 : 14} fontWeight="800">{name}</text></g>;
}
export function HealthFood({ kind, x, y, scale = 1 }: { kind: string; x: number; y: number; scale?: number }) {
  const emoji: Record<string, string> = { fruit: "🍎", veg: "🥦", grain: "🍞", protein: "🫘", calcium: "🥛" };
  return <text x={x} y={y} fontSize={46 * scale} textAnchor="middle" dominantBaseline="central">{emoji[kind] || "🍎"}</text>;
}
export function HealthSceneFrame({ label, children }: { label: string; children: ReactNode }) {
  return <svg viewBox="0 0 480 320" className="hh-scene" role="img" aria-label={label} xmlns="http://www.w3.org/2000/svg"><rect width="480" height="320" rx="20" fill="#e5eaf0" /><circle cx="431" cy="42" r="65" fill="#f9ebc4" opacity=".8" /><path d="M0 279q100-24 220-2t260-1v44H0Z" fill="#d1dabe" />{children}</svg>;
}
