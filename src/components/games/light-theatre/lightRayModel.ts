export type Point = { x: number; y: number };
export type LightColor = "white" | "red" | "green" | "blue";
export type ObjectColor = "red" | "green" | "white" | "black";
export const spectrum = ["#fa6e73", "#ffab60", "#ffe674", "#88dc92", "#75bcf4", "#8d8de7", "#c68bf0"];
export const spectrumNames = ["црвена", "портокалова", "жолта", "зелена", "сина", "индиго", "виолетова"];
const clamp = (n: number, low: number, high: number) => Math.min(high, Math.max(low, Number.isFinite(n) ? n : low));

/** Angles are measured from the normal, on the incident side of a horizontal mirror. */
export function reflectionGeometry(angle: number, length = 230, origin: Point = { x: 400, y: 285 }) {
  const degrees = clamp(angle, 0, 70), radians = degrees * Math.PI / 180;
  const dx = Math.sin(radians) * length, dy = Math.cos(radians) * length;
  return { degrees, incoming: { x: origin.x - dx, y: origin.y - dy }, point: origin, outgoing: { x: origin.x + dx, y: origin.y - dy } };
}

export function apertureTransmission(offset: number, openingRadius = 20, beamRadius = 4) {
  return Math.abs(offset) + beamRadius <= openingRadius;
}

/** Idealized three-channel selective reflection; black still reflects a little light. */
export function reflectedColor(light: LightColor, object: ObjectColor) {
  const source = light === "white" ? [1, 1, 1] : light === "red" ? [1, 0, 0] : light === "green" ? [0, 1, 0] : [0, 0, 1];
  const surface = object === "white" ? [1, 1, 1] : object === "red" ? [1, 0, 0] : object === "green" ? [0, 1, 0] : [.035, .035, .035];
  const channels = source.map((value, index) => value * surface[index]);
  const visible = channels.some(value => value > 0);
  const css = `rgb(${channels.map(value => Math.round(value * 255)).join(", ")})`;
  return { channels, visible, css, dim: object === "black" || !visible };
}

function unit(p: Point): Point { const d = Math.hypot(p.x, p.y); return { x: p.x / d, y: p.y / d }; }
function dot(a: Point, b: Point) { return a.x * b.x + a.y * b.y; }
function refract(v: Point, opposingNormal: Point, ratio: number): Point {
  const cos = -dot(v, opposingNormal), k = 1 - ratio * ratio * (1 - cos * cos);
  if (k < 0) throw new Error("This ray has total internal reflection.");
  const n = ratio * cos - Math.sqrt(k);
  return unit({ x: ratio * v.x + n * opposingNormal.x, y: ratio * v.y + n * opposingNormal.y });
}
function nextCircle(p: Point, direction: Point, center: Point, radius: number): Point {
  const relative = { x: p.x - center.x, y: p.y - center.y };
  const distance = -2 * dot(relative, direction);
  return { x: p.x + direction.x * distance, y: p.y + direction.y * distance };
}

/** Snell refraction, one internal reflection and exit for a primary-rainbow ray. */
export function dropletRay(index = 1.333, center: Point = { x: 430, y: 200 }, radius = 140) {
  const impact = .86 * radius;
  const entry = { x: center.x - Math.sqrt(radius * radius - impact * impact), y: center.y - impact };
  const firstNormal = unit({ x: entry.x - center.x, y: entry.y - center.y });
  const inside = refract({ x: 1, y: 0 }, firstNormal, 1 / index);
  const bounce = nextCircle(entry, inside, center, radius);
  const bounceNormal = unit({ x: bounce.x - center.x, y: bounce.y - center.y });
  const product = dot(inside, bounceNormal);
  const reflected = { x: inside.x - 2 * product * bounceNormal.x, y: inside.y - 2 * product * bounceNormal.y };
  const exit = nextCircle(bounce, reflected, center, radius);
  const exitNormal = unit({ x: center.x - exit.x, y: center.y - exit.y });
  const direction = refract(reflected, exitNormal, index);
  return { entry, bounce, exit, direction, end: { x: exit.x + direction.x * 130, y: exit.y + direction.y * 130 } };
}
