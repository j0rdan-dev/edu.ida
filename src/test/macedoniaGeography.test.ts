import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MACEDONIA_PROGRESS_KEY, mapChallenges, mapFeatures, parseMacedoniaProgress, projectMacedonia, readMacedoniaProgress, type Coordinate } from "@/data/macedoniaGeography";
import { macedoniaGeometry } from "@/data/macedoniaGeometry";

const distance = (a: Coordinate, b: Coordinate) => Math.hypot((a[0] - b[0]) * Math.cos(41.6 * Math.PI / 180), a[1] - b[1]);
const featureIds = new Set(mapFeatures.map(feature => feature.id));
beforeEach(() => localStorage.clear());
afterEach(() => { localStorage.clear(); vi.restoreAllMocks(); });

describe("Macedonia school map projection", () => {
  it("puts north above south and east to the right without reversing geography", () => {
    const center = projectMacedonia(21.73, 41.615);
    expect(center).toEqual([500, 380]);
    expect(projectMacedonia(21.73, 42)[1]).toBeLessThan(center[1]);
    expect(projectMacedonia(21.73, 41)[1]).toBeGreaterThan(center[1]);
    expect(projectMacedonia(22, 41.615)[0]).toBeGreaterThan(center[0]);
    expect(projectMacedonia(21, 41.615)[0]).toBeLessThan(center[0]);
    expect(projectMacedonia(21.73, Number.NaN)).toEqual(center);
    expect(projectMacedonia(Infinity, 41.615)).toEqual(center);
  });

  it("accounts for longitude's shorter distance at Macedonia's latitude", () => {
    const origin = projectMacedonia(21.73, 41.615);
    const east = projectMacedonia(22.73, 41.615);
    const north = projectMacedonia(21.73, 42.615);
    expect((east[0] - origin[0]) / (origin[1] - north[1])).toBeCloseTo(Math.cos(41.6 * Math.PI / 180), 8);
    expect(projectMacedonia(22.73, 42.615)).toEqual([east[0], north[1]]);
  });

  it("fits the whole country and every learning anchor inside the fixed map frame", () => {
    for (const coordinate of [...macedoniaGeometry.country.flat(), ...mapFeatures.map(feature => feature.coordinate)]) {
      const [x, y] = projectMacedonia(coordinate[0], coordinate[1]);
      expect(x).toBeGreaterThan(0);
      expect(x).toBeLessThan(1000);
      expect(y).toBeGreaterThan(0);
      expect(y).toBeLessThan(760);
    }
    const skopje = mapFeatures.find(feature => feature.id === "skopje")!;
    const bitola = mapFeatures.find(feature => feature.id === "bitola")!;
    const stip = mapFeatures.find(feature => feature.id === "stip")!;
    const ohrid = mapFeatures.find(feature => feature.id === "ohrid")!;
    expect(projectMacedonia(...skopje.coordinate)[1]).toBeLessThan(projectMacedonia(...bitola.coordinate)[1]);
    expect(projectMacedonia(...stip.coordinate)[0]).toBeGreaterThan(projectMacedonia(...ohrid.coordinate)[0]);
  });
});

