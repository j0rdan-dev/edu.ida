import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { MACEDONIA_PATH, MACEDONIA_PROGRESS_KEY, mapChallenges, mapFeatures, projectMacedonia } from "@/data/macedoniaGeography";
import { educationalGames, readCatalogGameProgress } from "@/data/educationalGames";
import { getIndexablePaths, getPageMetadata, getStaticPaths } from "@/lib/seo";
import MacedoniaMap from "@/pages/MacedoniaMap";
import EducationalGame from "@/pages/EducationalGame";

beforeEach(() => { localStorage.clear(); vi.spyOn(window, "scrollTo").mockImplementation(() => {}); });
afterEach(() => { cleanup(); localStorage.clear(); vi.restoreAllMocks(); });
const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const layer = (name: string) => fireEvent.click(screen.getByRole("radio", { name }));
const saved = () => JSON.parse(localStorage.getItem(MACEDONIA_PROGRESS_KEY)!);
const canvas = () => document.querySelector(".mk-map-canvas")!;
const map = () => screen.getByRole("group", { name: "Географска карта на Македонија со планини, реки, градови и котлини" });
const note = () => screen.getByRole("complementary", { name: "За избраното место" });
const mission = () => screen.getByRole("complementary", { name: "Цел на патувањето" });
const selectPlace = (id: string) => { click("Пребарај места"); fireEvent.change(screen.getByRole("combobox", { name: "Избери место" }), { target: { value: id } }); };
function mount() { render(<MemoryRouter><MacedoniaMap /></MemoryRouter>); }

