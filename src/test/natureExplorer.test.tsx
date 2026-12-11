import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import NatureActivity from "@/components/games/nature/NatureActivities";
import LivingWorld from "@/pages/LivingWorld";
import EducationalGame from "@/pages/EducationalGame";
import { NATURE_PATH, NATURE_PROGRESS_KEY, natureTopics, readNatureProgress } from "@/data/natureExplorer";
import { educationalGames, readCatalogGameProgress } from "@/data/educationalGames";
import { gameSocialImagePath } from "@/lib/socialImages";
import { getIndexablePaths, getPageMetadata, getStaticPaths } from "@/lib/seo";

beforeEach(() => { localStorage.clear(); vi.spyOn(window, "scrollTo").mockImplementation(() => {}); });
afterEach(() => { cleanup(); vi.restoreAllMocks(); });
const click = (name: string | RegExp) => fireEvent.click(screen.getByRole("button", { name }));

describe("living world explorer", () => {
  it("opens all 15 textbook lessons freely and remembers earned discoveries independently", () => {
    localStorage.setItem("edu-ida-games-v1:atlas", "unrelated-progress");
    const view = render(<MemoryRouter><LivingWorld /></MemoryRouter>);
    const cards = [...view.container.querySelectorAll(".nature-topic-card")];
    expect(cards).toHaveLength(15);
    for (const [index, topic] of natureTopics.entries()) expect(cards[index]).toHaveTextContent(topic.shortTitle);
    click("Започни да истражуваш");
    expect(screen.getByRole("heading", { level: 1, name: "Што значи да си жив?" })).toHaveFocus();
    expect(screen.getByRole("button", { name: "И зајакот и глуварчето" })).toBeDisabled();
    for (const name of ["Движење", "Исхрана", "Осетливост", "Размножување", "Растење"]) click(new RegExp(`^${name}`));
    click("Само зајакот");
    expect(readNatureProgress().completed).toEqual([]);
    click("И зајакот и глуварчето");
    expect(readNatureProgress().completed).toEqual(["properties"]);
    expect(localStorage.getItem("edu-ida-games-v1:atlas")).toBe("unrelated-progress");
    click("Следна станица");
    expect(screen.getByRole("heading", { level: 1, name: "Еден здив, два света" })).toBeVisible();
    view.unmount();
    render(<MemoryRouter><LivingWorld /></MemoryRouter>);
    click("Продолжи со истражување");
    expect(screen.getByRole("heading", { level: 1, name: "Еден здив, два света" })).toBeVisible();
    expect(readNatureProgress().completed).toEqual(["properties"]);
  }, 15000);

  it("keeps a seed dormant without its required conditions, then allows germination", () => {
    const earned = vi.fn();
    render(<NatureActivity topic="germination" onDiscover={earned} />);
    click("Набљудувај го растот");
    expect(screen.getByText(/Без вода семето/)).toBeVisible();
    fireEvent.click(screen.getByRole("switch", { name: /Вода/ }));
    fireEvent.click(screen.getByRole("switch", { name: /Воздух/ }));
    click("Набљудувај го растот");
    expect(screen.getByText(/Премногу е студено/)).toBeVisible();
    fireEvent.change(screen.getByRole("slider"), { target: { value: "22" } });
    for (let i = 0; i < 3; i++) click("Набљудувај го растот");
    click("Вода, соодветна топлина и воздух");
    expect(earned).toHaveBeenCalledTimes(1);
  });

  it("shows and animates the breathing organs for every animal, including the dolphin", () => {
    const view = render(<NatureActivity topic="breathing" onDiscover={vi.fn()} />);
    expect(view.container.querySelector(".nature-lungs")).not.toBeInTheDocument();
    click("Следи го здивот");
    expect(screen.getByRole("button", { name: "Скриј го органот" })).toHaveAttribute("aria-pressed", "true");
    expect(view.container.querySelector(".nature-breathing")).toHaveClass("is-breathing");
    expect(view.container.querySelector(".nature-lungs")).toBeInTheDocument();
    click(/Пастрмка/);
    expect(view.container.querySelector(".nature-gills")).toBeInTheDocument();
    expect(view.container.querySelector(".nature-breathing")).toHaveClass("is-breathing");
    click(/Делфин/);
    expect(screen.getByRole("img", { name: /Делфин со бели дробови/ })).toBeInTheDocument();
    expect(view.container.querySelector(".nature-lungs")).toBeInTheDocument();
    expect(view.container.querySelector(".nature-airway")).toBeInTheDocument();
    expect(view.container.querySelector(".nature-breath-intake")).toBeInTheDocument();
    expect(view.container.querySelector(".nature-breathing")).toHaveClass("is-breathing");
    click("Запри го приказот");
    expect(view.container.querySelector(".nature-breathing")).not.toHaveClass("is-breathing");
    expect(view.container.querySelector(".nature-lungs")).toBeInTheDocument();
    click("Скриј го органот");
    expect(view.container.querySelector(".nature-lungs")).not.toBeInTheDocument();
    expect(view.container.querySelector(".nature-breath-intake")).not.toBeInTheDocument();
    click("Покажи го органот");
    expect(view.container.querySelector(".nature-lungs")).toBeInTheDocument();
  });

  it("requires all food-making inputs, without treating soil as ready-made food", () => {
    const earned = vi.fn();
    render(<NatureActivity topic="nutrition" onDiscover={earned} />);
    expect(screen.getByRole("button", { name: "Ја создава во зелените делови" })).toBeDisabled();
    for (const name of [/Вода/, /Јаглерод диоксид/, /Светлина/]) fireEvent.click(screen.getByRole("switch", { name }));
    expect(screen.getByText("СЕ СОЗДАВА ХРАНА + КИСЛОРОД")).toBeVisible();
    click("Зема готова храна од почвата");
    expect(earned).not.toHaveBeenCalled();
    click("Ја создава во зелените делови");
    expect(earned).toHaveBeenCalledTimes(1);
  });

  it("lets students retry a wrong classification and requires the full collection", () => {
    const earned = vi.fn();
    render(<NatureActivity topic="animal-groups" onDiscover={earned} />);
    click("Цицачи");
    expect(screen.queryByRole("button", { name: "Следен примерок" })).not.toBeInTheDocument();
    for (const [index, answer] of ["Риби", "Водоземци", "Влечуги", "Птици", "Цицачи", "Цицачи"].entries()) {
      click(answer);
      if (index < 5) { expect(earned).not.toHaveBeenCalled(); click("Следен примерок"); }
    }
    expect(earned).toHaveBeenCalledTimes(1);
    expect(screen.getByText(/Делфинот раѓа младенчиња/)).toBeVisible();
  });

  it("requires every representative, and blocks skipping unanswered collections", () => {
    const earned = vi.fn();
    render(<NatureActivity topic="representatives" onDiscover={earned} />);
    expect(screen.getByRole("button", { name: "Разгледај следна група" })).toBeDisabled();
    click("Пчела"); click("Разгледај следна група");
    expect(screen.getByRole("button", { name: "Разгледај следна група" })).toBeDisabled();
    click("Тигар"); click("Разгледај следна група"); click("Пајак");
    expect(earned).toHaveBeenCalledTimes(1);
  });

  it("validates saved progress and remains usable when storage is unavailable", () => {
    localStorage.setItem(NATURE_PROGRESS_KEY, JSON.stringify({ completed: ["properties", "properties", "bogus", 8, "germination"], active: "bogus" }));
    expect(readNatureProgress()).toEqual({ completed: ["properties", "germination"], active: null });
    localStorage.setItem(NATURE_PROGRESS_KEY, "{broken");
    expect(readNatureProgress()).toEqual({ completed: [], active: null });
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw Error("Storage unavailable"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw Error("Storage unavailable"); });
    render(<MemoryRouter><LivingWorld /></MemoryRouter>);
    expect(screen.getByText(/Зачувувањето не е достапно/)).toBeVisible();
    click("Започни да истражуваш");
    expect(screen.getByRole("heading", { level: 1, name: "Што значи да си жив?" })).toBeVisible();
  });

  it("lets students select the pictured representative and retry using the same answer state", () => {
    const earned = vi.fn();
    const view = render(<NatureActivity topic="representatives" onDiscover={earned} />);
    const bee = screen.getByRole("button", { name: "Пчела" });
    const frog = screen.getByRole("button", { name: "Жаба" });
    expect(bee.querySelector(".nature-choice-specimen")).toHaveTextContent("🐝");
    expect(frog.querySelector(".nature-choice-specimen")).toHaveTextContent("🐸");
    fireEvent.click(frog.querySelector(".nature-choice-specimen")!);
    expect(frog).toHaveClass("is-retry");
    expect(screen.getByRole("button", { name: "Разгледај следна група" })).toBeDisabled();
    fireEvent.click(bee.querySelector(".nature-choice-specimen")!);
    expect(bee).toHaveClass("is-correct");
    expect(screen.getByRole("button", { name: "Разгледај следна група" })).toBeEnabled();
    expect(view.container.querySelector(".nature-representatives")).not.toBeInTheDocument();
    expect(earned).not.toHaveBeenCalled();
  });

  it("resolves the game route to the explorer and indexes it with its illustration", async () => {
    render(<MemoryRouter initialEntries={[NATURE_PATH]}><Routes><Route path="/games/:slug/" element={<EducationalGame />} /></Routes></MemoryRouter>);
    expect(await screen.findByRole("heading", { level: 1, name: "Тајните на живиот свет." })).toBeVisible();
    const game = educationalGames.find(item => item.id === "living-world")!;
    expect(getIndexablePaths()).toContain(NATURE_PATH);
    expect(getStaticPaths()).toContain(NATURE_PATH);
    expect(getPageMetadata(NATURE_PATH).imagePath).toBe(gameSocialImagePath(game));
    expect(readCatalogGameProgress(game)).toEqual({ active: false, completed: false });
    localStorage.setItem(NATURE_PROGRESS_KEY, JSON.stringify({ active: "plant-groups", completed: natureTopics.map(topic => topic.id) }));
    expect(readCatalogGameProgress(game)).toEqual({ active: false, completed: true });
  });
});
