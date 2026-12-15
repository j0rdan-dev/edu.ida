import type { ReactNode } from "react";

export function Arrow({ x1, y1, x2, y2, color = "#55446b", label }: { x1: number; y1: number; x2: number; y2: number; color?: string; label?: string }) {
  const angle = Math.atan2(y2 - y1, x2 - x1);
  const wing = 7;
  const tip = 12;
  const d = `M${x2 - tip * Math.cos(angle) + wing * Math.sin(angle)} ${y2 - tip * Math.sin(angle) - wing * Math.cos(angle)}L${x2} ${y2}L${x2 - tip * Math.cos(angle) - wing * Math.sin(angle)} ${y2 - tip * Math.sin(angle) + wing * Math.cos(angle)}`;
  return <g fill="none" stroke={color} strokeWidth="4" strokeLinecap="round" strokeLinejoin="round"><path d={`M${x1} ${y1}L${x2} ${y2}`} /><path d={d} />{label && <text x={(x1 + x2) / 2 + (Math.abs(x2 - x1) < 25 ? 13 : 0)} y={(y1 + y2) / 2 - 11} textAnchor={Math.abs(x2 - x1) < 25 ? "start" : "middle"} stroke="none" fill={color} fontSize="14" fontWeight="800">{label}</text>}</g>;
}

export function ForceHit({ x, y, width = 136, height = 72, name, active, onClick }: { x: number; y: number; width?: number; height?: number; name: string; active: boolean; onClick?: () => void }) {
  return <g className={onClick ? "fp-hit" : undefined} role={onClick ? "button" : undefined} aria-label={onClick ? `Покажи: ${name}` : undefined} aria-pressed={onClick ? active : undefined} tabIndex={onClick ? 0 : undefined} onClick={onClick} onKeyDown={onClick ? event => { if (event.key === "Enter" || event.key === " ") { event.preventDefault(); onClick(); } } : undefined}>
    <rect x={x} y={y} width={width} height={height} rx="14" fill={active ? "#55446b" : "#fff9e9"} stroke={active ? "#55446b" : "#cbbfcf"} strokeWidth="2" />
    <text x={x + width / 2} y={y + height / 2 + 5} textAnchor="middle" fill={active ? "#fff9e9" : "#55446b"} fontSize={name.length > 18 ? 12 : 14} fontWeight="800">{name}</text>
  </g>;
}

export function Gear({ x, y, radius = 42, teeth = 12, angle = 0, color = "#efbd58", highlight = false }: { x: number; y: number; radius?: number; teeth?: number; angle?: number; color?: string; highlight?: boolean }) {
  const points = Array.from({ length: teeth }, (_, i) => {
    const turn = Math.PI * 2 / teeth;
    return [[-.5, radius - 5], [-.29, radius - 5], [-.2, radius + 5], [.2, radius + 5], [.29, radius - 5], [.5, radius - 5]].map(([phase, r]) => `${Math.cos((i + phase) * turn) * r},${Math.sin((i + phase) * turn) * r}`).join(" ");
  }).join(" ");
  return <g transform={`translate(${x} ${y})`}><g className="fp-mechanism" style={{ transform: `rotate(${angle}deg)` }}>
    <polygon points={points} fill={color} stroke={highlight ? "#55446b" : "#a68b73"} strokeWidth={highlight ? 3 : 2} strokeLinejoin="round" />
    <circle r={radius * .64} fill="#fff9e9" stroke="#b5a8b4" strokeWidth="2" />
    {Array.from({ length: 4 }, (_, i) => <path key={i} transform={`rotate(${i * 90})`} d={`M0 ${-radius * .59}V${-radius * .19}`} stroke={color} strokeWidth={Math.max(5, radius * .18)} strokeLinecap="round" />)}
    <circle r={Math.max(5, radius * .16)} fill="#55446b" /><circle cx={radius * .77} r="3.5" fill="#fff9e9" />
  </g></g>;
}

export function ForceWheel({ x, y, radius = 27, angle = 0, highlight = false }: { x: number; y: number; radius?: number; angle?: number; highlight?: boolean }) {
  return <g transform={`translate(${x} ${y})`}><circle r={radius + 3} fill="#55446b" /><g className="fp-mechanism" style={{ transform: `rotate(${angle}deg)` }}><circle r={radius - 3} fill="#fff9e9" stroke={highlight ? "#efbd58" : "#b4a6b9"} strokeWidth={highlight ? 7 : 3} />{[0, 60, 120].map(a => <path key={a} transform={`rotate(${a})`} d={`M${-radius + 5} 0H${radius - 5}`} stroke="#b3a2b9" strokeWidth="3" />)}<circle r="7" fill={highlight ? "#db9078" : "#55446b"} /><circle cy={-radius + 4} r="4" fill="#db9078" /></g></g>;
}

