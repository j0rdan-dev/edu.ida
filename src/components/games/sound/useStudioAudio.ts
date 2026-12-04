import { useCallback, useEffect, useRef, useState } from "react";
import { renderSoundCue, type SoundCue } from "./soundAudio";

type Voice = {source:AudioBufferSourceNode;gain:GainNode;stopping:boolean};
const MASTER_GAIN = .16;

export function useStudioAudio() {
  // Exercise buttons start playback. Loading the page creates no audio context.
  const [enabled,setEnabled] = useState(true);
  const [message,setMessage] = useState("");
  const context = useRef<AudioContext | null>(null);
  const voices = useRef(new Set<Voice>());
  const mounted = useRef(true);
  const allowed = useRef(true);
  const generation = useRef(0);
  const stopVoices = useCallback((immediate=false) => {
    for(const voice of voices.current) {
      if(voice.stopping && !immediate)continue;
      voice.stopping = true;
      const now = context.current?.currentTime ?? 0;
      try {
        if(immediate) {
          voice.source.stop();voice.source.disconnect();voice.gain.disconnect();voices.current.delete(voice);
        } else {
          voice.gain.gain.cancelScheduledValues(now);
          voice.gain.gain.setValueAtTime(voice.gain.gain.value,now);
          voice.gain.gain.linearRampToValueAtTime(0,now+.025);
          voice.source.stop(now+.03);
        }
      } catch {voice.source.disconnect();voice.gain.disconnect();voices.current.delete(voice);}
    }
  },[]);
  const stop = useCallback(() => {generation.current++;stopVoices();},[stopVoices]);
  useEffect(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;generation.current++;stopVoices(true);
      void context.current?.close().catch(()=>{});context.current = null;
    };
  },[stopVoices]);
  const toggle = () => {
    allowed.current = !allowed.current;
    setEnabled(allowed.current);setMessage("");stop();
  };
  const play = (cue:SoundCue) => {
    stop();
    const request = generation.current;
    if(!allowed.current || !mounted.current)return;
    const fail = () => {
      if(!mounted.current || generation.current !== request)return;
      stop();allowed.current = false;setEnabled(false);
      setMessage("Звучниот пример не може да се пушти. Продолжи да истражуваш преку приказите.");
    };
    try {
      const Audio = window.AudioContext || (window as Window & {webkitAudioContext?:typeof AudioContext}).webkitAudioContext;
      if(!Audio)throw Error("unavailable");
      if(!context.current || context.current.state === "closed")context.current = new Audio();
      const current = context.current;
      const start = () => {
        if(!mounted.current || !allowed.current || request !== generation.current || context.current !== current)return;
        try {
          const rendered = renderSoundCue(cue,current.sampleRate);
          const buffer = current.createBuffer(1,rendered.samples.length,rendered.sampleRate);
          buffer.getChannelData(0).set(rendered.samples);
          const source = current.createBufferSource();
          const gain = current.createGain();
          const voice:Voice = {source,gain,stopping:false};
          source.buffer = buffer;source.loop = rendered.loop;
          gain.gain.setValueAtTime(0,current.currentTime);
          gain.gain.linearRampToValueAtTime(MASTER_GAIN*rendered.amplitude,current.currentTime+.015);
          source.connect(gain);gain.connect(current.destination);
          source.onended = () => {voices.current.delete(voice);source.disconnect();gain.disconnect();};
          voices.current.add(voice);source.start();
        } catch {fail();}
      };
      if(current.state === "running")start();
      else void current.resume().then(start).catch(fail);
    } catch {fail();}
  };
  return {enabled,message,toggle,play,stop};
}
