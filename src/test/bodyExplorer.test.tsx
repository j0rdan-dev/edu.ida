import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { BODY_PATH, BODY_PROGRESS_KEY, armModel, bodyTopics, parseBodyProgress, readBodyProgress } from "@/data/bodyExplorer";
import { educationalGames, readCatalogGameProgress } from "@/data/educationalGames";
import { getIndexablePaths, getPageMetadata, getStaticPaths } from "@/lib/seo";
import BodyExplorer from "@/pages/BodyExplorer";
import EducationalGame from "@/pages/EducationalGame";

beforeEach(() => { localStorage.clear(); vi.spyOn(window, "scrollTo").mockImplementation(() => {}); });
afterEach(() => { cleanup(); localStorage.clear(); vi.restoreAllMocks(); });
const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
function mount() { render(<MemoryRouter><BodyExplorer /></MemoryRouter>); click("Стани детектив на телото"); }
function topic(id: string) { fireEvent.change(screen.getByRole("combobox", { name: "Избери истражување" }), { target: { value: id } }); }
const diagram = () => screen.getByRole("img");
const saved = () => JSON.parse(localStorage.getItem(BODY_PROGRESS_KEY)!);

describe("body explorer models and persistence", () => {
  it("shortens one muscle as the opposite one lengthens and moves the forearm around the same elbow", () => {
    const straight = armModel(0), bent = armModel(100);
    expect(bent.bicepsLength).toBeLessThan(straight.bicepsLength);
    expect(bent.tricepsLength).toBeGreaterThan(straight.tricepsLength);
    expect(bent.bicepsWidth).toBeGreaterThan(straight.bicepsWidth);
    expect(bent.y).toBeLessThan(straight.y);
    for (const model of [straight, armModel(50), bent]) expect(Math.hypot(model.x - 230, model.y - 212)).toBeCloseTo(90);
    expect(armModel(-10)).toEqual(straight); expect(armModel(Infinity)).toEqual(straight); expect(armModel(200)).toEqual(bent);
  });
  it.each([null, "{", "null", "[]", "true", "42", '"bones"'])("recovers from invalid saved data: %s", raw => {
    expect(parseBodyProgress(raw)).toEqual({ active: null, completed: [] });
  });
  it("validates identifiers, deduplicates discoveries, and ignores unrelated fields", () => {
    expect(parseBodyProgress(JSON.stringify({ active: "heart", completed: ["bones", "unknown", "bones", null, 10, "heart"], score: 99 }))).toEqual({ active: "heart", completed: ["bones", "heart"] });
    expect(parseBodyProgress('{"active":"locked","completed":{}}')).toEqual({ active: null, completed: [] });
  });
  it("uses independent game storage and derives catalog completion from topic data", () => {
    const game = educationalGames.find(item => item.id === "body-explorer")!;
    localStorage.setItem("edu-ida-flower-lab-v1", "other progress");
    localStorage.setItem(BODY_PROGRESS_KEY, JSON.stringify({ active: "heart", completed: ["heart"] }));
    expect(readCatalogGameProgress(game)).toEqual({ active: true, completed: false });
    localStorage.setItem(BODY_PROGRESS_KEY, JSON.stringify({ active: "heart", completed: bodyTopics.map(item => item.id) }));
    expect(readCatalogGameProgress(game)).toEqual({ active: false, completed: true });
    expect(localStorage.getItem("edu-ida-flower-lab-v1")).toBe("other progress");
  });
});

