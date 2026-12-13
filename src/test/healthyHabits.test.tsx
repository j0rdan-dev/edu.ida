import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { HEALTHY_HABITS_PATH, HEALTHY_HABITS_PROGRESS_KEY, healthTopics, healthWords, parseHealthProgress, readHealthProgress, sleepHours, sugarMass } from "@/data/healthyHabits";
import { educationalGames, readCatalogGameProgress } from "@/data/educationalGames";
import { getIndexablePaths, getPageMetadata, getStaticPaths } from "@/lib/seo";
import HealthyHabits from "@/pages/HealthyHabits";
import EducationalGame from "@/pages/EducationalGame";

beforeEach(() => { localStorage.clear(); vi.spyOn(window, "scrollTo").mockImplementation(() => {}); });
afterEach(() => { cleanup(); localStorage.clear(); vi.restoreAllMocks(); });
const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const select = (name: string, value: string) => fireEvent.change(screen.getByRole("combobox", { name }), { target: { value } });
const slide = (name: string, value: number) => fireEvent.change(screen.getByRole("slider", { name }), { target: { value: String(value) } });
const topic = (id: string) => select("Избери станица", id);
const saved = () => JSON.parse(localStorage.getItem(HEALTHY_HABITS_PROGRESS_KEY)!);
function mount() { render(<MemoryRouter><HealthyHabits /></MemoryRouter>); click("Влези во градот"); }

describe("healthy habits calculations and storage", () => {
  it("calculates sleep across midnight and sugar for comparable portions", () => {
    expect(sleepHours(21, 7)).toBe(10); expect(sleepHours(23, 6)).toBe(7); expect(sleepHours(18, 9)).toBe(15);
    expect(sugarMass(16, 50)).toBe(8); expect(sugarMass(16, 100)).toBe(16); expect(sugarMass(8, 150)).toBe(12);
  });
  it.each([null, "{", "null", "[]", "true", "42", '"hands"'])("recovers from malformed storage: %s", raw => {
    expect(parseHealthProgress(raw)).toEqual({ active: null, completed: [] });
  });
  it("rejects unknown identifiers and deduplicates discoveries", () => {
    expect(parseHealthProgress(JSON.stringify({ active: "hands", completed: ["sleep", "unknown", null, "sleep", "hands"], journal: { water: 8 } }))).toEqual({ active: "hands", completed: ["sleep", "hands"] });
    expect(parseHealthProgress('{"active":"locked","completed":{}}')).toEqual({ active: null, completed: [] });
  });
  it("keeps catalog progress independent of the body explorer", () => {
    const game = educationalGames.find(item => item.id === "healthy-habits")!;
    localStorage.setItem("edu-ida-body-explorer-v1", "other progress");
    localStorage.setItem(HEALTHY_HABITS_PROGRESS_KEY, JSON.stringify({ active: "hands", completed: ["hands"] }));
    expect(readCatalogGameProgress(game)).toEqual({ active: true, completed: false });
    localStorage.setItem(HEALTHY_HABITS_PROGRESS_KEY, JSON.stringify({ active: "hands", completed: healthTopics.map(item => item.id) }));
    expect(readCatalogGameProgress(game)).toEqual({ active: false, completed: true });
    expect(localStorage.getItem("edu-ida-body-explorer-v1")).toBe("other progress");
  });
});

