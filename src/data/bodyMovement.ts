export const bodyMovements = [
  { id: "walk", name: "Одење", emoji: "🚶", habitat: "копно", speed: 36, stride: 46 },
  { id: "run", name: "Трчање", emoji: "🏃", habitat: "копно", speed: 70, stride: 68 },
  { id: "jump", name: "Скокање", emoji: "🐸", habitat: "копно", speed: 56, stride: 84 },
  { id: "swim", name: "Пливање", emoji: "🐟", habitat: "вода", speed: 48, stride: 48 },
  { id: "fly", name: "Летање", emoji: "🦋", habitat: "воздух", speed: 42, stride: 38 },
  { id: "crawl", name: "Ползење", emoji: "🐌", habitat: "копно", speed: 13, stride: 23 },
] as const;
export type BodyMovementId = typeof bodyMovements[number]["id"];
export const bodyMovement = (id: string) => bodyMovements.find(item => item.id === id) || bodyMovements[0];

// Distances and timings are illustrative. A reflected route turns the whole
// character at the boundary, keeping its forward direction aligned with travel.
export function bodyMovementPose(kind: BodyMovementId, elapsed: number, steps: number) {
  const movement = bodyMovement(kind);
  const time = Math.max(0, Number.isFinite(elapsed) ? elapsed : 0) + Math.max(0, Number.isFinite(steps) ? steps : 0) * .58;
  let distance = movement.speed * time;
  const cycle = distance / movement.stride;
  const phase = (cycle % 1) * Math.PI * 2;
  let lift = 0;
  if (kind === "jump") {
    // Gather the legs, push off, follow an arc, land, then gather again.
    const flight = Math.max(0, Math.min(1, (cycle % 1 - .16) / .68));
    distance = (Math.floor(cycle) + flight) * movement.stride;
    lift = Math.sin(flight * Math.PI) * 76;
  }
  const left = 76, right = 404, span = right - left;
  const route = (40 + distance) % (span * 2);
  const direction = route < span ? 1 : -1;
  const x = route < span ? left + route : right - (route - span);
  const baseline = kind === "swim" ? 169 : kind === "fly" ? 148 : 251;
  const y = baseline - lift + (kind === "fly" ? Math.sin(phase * .4) * 15 : kind === "swim" ? Math.sin(phase) * 5 : 0);
  return { x, y, direction, phase, lift, time, ground: 251 };
}
