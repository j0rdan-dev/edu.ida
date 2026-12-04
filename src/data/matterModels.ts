export type MatterState = "solid" | "liquid" | "gas";
export type EvaporationFactor = "heat" | "surface" | "wind";

const bounded = (value: number, min: number, max: number) => Number.isFinite(value) ? Math.min(max, Math.max(min, value)) : min;

// An illustrative heat budget, rather than elapsed time or a measured heating rate.
// Melting holds at 0 °C while the solid/liquid proportions change.
export function waterHeatingState(energy: number) {
  const e = bounded(energy, 0, 100);
  if (e <= 20) return { temperature: -10 + e / 2, liquidFraction: 0, phase: "solid" as const };
  if (e < 60) return { temperature: 0, liquidFraction: (e - 20) / 40, phase: "melting" as const };
  return { temperature: (e - 60) / 2, liquidFraction: 1, phase: "liquid" as const };
}

export function evaporationRemaining(steps: number, enhanced: boolean) {
  const count = Math.floor(bounded(steps, 0, 3));
  return { a: 100 - count * 8, b: 100 - count * (enhanced ? 20 : 8) };
}

export function waterStateAtTemperature(temperature: number): MatterState | "melting" | "boiling" {
  const t = bounded(temperature, -20, 120);
  return t < 0 ? "solid" : t === 0 ? "melting" : t < 100 ? "liquid" : t === 100 ? "boiling" : "gas";
}

export const PARTICLE_COUNT = 24;
export function particlePositions(state: MatterState, width: number) {
  const vesselWidth = bounded(width, 110, 230);
  const left = 240 - vesselWidth / 2;
  const liquidDepth = 8500 / vesselWidth;
  const columns = Math.max(1, Math.round(Math.sqrt(PARTICLE_COUNT * vesselWidth / liquidDepth)));
  const rows = Math.ceil(PARTICLE_COUNT / columns);
  return Array.from({ length: PARTICLE_COUNT }, (_, i) => {
    if (state === "solid") return { x: 210 + (i % 6) * 12, y: 191 + Math.floor(i / 6) * 12 };
    if (state === "liquid") return { x: left + 10 + ((i % columns) + .5) * (vesselWidth - 20) / columns, y: 242 - liquidDepth + (Math.floor(i / columns) + .5) * liquidDepth / rows };
    return { x: left + 15 + (i % 6) * (vesselWidth - 30) / 5, y: 78 + Math.floor(i / 6) * 47 };
  });
}
