import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SPACE_PROGRESS_KEY, apparentDiameter, cometModel, createSpaceExperiment, eclipseModel, meteorStage, moonModel, parseSpaceProgress, planetOrbit, planets, readSpaceProgress, spaceGlossary, spaceTopics } from "@/data/spaceObservatory";

beforeEach(() => localStorage.clear());
afterEach(() => { localStorage.clear(); vi.restoreAllMocks(); });

describe("planet comparisons and orbital time", () => {
  it("keeps the eight planets in Sun-distance order with four rocky and four giant planets", () => {
    expect(planets.map(planet => planet.id)).toEqual(["mercury", "venus", "earth", "mars", "jupiter", "saturn", "uranus", "neptune"]);
    expect(planets.map(planet => planet.distanceAU)).toEqual([...planets.map(planet => planet.distanceAU)].sort((a, b) => a - b));
    expect(planets.map(planet => planet.kind)).toEqual(["rocky", "rocky", "rocky", "rocky", "gas", "gas", "ice", "ice"]);
    expect(planets.reduce((largest, planet) => planet.diameterKm > largest.diameterKm ? planet : largest).id).toBe("jupiter");
    expect(planets.reduce((smallest, planet) => planet.diameterKm < smallest.diameterKm ? planet : smallest).id).toBe("mercury");
  });

  it.each(planets)("gives $name one complete orbit in its own orbital period", planet => {
    const start = planetOrbit(planet.id, 0);
    const quarter = planetOrbit(planet.id, planet.periodDays / 4);
    const end = planetOrbit(planet.id, planet.periodDays);
    expect(start).toEqual({ x: 1, y: -0, angle: 0 });
    expect(quarter.x).toBeCloseTo(0);
    expect(quarter.y).toBeCloseTo(-1);
    expect(quarter.angle).toBeCloseTo(Math.PI / 2);
    expect(end.x).toBeCloseTo(start.x);
    expect(end.y).toBeCloseTo(start.y);
    expect(Math.hypot(quarter.x, quarter.y)).toBeCloseTo(1);
  });

  it("uses one shared time scale rather than making every planet finish together", () => {
    expect(planetOrbit("mercury", 88).x).toBeCloseTo(1);
    expect(planetOrbit("earth", 88).x).not.toBeCloseTo(1);
    const angles = planets.map(planet => planetOrbit(planet.id, 10).angle);
    expect(angles).toEqual([...angles].sort((a, b) => b - a));
    expect(planetOrbit("earth", -planets[2].periodDays / 4).y).toBeCloseTo(1);
  });

  it("uses sidereal round-trip periods for the giant planets rather than tropical years", () => {
    expect(planets.slice(4).map(planet => Math.round(planet.periodDays / 365.25 * 10) / 10)).toEqual([11.9, 29.4, 84, 164.8]);
  });

  it("handles unknown planet IDs and invalid time without breaking the diagram", () => {
    expect(planetOrbit("unknown", 100)).toEqual(planetOrbit("earth", 100));
    expect(planetOrbit("earth", Number.NaN)).toEqual(planetOrbit("earth", 0));
    expect(planetOrbit("earth", Infinity)).toEqual(planetOrbit("earth", 0));
  });
});

describe("Moon position and visible illumination", () => {
  it("places new and full Moon on opposite sides of Earth with the Sun at left", () => {
    expect(moonModel(0)).toMatchObject({ x: -1, illuminated: 0, phaseName: "Млада Месечина" });
    expect(moonModel(50)).toMatchObject({ x: 1, illuminated: 1, phaseName: "Полна Месечина" });
    expect(moonModel(0).y).toBeCloseTo(0);
    expect(moonModel(50).y).toBeCloseTo(0);
    expect(moonModel(100).x).toBeCloseTo(moonModel(0).x);
    expect(moonModel(100).illuminated).toBeCloseTo(0);
  });

  it("shows half illumination at both quarters while retaining different positions and names", () => {
    const first = moonModel(25);
    const last = moonModel(75);
    expect(first.x).toBeCloseTo(0);
    expect(first.y).toBeCloseTo(-1);
    expect(first.illuminated).toBeCloseTo(.5);
    expect(first.phaseName).toBe("Прва четвртина");
    expect(last.x).toBeCloseTo(0);
    expect(last.y).toBeCloseTo(1);
    expect(last.illuminated).toBeCloseTo(.5);
    expect(last.phaseName).toBe("Последна четвртина");
  });

  it("changes illumination gradually without an Earth-shadow condition", () => {
    let previous = 0;
    for (let progress = 0; progress <= 50; progress++) {
      const phase = moonModel(progress);
      expect(phase.illuminated).toBeGreaterThanOrEqual(previous);
      expect(phase.illuminated).toBeGreaterThanOrEqual(0);
      expect(phase.illuminated).toBeLessThanOrEqual(1);
      expect(phase.illuminated).toBeCloseTo(moonModel(100 - progress).illuminated);
      expect(Math.hypot(phase.x, phase.y)).toBeCloseTo(1);
      previous = phase.illuminated;
    }
  });

  it("keeps out-of-range controls bounded", () => {
    expect(moonModel(-10)).toEqual(moonModel(0));
    expect(moonModel(120)).toEqual(moonModel(100));
    expect(moonModel(Number.NaN)).toEqual(moonModel(0));
  });
});

