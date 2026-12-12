import { afterEach, describe, expect, it, vi } from "vitest";
import {
  LIGHT_PATH, LIGHT_PROGRESS_KEY, lightAtDistance, lightTheatreGameDetails,
  lightTopics, mirrorPoint, readLightProgress, shadowProjection,
} from "@/data/lightTheatre";

afterEach(() => { localStorage.clear(); vi.restoreAllMocks(); });

describe("light theatre curriculum and independent progress", () => {
  it("covers the requested light chapter, including diagram activities and the tunnel review", () => {
    const ids = lightTopics.map(topic => topic.id);
    expect(new Set(ids).size).toBe(ids.length);
    expect(ids).toEqual([
      "sources", "seeing", "straight-rays", "prism", "rainbow", "surfaces", "object-colors", "reflection-law",
      "mirror-image", "mirror-message", "mirror-pair", "periscope", "mirror-uses", "shadows", "shadow-puppets",
      "transmission", "shadow-screen", "shadow-source", "shadow-sharpness", "illuminance", "source-comparison", "dark-adaptation",
    ]);
    for (const topic of lightTopics) {
      expect(topic.task.length).toBeGreaterThan(20);
      expect(topic.idea.length).toBeGreaterThan(20);
      expect(topic.explanation.length).toBeGreaterThan(60);
      expect(topic.note.length).toBeGreaterThan(30);
      expect(topic.pages).toMatch(/\d/);
      expect(topic.lesson).toMatch(/5\.(?:[1-9]|10)/);
    }
    expect(lightTheatreGameDetails.path).toBe(LIGHT_PATH);
    expect(lightTheatreGameDetails.gradeLevels).toEqual([5]);
    expect(lightTheatreGameDetails.description).toContain(String(ids.length));
  });

  it("starts without completion and uses an independent storage key", () => {
    expect(readLightProgress()).toEqual({ active: null, completed: [] });
    expect(LIGHT_PROGRESS_KEY).toBe("edu-ida-light-theatre-v1");
  });

  it("restores a freely chosen last topic while discarding invalid and duplicated discoveries", () => {
    localStorage.setItem(LIGHT_PROGRESS_KEY, JSON.stringify({
      active: "dark-adaptation", completed: ["periscope", "sources", "periscope", "separation-lab", 3, null],
    }));
    expect(readLightProgress()).toEqual({ active: "dark-adaptation", completed: ["periscope", "sources"] });
  });

  it.each(["null", "[]", "5", '"seeing"', "{", '{"active":"removed","completed":{}}'])("handles malformed storage %s", raw => {
    localStorage.setItem(LIGHT_PROGRESS_KEY, raw);
    expect(readLightProgress()).toEqual({ active: null, completed: [] });
  });

  it("keeps valid discoveries even if the stored active topic has been removed", () => {
    localStorage.setItem(LIGHT_PROGRESS_KEY, JSON.stringify({ active: "removed", completed: ["transmission", "not-a-topic"] }));
    expect(readLightProgress()).toEqual({ active: null, completed: ["transmission"] });
  });

  it("ignores other games and remains usable when storage cannot be read", () => {
    localStorage.setItem("edu-ida-mixture-studio-v1", JSON.stringify({ active: "magnet", completed: ["magnet"] }));
    expect(readLightProgress()).toEqual({ active: null, completed: [] });
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
    expect(readLightProgress()).toEqual({ active: null, completed: [] });
  });

  it("round trips all discoveries using the current topic data", () => {
    const saved = { active: lightTopics.at(-1)!.id, completed: lightTopics.map(topic => topic.id) };
    localStorage.setItem(LIGHT_PROGRESS_KEY, JSON.stringify(saved));
    expect(readLightProgress()).toEqual(saved);
  });
});

