import { afterEach, describe, expect, it, vi } from "vitest";
import {
  MIX_PATH, MIX_PROGRESS_KEY, crystallizationBalance, decantBalance, mixTopics,
  mixtureStudioGameDetails, readMixProgress, sieveGrainSizes, sieveResult, solutionBalance,
} from "@/data/mixtureStudio";

afterEach(() => { localStorage.clear(); vi.restoreAllMocks(); });

describe("mixture studio curriculum and progress", () => {
  it("covers the six requested lessons with directly identified independent investigations", () => {
    const ids = mixTopics.map(topic => topic.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual([
      "matter", "components", "proportions", "mixture-types", "dissolving", "solubility", "saturation", "temperature",
      "supersaturation", "rate-stirring", "rate-temperature", "rate-size", "sieving", "decantation", "filtration", "sand-filter",
      "crystallization", "magnet", "separation-lab",
    ]);
    for (const topic of mixTopics) {
      expect(topic.task.length).toBeGreaterThan(20);
      expect(topic.idea.length).toBeGreaterThan(20);
      expect(topic.explanation.length).toBeGreaterThan(60);
      expect(topic.note.length).toBeGreaterThan(30);
      expect(topic.pages).toMatch(/\d/);
      expect(topic.lesson).toMatch(/4\.[1-6]/);
    }
    expect(mixtureStudioGameDetails.path).toBe(MIX_PATH);
    expect(mixtureStudioGameDetails.gradeLevels).toEqual([5]);
    expect(mixtureStudioGameDetails.description).toContain(String(ids.length));
  });

  it("starts with no completion or active topic", () => {
    expect(readMixProgress()).toEqual({ active: null, completed: [] });
    expect(MIX_PROGRESS_KEY).toBe("edu-ida-mixture-studio-v1");
  });

  it("restores any independently selected topic and preserves valid discovery order", () => {
    localStorage.setItem(MIX_PROGRESS_KEY, JSON.stringify({ active: "separation-lab", completed: ["magnet", "matter", "magnet", "not-a-topic", 2, null] }));
    expect(readMixProgress()).toEqual({ active: "separation-lab", completed: ["magnet", "matter"] });
  });

  it.each(["null", "[]", "5", '"matter"', "{", '{"active":"removed","completed":{}}'])("safely handles malformed stored data %s", raw => {
    localStorage.setItem(MIX_PROGRESS_KEY, raw);
    expect(readMixProgress()).toEqual({ active: null, completed: [] });
  });

  it("ignores other games' storage and remains usable when storage is blocked", () => {
    localStorage.setItem("edu-ida-flower-lab-v1", JSON.stringify({ active: "seed", completed: ["seed"] }));
    expect(readMixProgress()).toEqual({ active: null, completed: [] });
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
    expect(readMixProgress()).toEqual({ active: null, completed: [] });
  });

  it("round trips every current topic without a fixed progress limit", () => {
    const saved = { active: mixTopics.at(-1)!.id, completed: mixTopics.map(topic => topic.id) };
    localStorage.setItem(MIX_PROGRESS_KEY, JSON.stringify(saved));
    expect(readMixProgress()).toEqual(saved);
  });
});

describe("conserved and bounded mixture models", () => {
  it("distinguishes undersaturation, saturation, and separate undissolved excess", () => {
    expect(solutionBalance(3, 5)).toEqual({ dissolved: 3, excess: 0, saturated: false });
    expect(solutionBalance(5, 5)).toEqual({ dissolved: 5, excess: 0, saturated: true });
    expect(solutionBalance(9, 5)).toEqual({ dissolved: 5, excess: 4, saturated: true });
    expect(solutionBalance(0, 0)).toEqual({ dissolved: 0, excess: 0, saturated: false });
    // Extra solid is separate from the saturated solution, never labelled supersaturated.
    expect(solutionBalance(9, 5)).not.toHaveProperty("supersaturated");
  });

  it("conserves solute and never dissolves above the selected capacity", () => {
    for (const amount of [0, 0.5, 3, 8, 12, 1000]) for (const capacity of [0, 0.5, 4, 8, 1000]) {
      const value = solutionBalance(amount, capacity);
      expect(value.dissolved + value.excess).toBeCloseTo(amount);
      expect(value.dissolved).toBeLessThanOrEqual(capacity);
      expect(value.dissolved).toBeGreaterThanOrEqual(0);
      expect(value.excess).toBeGreaterThanOrEqual(0);
    }
    expect(solutionBalance(8, 3).dissolved).toBeLessThan(solutionBalance(8, 7).dissolved);
    expect(solutionBalance(-8, 5).dissolved).toBe(0);
    expect(solutionBalance(Number.NaN, 5).dissolved).toBe(0);
    expect(solutionBalance(8, Number.POSITIVE_INFINITY).dissolved).toBe(0);
  });

  it("passes only grains narrower than an opening, keeping all twelve grains", () => {
    expect(sieveGrainSizes).toHaveLength(12);
    expect(sieveResult(1)).toEqual({ passed: 0, retained: 12 });
    expect(sieveResult(2)).toEqual({ passed: 6, retained: 6 });
    expect(sieveResult(3)).toEqual({ passed: 9, retained: 3 });
    expect(sieveResult(4)).toEqual({ passed: 12, retained: 0 });
    let previous = 0;
    for (let aperture = 1; aperture <= 4; aperture += 0.25) {
      const value = sieveResult(aperture);
      expect(value.passed + value.retained).toBe(12);
      expect(value.passed).toBeGreaterThanOrEqual(previous);
      previous = value.passed;
    }
    expect(sieveResult(100)).toEqual(sieveResult(4));
    expect(sieveResult(Number.NaN)).toEqual(sieveResult(1));
  });

  it("requires settling and gentle pouring to keep sand out of the receiver", () => {
    const settled = decantBalance(100, 75);
    const suspended = decantBalance(0, 75);
    const excessive = decantBalance(100, 100);
    expect(settled.transferredSand).toBe(0);
    expect(suspended.transferredSand).toBeGreaterThan(0);
    expect(excessive.transferredSand).toBeGreaterThan(0);
    expect(settled.retainedWater).toBeGreaterThan(0);
    expect(excessive.retainedWater).toBe(15);
    expect(decantBalance(100, 0)).toEqual({ pouredWater: 0, retainedWater: 100, transferredSand: 0, retainedSand: 12 });
  });

  it("conserves water and sand at every stage of decantation", () => {
    for (const settling of [0, 25, 50, 75, 100]) for (const pouring of [0, 10, 50, 80, 95, 100]) {
      const value = decantBalance(settling, pouring);
      expect(value.pouredWater + value.retainedWater).toBeCloseTo(100);
      expect(value.transferredSand + value.retainedSand).toBeCloseTo(12);
      expect(value.pouredWater).toBeGreaterThanOrEqual(0);
      expect(value.pouredWater).toBeLessThanOrEqual(85);
      expect(value.transferredSand).toBeGreaterThanOrEqual(0);
      expect(value.transferredSand).toBeLessThanOrEqual(12);
    }
    expect(decantBalance(-5, Number.NaN)).toEqual(decantBalance(0, 0));
    expect(decantBalance(1000, 1000)).toEqual(decantBalance(100, 100));
  });

  it("forms crystals before all water evaporates and retains all eight units of salt", () => {
    expect(crystallizationBalance(100)).toEqual({ water: 100, dissolved: 8, crystals: 0 });
    expect(crystallizationBalance(80)).toEqual({ water: 80, dissolved: 8, crystals: 0 });
    expect(crystallizationBalance(40)).toEqual({ water: 40, dissolved: 4, crystals: 4 });
    expect(crystallizationBalance(0)).toEqual({ water: 0, dissolved: 0, crystals: 8 });
    let lastCrystals = 0;
    for (let water = 100; water >= 0; water -= 5) {
      const value = crystallizationBalance(water);
      expect(value.dissolved + value.crystals).toBeCloseTo(8);
      expect(value.crystals).toBeGreaterThanOrEqual(lastCrystals);
      expect(value.dissolved).toBeLessThanOrEqual(water * 0.1);
      lastCrystals = value.crystals;
    }
    expect(crystallizationBalance(Number.NaN)).toEqual(crystallizationBalance(0));
    expect(crystallizationBalance(-2)).toEqual(crystallizationBalance(0));
    expect(crystallizationBalance(200)).toEqual(crystallizationBalance(100));
  });
});
