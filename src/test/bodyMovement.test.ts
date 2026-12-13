import { describe, expect, it } from "vitest";
import { bodyMovements, bodyMovementPose } from "@/data/bodyMovement";

describe("body movement animation", () => {
  it.each(bodyMovements)("keeps $name facing its travel direction, including after turns", ({ id }) => {
    const directions = new Set<number>();
    for (let time = 0; time < 90; time += .071) {
      const current = bodyMovementPose(id, time, 0), next = bodyMovementPose(id, time + .001, 0);
      expect(current.x).toBeGreaterThanOrEqual(76);
      expect(current.x).toBeLessThanOrEqual(404);
      expect(Math.abs(next.x - current.x)).toBeLessThan(.1);
      if (current.direction === next.direction && Math.abs(next.x - current.x) > .00001) {
        expect(Math.sign(next.x - current.x)).toBe(current.direction);
        directions.add(current.direction);
      }
    }
    expect([...directions].sort()).toEqual([-1, 1]);
  });
  it.each(bodyMovements)("advances $name through manual steps when automatic time is paused", ({ id }) => {
    const start = bodyMovementPose(id, 0, 0), after = bodyMovementPose(id, 0, 1);
    expect(after.x).toBeGreaterThan(start.x);
    expect(after.direction).toBe(1);
    expect(after.phase).not.toBe(start.phase);
  });
  it("gathers for a jump, rises into the air, then lands before the next push", () => {
    const gather = bodyMovementPose("jump", 0, 0), apex = bodyMovementPose("jump", .75, 0), land = bodyMovementPose("jump", 1.4, 0);
    expect(gather.lift).toBe(0);
    expect(apex.y).toBeLessThan(gather.y - 70);
    expect(land.lift).toBeCloseTo(0);
    expect(land.x).toBeGreaterThan(apex.x);
  });
  it("shows faster running and slower crawling on the same route", () => {
    expect(bodyMovementPose("run", 1, 0).x).toBeGreaterThan(bodyMovementPose("walk", 1, 0).x);
    expect(bodyMovementPose("crawl", 1, 0).x).toBeLessThan(bodyMovementPose("walk", 1, 0).x);
  });
});
