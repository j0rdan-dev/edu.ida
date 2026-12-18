import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { WORKSHOP_PROGRESS_KEY, changeCases, meltingFraction, newWorkshopExperiment, parseWorkshopProgress, readWorkshopProgress, sugarRecovery, workshopTopics } from "@/data/materialWorkshop";

beforeEach(() => localStorage.clear());
afterEach(() => { localStorage.clear(); vi.restoreAllMocks(); });

describe("material workshop changes", () => {
  it("separates difficult restoration from the formation of different materials", () => {
    expect(changeCases.find(item => item.id === "paper-cut")).toMatchObject({ reversible: false, newMaterial: false });
    expect(changeCases.find(item => item.id === "wood-fire")).toMatchObject({ reversible: false, newMaterial: true });
    expect(changeCases.find(item => item.id === "clay")).toMatchObject({ reversible: true, newMaterial: false });
  });
});

describe("material workshop heating and sugar recovery", () => {
  it("keeps the schematic heating control bounded with a gradual phase transition", () => {
    expect(meltingFraction(-10)).toBe(0);
    expect(meltingFraction(0)).toBe(0);
    expect(meltingFraction(25)).toBe(0);
    expect(meltingFraction(50)).toBe(.5);
    expect(meltingFraction(75)).toBe(1);
    expect(meltingFraction(120)).toBe(1);
    expect(meltingFraction(Number.NaN)).toBe(0);
    const fractions = Array.from({ length: 101 }, (_, heat) => meltingFraction(heat));
    expect(fractions).toEqual([...fractions].sort((a, b) => a - b));
  });
  it("recovers dissolved sugar as model water capacity falls", () => {
    expect(sugarRecovery(100, 0)).toBe(0);
    expect(sugarRecovery(100, 50)).toBe(.5);
    expect(sugarRecovery(100, 100)).toBe(1);
    expect(sugarRecovery(50, 50)).toBe(0);
    expect(sugarRecovery(50, 100)).toBe(.5);
  });
  it("conserves sugar mass across undissolved, dissolved and recovered parts", () => {
    for (const dissolved of [0, 20, 50, 80, 100]) for (let evaporated = 0; evaporated <= 100; evaporated += 10) {
      const undissolved = 1 - dissolved / 100;
      const recovered = sugarRecovery(dissolved, evaporated);
      const stillDissolved = dissolved / 100 - recovered;
      expect(recovered).toBeGreaterThanOrEqual(0);
      expect(stillDissolved).toBeGreaterThanOrEqual(0);
      expect(undissolved + recovered + stillDissolved).toBeCloseTo(1);
    }
  });
  it("does not recover sugar that was never dissolved and clamps invalid controls", () => {
    expect(sugarRecovery(0, 100)).toBe(0);
    expect(sugarRecovery(-5, 100)).toBe(0);
    expect(sugarRecovery(100, -50)).toBe(0);
    expect(sugarRecovery(300, 300)).toBe(1);
    expect(sugarRecovery(Number.NaN, 100)).toBe(0);
  });
});

describe("material workshop independent progress", () => {
  it.each([null, undefined, "{", "null", "42", "[]", [], true, 42])("ignores malformed or non-object stored data: %s", raw => {
    expect(parseWorkshopProgress(raw)).toEqual({ completed: [], active: null });
  });
  it("keeps valid discoveries once, ignores unknown ids and validates the active topic", () => {
    expect(parseWorkshopProgress(JSON.stringify({ completed: ["ice", "unknown", null, "ice", 3, "camp"], active: "ice" }))).toEqual({ completed: ["ice", "camp"], active: "ice" });
    expect(parseWorkshopProgress({ completed: "ice", active: { id: "ice" } })).toEqual({ completed: [], active: null });
  });
  it("reads only its own key and leaves the saved records untouched", () => {
    const own = JSON.stringify({ completed: ["same-mass"], active: "sugar" });
    localStorage.setItem(WORKSHOP_PROGRESS_KEY, own);
    localStorage.setItem("edu-ida-force-park-v1", "other discoveries");
    expect(readWorkshopProgress()).toEqual({ completed: ["same-mass"], active: "sugar" });
    expect(localStorage.getItem(WORKSHOP_PROGRESS_KEY)).toBe(own);
    expect(localStorage.getItem("edu-ida-force-park-v1")).toBe("other discoveries");
  });
  it("works without browser storage", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new DOMException("Storage unavailable"); });
    expect(readWorkshopProgress()).toEqual({ completed: [], active: null });
  });
  it("creates fresh experiment state for replay without sharing discovery arrays", () => {
    const first = newWorkshopExperiment("same-mass");
    first.seen.push("stretched"); first.amount = 90;
    expect(newWorkshopExperiment("same-mass")).toMatchObject({ sample: "ball", amount: 0, seen: [] });
    for (const topic of workshopTopics) expect(newWorkshopExperiment(topic.id).seen).toEqual([]);
  });
});
