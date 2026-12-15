import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { FORCE_PARK_PATH, FORCE_PARK_PROGRESS_KEY, brakingModel, carRecords, cartModel, forceTopics, forceWords, gearRatio, journeyRecords, leverEffort, newForceExperiment, parseForceProgress, pullForce, rampEffort, readForceProgress, sampleDistance, screwDepth, slidingDistance } from "@/data/forcePark";
import { educationalGames, readCatalogGameProgress } from "@/data/educationalGames";
import { getIndexablePaths, getPageMetadata, getStaticPaths } from "@/lib/seo";
import ForcePark from "@/pages/ForcePark";
import EducationalGame from "@/pages/EducationalGame";

beforeEach(() => { localStorage.clear(); vi.spyOn(window, "scrollTo").mockImplementation(() => {}); });
afterEach(() => { cleanup(); localStorage.clear(); vi.restoreAllMocks(); });
const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const select = (name: string, value: string) => fireEvent.change(screen.getByRole("combobox", { name }), { target: { value } });
const slide = (name: string, value: number) => fireEvent.change(screen.getByRole("slider", { name }), { target: { value: String(value) } });
const choose = (name: string) => fireEvent.click(screen.getByRole("radio", { name }));
const topic = (id: string) => select("Избери станица", id);
const saved = () => JSON.parse(localStorage.getItem(FORCE_PARK_PROGRESS_KEY)!);
function mount() { render(<MemoryRouter><ForcePark /></MemoryRouter>); click("Влези во паркот"); }

describe("force park measured models", () => {
  it("reproduces the textbook race checkpoints and interpolates only between observations", () => {
    for (const car of carRecords) for (const [time, distance] of car.points) expect(sampleDistance(car.points, time)).toBe(distance);
    expect(sampleDistance(carRecords[0].points, 4)).toBe(15);
    expect(sampleDistance(carRecords[1].points, 4)).toBe(8);
    expect(sampleDistance(carRecords[0].points, -1)).toBe(0);
    expect(sampleDistance(carRecords[0].points, 100)).toBe(30);
    expect(sampleDistance([], 3)).toBe(0);
  });
  it("preserves the four recorded journeys at five and ten minutes", () => {
    expect(journeyRecords.map(record => sampleDistance(record.points, 5))).toEqual([300, 500, 700, 400]);
    expect(journeyRecords.map(record => sampleDistance(record.points, 10))).toEqual([600, 900, 1000, 800]);
  });
  it("connects force, mass, time and travel instead of assigning a fixed visual speed", () => {
    expect(cartModel(2, 2)).toEqual({ acceleration: 1, distance: 2, speed: 2 });
    expect(cartModel(4, 2).distance).toBe(2 * cartModel(2, 2).distance);
    expect(cartModel(2, 2, 4).distance).toBe(cartModel(2, 2, 2).distance / 2);
    expect(cartModel(0, 2).distance).toBe(0);
  });
  it("brakes to a stop without reversing and keeps constant motion when force is balanced", () => {
    const braking = [0, 1, 2, 3, 4].map(time => brakingModel("brake", time));
    expect(braking.map(state => state.speed)).toEqual([2, 1, 0, 0, 0]);
    expect(braking.map(state => state.distance)).toEqual([0, 1.5, 2, 2, 2]);
    expect(brakingModel("constant", 4)).toEqual({ acceleration: 0, distance: 8, speed: 2 });
    expect(brakingModel("accelerate", 4).speed).toBe(6);
  });
  it("compares friction fairly with the same slope and travel time", () => {
    expect(slidingDistance("smooth", 1)).toBeGreaterThan(slidingDistance("wood", 1));
    expect(slidingDistance("wood", 1)).toBeGreaterThan(slidingDistance("rough", 1));
    expect(slidingDistance("wood", 0)).toBe(0);
    expect(slidingDistance("smooth", 100)).toBeLessThanOrEqual(3);
    expect(pullForce(3, "smooth")).toBeCloseTo(3 * pullForce(1, "smooth"));
    expect(pullForce(2, "rough")).toBeCloseTo(2 * pullForce(2, "smooth"));
  });
  it("exchanges force for distance in ideal machines and preserves gear ratios", () => {
    expect(leverEffort(1)).toBe(6); expect(leverEffort(4)).toBe(1.5);
    expect(leverEffort(1) * 1).toBe(leverEffort(4) * 4);
    expect(rampEffort(2)).toBe(5); expect(rampEffort(5)).toBe(2);
    expect(rampEffort(2) * 2).toBe(rampEffort(5) * 5);
    expect(["small", "equal", "large"].map(gearRatio)).toEqual([2, 1, .5]);
    expect(screwDepth("coarse", 3)).toBe(2 * screwDepth("fine", 3));
    expect(screwDepth("coarse", 100)).toBe(32);
  });
});