export function ForceFrame({ label, children }: { label: string; children: ReactNode }) {
  return <svg viewBox="0 0 480 320" className="fp-scene" role="img" aria-label={label} xmlns="http://www.w3.org/2000/svg"><rect width="480" height="320" rx="20" fill="#f7f1e5" /><path d="M0 263q110-15 242 0t238-3v60H0Z" fill="#dce5d6" /><circle cx="433" cy="39" r="52" fill="#f4d994" opacity=".65" /><path d="M26 28h15m-7-7v15M405 105h11m-5-5v11" stroke="#d7cbd8" strokeWidth="2" strokeLinecap="round" />{children}</svg>;
}

export function ForceParkCover() {
  return <svg viewBox="0 0 480 360" role="img" aria-label="Парк со лост, макара, тркала и запчаници" xmlns="http://www.w3.org/2000/svg">
    <rect width="480" height="360" rx="30" fill="#f7f1e5" /><circle cx="390" cy="68" r="47" fill="#f2cf7d" /><path d="M0 270q100-32 232 0t248-14v104H0Z" fill="#c6d8c8" /><path d="M73 360q20-59 98-70t77-77" fill="none" stroke="#fff9e9" strokeWidth="31" />
    <g fill="#a5bdac"><path d="M34 182q-31-16-10-40-15-35 21-42 36-13 43 18 32 20 5 45 7 27-27 28Z" /><path d="M414 246q-23-20-6-42-15-24 14-40 29-11 37 17 26 15 8 37 2 26-25 25Z" /></g><path d="M57 157v112m379-55v80" stroke="#9c8975" strokeWidth="10" strokeLinecap="round" />
    <path d="M305 249V94h89v155" stroke="#9e8da9" strokeWidth="11" fill="none" strokeLinecap="round" /><path d="M316 108h68" stroke="#fff9e9" strokeWidth="3" /><path d="M336 201V126a13 13 0 0 1 26 0v73" stroke="#736079" strokeWidth="3" fill="none" /><ForceWheel x={349} y={126} radius={14} angle={20} /><rect x="322" y="199" width="28" height="33" rx="4" fill="#db9078" stroke="#a16e6c" strokeWidth="2" /><path d="M331 209h10" stroke="#ffe6cb" strokeWidth="3" /><Arrow x1={376} y1={160} x2={376} y2={195} color="#db9078" />
    <path d="m78 287 33-52 33 52Z" fill="#55446b" /><g transform="rotate(-11 111 236)"><rect x="41" y="225" width="144" height="15" rx="7" fill="#efbd58" stroke="#b99962" strokeWidth="2" /><path d="M60 224v-23m106 23v-23" stroke="#a7836f" strokeWidth="4" /><rect x="47" y="195" width="26" height="9" rx="4" fill="#db9078" /><rect x="153" y="195" width="26" height="9" rx="4" fill="#db9078" /></g><circle cx="111" cy="236" r="6" fill="#fff9e9" />
    <rect x="151" y="102" width="119" height="98" rx="13" fill="#e4d9df" stroke="#b9a9bb" strokeWidth="2" /><g className="fp-cover-gears"><Gear x={190} y={151} radius={26} teeth={10} angle={8} /><Gear x={238} y={151} radius={22} teeth={8} angle={-10} color="#db9078" /></g><path d="M181 102V84h58v18" fill="none" stroke="#8a7a95" strokeWidth="6" />
    <g transform="translate(283 279)"><ForceWheel x={-35} y={11} radius={20} angle={20} /><ForceWheel x={35} y={11} radius={20} angle={20} /><path d="M-50-18H45l-9 23h-72Z" fill="#efbd58" stroke="#aa8c63" strokeWidth="2" /><rect x="-18" y="-43" width="33" height="25" rx="5" fill="#db9078" /><path d="M45-14 65-37h12" fill="none" stroke="#55446b" strokeWidth="4" strokeLinecap="round" /></g>
    <g transform="translate(105 102)"><path d="m-23 13 23-28 23 28Z" fill="#db9078" /><rect x="-17" y="13" width="34" height="41" rx="5" fill="#fff9e9" stroke="#c9bcae" strokeWidth="2" /><path d="M-7 32h14m-7-7v14" stroke="#9ebdb0" strokeWidth="4" /></g><path d="M21 321h438" stroke="#9db6a3" strokeWidth="2" strokeDasharray="4 9" />
  </svg>;
}