describe("shared lunar eclipse geometry", () => {
  it("marks full coverage only while the whole Moon fits inside Earth's illustrated shadow", () => {
    for (const progress of [38, 50, 62]) {
      const model = eclipseModel(progress);
      expect(model.coverage).toBe("full");
      expect(model.y - model.moonRadius).toBeGreaterThanOrEqual(model.shadowTop);
      expect(model.y + model.moonRadius).toBeLessThanOrEqual(model.shadowBottom);
    }
    expect(eclipseModel(50)).toEqual({ y: 154, coverage: "full", shadowTop: 118, shadowBottom: 190, moonRadius: 18 });
  });

  it("distinguishes partial overlap from tangent or fully separate disks", () => {
    expect(eclipseModel(14).coverage).toBe("none");
    expect(eclipseModel(14.01).coverage).toBe("partial");
    expect(eclipseModel(37.99).coverage).toBe("partial");
    expect(eclipseModel(62.01).coverage).toBe("partial");
    expect(eclipseModel(85.99).coverage).toBe("partial");
    expect(eclipseModel(86).coverage).toBe("none");
    expect(eclipseModel(0).coverage).toBe("none");
    expect(eclipseModel(100).coverage).toBe("none");
  });

  it("keeps the same coverage above and below the shadow and clamps invalid input", () => {
    for (let progress = 0; progress <= 100; progress++) {
      expect(eclipseModel(progress).coverage).toBe(eclipseModel(100 - progress).coverage);
      expect(eclipseModel(progress).y + eclipseModel(100 - progress).y).toBeCloseTo(308);
    }
    expect(eclipseModel(-20)).toEqual(eclipseModel(0));
    expect(eclipseModel(120)).toEqual(eclipseModel(100));
    expect(eclipseModel(Number.NaN)).toEqual(eclipseModel(0));
  });
});

describe("comet orbit and antisolar tail", () => {
  it("keeps the Sun at a focus of one closed ellipse", () => {
    for (let progress = 0; progress <= 100; progress++) {
      const comet = cometModel(progress);
      expect((comet.x - .65) ** 2 + comet.y ** 2 / (1 - .65 ** 2)).toBeCloseTo(1, 8);
      expect(comet.distance).toBeCloseTo(Math.hypot(comet.x, comet.y));
      expect(comet.distance).toBeGreaterThanOrEqual(.35 - 1e-10);
      expect(comet.distance).toBeLessThanOrEqual(1.65 + 1e-10);
    }
    expect(cometModel(0).distance).toBeCloseTo(.35);
    expect(cometModel(50).distance).toBeCloseTo(1.65);
    expect(cometModel(100).x).toBeCloseTo(cometModel(0).x);
    expect(cometModel(100).y).toBeCloseTo(cometModel(0).y);
  });

  it("points a unit tail away from the Sun on both inbound and outbound legs", () => {
    for (const progress of [0, 5, 25, 45, 50, 65, 85, 95, 100]) {
      const comet = cometModel(progress);
      expect(Math.hypot(comet.tailX, comet.tailY)).toBeCloseTo(1);
      expect(comet.tailX * comet.y - comet.tailY * comet.x).toBeCloseTo(0);
      expect(comet.tailX * comet.x + comet.tailY * comet.y).toBeCloseTo(comet.distance);
    }
  });

  it("moves faster near the Sun and sweeps equal area in equal time", () => {
    const displacement = (a: number, b: number) => Math.hypot(cometModel(b).x - cometModel(a).x, cometModel(b).y - cometModel(a).y);
    expect(displacement(0, 1)).toBeGreaterThan(displacement(49, 50) * 3);
    const areaRates = [5, 25, 50, 75, 95].map(progress => {
      const before = cometModel(progress - .001);
      const after = cometModel(progress + .001);
      const center = cometModel(progress);
      return center.x * (after.y - before.y) / .002 - center.y * (after.x - before.x) / .002;
    });
    for (const rate of areaRates) expect(rate).toBeCloseTo(areaRates[0], 6);
  });

  it("clamps invalid cycle input without producing an invalid tail", () => {
    expect(cometModel(-20)).toEqual(cometModel(0));
    expect(cometModel(120)).toEqual(cometModel(100));
    expect(cometModel(Number.NaN)).toEqual(cometModel(0));
  });
});

