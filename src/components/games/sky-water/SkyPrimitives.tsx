import { useId, type ReactNode } from "react";
import { useSkyTime, loop } from "./SkyMotion";

export function Scene({ label, children, night = false, height = 420, interactive = false }: {label: string; children: ReactNode; night?: boolean; height?: number; interactive?: boolean}) {
  const id = useId().replace(/:/g,"");
  const time = useSkyTime();
  return <svg className="sw-scene" viewBox={`0 0 800 ${height}`} role={interactive ? "group" : "img"} aria-label={label} data-scene-time={time.toFixed(2)}>
    <defs><linearGradient id={`${id}-sky`} x2="0" y2="1"><stop stopColor={night ? "#23365c" : "#b8e8f6"} /><stop offset="1" stopColor={night ? "#5c6590" : "#effbfa"} /></linearGradient></defs>
    <rect width="800" height={height} rx="16" fill={`url(#${id}-sky)`} />{children}
  </svg>;
}

export function Cloud({x=0,y=0,scale=1,face=false,color="#fff",dark=false}: {x?:number;y?:number;scale?:number;face?:boolean;color?:string;dark?:boolean}) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}><path d="M-63 18a24 24 0 0 1 4-47 34 34 0 0 1 64-19 28 28 0 0 1 45 23 22 22 0 0 1 11 43Z" fill={color} stroke={dark ? "#6d8b9f" : "#bdd8df"} strokeWidth="2" />{face && <g fill="#315572"><ellipse cx="-20" cy="-4" rx="3" ry="5" /><ellipse cx="14" cy="-4" rx="3" ry="5" /><path d="M-12 7q10 12 20 0" fill="none" stroke="#315572" strokeWidth="2.5" strokeLinecap="round" /><ellipse cx="-33" cy="8" rx="7" ry="3" fill="#f2b2a0" /><ellipse cx="28" cy="8" rx="7" ry="3" fill="#f2b2a0" /></g>}</g>;
}
export function Sun({x=680,y=70,r=30}: {x?:number;y?:number;r?:number}) {
  return <g transform={`translate(${x} ${y})`}><g stroke="#edb34d" strokeWidth="4" strokeLinecap="round">{Array.from({length:10},(_,i) => <path key={i} transform={`rotate(${i*36})`} d={`M0 ${-r-9}v-9`} />)}</g><circle r={r} fill="#ffd46a" /><path d="M-9 8q9 10 18 0" fill="none" stroke="#9b713a" strokeWidth="2" /><circle cx="-10" cy="-4" r="2.4" fill="#9b713a" /><circle cx="10" cy="-4" r="2.4" fill="#9b713a" /></g>;
}
export function Drop({x=0,y=0,scale=1,face=true,color="#3fadd2"}: {x?:number;y?:number;scale?:number;face?:boolean;color?:string}) {
  return <g transform={`translate(${x} ${y}) scale(${scale})`}><path d="M0-35C-7-22-24-8-24 8a24 24 0 0 0 48 0C24-8 7-22 0-35Z" fill={color} stroke="#257b9d" strokeWidth="2" /><path d="M-14 1q-6 10 1 16" fill="none" stroke="#a3e8f6" strokeWidth="4" strokeLinecap="round" />{face && <g fill="#204a6b"><circle cx="-7" cy="7" r="2.4" /><circle cx="8" cy="7" r="2.4" /><path d="M-5 16q6 7 12 0" fill="none" stroke="#204a6b" strokeWidth="2" /></g>}</g>;
}
export function Tree({x,y,scale=1,kind="leaf",color="#63a98a"}: {x:number;y:number;scale?:number;kind?:string;color?:string}) {
  if(kind==="acacia")return <g transform={`translate(${x} ${y}) scale(${scale})`}><path d="M0 0V-77m0 13-37-24m37 24 38-25" fill="none" stroke="#947052" strokeWidth="9" strokeLinecap="round"/><path d="M-79-91q-1-21 34-22 23-17 43-7 24-15 48 3 34-3 37 25Z" fill={color} stroke="#477c63" strokeWidth="2"/></g>;
  return <g transform={`translate(${x} ${y}) scale(${scale})`}><path d="M0 3V-65" stroke="#947052" strokeWidth="9" strokeLinecap="round" />{kind === "bare" ? <path d="M0-60V-125M0-88l-37-26M0-83l31-30M-17-100l-6-20M18-101l22-5" stroke="#947052" strokeWidth="6" fill="none" strokeLinecap="round" /> : kind === "pine" ? <><path d="M0-126-36-70h15l-29 43H50L21-70h15Z" fill={color} stroke="#447966" strokeWidth="2" /><path d="M0-111V-33" stroke="#ffffff2b" strokeWidth="3" /></> : kind === "palm" ? <><path d="M0-65q-38-58-67-22 39-3 67 22M0-65q35-57 68-23-37-2-68 23M0-65q-9-59-39-48 21 24 39 48M0-65q26-51 49-40-25 16-49 40" fill={color} stroke="#447966" strokeWidth="2" /><circle cx="-5" cy="-63" r="7" fill="#a67d4d" /><circle cx="8" cy="-62" r="6" fill="#a67d4d" /></> : <><path d="M-48-56q-25-39 3-62 13-28 45-16 32-11 46 17 26 31 3 61Z" fill={color} stroke="#447966" strokeWidth="2" /><path d="M0-71-18-89M0-60l18-31" fill="none" stroke="#ffffff44" strokeWidth="3" /></>}</g>;
}

