import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { WORKSHOP_PATH, WORKSHOP_PROGRESS_KEY, glossary, workshopTopics } from "@/data/materialWorkshop";
import { educationalGames, readCatalogGameProgress } from "@/data/educationalGames";
import { getIndexablePaths, getPageMetadata, getStaticPaths } from "@/lib/seo";
import MaterialWorkshop from "@/pages/MaterialWorkshop";
import EducationalGame from "@/pages/EducationalGame";

beforeEach(() => { localStorage.clear(); vi.spyOn(window, "scrollTo").mockImplementation(() => {}); });
afterEach(() => { cleanup(); localStorage.clear(); vi.restoreAllMocks(); });
const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const select = (name: string, value: string) => fireEvent.change(screen.getByRole("combobox", { name }), { target: { value } });
const slide = (name: string, value: number) => fireEvent.change(screen.getByRole("slider", { name }), { target: { value: String(value) } });
const choose = (name: string) => fireEvent.click(screen.getByRole("radio", { name }));
const topic = (id: string) => select("Избери станица", id);
const saved = () => JSON.parse(localStorage.getItem(WORKSHOP_PROGRESS_KEY)!);
const fact = () => screen.getByRole("status");
const image = () => screen.getByRole("img");
function mount() { render(<MemoryRouter><MaterialWorkshop /></MemoryRouter>); click("Отвори ја работилницата"); }

