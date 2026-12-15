import { useEffect, useRef, useState } from "react";
import { clamp, type ForceExperiment, type ForceTopicId } from "@/data/forcePark";

const round = (value: number) => Math.round(value);
const bottleNames = ["empty", "half", "full"];
const positions = ["left", "right", "above", "below"];
const earthPlaces = ["north", "east", "south", "west"];
export function forcePlaybackFrame(id: ForceTopicId, base: ForceExperiment, progress: number, cycle = 0): ForceExperiment {
  const p = clamp(progress, 0, 1), next = { ...base };
  if (["observer", "paths", "direction", "surface", "fall", "pulley", "wedge", "wheel"].includes(id)) next.value = round(p * 100);
  if (["lever", "ramp", "parachute"].includes(id)) next.other = round(p * 100);
  if (id === "pushpull") next.other = round(p * 20) / 10;
  if (id === "acceleration") next.value = round(p * 40) / 10;
  if (id === "race") next.value = round(p * 80) / 10;
  if (id === "journey") next.value = round(p * 100) / 10;
  if (id === "sprint") next.value = round(p < .3 ? p * 10 : 3 + (p - .3) / .7 * 997);
  if (id === "gears" || id === "screw") next.value = round(p * 8);
  if (id === "measure") { next.value = round(base.value + (base.other - base.value) * p); next.other = round(base.other + (base.value - base.other) * p); }
  if (id === "deform") { const end = (cycle + (base.value > 50 ? 1 : 0)) % 2 ? 0 : 100; next.value = round(base.value + (end - base.value) * p); }
  if (id === "load") next.value = 1 + round(p * 2);
  if (id === "meter") { const index = Math.min(2, Math.floor(p * 3)); next.choice = bottleNames[index]; next.value = [1, 3, 5][index]; }
  if (id === "position") next.choice = positions[Math.min(3, Math.floor(p * 4))];
  if (id === "gravity") { next.choice = earthPlaces[Math.min(3, Math.floor(p * 4))]; next.step = round(p * 100); }
  if (id === "balance" || id === "friction" || id === "compound" || id === "everyday") next.step = round(p * 100);
  return next;
}
function initialFraction(id: ForceTopicId, state: ForceExperiment) {
  if (["balance", "friction", "compound", "everyday"].includes(id)) return state.step / 100;
  if (["observer", "paths", "direction", "surface", "fall", "pulley", "wedge", "wheel"].includes(id)) return state.value / 100;
  if (["lever", "ramp", "parachute"].includes(id)) return state.other / 100;
  if (id === "pushpull") return state.other / 2;
  if (id === "acceleration") return state.value / 4;
  if (id === "race" || id === "gears" || id === "screw") return state.value / 8;
  if (id === "journey") return state.value / 10;
  if (id === "sprint") return state.value <= 3 ? state.value / 10 : .3 + (state.value - 3) / 997 * .7;
  if (id === "load") return (state.value - 1) / 2;
  if (id === "meter") return Math.max(0, bottleNames.indexOf(state.choice)) / 3;
  if (id === "position") return Math.max(0, positions.indexOf(state.choice)) / 4;
  if (id === "gravity") return Math.max(0, earthPlaces.indexOf(state.choice)) / 4;
  return 0;
}

// Animate the same model values used by the controls. Automatic play never earns discoveries.
export function useForcePlayback(id: ForceTopicId, state: ForceExperiment, playing: boolean, onChange: (state: ForceExperiment) => void) {
  const latest = useRef({ state, onChange }); latest.current = { state, onChange };
  const [clock, setClock] = useState({ progress: 0, cycle: 0, started: false, resetting: false });
  const readingClock = useRef({ key: "", progress: 0 });
  const key = id === "review" ? `${id}:${state.step}` : id === "glossary" ? `${id}:${state.value}` : id;
  useEffect(() => {
    if (!playing || typeof requestAnimationFrame !== "function") { setClock(old => ({ ...old, resetting: false })); return; }
    const base = latest.current.state, reading = id === "review" || id === "glossary";
    const duration = id === "gears" || id === "screw" ? 5200 : 6500, hold = 900;
    const offset = (reading ? readingClock.current.key === key ? readingClock.current.progress : 0 : clamp(initialFraction(id, base), 0, 1)) * duration;
    let frame = 0, origin = 0, last = 0;
    const tick = (now: number) => {
      if (!origin) origin = now;
      const elapsed = now - origin - 1200;
      if (elapsed >= 0 && now - last >= 40) {
        last = now;
        const total = offset + elapsed, cycle = Math.floor(total / (duration + hold)), phase = total % (duration + hold);
        const progress = clamp(phase / duration, 0, 1), resetting = cycle > 0 && phase < 160;
        if (reading) { readingClock.current = { key, progress }; setClock({ progress, cycle, started: true, resetting }); }
        else {
          setClock(old => old.resetting === resetting && old.started ? old : { progress: 0, cycle: 0, started: true, resetting });
          const next = forcePlaybackFrame(id, base, progress, cycle), current = latest.current.state;
          if (["choice", "mode", "value", "other", "step"].some(field => next[field as keyof ForceExperiment] !== current[field as keyof ForceExperiment])) latest.current.onChange({ ...next, seen: current.seen, records: current.records });
        }
      }
      frame = requestAnimationFrame(tick);
    };
    frame = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(frame);
  }, [id, key, playing]);
  // New words/questions retain their own opening frame until the next demonstration starts.
  useEffect(() => { readingClock.current = { key, progress: 0 }; setClock({ progress: 0, cycle: 0, started: false, resetting: false }); }, [key]);
  return clock;
}
