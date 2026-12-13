import { describe, expect, it } from "vitest";
import { dissolutionFraction } from "@/components/games/mixture-studio/MixSolutionScenes";

describe("mixture fair-test dissolving rates", () => {
  const speeds = [1, 1.6, 2.5];

  it("keeps every fair-test amount unchanged at the start and fully dissolved at the end", () => {
    for (const speed of speeds) {
      expect(dissolutionFraction(0, speed)).toBe(0);
      expect(dissolutionFraction(10, speed)).toBe(1);
    }
  });

  it("shows a faster condition dissolving more at the same intermediate time", () => {
    expect(dissolutionFraction(3, 1)).toBeCloseTo(.3);
    expect(dissolutionFraction(3, 1.6)).toBeCloseTo(.48);
    expect(dissolutionFraction(3, 2.5)).toBeCloseTo(.75);
  });

  it("never decreases the dissolved amount when model time advances", () => {
    for (const speed of speeds) {
      const amounts = Array.from({ length: 11 }, (_, step) => dissolutionFraction(step, speed));
      for (let i = 1; i < amounts.length; i++) expect(amounts[i]).toBeGreaterThanOrEqual(amounts[i - 1]);
      expect(amounts.every(amount => amount >= 0 && amount <= 1)).toBe(true);
    }
  });

  it("bounds replay time and treats unavailable time as the initial state", () => {
    for (const speed of speeds) {
      expect(dissolutionFraction(-4, speed)).toBe(0);
      expect(dissolutionFraction(40, speed)).toBe(1);
      expect(dissolutionFraction(Number.NaN, speed)).toBe(0);
    }
  });
});