describe("open town explorations", () => {
  it("opens all stations without completing an activity", () => {
    mount();
    for (const item of healthTopics) {
      topic(item.id);
      expect(screen.getByRole("heading", { level: 1, name: item.name })).toBeInTheDocument();
      expect(screen.getByRole("img")).toBeVisible();
      expect(screen.getByRole("button", { name: "Следна станица" })).toBeEnabled();
      expect(screen.getByRole("button", { name: "Дознај повеќе" })).toBeVisible();
    }
    expect(saved().completed).toEqual([]);
  }, 15000);
  it("keeps garden diagram taps and native choices synchronized", () => {
    mount(); click("Покажи: Вода");
    expect(screen.getByRole("button", { name: "Вода" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.click(screen.getByRole("button", { name: "Вода" }));
    expect(screen.getByRole("button", { name: "Покажи: Вода" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByRole("status")).toHaveTextContent("Допри навика");
    fireEvent.keyDown(screen.getByRole("button", { name: "Покажи: Вода" }), { key: " " });
    expect(screen.getByRole("button", { name: "Вода" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.keyDown(screen.getByRole("button", { name: "Покажи: Вода" }), { key: "Enter" });
    expect(screen.getByRole("button", { name: "Вода" })).toHaveAttribute("aria-pressed", "false");
  });
  it("connects hand regions with washing steps and preserves discoveries on reset", () => {
    mount(); topic("hands"); click("Покажи: Меѓу прсти");
    expect(screen.getByRole("combobox", { name: "Чекор при миење" })).toHaveValue("3");
    select("Чекор при миење", "4");
    expect(screen.getByRole("button", { name: "Покажи: Нокти" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("status")).toHaveTextContent("20 секунди");
    select("Чекор при миење", "6"); expect(screen.getByRole("status")).toHaveTextContent("исплакни");
    click("Зачувај откритие"); click("Од почеток");
    expect(screen.getByRole("combobox", { name: "Чекор при миење" })).toHaveValue("0");
    expect(saved().completed).toEqual(["hands"]);
  });
  it("moves pepper grains outward and explains the physical model", () => {
    mount(); topic("pepper");
    const before = document.querySelector(".hh-pepper-grain")!.getAttribute("transform");
    click("Додај капка сапун");
    expect(document.querySelector(".hh-pepper-grain")!.getAttribute("transform")).not.toBe(before);
    expect(screen.getByRole("status")).toHaveTextContent("пиперот не е жив микроб");
    expect(screen.getByRole("slider")).toHaveValue("25");
  });
  it("synchronizes room care and the native pressed controls", () => {
    mount(); topic("room"); expect(screen.getByRole("radio", { name: "Дом" })).toBeChecked();
    click("Покажи: Прозорец"); expect(screen.getByRole("button", { name: "Проветри" })).toHaveAttribute("aria-pressed", "true");
    click("Избриши"); expect(screen.getByRole("button", { name: "Покажи: Клупа" })).toHaveAttribute("aria-pressed", "true");
    click("Собери отпад"); expect(screen.getByRole("status")).toHaveTextContent("Уреден простор");
  });
  it("shows different foods on the plate for diagram and button choices", () => {
    mount(); topic("plate"); click("Покажи: Овошје"); click("Зеленчук");
    expect(screen.getByRole("button", { name: "Овошје" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Покажи: Зеленчук" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("img")).toHaveAccessibleName(/Овошје, Зеленчук/);
    expect(screen.getByRole("status")).toHaveTextContent("2 групи");
  });
  it("brushes the three tooth surfaces independently", () => {
    mount(); topic("teeth"); click("Помини со четката"); click("Покажи: Внатре");
    expect(screen.getByRole("radio", { name: "Внатре" })).toBeChecked(); click("Помини со четката");
    fireEvent.click(screen.getByRole("radio", { name: "Џвакање" }));
    expect(screen.getByRole("button", { name: "Покажи: Џвакање" })).toHaveAttribute("aria-pressed", "true");
    click("Помини со четката"); expect(screen.getByRole("status")).toHaveTextContent("3 / 3");
    click("Од почеток"); expect(screen.getByRole("status")).toHaveTextContent("0 / 3");
  });
  it("retains example diary and weekly-plan entries between stations without storing personal records", () => {
    mount(); topic("diary"); slide("Промени го записот", 6); select("Запис во примерот", "sleep"); slide("Промени го записот", 9);
    select("Запис во примерот", "water"); expect(screen.getByRole("slider")).toHaveValue("6");
    topic("move"); fireEvent.click(screen.getByRole("radio", { name: "Танцување" })); click("Зачувај откритие");
    select("Ден во неделниот план", "1"); fireEvent.click(screen.getByRole("radio", { name: "Игра" })); click("Зачувај откритие");
    select("Ден во неделниот план", "0"); expect(screen.getByRole("radio", { name: "Танцување" })).toBeChecked();
    topic("diary"); expect(screen.getByRole("slider")).toHaveValue("6");
    expect(Object.keys(saved()).sort()).toEqual(["active", "completed"]);
    expect(saved().completed).toEqual(["move"]);
  });
  it("updates sleep and sugar illustrations from calculated values", () => {
    mount(); topic("sleep"); slide("Легнување", 23); slide("Станување", 6);
    expect(screen.getByRole("img")).toHaveAccessibleName(/7 часа/); expect(screen.getByRole("status")).toHaveTextContent("7 часа");
    topic("sugar"); fireEvent.click(screen.getByRole("radio", { name: "Житарки" })); slide("Количина производ", 1);
    expect(screen.getByRole("status")).toHaveTextContent("Во 50 g од примерот има 8 g шеќер");
    expect(screen.getByRole("img")).toHaveAccessibleName(/8 g/);
  });
  it("keeps symptom examples educational and provides corrective optional review", () => {
    mount(); topic("symptoms");
    expect(screen.getByRole("status")).toHaveTextContent("По слика не утврдуваме болест");
    topic("review"); fireEvent.click(screen.getByRole("radio", { name: "✕ Неточно" }));
    expect(screen.getByRole("status")).toHaveTextContent("Погледни повторно");
    click("Друга проверка"); expect(screen.getByRole("radio", { name: "✕ Неточно" })).not.toBeChecked();
    topic("glossary"); expect(screen.getByRole("combobox", { name: "Збор од речникот" }).children).toHaveLength(healthWords.length);
  });
  it("preserves the experiment and avoids recording progress when optional panels open", () => {
    mount(); topic("pepper"); slide("Додавање сапун во моделот", 50); click("Дознај повеќе");
    expect(screen.getByRole("dialog")).toHaveAccessibleName("Пипер и една капка сапун"); click("Затвори");
    expect(screen.getByRole("slider")).toHaveValue("50"); expect(saved().completed).toEqual([]);
    click("Зголеми го моделот"); expect(within(screen.getByRole("dialog")).getByRole("img")).toBeVisible(); click("Затвори");
    expect(screen.getByRole("slider")).toHaveValue("50");
  });
  it("remains playable when browser storage throws", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
    expect(readHealthProgress()).toEqual({ active: null, completed: [] }); mount(); topic("hands"); click("Следен чекор");
    expect(screen.getByRole("combobox", { name: "Чекор при миење" })).toHaveValue("1"); click("Зачувај откритие");
    expect(screen.getByRole("button", { name: "Зачувај откритие" })).toBeDisabled();
    expect(screen.getAllByRole("status").some(el => el.textContent?.includes("Зачувувањето не е достапно"))).toBe(true);
  });
});

describe("healthy habits public integration", () => {
  it("registers a grade-three game with static SEO and sharing metadata", () => {
    const game = educationalGames.find(item => item.id === "healthy-habits")!;
    expect(game.gradeLevels).toEqual([3]); expect(game.path).toBe(HEALTHY_HABITS_PATH);
    expect(getStaticPaths()).toContain(HEALTHY_HABITS_PATH); expect(getIndexablePaths()).toContain(HEALTHY_HABITS_PATH);
    expect(getPageMetadata(HEALTHY_HABITS_PATH).title).toContain(game.name);
    expect(getPageMetadata(HEALTHY_HABITS_PATH).imagePath).toContain("game-healthy-habits.png");
  });
  it("loads the new page through the shared lazy game route", async () => {
    render(<MemoryRouter initialEntries={[HEALTHY_HABITS_PATH]}><Routes><Route path="/games/:slug/" element={<EducationalGame />} /></Routes></MemoryRouter>);
    expect(await screen.findByRole("button", { name: "Влези во градот" })).toBeVisible();
  });
});