export function Animal({kind,x=0,y=0,scale=1}: {kind:string;x?:number;y?:number;scale?:number}) {
  const furry = ["fox","arctic","bear","hare"].includes(kind);
  const color = kind === "arctic" ? "#eef5f4" : kind === "bear" ? "#96715b" : kind === "giraffe" ? "#edbd63" : kind === "camel" ? "#cda46b" : kind === "hare" ? "#bdb6a7" : "#df986a";
  return <g transform={`translate(${x} ${y}) scale(${scale})`} stroke="#60594d" strokeWidth="2" strokeLinejoin="round">
    {kind === "toucan" ? <><path d="M-20 10q-22-56 2-64 30-9 36 31L8 16Z" fill="#34536a" /><path d="M6-53q59-15 62 15L12-23Z" fill="#f4bc54" /><path d="M-12-12q27-14 24 18l-14 14Z" fill="#fbf7de" /><circle cx="4" cy="-39" r="3" fill="#fff" /><path d="m-7 17-3 16m18-17 7 15" /><path d="M-15 0-35 35-19 29-10 8" fill="#34536a" /></> : <>
      {kind === "giraffe" || kind === "camel" ? <><path d={kind === "camel" ? "M-53 0q-3-34 16-31 12-27 27 0 19-9 31 11L31-56 45-66 57-58 52-8Q42 14 20 12H-25Z" : "M-48 0q-6-33 23-35l35 11 6-77 16-9 13 12-5 98Z"} fill={color} /><path d="M-39 5v40m22-40v40M20 4v41m13-47v47" stroke={color} strokeWidth="11" /><path d="M-40 45h9m-18-4h8m56 4h10m-23-3h9" strokeWidth="3" />{kind === "giraffe" && <><g fill="#a47b45" stroke="none"><circle cx="-28" cy="-20" r="5" /><circle cx="-7" cy="-13" r="6" /><circle cx="27" cy="-63" r="4" /><circle cx="24" cy="-88" r="4" /></g><path d="M24-108v-9m12 9v-10" /></>}<circle cx={kind === "giraffe" ? 34 : 47} cy={kind === "giraffe" ? -100 : -58} r="2.5" fill="#283e46" /></> : furry ? <><ellipse cx="-13" cy="-4" rx={kind === "bear" ? 42 : 34} ry={kind === "bear" ? 27 : 20} fill={color} /><path d={kind === "hare" ? "M10-9 7-54 15-56 24-29 28-62 37-61 35-15Z" : "M5-15 4-50 19-43 38-51 43-14Z"} fill={color} /><ellipse cx="25" cy="-16" rx="24" ry="22" fill={color} /><path d="M24-5 49-9 36 5Z" fill={kind === "fox" ? "#fff0d9" : color} /><path d="M-39 0q-43-26-52-11 9 37 45 22" fill={color} /><path d="M-82-3q3 15 12 16l-14 5-7-17" fill="#fbf5e7" stroke="none" /><path d="M-30 13v20m23-19v19m27-19v19" stroke={color} strokeWidth="11" /><circle cx="30" cy="-22" r="3" fill="#283e46" /><circle cx="48" cy="-8" r="3.5" fill="#283e46" /></> : null}
    </>}
  </g>;
}

export function pointAlong(points: readonly (readonly number[])[], progress: number) {
  const distances = points.slice(1).map((p,i) => Math.hypot(p[0]-points[i][0],p[1]-points[i][1]));
  const length = distances.reduce((sum,n) => sum+n,0);
  let distance = Math.min(1,Math.max(0,progress))*length;
  for(let i=0;i<distances.length;i++) {if(distance <= distances[i] || i === distances.length-1) {const p=distances[i] ? distance/distances[i] : 0;return [points[i][0]+(points[i+1][0]-points[i][0])*p,points[i][1]+(points[i+1][1]-points[i][1])*p];}distance-=distances[i];}
  return points[0];
}
export function FlowDots({points,count=8,duration=6,color="#317eae",size=5,offset=0}: {points:readonly (readonly number[])[];count?:number;duration?:number;color?:string;size?:number;offset?:number}) {
  const time=useSkyTime();
  return <g aria-hidden="true">{Array.from({length:count},(_,i) => {const [x,y]=pointAlong(points,loop(time,duration,i/count+offset));return <circle key={i} cx={x} cy={y} r={size} fill={color} stroke="#ffffff99" strokeWidth="1" />;})}</g>;
}

export function SceneLabel({x,y,children,color="#264d69",anchor="start"}: {x:number;y:number;children:ReactNode;color?:string;anchor?:"start"|"middle"|"end"}) {return <text x={x} y={y} textAnchor={anchor} fill={color} fontSize="18" fontFamily="Nunito, sans-serif" fontWeight="800">{children}</text>;}
