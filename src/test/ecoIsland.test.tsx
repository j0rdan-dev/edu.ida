import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ECO_PROGRESS_KEY, ecoTopics, foodChains, readEcoProgress } from "@/data/ecoIsland";

beforeEach(() => localStorage.clear());
afterEach(() => { vi.restoreAllMocks(); localStorage.clear(); });

describe("ecology source models", () => {
  it("keeps the textbook chain direction from food to consumer", () => {
    expect(foodChains.find(chain => chain.id === "garden")?.organisms.map(organism => organism.name)).toEqual(["Спанаќ", "Гасеница", "Птица"]);
    expect(foodChains.find(chain => chain.id === "meadow")?.organisms.map(organism => organism.name)).toEqual(["Трева", "Овца"]);
    expect(foodChains.find(chain => chain.id === "field")?.organisms.map(organism => organism.name)).toEqual(["Жито", "Глушец", "Був"]);
    for (const chain of foodChains) {
      expect(chain.organisms[0].role).toBe("producer");
      expect(chain.organisms.slice(1).every(organism => organism.role === "consumer")).toBe(true);
    }
  });

  it("covers the requested printed range without silently substituting another chapter", () => {
    const pages = new Set<number>();
    for (const topic of ecoTopics) {
      for (const part of topic.pages.split(",")) {
        const [start, end = start] = part.trim().split("–").map(Number);
        for (let page = start; page <= end; page++) pages.add(page);
      }
    }
    expect([...pages].sort((a, b) => a - b)).toEqual(Array.from({ length: 20 }, (_, index) => 74 + index));
    expect(new Set(ecoTopics.map(topic => topic.id)).size).toBe(ecoTopics.length);
    for (let lesson = 1; lesson <= 7; lesson++) {
      expect(ecoTopics.some(topic => topic.lesson.includes(`3.${lesson}`))).toBe(true);
    }
  });
});

describe("ecology progress boundaries", () => {
  it("accepts independent discoveries in any topic order and removes duplicate or forged IDs", () => {
    localStorage.setItem(ECO_PROGRESS_KEY, JSON.stringify({
      active: "food-chains", completed: ["runoff", "environment", "runoff", null, 9, "__proto__", "unknown", "food-chains"],
    }));
    expect(readEcoProgress()).toEqual({ active: "food-chains", completed: ["runoff", "environment", "food-chains"] });
  });

  it("does not treat discoveries from another game as ecosystem progress", () => {
    localStorage.setItem("edu-ida-flower-lab-v1", JSON.stringify({ active: "seed", completed: ["seed", "cycle"] }));
    expect(readEcoProgress()).toEqual({ active: null, completed: [] });
    expect(localStorage.getItem("edu-ida-flower-lab-v1")).toContain('"cycle"');
  });

  it.each(["null", "[]", "false", "42", '"environment"', "{", '{"completed":{},"active":"locked"}'])("keeps a usable fresh session for malformed progress %s", stored => {
    localStorage.setItem(ECO_PROGRESS_KEY, stored);
    expect(readEcoProgress()).toEqual({ active: null, completed: [] });
  });

  it("retains valid discoveries when the last selected topic is invalid", () => {
    localStorage.setItem(ECO_PROGRESS_KEY, JSON.stringify({ active: { id: "environment" }, completed: ["energy", "camouflage"] }));
    expect(readEcoProgress()).toEqual({ active: null, completed: ["energy", "camouflage"] });
  });

  it("allows exploration when access to browser storage is denied", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new DOMException("Access denied", "SecurityError"); });
    expect(readEcoProgress()).toEqual({ active: null, completed: [] });
  });
});