describe("open geographic map", () => {
  it("opens the complete map immediately with floating controls and every place available", () => {
    mount();
    expect(document.querySelector(".mk-header")).not.toBeInTheDocument();
    expect(screen.getByRole("heading", { level: 1, name: "Географска карта на Македонија" })).toBeInTheDocument();
    expect(within(map()).getAllByRole("button")).toHaveLength(mapFeatures.length);
    expect(screen.getAllByRole("radio")).toHaveLength(5);
    expect(screen.getByRole("button", { name: "Пребарај места" })).toBeEnabled();
    expect(saved()).toEqual({ visited: [], found: [] });
  });

  it.each([["Планини", "mountain", 12], ["Реки", "river", 8], ["Градови", "city", 16], ["Котлини", "basin", 10]] as const)("filters %s without recording exploration", (name, kind, count) => {
    mount(); layer(name);
    expect(within(map()).getAllByRole("button")).toHaveLength(count);
    click("Пребарај места");
    const options = [...screen.getByRole("combobox", { name: "Избери место" }).querySelectorAll("option")].slice(1).map(option => option.value);
    expect(options).toEqual(mapFeatures.filter(feature => feature.kind === kind).map(feature => feature.id));
    click("Затвори"); expect(saved()).toEqual({ visited: [], found: [] });
  });

  it("lets all places be explored directly from search before any target has been found", () => {
    mount();
    for (const feature of mapFeatures) {
      selectPlace(feature.id);
      expect(within(note()).getByRole("heading", { name: feature.name })).toBeVisible();
      expect(within(note()).getByRole("status")).toHaveTextContent(feature.description);
    }
    expect(saved().visited).toEqual(mapFeatures.map(feature => feature.id));
    expect(saved().found).toEqual([]);
  }, 30000);

  it("keeps native selection and direct city and mountain activation synchronized", () => {
    mount(); selectPlace("skopje");
    expect(screen.getByRole("button", { name: "На картата: Скопје" })).toHaveAttribute("aria-pressed", "true");
    click("На картата: Битола");
    expect(within(note()).getByRole("heading", { name: "Битола" })).toBeVisible();
    click("Пребарај места"); expect(screen.getByRole("combobox", { name: "Избери место" })).toHaveValue("bitola"); click("Затвори");
    fireEvent.keyDown(screen.getByRole("button", { name: "На картата: Кораб" }), { key: "Enter" });
    expect(within(note()).getByRole("heading", { name: "Кораб" })).toBeVisible();
    expect(saved().visited).toEqual(["skopje", "bitola", "korab"]);
  });

  it("supports keyboard selection of a river and records it only once", () => {
    mount(); layer("Реки");
    const river = screen.getByRole("button", { name: "На картата: Вардар" });
    fireEvent.keyDown(river, { key: " " }); fireEvent.keyDown(river, { key: "Enter" });
    expect(within(note()).getByRole("heading", { name: "Вардар" })).toBeVisible();
    expect(river).toHaveAttribute("aria-pressed", "true"); expect(saved().visited).toEqual(["vardar"]);
  });

  it.each([["Градови", "skopje"], ["Планини", "korab"], ["Реки", "vardar"], ["Котлини", "pelagonija"]])("selects the exact place when its name or label background is clicked in %s", (category, id) => {
    mount(); layer(category);
    const feature = mapFeatures.find(item => item.id === id)!;
    const other = mapFeatures.find(item => item.kind === feature.kind && item.id !== id)!;
    vi.spyOn(map(), "getBoundingClientRect").mockReturnValue({ left: 0, top: 0, width: 800, height: 600 } as DOMRect);
    // Even if a label lies nearer another marker, its own place must win.
    const [x, y, width, height] = map().getAttribute("viewBox")!.split(" ").map(Number);
    const [otherX, otherY] = projectMacedonia(...other.coordinate);
    for (const tag of ["text", "rect"]) {
      const label = map().querySelector(`[data-map-label="${id}"] ${tag}`)!;
      expect(label).not.toBeNull();
      fireEvent.click(label, { detail: 1, clientX: (otherX - x) / width * 800, clientY: (otherY - y) / height * 600 });
      expect(within(note()).getByRole("heading", { name: feature.name })).toBeVisible();
      expect(screen.getByRole("button", { name: `На картата: ${feature.name}` })).toHaveAttribute("aria-pressed", "true");
    }
    expect(saved().visited).toEqual([id]);
    expect(saved().found).toEqual([]);
  });

  it("lets basin markers be selected with the keyboard and connected to related places", () => {
    mount(); layer("Котлини");
    fireEvent.keyDown(screen.getByRole("button", { name: "На картата: Пелагонија" }), { key: "Enter" });
    expect(note()).toHaveTextContent("Котлина · Југ");
    click("Дознај повеќе");
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "Битола" }));
    expect(within(note()).getByRole("heading", { name: "Битола" })).toBeVisible();
    expect(saved().visited).toEqual(["pelagonija", "bitola"]);
  });

  it("searches Macedonian names without case sensitivity and explains an empty result", () => {
    mount(); click("Пребарај места");
    const input = screen.getByRole("searchbox", { name: "Пребарај место" });
    fireEvent.change(input, { target: { value: "КОРАБ" } });
    expect(screen.getByRole("combobox", { name: "Избери место" }).querySelectorAll("option")).toHaveLength(2);
    fireEvent.change(input, { target: { value: "непостоечко место" } });
    expect(within(screen.getByRole("dialog")).getByRole("status")).toHaveTextContent("Нема места со тоа име");
    expect(saved().visited).toEqual([]);
  });

  it("clears an incompatible selection when switching layers and retains visited places", () => {
    mount(); selectPlace("skopje"); layer("Планини");
    expect(screen.queryByRole("complementary", { name: "За избраното место" })).not.toBeInTheDocument();
    expect(saved().visited).toEqual(["skopje"]); layer("Сè");
    expect(within(map()).getAllByRole("button")).toHaveLength(mapFeatures.length);
  });

  it("switches label visibility and hides every map label in optional find mode", () => {
    mount(); expect(document.querySelectorAll("[data-map-label]").length).toBeGreaterThan(0);
    click("Прикажи имиња"); expect(screen.getByRole("button", { name: "Прикажи имиња" })).toHaveAttribute("aria-pressed", "false");
    expect(document.querySelectorAll("[data-map-label]")).toHaveLength(0);
    click("Пронајди"); expect(document.querySelectorAll("[data-map-label]")).toHaveLength(0);
    expect(screen.getByRole("button", { name: "Прикажи имиња" })).toBeDisabled();
    click("Истражувај"); expect(screen.getByRole("button", { name: "Прикажи имиња" })).toBeEnabled();
    expect(saved().found).toEqual([]);
  });

  it("lets a wrong attempt be retried or skipped without awarding a target", () => {
    mount(); click("Пронајди");
    const target = mapFeatures.find(feature => feature.id === mapChallenges[0].target)!;
    const wrong = mapFeatures.find(feature => feature.kind === target.kind && feature.id !== target.id)!;
    click(`На картата: ${wrong.name}`);
    expect(within(mission()).getByRole("status")).toHaveTextContent("пробај повторно");
    expect(saved().found).toEqual([]); click("Насока");
    expect(within(mission()).getByRole("status")).toHaveTextContent(mapChallenges[0].hint);
    click("Нова цел"); expect(mission()).toHaveTextContent(mapChallenges[1].prompt);
    expect(saved().found).toEqual([]);
  });

  it("records a correctly found place once and keeps exploration freely accessible", () => {
    mount(); click("Пронајди");
    const target = mapFeatures.find(feature => feature.id === mapChallenges[0].target)!;
    click(`На картата: ${target.name}`); click(`На картата: ${target.name}`);
    expect(within(mission()).getByRole("status")).toHaveTextContent("Точно!");
    expect(saved().found).toEqual([target.id]); click("Истражувај"); layer("Сè");
    expect(within(map()).getAllByRole("button")).toHaveLength(mapFeatures.length);
  });

  it("changes the visual relief without moving the map or recording a discovery", () => {
    mount(); const before = map().getAttribute("viewBox"), art = map().innerHTML;
    expect(canvas()).toHaveAttribute("data-map-relief", "true"); click("Прикажи 3D релјеф");
    expect(canvas()).toHaveAttribute("data-map-relief", "false");
    expect(map().innerHTML).not.toBe(art); expect(map()).toHaveAttribute("viewBox", before);
    expect(saved()).toEqual({ visited: [], found: [] });
  });

  it("bounds zoom, pans from the keyboard and restores the whole map without selecting a place", () => {
    mount(); const initial = map().getAttribute("viewBox");
    expect(screen.getByRole("button", { name: "Оддалечи ја картата" })).toBeDisabled();
    for (let count = 0; count < 7; count++) click("Приближи ја картата");
    expect(canvas()).toHaveAttribute("data-map-zoom", "4.000"); expect(screen.getByRole("button", { name: "Приближи ја картата" })).toBeDisabled();
    const zoomed = map().getAttribute("viewBox"); fireEvent.keyDown(map(), { key: "ArrowRight" });
    expect(map().getAttribute("viewBox")).not.toBe(zoomed); fireEvent.keyDown(map(), { key: "0" });
    expect(canvas()).toHaveAttribute("data-map-zoom", "1.000"); expect(map()).toHaveAttribute("viewBox", initial);
    fireEvent.keyDown(map(), { key: "+" }); expect(canvas()).toHaveAttribute("data-map-zoom", "1.500");
    click("Цела карта"); expect(map()).toHaveAttribute("viewBox", initial);
    expect(saved()).toEqual({ visited: [], found: [] });
  });

  it("preserves selection, map position and progress through help and restores keyboard focus", async () => {
    mount(); selectPlace("skopje"); click("Приближи ја картата");
    const before = map().getAttribute("viewBox"), progress = saved();
    const help = screen.getByRole("button", { name: "За картата и изворите" }); help.focus(); fireEvent.click(help);
    expect(screen.getByRole("dialog")).toHaveAccessibleName("Карта за мали истражувачи");
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    await waitFor(() => expect(help).toHaveFocus());
    expect(map()).toHaveAttribute("viewBox", before); expect(saved()).toEqual(progress);
    expect(within(note()).getByRole("heading", { name: "Скопје" })).toBeVisible();
  });

  it("connects a mountain's explanation with related places without requiring a correct answer", async () => {
    mount(); layer("Планини"); click("На картата: Кораб"); click("Дознај повеќе");
    const dialog = screen.getByRole("dialog"); expect(dialog).toHaveAccessibleName("Кораб");
    expect(dialog).toHaveTextContent("Голем Кораб");
    fireEvent.click(within(dialog).getByRole("button", { name: "Радика" }));
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(screen.getByRole("radio", { name: "Сè" })).toBeChecked();
    expect(within(note()).getByRole("heading", { name: "Радика" })).toBeVisible();
    expect(saved().visited).toEqual(["korab", "radika"]); expect(saved().found).toEqual([]);
  });

  it("retains discoveries when closing a place and works when storage cannot be used", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
    mount(); click("На картата: Скопје"); click("Затвори го местото"); layer("Реки"); click("На картата: Вардар");
    expect(within(note()).getByRole("heading", { name: "Вардар" })).toBeVisible();
    click("За картата и изворите"); expect(screen.getByRole("dialog")).toHaveTextContent("Зачувувањето не е достапно");
  });
});