describe("body explorer interactions", () => {
  it("lets a student enter every topic without answering or recording a discovery", () => {
    mount();
    for (const item of bodyTopics) {
      topic(item.id);
      expect(screen.getByRole("heading", { level: 1, name: item.name })).toBeInTheDocument();
      expect(diagram()).toBeVisible();
      expect(screen.getByRole("button", { name: "Следно истражување" })).toBeEnabled();
      expect(screen.getByRole("button", { name: "Дознај повеќе" })).toBeVisible();
    }
    expect(saved().completed).toEqual([]);
  });
  it("keeps taps on bones and the labelled selection synchronized in both directions", () => {
    mount(); topic("bones"); click("Покажи: Ребра");
    expect(screen.getByRole("combobox", { name: "Дел од скелетот" })).toHaveValue("ribs");
    expect(diagram()).toHaveAccessibleName(/Ребра.*срцето/);
    fireEvent.change(screen.getByRole("combobox", { name: "Дел од скелетот" }), { target: { value: "spine" } });
    expect(screen.getByRole("button", { name: "Покажи: ’Рбет" })).toHaveAttribute("aria-pressed", "true");
    expect(diagram()).toHaveAccessibleName(/Поврзани пршлени/);
    click("Зачувај откритие"); expect(saved().completed).toEqual(["bones"]);
  });
  it("synchronizes organ diagram taps and native radio choices", () => {
    mount(); topic("organs"); click("Покажи: Бубрези");
    expect(screen.getByRole("radio", { name: "Бубрези" })).toBeChecked();
    expect(diagram()).toHaveAccessibleName(/Бубрези.*двата|Бубрези.*Два/);
    fireEvent.click(screen.getByRole("radio", { name: "Срце" }));
    expect(screen.getByRole("button", { name: "Покажи: Срце" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("status")).toHaveTextContent("Пумпа крв");
  });
  it("requires flexing and extending, preserves experiment state across topics, and resets only the current model", () => {
    mount(); topic("muscles");
    const save = () => screen.getByRole("button", { name: "Зачувај откритие" });
    const slider = () => screen.getByRole("slider", { name: "Свиткување на раката" });
    fireEvent.change(slider(), { target: { value: "90" } }); expect(save()).toBeDisabled();
    expect(screen.getByRole("status")).toHaveTextContent("бицепсот се скратува");
    fireEvent.change(slider(), { target: { value: "10" } }); expect(save()).toBeEnabled(); click("Зачувај откритие");
    topic("bones"); click("Покажи: Ребра"); topic("muscles"); expect(slider()).toHaveValue("10");
    click("Од почеток"); expect(slider()).toHaveValue("0"); expect(saved().completed).toEqual(["muscles"]);
    topic("bones"); expect(screen.getByRole("combobox", { name: "Дел од скелетот" })).toHaveValue("ribs");
  });
  it("records editable example measurements and keeps table entries for different parts", () => {
    mount(); topic("measure");
    fireEvent.change(screen.getByRole("slider"), { target: { value: "15" } }); click("Зачувај откритие");
    fireEvent.change(screen.getByRole("combobox", { name: "Пример и дел од телото" }), { target: { value: "adult:thigh" } });
    expect(screen.getByRole("slider")).toHaveValue("42"); click("Зачувај откритие");
    click("Дознај повеќе"); const dialog = screen.getByRole("dialog");
    const rows = within(dialog).getAllByRole("row"); expect(rows).toHaveLength(3);
    expect(rows[1]).toHaveTextContent("Пример АДланка15"); expect(rows[2]).toHaveTextContent("Пример ББут42");
    expect(saved().completed).toEqual(["measure"]);
  });
  it("changes breathing geometry and feedback without saving when reading more", () => {
    mount(); topic("lungs");
    const before = diagram().innerHTML;
    fireEvent.change(screen.getByRole("slider"), { target: { value: "100" } });
    expect(diagram().innerHTML).not.toBe(before); expect(screen.getByRole("status")).toHaveTextContent("Воздухот влегува");
    click("Дознај повеќе"); expect(screen.getByRole("dialog")).toHaveTextContent("Дијафрагмата");
    expect(saved().completed).toEqual([]);
    click("Затвори"); expect(screen.getByRole("slider")).toHaveValue("100");
    click("Паузирај анимации"); expect(document.querySelector(".be-game")).toHaveAttribute("data-motion", "paused");
  });
  it("reveals corrective feedback and permits skipping or repeating the knowledge check", () => {
    mount(); topic("review");
    fireEvent.click(screen.getByRole("radio", { name: "✕ Неточно" }));
    expect(screen.getByRole("status")).toHaveTextContent("Погледни повторно.");
    fireEvent.click(screen.getByRole("radio", { name: "✓ Точно" }));
    expect(screen.getByRole("status")).toHaveTextContent("Точно забележа!");
    click("Друга проверка"); expect(screen.getByRole("radio", { name: "✓ Точно" })).not.toBeChecked();
    click("Друга проверка"); topic("heart"); expect(diagram()).toHaveAccessibleName(/Срце/);
  });
  it("continues to work if reading and writing storage both fail", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw Error("blocked"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw Error("blocked"); });
    expect(readBodyProgress()).toEqual({ active: null, completed: [] });
    mount(); topic("heart"); click("Еден отчукувачки чекор"); click("Еден отчукувачки чекор"); click("Зачувај откритие");
    expect(screen.getByRole("button", { name: "Зачувај откритие" })).toHaveTextContent("Зачувано");
    expect(screen.getByText("Зачувувањето не е достапно. Продолжи слободно.")).toBeVisible();
    topic("glossary"); expect(screen.getByRole("combobox", { name: "Збор од речникот" })).toBeEnabled();
  });
});

describe("body explorer public integration", () => {
  it("registers the third-grade catalog entry, static route and social metadata", () => {
    const game = educationalGames.find(item => item.id === "body-explorer")!;
    expect(game.gradeLevels).toEqual([3]); expect(game.path).toBe(BODY_PATH);
    expect(getIndexablePaths()).toContain(BODY_PATH); expect(getStaticPaths()).toContain(BODY_PATH);
    const metadata = getPageMetadata(BODY_PATH);
    expect(metadata.title).toContain("Тајните на телото"); expect(metadata.description).toContain("3 одделение");
    expect(metadata.imagePath).toContain("game-body-explorer.png");
  });
  it("opens the game through its public lazy route", async () => {
    render(<MemoryRouter initialEntries={[BODY_PATH]}><Routes><Route path="/games/:slug/" element={<EducationalGame />} /></Routes></MemoryRouter>);
    expect(await screen.findByRole("button", { name: "Стани детектив на телото" })).toBeVisible();
  });
});