describe("ideal optical model relationships", () => {
  it("projects a point-source shadow using similar triangles", () => {
    expect(shadowProjection(40, 0)).toEqual({ magnification: 1, shadowHeight: 20 });
    expect(shadowProjection(40, 40)).toEqual({ magnification: 2, shadowHeight: 40 });
    expect(shadowProjection(40, 80, 12)).toEqual({ magnification: 3, shadowHeight: 36 });
    expect(shadowProjection(100, 50, 30)).toEqual({ magnification: 1.5, shadowHeight: 45 });
  });

  it("isolates the two fair tests without changing the held-constant distance", () => {
    const screenNear = shadowProjection(50, 20);
    const screenFar = shadowProjection(50, 80);
    expect(screenFar.shadowHeight).toBeGreaterThan(screenNear.shadowHeight);
    const sourceNear = shadowProjection(20, 50);
    const sourceFar = shadowProjection(80, 50);
    expect(sourceFar.shadowHeight).toBeLessThan(sourceNear.shadowHeight);
    expect(sourceFar.shadowHeight).toBeGreaterThan(20);
    // Scaling every physical length equally preserves the magnification.
    expect(shadowProjection(100, 160).magnification).toBe(shadowProjection(50, 80).magnification);
    expect(shadowProjection(50, 80, 40).shadowHeight).toBe(2 * screenFar.shadowHeight);
  });

  it("keeps invalid distances and sizes finite and nonnegative", () => {
    for (const a of [-10, 0, Number.NaN, Number.POSITIVE_INFINITY, 1_000_000]) {
      for (const b of [-10, 0, 50, Number.NaN, Number.POSITIVE_INFINITY]) {
        const value = shadowProjection(a, b, 20);
        expect(Number.isFinite(value.shadowHeight)).toBe(true);
        expect(value.magnification).toBeGreaterThanOrEqual(1);
        expect(value.shadowHeight).toBeGreaterThanOrEqual(20);
      }
    }
    expect(shadowProjection(20, 30, -2).shadowHeight).toBe(0);
    expect(shadowProjection(20, 30, Number.NaN).shadowHeight).toBe(0);
  });

  it("returns one quarter of the relative illuminance at twice the distance", () => {
    expect(lightAtDistance(1)).toBe(100);
    expect(lightAtDistance(2)).toBe(25);
    expect(lightAtDistance(4)).toBe(6.25);
    for (const power of [20, 100, 240]) {
      for (const distance of [0.5, 1, 3, 7]) {
        expect(lightAtDistance(distance * 2, power)).toBeCloseTo(lightAtDistance(distance, power) / 4);
      }
    }
  });

  it("compares modeled sources at equal geometry without assigning a universal source-category ranking", () => {
    expect(lightAtDistance(2, 200)).toBe(2 * lightAtDistance(2, 100));
    expect(lightAtDistance(2, 0)).toBe(0);
    expect(lightAtDistance(2, -50)).toBe(0);
    expect(lightAtDistance(2, Number.NaN)).toBe(0);
    for (const d of [0, -1, Number.NaN, Number.POSITIVE_INFINITY]) {
      expect(Number.isFinite(lightAtDistance(d))).toBe(true);
      expect(lightAtDistance(d)).toBeGreaterThanOrEqual(0);
    }
  });

  it("places a plane-mirror image at equal opposite distance and preserves its height", () => {
    expect(mirrorPoint(250, 180)).toEqual({ x: 550, y: 180 });
    expect(mirrorPoint(400, 90)).toEqual({ x: 400, y: 90 });
    expect(mirrorPoint(50, 80, 200)).toEqual({ x: 350, y: 80 });
    for (const axis of [0, 200, 400]) for (const x of [-20, 60, 250, 600]) {
      const image = mirrorPoint(x, 150, axis);
      expect(image.x - axis).toBeCloseTo(axis - x);
      expect(image.y).toBe(150);
      expect(mirrorPoint(image.x, image.y, axis)).toEqual({ x, y: 150 });
    }
  });

  it("handles nonfinite mirror coordinates without producing invisible NaN artwork", () => {
    expect(mirrorPoint(Number.NaN, Number.POSITIVE_INFINITY)).toEqual({ x: 800, y: 0 });
    expect(mirrorPoint(250, 180, Number.NaN)).toEqual({ x: 550, y: 180 });
  });
});
