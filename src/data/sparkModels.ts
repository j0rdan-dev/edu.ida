export type CircuitTerminal = "positive" | "negative" | "tip" | "shell";
export type CircuitWire = readonly [CircuitTerminal,CircuitTerminal];
export const circuitTerminals = [
  {id:"positive",label:"Батерија +",x:115,y:208}, {id:"negative",label:"Батерија −",x:215,y:208},
  {id:"tip",label:"Долен контакт",x:430,y:180}, {id:"shell",label:"Страничен контакт",x:452,y:150},
] as const;

export function circuitStatus(wires:readonly CircuitWire[]):"open"|"closed"|"short" {
  const connected = (from:CircuitTerminal,to:CircuitTerminal) => {
    const found = new Set<CircuitTerminal>([from]);
    const pending:CircuitTerminal[] = [from];
    while(pending.length) {
      const current = pending.pop()!;
      for(const [a,b] of wires) {
        const neighbor = a === current ? b : b === current ? a : null;
        if(neighbor && !found.has(neighbor)){found.add(neighbor);pending.push(neighbor);}
      }
    }
    return found.has(to);
  };
  if(connected("positive","negative"))return "short";
  return connected("positive","tip") && connected("negative","shell") || connected("positive","shell") && connected("negative","tip") ? "closed" : "open";
}
const bounded = (value:number,min:number,max:number) => Number.isFinite(value) ? Math.max(min,Math.min(max,value)) : min;
export function seriesCircuit(cells:number,bulbs:number,closed=true,charged=true) {
  const c = Math.round(bounded(cells,1,3)),b = Math.round(bounded(bulbs,1,3));
  const powered = closed && charged;
  return {cells:c,bulbs:b,voltage:c*1.5,powered,brightness:powered ? (c/(b*3))**2 : 0};
}
export type MagneticPole = "N" | "S";
export const magnetInteraction = (left:MagneticPole,right:MagneticPole) => left === right ? "repel" as const : "attract" as const;
export type MagneticBarrier = "air" | "paper" | "cloth" | "glass" | "steel";
export const magneticBarriers:Record<MagneticBarrier,string> = {air:"Воздух",paper:"Хартија",cloth:"Платно",glass:"Стакло",steel:"Железен лим"};
// Qualitative model of this particular magnet, clip, surface and set of samples.
// A clip staying still means force did not overcome resistance, not that force is zero.
export function magneticTrial(strength:number,distance:number,barrier:MagneticBarrier) {
  const factor = {air:1,paper:.98,cloth:.96,glass:.96,steel:.2}[barrier];
  const effect = Math.min(1,bounded(strength,1,2)*1200/(bounded(distance,20,100)+20)**2*factor);
  return {effect,moves:effect >= .2,level:effect >= .6 ? "Посилно дејство" : effect >= .2 ? "Умерено дејство" : "Послабо дејство"};
}