describe("force park independent persistence", () => {
  it.each([null, "{", "null", "[]", "true", "42", '"position"']) ("recovers from malformed storage: %s", raw => {
    expect(parseForceProgress(raw)).toEqual({ active: null, completed: [] });
  });
  it("rejects unknown identifiers, deduplicates discoveries and ignores runtime experiment data", () => {
    expect(parseForceProgress(JSON.stringify({ active: "wheel", completed: ["wheel", null, "unknown", "wheel", "gravity"], value: 10 }))).toEqual({ active: "wheel", completed: ["wheel", "gravity"] });
    expect(parseForceProgress('{"active":"locked","completed":{}}')).toEqual({ active: null, completed: [] });
  });
  it("keeps force discoveries independent from the other grade-three games", () => {
    const game = educationalGames.find(item => item.id === "force-park")!;
    localStorage.setItem("edu-ida-healthy-habits-v1", "other progress");
    localStorage.setItem(FORCE_PARK_PROGRESS_KEY, JSON.stringify({ active: "wheel", completed: ["wheel"] }));
    expect(readCatalogGameProgress(game)).toEqual({ active: true, completed: false });
    localStorage.setItem(FORCE_PARK_PROGRESS_KEY, JSON.stringify({ active: "wheel", completed: forceTopics.map(item => item.id) }));
    expect(readCatalogGameProgress(game)).toEqual({ active: false, completed: true });
    expect(localStorage.getItem("edu-ida-healthy-habits-v1")).toBe("other progress");
  });
  it("creates independent mutable models for replaying separate stations", () => {
    const one = newForceExperiment("meter"), two = newForceExperiment("meter");
    one.records.first = 4; one.seen.push("read"); one.selected.push("hook");
    expect(two.records).toEqual({}); expect(two.seen).toEqual([]); expect(two.selected).toEqual([]);
  });
});