describe("material workshop exploration", () => {
  it("opens every station before a single discovery is recorded", () => {
    mount();
    for (const item of workshopTopics) {
      topic(item.id);
      expect(screen.getByRole("heading", { level: 1, name: item.name })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: "Следна станица" })).toBeEnabled();
      expect(screen.getByRole("button", { name: "Претходна станица" })).toBeEnabled();
    }
    expect(saved().completed).toEqual([]);
    click("Карта на сите станици");
    expect(screen.getByRole("button", { name: /Безбеден камп/ })).toBeEnabled();
  }, 18000);

  it("synchronizes illustrated materials, native choices and keyboard diagram selection", () => {
    mount(); click("На моделот: Стакло");
    expect(screen.getByRole("combobox", { name: "Избери материјал" })).toHaveValue("glass");
    expect(image()).toHaveAccessibleName(/Стакло/);
    choose("Употреба"); expect(fact()).toHaveTextContent("прозорец");
    select("Избери материјал", "wool");
    expect(screen.getByRole("button", { name: "На моделот: Волна" })).toHaveAttribute("aria-pressed", "true");
    fireEvent.keyDown(screen.getByRole("button", { name: "На моделот: Синтетичка гума" }), { key: "Enter" });
    expect(screen.getByRole("combobox", { name: "Избери материјал" })).toHaveValue("rubber");
    expect(fact()).toHaveTextContent("Постои и природна гума");
  });

  it("keeps the whole clay sample at 100 g across different shapes", () => {
    mount(); topic("same-mass");
    for (const amount of [0, 50, 100]) {
      slide("Преобликувај го пластелинот", amount);
      expect(image()).toHaveAccessibleName(/100 грама/);
      expect(within(image()).getByText("100 g")).toBeInTheDocument();
      expect(fact()).toHaveTextContent("100 g пред и 100 g потоа");
    }
  });

  it("separates crushing ice from melting it and permits freezing again", () => {
    mount(); topic("ice"); click("Раздроби го виртуелниот мраз");
    expect(fact()).toHaveTextContent("Дробењето не е топење");
    slide("Загревање на моделот", 100);
    expect(image()).toHaveAccessibleName(/Мраз: течно/);
    expect(fact()).toHaveTextContent("Мразот се стопи во течна вода");
    slide("Загревање на моделот", 0);
    expect(image()).toHaveAccessibleName(/Мраз: цврсто/);
  });

  it("shows warm-bath melting and cold-bath solidification without changing the material", () => {
    mount(); topic("butter"); choose("Топла бања");
    expect(image()).toHaveAccessibleName(/Путерот во него е стопен/);
    expect(fact()).toHaveTextContent("водата не влегува во него");
    choose("Ладна бања");
    expect(image()).toHaveAccessibleName(/Путерот повторно се стврднува/);
    expect(fact()).toHaveTextContent("Путерот се стврднува");
    expect(screen.getByRole("button", { name: "Зачувај" })).toBeEnabled();
  });

  it("keeps sugar in the solution and recovers crystals after the water is removed", () => {
    mount(); topic("sugar"); slide("Растворање на шеќерот", 100);
    expect(image()).toHaveAccessibleName(/Растворениот шеќер/);
    expect(fact()).toHaveTextContent("Растворање не е топење");
    slide("Испарена вода", 100);
    expect(image()).toHaveAccessibleName(/Шеќерни кристали останаа/);
    expect(fact()).toHaveTextContent("Можеме да го добиеме назад");
    expect(saved().completed).toEqual([]);
  });

  it("records the cause and observed result for independent investigation samples", () => {
    mount(); topic("investigation"); select("Материјал за истражување", "water");
    click("Виртуелно ладење во замрзнувач");
    expect(image()).toHaveAccessibleName(/Замрзнува и станува мраз/);
    expect(fact()).toHaveTextContent("Замрзнува и станува мраз");
    select("Материјал за истражување", "sugar"); click("Притискање кристали");
    expect(image()).toHaveAccessibleName(/помали зрнца/);
    expect(fact()).toHaveTextContent("помали зрнца");
  });

  it("does not confuse cut paper with a newly formed material", () => {
    mount(); topic("reversible"); select("Промена за споредување", "paper-cut"); click("Промени"); click("Врати назад");
    expect(image()).toHaveAccessibleName(/Обратното дејство не ја врати/);
    expect(fact()).toHaveTextContent("Сè уште се хартија");
    select("Промена за споредување", "wood-fire"); click("Промени"); click("Врати назад");
    expect(fact()).toHaveTextContent("Горењето создава различни материјали");
  });

  it("limits burning to a virtual observation of new materials", () => {
    mount(); topic("burning"); choose("Дрво"); slide("Тек на прикажаната промена", 100);
    expect(image()).toHaveAccessibleName(/Само виртуелен приказ: Дрво/);
    expect(fact()).toHaveTextContent("пепел и гасови");
    expect(screen.queryByRole("button", { name: /^Запали/ })).not.toBeInTheDocument();
  });

  it("selects the different materials in an axe through the diagram and native picker", () => {
    mount(); topic("camp"); click("На моделот: Метална глава");
    expect(screen.getByRole("combobox", { name: "Предмет или дел" })).toHaveValue("axe-head");
    choose("Не гори лесно"); expect(fact()).toHaveTextContent("Секирата има различни материјали");
    select("Предмет или дел", "axe-handle");
    expect(screen.getByRole("button", { name: "На моделот: Дрвена рачка" })).toHaveAttribute("aria-pressed", "true");
    choose("Може да гори"); expect(fact()).toHaveTextContent("Дрво може да гори");
  });

  it("keeps home and outdoor advice focused on telling an adult and moving away", () => {
    mount(); topic("home"); click("На моделот: Оштетен кабел");
    expect(screen.getByRole("radio", { name: "Кабел" })).toBeChecked(); click("Што правам јас?");
    expect(fact()).toHaveTextContent("Не го допирам кабелот");
    expect(image()).toHaveAccessibleName(/Детето се оддалечува/);
    topic("outdoors"); select("Опасност во околината", "line"); click("Што правам јас?");
    expect(fact()).toHaveTextContent("Останувам далеку");
    expect(screen.getByRole("button", { name: "На моделот: Далновод" })).toHaveAttribute("aria-pressed", "true");
  });

  it("practises leaving and calling from safety without creating a real telephone link", () => {
    mount(); topic("escape"); click("Излези по чистиот пат");
    expect(fact()).toHaveTextContent("Не се враќам внатре"); click("Остани кај собирното место");
    expect(fact()).toHaveTextContent("Останувам надвор"); click("Вежба: јави се на 112");
    expect(image()).toHaveAccessibleName(/симулирано јавување на 112 од безбедно место/);
    expect(fact()).toHaveTextContent("не се јавува вистински");
    expect(document.querySelector('a[href^="tel:"]')).toBeNull();
    expect(screen.getByRole("button", { name: "Зачувај" })).toBeEnabled();
  });

  it("explains extinguishers as equipment for trained adults and synchronizes equipment selection", () => {
    mount(); topic("equipment"); click("На моделот: Апарат");
    expect(screen.getByRole("radio", { name: "Апарат" })).toBeChecked();
    expect(fact()).toHaveTextContent("Апарат користи обучен возрасен. Детето излегува");
    expect(fact()).toHaveTextContent("Вода не се става на запалено масло");
    choose("Излез"); expect(screen.getByRole("button", { name: "На моделот: Излез" })).toHaveAttribute("aria-pressed", "true");
  });

  it("builds a three-message poster and removes a selected message directly", () => {
    mount(); topic("poster"); click("Без чкорчиња"); click("Подалеку од топлина"); click("Возрасен за свеќи");
    expect(image()).toHaveAccessibleName(/3 од три совети/);
    expect(screen.getByRole("button", { name: "Зачувај" })).toBeEnabled();
    click("На моделот: Отстрани: Без чкорчиња");
    expect(screen.getByRole("button", { name: "Без чкорчиња" })).toHaveAttribute("aria-pressed", "false");
    expect(image()).toHaveAccessibleName(/2 од три совети/);
  });

  it("provides all textbook glossary terms and a separate example view", () => {
    mount(); topic("words"); expect(screen.getByRole("combobox", { name: "Збор од речникот" }).children).toHaveLength(glossary.length);
    select("Збор од речникот", "melting"); click("Пример во реченица");
    expect(fact()).toHaveTextContent("Коцката мраз се топи во течна вода");
    click("Врати го значењето"); expect(fact()).toHaveTextContent("Преминување од цврста во течна состојба");
  });

  it("preserves experiment state, focus and discoveries through More and enlarged dialogs", async () => {
    mount(); topic("same-mass"); slide("Преобликувај го пластелинот", 70);
    const more = screen.getByRole("button", { name: "Дознај повеќе" }); more.focus(); fireEvent.click(more);
    expect(screen.getByRole("dialog")).toHaveAccessibleName("Нова форма, иста маса");
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(more).toHaveFocus(); expect(screen.getByRole("slider")).toHaveValue("70");
    const zoom = screen.getByRole("button", { name: "Зголеми го моделот" }); zoom.focus(); fireEvent.click(zoom);
    expect(within(screen.getByRole("dialog")).getByRole("img")).toHaveAccessibleName(/100 грама/);
    click("Затвори"); await waitFor(() => expect(zoom).toHaveFocus());
    expect(screen.getByRole("slider")).toHaveValue("70"); expect(saved().completed).toEqual([]);
  });

  it("keeps discoveries and other topics while resetting only the selected experiment", () => {
    localStorage.setItem("edu-ida-force-park-v1", "unrelated progress"); mount(); topic("same-mass");
    slide("Преобликувај го пластелинот", 90); click("Зачувај");
    topic("ice"); slide("Загревање на моделот", 100); topic("same-mass");
    expect(screen.getByRole("slider")).toHaveValue("90"); click("Од почеток");
    expect(screen.getByRole("slider")).toHaveValue("0"); expect(screen.getByRole("button", { name: "Зачувано" })).toBeDisabled();
    topic("ice"); expect(screen.getByRole("slider")).toHaveValue("100");
    expect(saved().completed).toEqual(["same-mass"]); expect(Object.keys(saved()).sort()).toEqual(["active", "completed"]);
    expect(localStorage.getItem("edu-ida-force-park-v1")).toBe("unrelated progress");
  });

  it("keeps activities playable when storage cannot be read or written", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
    mount(); topic("same-mass"); slide("Преобликувај го пластелинот", 100); click("Зачувај");
    expect(screen.getByRole("button", { name: "Зачувано" })).toBeDisabled();
    expect(screen.getAllByRole("status").some(el => el.textContent?.includes("Зачувувањето не е достапно"))).toBe(true);
    topic("poster"); expect(screen.getByRole("button", { name: "Без чкорчиња" })).toBeEnabled();
  });

  it("respects reduced motion while retaining manual model controls", () => {
    vi.spyOn(window, "matchMedia").mockImplementation(query => ({ matches: true, media: query, onchange: null, addListener: vi.fn(), removeListener: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn(), dispatchEvent: vi.fn() }));
    mount(); expect(screen.getByRole("button", { name: "Намалено движење: рачни чекори" })).toBeDisabled();
    topic("ice"); slide("Загревање на моделот", 100);
    expect(image()).toHaveAccessibleName(/течно/); expect(document.querySelector(".ws-game")).toHaveAttribute("data-motion", "paused");
  });
});

