export type TrackSurface = 'wood' | 'grass' | 'ice';
export interface ToyMotion { position: number; velocity: number; }
const friction: Record<TrackSurface, number> = { wood: 22, grass: 43, ice: 8 };

// A small toy model: friction opposes motion, a push changes velocity, walls stop the toy.
export function moveToy(motion: ToyMotion, surface: TrackSurface, elapsed: number): ToyMotion {
  const dt = Math.min(Math.max(elapsed, 0), 0.05);
  const speed = Math.max(0, Math.abs(motion.velocity) - friction[surface] * dt);
  const velocity = Math.sign(motion.velocity) * speed;
  const position = Math.max(5, Math.min(95, motion.position + (motion.velocity + velocity) * 0.5 * dt));
  return { position, velocity: position === 5 || position === 95 ? 0 : velocity };
}
