import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";

const MotionContext = createContext(0);
export const useSkyTime = () => useContext(MotionContext);

export function useReducedSkyMotion() {
  const [reduced,setReduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    const update = () => setReduced(media.matches);
    media.addEventListener("change",update);
    return () => media.removeEventListener("change",update);
  },[]);
  return reduced;
}

// One bounded clock for the current scene. Pausing preserves the frame; switching
// activities unmounts its subscribers. Hidden tabs and reduced-motion users do not tick.
export function SkyMotion({ playing, children }: { playing: boolean; children: ReactNode }) {
  const [time,setTime] = useState(0);
  const elapsed = useRef(0);
  useEffect(() => {
    if (!playing || typeof requestAnimationFrame === "undefined") return;
    let frame = 0;
    let previous: number | null = null;
    let published = 0;
    const tick = (now: number) => {
      if (!document.hidden) {
        if (previous !== null) elapsed.current += Math.min(100,now-previous)/1000;
        if (now-published >= 50) {setTime(elapsed.current);published=now;}
      }
      previous=now;
      frame=requestAnimationFrame(tick);
    };
    frame=requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  },[playing]);
  return <MotionContext.Provider value={time}>{children}</MotionContext.Provider>;
}

export const loop = (time: number, duration = 6, offset = 0) => ((time/duration+offset)%1+1)%1;
export const wave = (time: number, scale = 1, offset = 0) => Math.sin(time*scale+offset);
