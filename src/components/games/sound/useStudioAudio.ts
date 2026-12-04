import { useEffect, useRef, useState } from "react";
import { clampSound } from "@/data/soundModels";

export function useStudioAudio() {
  const [enabled,setEnabled] = useState(false);
  const [message,setMessage] = useState("");
  const context = useRef<AudioContext | null>(null);
  const sources = useRef(new Map<OscillatorNode,GainNode>());
  const mounted = useRef(true);
  const allowed = useRef(false);
  const resuming = useRef(false);
  const stop = () => {
    for (const [oscillator,gain] of sources.current) { try { oscillator.stop(); } catch { /* Already ended. */ } oscillator.disconnect(); gain.disconnect(); }
    sources.current.clear();
  };
  useEffect(() => {
    mounted.current = true;
    return () => { mounted.current = false; allowed.current = false; stop(); void context.current?.close().catch(() => {}); context.current = null; };
  },[]);
  const toggle = async () => {
    if (resuming.current) return;
    if (allowed.current) { allowed.current = false; setEnabled(false); stop(); return; }
    resuming.current = true;
    try {
      const Audio = window.AudioContext || (window as Window & {webkitAudioContext?: typeof AudioContext}).webkitAudioContext;
      if (!Audio) throw Error("unavailable");
      if (!context.current || context.current.state === "closed") context.current = new Audio();
      const current = context.current;
      await current.resume();
      if (!mounted.current || context.current !== current) return;
      allowed.current = true; setEnabled(true); setMessage("");
    } catch {
      if (mounted.current) { setMessage("Звукот не е достапен. Сите станици можат да се истражуваат преку сликите и контролите."); setEnabled(false); allowed.current = false; }
    } finally { resuming.current = false; }
  };
  const play = (frequency=330,amplitude=.5) => {
    const current = context.current;
    if (!allowed.current || !current || current.state !== "running") return;
    stop();
    try {
    const oscillator = current.createOscillator();
    const gain = current.createGain();
    const now = current.currentTime;
    oscillator.type = "sine";
    oscillator.frequency.value = clampSound(frequency,110,880);
    const level = .045 * clampSound(amplitude,.1,1);
    gain.gain.setValueAtTime(0,now);
    gain.gain.linearRampToValueAtTime(level,now+.025);
    gain.gain.setValueAtTime(level,now+.38);
    gain.gain.linearRampToValueAtTime(0,now+.45);
    oscillator.connect(gain); gain.connect(current.destination);
    oscillator.onended = () => { sources.current.delete(oscillator); oscillator.disconnect(); gain.disconnect(); };
    sources.current.set(oscillator,gain);
    oscillator.start(now); oscillator.stop(now+.48);
    } catch { stop(); allowed.current = false; setEnabled(false); setMessage("Звучниот пример не може да се пушти. Продолжи да истражуваш преку приказите."); }
  };
  return {enabled,message,toggle,play,stop};
}
