import { clampSound } from "@/data/soundModels";

export type SoundTimbre = "tone" | "speaker" | "drum" | "guitar" | "ruler" | "tuning-fork" | "bottle" | "rubber-band" | "message" | "room" | "conversation" | "mower" | "music";
export interface SoundCue {
  timbre: SoundTimbre;
  frequency?: number;
  amplitude?: number;
  transmission?: number;
  compare?: boolean;
  loop?: boolean;
}
export type StudioPlay = (cue: SoundCue) => void;

const cueDurations: Record<SoundTimbre,number> = {
  tone:1.1,speaker:1.1,drum:.85,guitar:1.65,ruler:1.1,"tuning-fork":1.7,bottle:1.3,"rubber-band":1.25,message:1.25,room:2,conversation:2,mower:2,music:2,
};

// Local, deterministic sound illustrations. Comparisons reuse the exact same signal.
// Playback levels are independent of the example dB readings in the noise map.
export function renderSoundCue(cue:SoundCue,sampleRate:number) {
  const rate = Math.round(clampSound(sampleRate,8000,192000));
  const frequency = clampSound(cue.frequency ?? 330,110,880);
  const duration = cueDurations[cue.timbre];
  const segment = new Float32Array(Math.ceil(rate*duration));
  let randomState = 2463534242;
  let lowNoise = 0;
  const noise = () => {randomState ^= randomState << 13;randomState ^= randomState >>> 17;randomState ^= randomState << 5;return (randomState >>> 0)/2147483648-1;};
  const sine = (hz:number,time:number) => Math.sin(2*Math.PI*hz*time);
  const harmonics = (hz:number,time:number,brightness=1) => sine(hz,time)+.32*brightness*sine(hz*2,time)+.16*brightness*sine(hz*3,time)+.07*brightness*sine(hz*4,time);
  const edge = (time:number,end:number,attack=.025,release=.12) => Math.min(1,time/attack,(end-time)/release);
  for(let i=0;i<segment.length;i++) {
    const time = i/rate;
    const n = noise();
    lowNoise += .045*(n-lowNoise);
    let value = 0;
    switch(cue.timbre) {
      case "tone": case "speaker": value = sine(frequency,time)*edge(time,duration);break;
      case "drum": {
        const base = frequency*.42;
        const phase = 2*Math.PI*(base*time+frequency*.58*.035*(1-Math.exp(-time/.035)));
        value = .85*Math.sin(phase)*Math.exp(-time*6)+.23*n*Math.exp(-time*45);break;
      }
      case "guitar": value = harmonics(frequency,time,Math.exp(-time*3))*Math.exp(-time*2.6)*Math.min(1,time/.005)+.025*n*Math.exp(-time*45);break;
      case "rubber-band": value = (sine(frequency,time)+.4*sine(frequency*2,time)+.2*sine(frequency*3.01,time))*Math.exp(-time*4)*Math.min(1,time/.008);break;
      case "ruler": value = (sine(frequency,time)+.35*sine(frequency*2.76,time)+.15*sine(frequency*5.4,time))*Math.exp(-time*3.3)*Math.min(1,time/.005);break;
      case "tuning-fork": value = (sine(frequency,time)+.05*sine(frequency*6.25,time)*Math.exp(-time*12))*Math.exp(-time*.9)*Math.min(1,time/.008);break;
      case "bottle": value = (.8*sine(frequency,time)+.06*sine(frequency*2,time)+.65*lowNoise)*edge(time,duration,.09,.2)*(1+.035*sine(6,time));break;
      case "message": {
        const beat = Math.floor(time/.38);
        const local = time-beat*.38;
        const f = frequency*([1,1.25,1][Math.min(2,beat)]);
        value = beat < 3 && local < .24 ? harmonics(f,local,.3)*edge(local,.24,.018,.045) : 0;break;
      }
      case "room": value = .04*lowNoise+.015*n*Math.pow(Math.max(0,sine(.8,time)),12);break;
      case "conversation": {
        // Soft speech-like murmurs, without words or a remote speech service.
        for(let voice=0;voice<3;voice++) {
          const syllable = Math.max(0,sine(2.4+voice*.45,time+voice*.18));
          value += .11*harmonics(132+voice*43+8*sine(.7,time),time,.8)*syllable;
        }
        value += .08*lowNoise;break;
      }
      case "mower": value = .3*(sine(85,time)+.5*sine(170,time)+.3*sine(255,time))*(.8+.2*sine(19,time))+.4*lowNoise;break;
      case "music": {
        const notes = [261.63,329.63,392,523.25];
        const note = Math.min(3,Math.floor(time/.5));
        const local = time-note*.5;
        value = .4*harmonics(notes[note],local,.5)*Math.exp(-local*4)*Math.min(1,local/.008)+.1*(sine(130.81,time)+sine(196,time));break;
      }
    }
    // A common final fade avoids clicks without normalizing away loudness differences.
    segment[i] = Math.max(-.9,Math.min(.9,value*.5))*Math.min(1,(duration-time)/.045);
  }
  const transmission = clampSound(cue.transmission ?? 1,0,1);
  const gap = Math.round(rate*.3);
  const samples = new Float32Array(cue.compare ? segment.length*2+gap : segment.length);
  if(cue.compare) {
    samples.set(segment);
    for(let i=0;i<segment.length;i++)samples[segment.length+gap+i] = segment[i]*transmission;
  } else for(let i=0;i<segment.length;i++)samples[i] = segment[i]*transmission;
  return {samples,sampleRate:rate,duration:samples.length/rate,amplitude:clampSound(cue.amplitude ?? .65,0,1),loop:!!cue.loop && !cue.compare};
}
