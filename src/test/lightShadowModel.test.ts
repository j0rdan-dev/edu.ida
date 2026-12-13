import { describe, expect, it } from "vitest";
import { lightAtDistance } from "@/data/lightTheatre";
import { materialTransmission, sampleDistance, shadowEdges, sourceSamples } from "@/components/games/light-theatre/lightShadowModel";

describe("light theatre shadow and comparison models", () => {
  it("preserves an opaque barrier through several layers", () => {
    expect(materialTransmission("wood", 1)).toEqual({ fraction: 0, shade: 5 });
    expect(materialTransmission("foil", 3)).toEqual({ fraction: 0, shade: 5 });
  });
  it("allows a faint glass shadow and more loss through multiple layers", () => {
    const single = materialTransmission("glass", 1), stacked = materialTransmission("glass", 3);
    expect(single.fraction).toBeGreaterThan(.9); expect(single.fraction).toBeLessThan(1);
    expect(stacked.fraction).toBeLessThan(single.fraction); expect(stacked.shade).toBeGreaterThan(single.shade);
  });
  it("does not create negative transmission for invalid layer counts", () => {
    for (const layers of [-5, Number.NaN, 999]) expect(materialTransmission("red", layers).fraction).toBeGreaterThan(0);
  });
  it("reserves the fully blocked shade for opaque materials", () => {
    for (const material of ["glass", "frosted", "red", "tinted"] as const) {
      for (const layers of [1, 2, 3]) {
        const result = materialTransmission(material, layers);
        expect(result.fraction).toBeGreaterThan(0);
        expect(result.shade).toBeLessThan(5);
      }
    }
  });
  it("has identical inner and outer edges for a point source", () => {
    const edges = shadowEdges(0); expect(edges.umbra).toBeCloseTo(40 * 100 / 60); expect(edges.outer).toBeCloseTo(edges.umbra);
  });
  it("widens penumbra while shrinking umbra as source size grows", () => {
    const point = shadowEdges(0), small = shadowEdges(30), large = shadowEdges(120);
    expect(small.umbra).toBeLessThan(point.umbra); expect(small.outer).toBeGreaterThan(point.outer);
    expect(large.umbra).toBe(0); expect(large.outer).toBeGreaterThan(small.outer);
  });
  it("gives fair source readings at identical distances", () => {
    expect(sourceSamples.map(s => sampleDistance(s.id, true))).toEqual([2, 2, 2]);
    expect(sourceSamples.map(s => lightAtDistance(sampleDistance(s.id, true), s.reference))).toEqual([3, 15, 20]);
  });
  it("shows that changing distances can change the sample ranking", () => {
    expect(sourceSamples.map(s => lightAtDistance(sampleDistance(s.id, false), s.reference))).toEqual([12, 15, 5]);
  });
});