describe("open force park explorations", () => {
  it("opens every station immediately without recording discoveries", () => {
    mount();
    for (const item of forceTopics) {
      topic(item.id);
      expect(screen.getByRole("heading", { level: 1, name: item.name })).toBeInTheDocument();
      expect(screen.getByRole("img")).toBeVisible();
      expect(screen.getByRole("button", { name: "Следна станица" })).toBeEnabled();
      expect(screen.getByRole("button", { name: "Дознај повеќе" })).toBeVisible();
    }
    expect(saved().completed).toEqual([]);
  }, 20000);
  it("synchronizes illustrated position choices, native radios, feedback and keyboard activation", () => {
    mount(); click("Покажи: десно");
    expect(screen.getByRole("radio", { name: "Десно" })).toBeChecked();
    expect(screen.getByRole("status")).toHaveTextContent("десно од");
    choose("Над"); expect(screen.getByRole("button", { name: "Покажи: над" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.keyDown(screen.getByRole("button", { name: "Покажи: под" }), { key: " " });
    expect(screen.getByRole("radio", { name: "Под" })).toBeChecked();
    fireEvent.keyDown(screen.getByRole("button", { name: "Покажи: лево" }), { key: "Enter" });
    expect(screen.getByRole("radio", { name: "Лево" })).toBeChecked();
    click("Зачувај откритие"); expect(saved().completed).toEqual(["position"]);
    expect(screen.getByRole("button", { name: "Зачувај откритие" })).toBeDisabled();
  });
  it("synchronizes direction, local gravity and mechanical part selections in both directions", () => {
    mount(); topic("direction"); click("Покажи: лево"); expect(screen.getByRole("radio", { name: "Лево" })).toBeChecked();
    choose("Десно"); expect(screen.getByRole("button", { name: "Покажи: десно" })).toHaveAttribute("aria-pressed", "true");
    topic("gravity"); click("Покажи: десно"); expect(screen.getByRole("radio", { name: "Десно" })).toBeChecked();
    choose("Долу"); expect(screen.getByRole("button", { name: "Покажи: долу" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("status")).toHaveTextContent("кон средиштето");
    topic("wheel"); click("Покажи: Оска"); expect(screen.getByRole("radio", { name: "Оска" })).toBeChecked();
    choose("Тркало"); expect(screen.getByRole("button", { name: "Покажи: Тркало" })).toHaveAttribute("aria-pressed", "true");
    topic("compound"); click("Покажи: Запчаници"); expect(screen.getByRole("radio", { name: "Запчаници" })).toBeChecked();
    choose("Рачка за кочница"); expect(screen.getByRole("button", { name: "Покажи: Лост на кочницата" })).toHaveAttribute("aria-pressed", "true");
    choose("Ножици"); choose("Клинести сечила"); expect(screen.getByRole("button", { name: "Покажи: Клин на сечилото" })).toHaveAttribute("aria-pressed", "true");
  });
  it("uses both ruler markers even when their left-to-right order is reversed", () => {
    mount(); topic("measure"); slide("Прв маркер", 9); slide("Втор маркер", 3);
    expect(screen.getByRole("status")).toHaveTextContent("има 6 cm");
    slide("Прв маркер", 3); slide("Втор маркер", 9); expect(screen.getByRole("status")).toHaveTextContent("има 6 cm");
  });
  it("shows acceleration and braking outcomes without rolling backwards after stopping", () => {
    mount(); topic("acceleration"); choose("Кочи"); slide("Време од почетокот", 4);
    expect(screen.getByRole("status")).toHaveTextContent("0 m/s и 2 m пат");
    expect(screen.getByRole("status")).toHaveTextContent("не тргнува наназад");
    choose("Без вкупна сила"); expect(screen.getByRole("status")).toHaveTextContent("2 m/s и 8 m пат");
    topic("balance"); choose("Се движи право"); expect(screen.getByRole("status")).toHaveTextContent("продолжува право со иста брзина");
    slide("Сила кон десно", 6); expect(screen.getByRole("status")).toHaveTextContent("3 N надесно");
  });
  it("records separate dynamometer observations without hiding other available stations", () => {
    mount(); topic("meter"); choose("Половина"); click("Зачувај откритие");
    choose("Полно"); slide("Сила на динамометарот", 7); click("Зачувај откритие");
    click("Дознај повеќе"); const dialog=screen.getByRole("dialog");
    expect(within(dialog).getByRole("row", { name: "Половина 3 N" })).toBeVisible();
    expect(within(dialog).getByRole("row", { name: "Полно 7 N" })).toBeVisible();
    click("Затвори"); expect(saved().completed).toEqual(["meter"]);
    topic("screw"); choose("Крупен · 4 mm"); slide("Број на вртења", 3);
    expect(screen.getByRole("status")).toHaveTextContent("12 mm");
    expect(Object.keys(saved()).sort()).toEqual(["active", "completed"]);
  });
  it("gives corrective review feedback while keeping every topic accessible", () => {
    mount(); topic("review"); choose("✕ Неточно");
    expect(screen.getByRole("status")).toHaveTextContent("Погледни повторно");
    click("Друга проверка"); expect(screen.getByRole("radio", { name: "✕ Неточно" })).not.toBeChecked();
    choose("✕ Неточно"); expect(screen.getByRole("status")).toHaveTextContent("Точно забележа");
    topic("glossary"); expect(screen.getByRole("combobox", { name: "Збор од речникот" })).toHaveDisplayValue("Брзина");
    expect(saved().completed).toEqual([]);
  });
  it("keeps optional reading and enlargement from recording completion or resetting the model", () => {
    mount(); topic("measure");
    const sliders = screen.getAllByRole("slider");
    fireEvent.change(sliders[0], { target: { value: "4" } });
    click("Дознај повеќе"); expect(screen.getByRole("dialog")).toBeVisible(); click("Затвори");
    expect(screen.getAllByRole("slider")[0]).toHaveValue("4");
    expect(saved().completed).toEqual([]);
    click("Зголеми го моделот"); expect(within(screen.getByRole("dialog")).getByRole("img")).toBeVisible(); click("Затвори");
    expect(screen.getAllByRole("slider")[0]).toHaveValue("4"); expect(saved().completed).toEqual([]);
  });
  it("retains runtime model choices when changing stations and resets only the current model", () => {
    mount(); topic("measure");
    fireEvent.change(screen.getAllByRole("slider")[0], { target: { value: "4" } });
    click("Зачувај откритие"); topic("gravity"); topic("measure");
    expect(screen.getAllByRole("slider")[0]).toHaveValue("4");
    click("Од почеток"); expect(screen.getAllByRole("slider")[0]).toHaveValue(String(newForceExperiment("measure").value));
    expect(saved().completed).toEqual(["measure"]);
    expect(Object.keys(saved()).sort()).toEqual(["active", "completed"]);
  });
  it("keeps every glossary word connected to an available illustration", () => {
    expect(forceWords).toHaveLength(20);
    expect(forceWords.every(word => forceTopics.some(item => item.id === word.scene))).toBe(true);
  });
  it("remains playable when browser storage is unavailable", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
    expect(readForceProgress()).toEqual({ active: null, completed: [] }); mount(); topic("measure");
    fireEvent.change(screen.getAllByRole("slider")[0], { target: { value: "4" } }); click("Зачувај откритие");
    expect(screen.getByRole("button", { name: "Зачувај откритие" })).toBeDisabled();
    expect(screen.getAllByRole("status").some(el => el.textContent?.includes("Зачувувањето не е достапно"))).toBe(true);
    topic("glossary"); expect(screen.getByRole("heading", { name: "Речник на силите" })).toBeInTheDocument();
  });
});

describe("force park public integration", () => {
  it("registers a grade-three game with static SEO and sharing metadata", () => {
    const game = educationalGames.find(item => item.id === "force-park")!;
    expect(game.gradeLevels).toEqual([3]); expect(game.path).toBe(FORCE_PARK_PATH);
    expect(getStaticPaths()).toContain(FORCE_PARK_PATH); expect(getIndexablePaths()).toContain(FORCE_PARK_PATH);
    expect(getPageMetadata(FORCE_PARK_PATH).title).toContain(game.name);
    expect(getPageMetadata(FORCE_PARK_PATH).imagePath).toContain("game-force-park.png");
  });
  it("loads the standalone page through the shared lazy route", async () => {
    render(<MemoryRouter initialEntries={[FORCE_PARK_PATH]}><Routes><Route path="/games/:slug/" element={<EducationalGame />} /></Routes></MemoryRouter>);
    expect(await screen.findByRole("button", { name: "Влези во паркот" })).toBeVisible();
  });
});
