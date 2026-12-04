export type SoundMedium = "air" | "water" | "wood" | "vacuum";
export type SoundBarrier = "none" | "paper" | "glass" | "textile" | "foam";
export const clampSound = (value: number, min: number, max: number) => Number.isFinite(value) ? Math.max(min,Math.min(max,value)) : min;

// Qualitative comparisons, not measurements for arbitrary real-world samples.
export const mediumModels: Record<SoundMedium,{label:string; travelSteps:number; description:string}> = {
  air:{label:"Воздух",travelSteps:3,description:"Осцилациите се пренесуваат низ честичките на воздухот."},
  water:{label:"Вода",travelSteps:2,description:"Водата пренесува звук. Во вода звукот патува побрзо отколку во воздух."},
  wood:{label:"Дрво",travelSteps:1,description:"И цврстото дрво пренесува треперење. Во многу цврсти материи звукот патува побрзо отколку во воздух."},
  vacuum:{label:"Безвоздушен простор",travelSteps:Infinity,description:"Нема честички што би го пренесувале треперењето. Сигналот не стигнува по оваа патека."},
};
export const barrierModels: Record<SoundBarrier,{label:string; reduction:number}> = {
  none:{label:"Без преграда",reduction:0}, paper:{label:"Хартија",reduction:12}, glass:{label:"Стакло",reduction:28}, textile:{label:"Текстил",reduction:42}, foam:{label:"Стиропор",reduction:36},
};
export function transmittedLevel(barrier:SoundBarrier,gap:boolean) {
  const reduction = barrierModels[barrier].reduction;
  return 100 - reduction * (gap ? .25 : 1);
}
export function stringFrequency(length:number) { return Math.round(220 * 90 / clampSound(length,30,90)); }
export function bottleFrequency(water:number) { return Math.round(220 / Math.sqrt(1 - clampSound(water,0,80) / 100)); }
export function waveformPath(cycles:number,amplitude:number,width=500,height=140) {
  const count = clampSound(cycles,1,12);
  const a = clampSound(amplitude,0,1) * (height / 2 - 12);
  return Array.from({length:241},(_,i) => `${i ? "L" : "M"}${(i/240*width).toFixed(2)},${(height/2 - Math.sin(i/240*Math.PI*2*count)*a).toFixed(2)}`).join(" ");
}