describe("meteor vocabulary and apparent size", () => {
  it("distinguishes a space particle, the light in air, and a surviving ground fragment", () => {
    expect(meteorStage(0)).toBe("space");
    expect(meteorStage(34.9)).toBe("space");
    expect(meteorStage(35)).toBe("atmosphere");
    expect(meteorStage(79.9)).toBe("atmosphere");
    expect(meteorStage(80)).toBe("ground");
    expect(meteorStage(100)).toBe("ground");
    expect(meteorStage(-5)).toBe("space");
    expect(meteorStage(Number.NaN)).toBe("space");
  });

  it("changes the visible diameter inversely with distance without changing the object", () => {
    expect(apparentDiameter(1)).toBe(1);
    expect(apparentDiameter(2)).toBe(.5);
    expect(apparentDiameter(4)).toBe(.25);
    expect(apparentDiameter(.5)).toBe(2);
    for (const invalid of [0, -1, Number.NaN, Infinity]) expect(apparentDiameter(invalid)).toBe(0);
  });
});

describe("independent space exploration state", () => {
  it("starts every topic independently and gives resets fresh discovery and ordering arrays", () => {
    for (const topic of spaceTopics) {
      const first = createSpaceExperiment(topic.id);
      first.seen.push("old-discovery");
      first.order.push("neptune");
      const replay = createSpaceExperiment(topic.id);
      expect(replay.seen).toEqual([]);
      expect(replay.order).toEqual([]);
      expect(replay.step).toBe(0);
    }
    expect(createSpaceExperiment("planet-sizes")).toMatchObject({ selection: "earth", secondary: "jupiter" });
    expect(createSpaceExperiment("moon-phases")).toMatchObject({ value: 25 });
    expect(createSpaceExperiment("satellites")).toMatchObject({ selection: "natural", mode: "natural" });
    expect(createSpaceExperiment("space-words").selection).toBe(spaceGlossary[0].id);
  });

  it.each([null, undefined, "{", "null", "42", "[]", [], true, 42])("ignores malformed or non-object saved data: %s", raw => {
    expect(parseSpaceProgress(raw)).toEqual({ completed: [], active: null });
  });

  it("retains valid discoveries once without requiring preceding topics", () => {
    expect(parseSpaceProgress(JSON.stringify({ completed: ["meteor", "unknown", null, "meteor", 3, "moon-phases"], active: "space-words" }))).toEqual({ completed: ["meteor", "moon-phases"], active: "space-words" });
    expect(parseSpaceProgress({ completed: "meteor", active: { id: "meteor" } })).toEqual({ completed: [], active: null });
    expect(parseSpaceProgress({ completed: ["meteor"], active: "removed-topic" })).toEqual({ completed: ["meteor"], active: null });
  });

  it("reads its own key without modifying any game's records", () => {
    const own = JSON.stringify({ completed: ["comet"], active: "planet-order" });
    const other = JSON.stringify({ completed: ["ice"], active: "sugar" });
    localStorage.setItem(SPACE_PROGRESS_KEY, own);
    localStorage.setItem("edu-ida-material-workshop-v1", other);
    expect(readSpaceProgress()).toEqual({ completed: ["comet"], active: "planet-order" });
    expect(localStorage.getItem(SPACE_PROGRESS_KEY)).toBe(own);
    expect(localStorage.getItem("edu-ida-material-workshop-v1")).toBe(other);
  });

  it("remains usable when browser storage is unavailable", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new DOMException("Storage unavailable"); });
    expect(readSpaceProgress()).toEqual({ completed: [], active: null });
  });
});
