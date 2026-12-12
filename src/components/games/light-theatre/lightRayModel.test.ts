import { describe, expect, it } from "vitest";
import { apertureTransmission, dropletRay, reflectedColor, reflectionGeometry } from "./lightRayModel";

describe("light ray models", () => {
  it("reflects at equal angles from the normal, including the returning zero-degree ray", () => {
    for (const angle of [0, 10, 35, 70]) {
      const { incoming, outgoing, point } = reflectionGeometry(angle);
      expect(point.x - incoming.x).toBeCloseTo(outgoing.x - point.x);
      expect(incoming.y).toBeCloseTo(outgoing.y);
      expect(Math.atan2(outgoing.x - point.x, point.y - outgoing.y) * 180 / Math.PI).toBeCloseTo(angle);
    }
    expect(reflectionGeometry(0).incoming).toEqual(reflectionGeometry(0).outgoing);
  });
  it("blocks the beam when an aperture no longer contains its whole width", () => {
    expect(apertureTransmission(0)).toBe(true);
    expect(apertureTransmission(16)).toBe(true);
    expect(apertureTransmission(17)).toBe(false);
    expect(apertureTransmission(-25)).toBe(false);
  });
  it("does not invent green light under a purely red source", () => {
    expect(reflectedColor("red", "green").channels).toEqual([0, 0, 0]);
    expect(reflectedColor("red", "red").channels).toEqual([1, 0, 0]);
    expect(reflectedColor("blue", "white").channels).toEqual([0, 0, 1]);
    expect(reflectedColor("white", "black").channels.every(value => value > 0 && value < .1)).toBe(true);
  });
  it("traces a rainbow ray through three points on the droplet and sends it back toward the observer", () => {
    for (const index of [1.331, 1.343]) {
      const ray = dropletRay(index);
      for (const point of [ray.entry, ray.bounce, ray.exit]) expect(Math.hypot(point.x - 430, point.y - 200)).toBeCloseTo(140);
      expect(ray.direction.x).toBeLessThan(0);
      expect(Math.hypot(ray.direction.x, ray.direction.y)).toBeCloseTo(1);
    }
    expect(dropletRay(1.331).direction).not.toEqual(dropletRay(1.343).direction);
    const red = dropletRay(1.331).direction, violet = dropletRay(1.343).direction;
    expect(Math.atan2(red.y, -red.x)).toBeGreaterThan(Math.atan2(violet.y, -violet.x));
  });
});