describe("Macedonia map public integration", () => {
  it("registers the grade-four and grade-five society map, metadata and independent exploration progress", () => {
    const game = educationalGames.find(item => item.id === "macedonia-map")!;
    expect(game.gradeLevels).toEqual([4, 5]); expect(game.subject).toBe("Општество"); expect(game.path).toBe(MACEDONIA_PATH);
    expect(getStaticPaths()).toContain(MACEDONIA_PATH); expect(getIndexablePaths()).toContain(MACEDONIA_PATH);
    expect(getPageMetadata(MACEDONIA_PATH).title).toContain(game.name);
    expect(getPageMetadata(MACEDONIA_PATH).imagePath).toContain("game-macedonia-map.png");
    localStorage.setItem("edu-ida-space-observatory-v1", "unrelated progress");
    localStorage.setItem(MACEDONIA_PROGRESS_KEY, JSON.stringify({ visited: ["skopje"], found: [] }));
    expect(readCatalogGameProgress(game)).toEqual({ active: true, completed: false });
    localStorage.setItem(MACEDONIA_PROGRESS_KEY, JSON.stringify({ visited: mapFeatures.map(feature => feature.id), found: [] }));
    expect(readCatalogGameProgress(game)).toEqual({ active: false, completed: true });
    expect(localStorage.getItem("edu-ida-space-observatory-v1")).toBe("unrelated progress");
  });

  it("loads through the shared lazy game route", async () => {
    render(<MemoryRouter initialEntries={[MACEDONIA_PATH]}><Routes><Route path="/games/:slug/" element={<EducationalGame />} /></Routes></MemoryRouter>);
    expect(await screen.findByRole("button", { name: "Пребарај места" })).toBeVisible();
  });
});