describe("material workshop public integration", () => {
  it("registers its own grade-three route, catalog progress and sharing metadata", () => {
    const game = educationalGames.find(item => item.id === "material-workshop")!;
    expect(game.gradeLevels).toEqual([3]); expect(game.path).toBe(WORKSHOP_PATH);
    expect(getStaticPaths()).toContain(WORKSHOP_PATH); expect(getIndexablePaths()).toContain(WORKSHOP_PATH);
    expect(getPageMetadata(WORKSHOP_PATH).title).toContain(game.name);
    expect(getPageMetadata(WORKSHOP_PATH).imagePath).toContain("game-material-workshop.png");
    localStorage.setItem(WORKSHOP_PROGRESS_KEY, JSON.stringify({ completed: ["ice"], active: "sugar" }));
    expect(readCatalogGameProgress(game)).toEqual({ active: true, completed: false });
    localStorage.setItem(WORKSHOP_PROGRESS_KEY, JSON.stringify({ completed: workshopTopics.map(item => item.id), active: "words" }));
    expect(readCatalogGameProgress(game)).toEqual({ active: false, completed: true });
  });
  it("loads the workshop through the shared lazy game route", async () => {
    render(<MemoryRouter initialEntries={[WORKSHOP_PATH]}><Routes><Route path="/games/:slug/" element={<EducationalGame />} /></Routes></MemoryRouter>);
    expect(await screen.findByRole("button", { name: "Отвори ја работилницата" })).toBeVisible();
  });
});