describe("Macedonia geographic learning features", () => {
  it("covers 16 cities, 12 mountains, 8 rivers and 10 basins with distinct IDs and usable geographic facts", () => {
    expect(mapFeatures).toHaveLength(46);
    expect(featureIds.size).toBe(46);
    expect(mapFeatures.filter(feature => feature.kind === "city")).toHaveLength(16);
    expect(mapFeatures.filter(feature => feature.kind === "mountain")).toHaveLength(12);
    expect(mapFeatures.filter(feature => feature.kind === "river")).toHaveLength(8);
    expect(mapFeatures.filter(feature => feature.kind === "basin")).toHaveLength(10);
    for (const feature of mapFeatures) {
      expect(feature.name.trim().length).toBeGreaterThan(1);
      expect(feature.description.trim().length).toBeGreaterThan(15);
      expect(feature.description.split(/\s+/).length).toBeLessThanOrEqual(15);
      expect(feature.region.trim().length).toBeGreaterThan(0);
      expect(feature.coordinate.every(Number.isFinite)).toBe(true);
      expect(feature.coordinate[0]).toBeGreaterThan(20.4);
      expect(feature.coordinate[0]).toBeLessThan(23.1);
      expect(feature.coordinate[1]).toBeGreaterThan(40.8);
      expect(feature.coordinate[1]).toBeLessThan(42.4);
    }
    const namedStrumica = mapFeatures.filter(feature => feature.name === "Струмица");
    expect(namedStrumica.map(feature => feature.kind).sort()).toEqual(["city", "river"]);
    expect(namedStrumica[0].id).not.toBe(namedStrumica[1].id);
  });

  it("keeps mountain markers at named representative peaks without claiming every point is a summit maximum", () => {
    for (const feature of mapFeatures.filter(feature => feature.kind === "mountain")) {
      expect(feature.peak?.trim().length).toBeGreaterThan(1);
      expect(feature.elevation).toBeGreaterThan(1700);
      expect(feature.elevation).toBeLessThanOrEqual(2764);
    }
    expect(mapFeatures.find(feature => feature.id === "korab")).toMatchObject({ peak: "Голем Кораб", elevation: 2764 });
    expect(mapFeatures.find(feature => feature.id === "belasica")).toMatchObject({ peak: "Тумба", elevation: 1880 });
    expect(mapFeatures.find(feature => feature.id === "jablanica")!.coordinate).toEqual([20.52182, 41.2462]);
  });

  it("links only to real features and provides an independent optional map target for every feature", () => {
    for (const feature of mapFeatures) {
      expect(feature.related.length).toBeGreaterThan(0);
      for (const id of feature.related) expect(featureIds.has(id)).toBe(true);
    }
    expect(new Set(mapChallenges.map(challenge => challenge.id)).size).toBe(mapChallenges.length);
    expect(new Set(mapChallenges.map(challenge => challenge.target))).toEqual(featureIds);
    for (const challenge of mapChallenges) {
      expect(featureIds.has(challenge.target)).toBe(true);
      expect(challenge.prompt.trim()).not.toBe("");
      expect(challenge.hint.trim()).not.toBe("");
      if (mapFeatures.find(feature => feature.id === challenge.target)?.kind === "basin") {
        expect(challenge.prompt).toContain("Пронајди ја котлината");
      }
    }
  });

  it("provides finite, nondegenerate river courses without long invented connectors across missing stretches", () => {
    for (const feature of mapFeatures.filter(feature => feature.kind === "river")) {
      expect(feature.lines?.length).toBeGreaterThan(0);
      for (const line of feature.lines!) {
        expect(line.length).toBeGreaterThanOrEqual(2);
        expect(line.some(point => distance(point, line[0]) > .001)).toBe(true);
        for (const point of line) {
          expect(point.every(Number.isFinite)).toBe(true);
          expect(point[0]).toBeGreaterThan(20.4);
          expect(point[0]).toBeLessThan(23.1);
          expect(point[1]).toBeGreaterThan(40.8);
          expect(point[1]).toBeLessThan(42.4);
        }
        for (let i = 1; i < line.length; i++) expect(distance(line[i - 1], line[i])).toBeLessThan(.4);
      }
    }
    expect(mapFeatures.find(feature => feature.id === "crn-drim")!.lines!.length).toBeGreaterThan(1);
  });

  it("retains recognisable river endpoints at Vrutok, Struga, the southern border and the Vardar confluence", () => {
    const endpointNear = (id: string, expected: Coordinate) => {
      const lines = mapFeatures.find(feature => feature.id === id)!.lines!;
      return Math.min(...lines.flatMap(line => [line[0], line[line.length - 1]]).map(point => distance(point, expected)));
    };
    expect(endpointNear("vardar", [20.84, 41.764])).toBeLessThan(.01);
    expect(endpointNear("vardar", [22.536, 41.129])).toBeLessThan(.01);
    expect(endpointNear("treska", [21.34668, 42.0024])).toBeLessThan(.005);
    expect(endpointNear("crn-drim", [20.6784, 41.1743])).toBeLessThan(.005);
    expect(endpointNear("radika", [20.582, 41.5344])).toBeLessThan(.005);
    expect(endpointNear("strumica-river", [22.9653, 41.3934])).toBeLessThan(.005);
  });

  it("keeps country, neighbour and lake outlines as closed geographic polygons", () => {
    expect(macedoniaGeometry.country.length).toBeGreaterThan(0);
    expect(macedoniaGeometry.neighbors.length).toBeGreaterThanOrEqual(4);
    expect(macedoniaGeometry.lakes.length).toBeGreaterThanOrEqual(3);
    const rings = [...macedoniaGeometry.country, ...macedoniaGeometry.neighbors.flatMap(area => area.rings), ...macedoniaGeometry.lakes.flatMap(area => area.rings)];
    for (const ring of rings) {
      expect(ring.length).toBeGreaterThanOrEqual(4);
      expect(ring[ring.length - 1]).toEqual(ring[0]);
      for (const point of ring) {
        expect(point.every(Number.isFinite)).toBe(true);
        expect(Math.abs(point[0])).toBeLessThanOrEqual(180);
        expect(Math.abs(point[1])).toBeLessThanOrEqual(90);
      }
    }
    for (const lake of macedoniaGeometry.lakes) expect(lake.name.trim()).not.toBe("");
  });
});

describe("independent Macedonia map progress", () => {
  it("rejects corrupt storage and validates known IDs without requiring a completion order", () => {
    for (const raw of [undefined, null, "{", "null", "[]", "42", [], true, 42]) expect(parseMacedoniaProgress(raw)).toEqual({ visited: [], found: [] });
    expect(parseMacedoniaProgress(JSON.stringify({ visited: ["korab", "unknown", null, "korab", 3, "struga"], found: ["vardar", "vardar", "removed"] }))).toEqual({ visited: ["korab", "struga"], found: ["vardar"] });
    expect(parseMacedoniaProgress({ visited: "skopje", found: { id: "korab" } })).toEqual({ visited: [], found: [] });
    expect(parseMacedoniaProgress({ visited: [], found: ["belasica"] })).toEqual({ visited: [], found: ["belasica"] });
  });

  it("reads only the map's own storage key and does not alter other games or stored records", () => {
    const own = JSON.stringify({ visited: ["struga", "crn-drim"], found: ["korab"] });
    localStorage.setItem(MACEDONIA_PROGRESS_KEY, own);
    localStorage.setItem("edu-ida-space-observatory-v1", "other discoveries");
    expect(readMacedoniaProgress()).toEqual({ visited: ["struga", "crn-drim"], found: ["korab"] });
    expect(localStorage.getItem(MACEDONIA_PROGRESS_KEY)).toBe(own);
    expect(localStorage.getItem("edu-ida-space-observatory-v1")).toBe("other discoveries");
  });

  it("returns usable fresh state when storage is unavailable", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new DOMException("Storage unavailable"); });
    const first = readMacedoniaProgress();
    first.visited.push("skopje");
    first.found.push("korab");
    expect(readMacedoniaProgress()).toEqual({ visited: [], found: [] });
    expect(parseMacedoniaProgress(null)).toEqual({ visited: [], found: [] });
  });
});
