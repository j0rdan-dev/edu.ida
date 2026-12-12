import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";

const LightTime = createContext(0);
export const useLightTime = () => useContext(LightTime);
export const wave = (time: number, speed = 1, offset = 0) => Math.sin(time * speed + offset);
export const phase = (time: number, duration = 6, offset = 0) => ((time / duration + offset) % 1 + 1) % 1;
export function useLightReducedMotion() {
  const [reduced, setReduced] = useState(() => window.matchMedia("(prefers-reduced-motion: reduce)").matches);
  useEffect(() => { const media = window.matchMedia("(prefers-reduced-motion: reduce)"); const update = () => setReduced(media.matches); media.addEventListener("change", update); return () => media.removeEventListener("change", update); }, []);
  return reduced;
}
export function LightMotion({ playing, children }: { playing: boolean; children: ReactNode }) {
  const [time, setTime] = useState(0), elapsed = useRef(0);
  useEffect(() => {
    if (!playing || typeof requestAnimationFrame === "undefined") return;
    let frame = 0, last: number | null = null, published = 0;
    const tick = (now: number) => { if (!document.hidden && last !== null) { elapsed.current += Math.min(now - last, 100) / 1000; if (now - published > 50) { setTime(elapsed.current); published = now; } } last = now; frame = requestAnimationFrame(tick); };
    frame = requestAnimationFrame(tick); return () => cancelAnimationFrame(frame);
  }, [playing]);
  return <LightTime.Provider value={time}>{children}</LightTime.Provider>;
}
