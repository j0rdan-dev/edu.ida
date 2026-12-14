import { describe, expect, it } from "vitest";
import { brakingModel, carRecords, cartModel, forceTopics, newForceExperiment, sampleDistance, type ForceTopicId } from "@/data/forcePark";
import { forcePlaybackFrame } from "@/components/games/force-park/forcePlayback";

describe("force park demonstrations", () => {
  it("advances every model without awarding discoveries or changing recorded observations", () => {
    for (const topic of forceTopics) {
      const base = newForceExperiment(topic.id); base.records = { empty: 2 }; base.seen = ["manual observation"];
      for (const progress of [0, .25, .5, .75, 1]) {
        const frame = forcePlaybackFrame(topic.id, base, progress);
        expect(frame.seen).toEqual(["manual observation"]); expect(frame.records).toEqual({ empty: 2 });
        expect([frame.value, frame.other, frame.step].every(Number.isFinite)).toBe(true);
        expect(base).toEqual({ ...newForceExperiment(topic.id), records: { empty: 2 }, seen: ["manual observation"] });
      }
    }
  });
  it("keeps travel forward through a replay and braking stopped after reaching zero speed", () => {
    for (const id of ["observer", "paths", "direction", "surface", "fall", "pulley", "wedge", "wheel", "race", "journey", "sprint", "gears", "screw"] as ForceTopicId[]) {
      let last = -Infinity;
      for (const p of [0, .1, .3, .5, .7, 1]) { const frame = forcePlaybackFrame(id, newForceExperiment(id), p); expect(frame.value).toBeGreaterThanOrEqual(last); last = frame.value; }
    }
    const base = newForceExperiment("acceleration"); base.choice = "brake";
    const late = forcePlaybackFrame("acceleration", base, .9), end = forcePlaybackFrame("acceleration", base, 1);
    expect(brakingModel(late.choice, late.value)).toEqual(brakingModel(end.choice, end.value));
    expect(brakingModel(end.choice, end.value).speed).toBe(0);
  });
  it("uses the same animated time for tracks, graphs and force calculations", () => {
    const race = forcePlaybackFrame("race", newForceExperiment("race"), .625);
    expect(race.value).toBe(5); expect(carRecords.map(car => sampleDistance(car.points, race.value))).toEqual([20, 10]);
    const cart = forcePlaybackFrame("pushpull", newForceExperiment("pushpull"), .75);
    expect(cart.other).toBe(1.5); expect(cartModel(cart.value, cart.other).distance).toBe(.5625);
  });
  it("starts a fresh clay example between stretch and squash instead of pretending it springs back", () => {
    const base = newForceExperiment("deform");
    expect(forcePlaybackFrame("deform", base, 1, 0).value).toBe(100);
    expect(forcePlaybackFrame("deform", base, 0, 1).value).toBe(50);
    expect(forcePlaybackFrame("deform", base, 1, 1).value).toBe(0);
  });
});
