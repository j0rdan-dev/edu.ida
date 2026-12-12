export type MaterialId = "glass" | "frosted" | "red" | "wood" | "foil" | "tinted";
export const materials: Record<MaterialId, { name: string; transmission: number; color: string; scattered: boolean }> = {
  glass: { name: "Чисто стакло", transmission: .92, color: "#b7e9f2", scattered: false },
  frosted: { name: "Мат стакло", transmission: .55, color: "#dae6e3", scattered: true },
  red: { name: "Црвена фолија", transmission: .3, color: "#e98f8a", scattered: false },
  wood: { name: "Дрво", transmission: 0, color: "#ba825e", scattered: false },
  foil: { name: "Алуминиум", transmission: 0, color: "#bac7dc", scattered: false },
  tinted: { name: "Затемнето стакло", transmission: .4, color: "#78849a", scattered: false },
};
/** Chosen illustrative samples, not universal measured transmission values. */
export function materialTransmission(material: MaterialId, layers: number) {
  const n = Number.isFinite(layers) ? Math.max(1, Math.min(3, Math.round(layers))) : 1;
  const fraction = materials[material].transmission ** n;
  return { fraction, shade: fraction > .9 ? 1 : fraction > .65 ? 2 : fraction > .4 ? 3 : fraction > 0 ? 4 : 5 };
}
/** One-dimensional geometric edges for an extended source; dimensions share model units. */
export function shadowEdges(sourceSize: number, a = 60, b = 40, height = 40) {
  const size = Number.isFinite(sourceSize) ? Math.max(0, sourceSize) : 0;
  const distance = Number.isFinite(a) ? Math.max(.1, a) : 60;
  const gap = Number.isFinite(b) ? Math.max(0, b) : 40;
  const h = Number.isFinite(height) ? Math.max(0, height) : 40;
  const centre = h * (1 + gap / distance), spread = size * gap / distance;
  return { umbra: Math.max(0, centre - spread), outer: centre + spread };
}
export const sourceSamples = [
  { id: "candle", name: "Свеќа", reference: 12 },
  { id: "lamp", name: "Ламба", reference: 60 },
  { id: "led", name: "ЛЕД", reference: 80 },
] as const;
export type SampleId = typeof sourceSamples[number]["id"];
export const sampleDistance = (id: SampleId, fair: boolean) => fair ? 2 : ({ candle: 1, lamp: 2, led: 4 }[id]);
