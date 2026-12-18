import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import { MemoryRouter, Route, Routes } from "react-router-dom";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { SPACE_PROGRESS_KEY, spaceTopics } from "@/data/spaceObservatory";
import { educationalGames, readCatalogGameProgress } from "@/data/educationalGames";
import { getIndexablePaths, getPageMetadata, getStaticPaths } from "@/lib/seo";
import SpaceObservatory from "@/pages/SpaceObservatory";
import EducationalGame from "@/pages/EducationalGame";

const PATH = "/games/space-observatory/";
beforeEach(() => {
  localStorage.clear(); vi.spyOn(window, "scrollTo").mockImplementation(() => {});
  vi.spyOn(window, "matchMedia").mockImplementation(query => ({ matches: true, media: query, onchange: null, addListener: vi.fn(), removeListener: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn(), dispatchEvent: vi.fn() }));
});
afterEach(() => { cleanup(); localStorage.clear(); vi.restoreAllMocks(); });
const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const select = (name: string, value: string) => fireEvent.change(screen.getByRole("combobox", { name }), { target: { value } });
const topic = (id: string) => select("Избери тема", id);
const saved = () => JSON.parse(localStorage.getItem(SPACE_PROGRESS_KEY)!);
const activity = () => document.querySelector(".so-experiment") as HTMLElement;
const scene = () => within(activity()).getByRole("img");
const choose = (name: string) => fireEvent.click(within(activity()).getByRole("radio", { name }));
const slide = (name: string, value: number) => fireEvent.change(within(activity()).getByRole("slider", { name }), { target: { value: String(value) } });
const fact = () => within(activity()).getByRole("status");
function mount() { render(<MemoryRouter><SpaceObservatory /></MemoryRouter>); click("Започни истражување"); }

describe("space observatory open exploration", () => {
  it("opens every topic before a discovery has been saved", () => {
    mount();
    expect([...screen.getByRole("combobox", { name: "Избери тема" }).querySelectorAll("option")].map(option => option.value)).toEqual(spaceTopics.map(item => item.id));
    for (const item of spaceTopics) {
      topic(item.id);
      expect(activity()).toHaveAttribute("data-topic", item.id);
      expect(scene()).toBeVisible();
      expect(screen.getByRole("button", { name: "Следна тема" })).toBeEnabled();
      expect(screen.getByRole("button", { name: "Претходна тема" })).toBeEnabled();
      expect(screen.getByRole("button", { name: "Дознај повеќе" })).toBeVisible();
    }
    expect(saved().completed).toEqual([]);
    click("Теми");
    expect(screen.getByRole("button", { name: /Започни|Продолжи/ })).toBeEnabled();
  }, 20000);

  it("keeps model state and discoveries unchanged when optional panels are opened", async () => {
    mount(); topic("moon-phases");
    const slider = within(activity()).getByRole("slider");
    fireEvent.change(slider, { target: { value: "50" } });
    const before = scene().innerHTML;
    const more = screen.getByRole("button", { name: "Дознај повеќе" }); more.focus(); fireEvent.click(more);
    expect(screen.getByRole("dialog")).toBeVisible();
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    expect(more).toHaveFocus(); expect(slider).toHaveValue("50"); expect(scene().innerHTML).toBe(before);
    const zoom = screen.getByRole("button", { name: "Зголеми модел" }); zoom.focus(); fireEvent.click(zoom);
    expect(within(screen.getByRole("dialog")).getByRole("img")).toBeVisible();
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    await waitFor(() => expect(zoom).toHaveFocus());
    expect(slider).toHaveValue("50"); expect(saved().completed).toEqual([]);
  });

  it("synchronizes directly selected celestial bodies with their native choices and feedback", () => {
    mount(); click("На моделот: Месечина");
    expect(screen.getByRole("radio", { name: "Месечина" })).toBeChecked();
    expect(fact()).toHaveTextContent("природен сателит");
    choose("Сонце");
    expect(screen.getByRole("button", { name: "На моделот: Сонце" })).toHaveAttribute("aria-pressed", "true");
    expect(fact()).toHaveTextContent("самото создава светлина и топлина");
    fireEvent.keyDown(screen.getByRole("button", { name: "На моделот: Земја" }), { key: "Enter" });
    expect(screen.getByRole("radio", { name: "Земја" })).toBeChecked();
    expect(saved().completed).toEqual([]);
  });

  it("allows a labelled object to be selected in the enlarged diagram and restores its opener", async () => {
    mount();
    const zoom = screen.getByRole("button", { name: "Зголеми модел" }); zoom.focus(); fireEvent.click(zoom);
    fireEvent.click(within(screen.getByRole("dialog")).getByRole("button", { name: "На моделот: Месечина" }));
    fireEvent.keyDown(document.activeElement!, { key: "Escape" });
    await waitFor(() => expect(zoom).toHaveFocus());
    expect(screen.getByRole("radio", { name: "Месечина" })).toBeChecked();
    expect(fact()).toHaveTextContent("природен сателит");
    expect(saved().completed).toEqual([]);
  });

  it("distinguishes emitted light from reflection and makes manual tracing pause the model", () => {
    mount(); topic("starlight"); choose("Месечина"); slide("Следи го зракот", 100);
    expect(fact()).toHaveTextContent("одразена сончева светлина");
    expect(screen.getByRole("slider", { name: "Следи го зракот" })).toHaveAttribute("aria-valuetext", "Одразена светлина");
    expect(document.querySelector(".so-page")).toHaveAttribute("data-motion", "paused");
    choose("Сонце"); expect(fact()).toHaveTextContent("Ѕвездата емитува сопствена светлина");
  });

  it("exposes planet features and composition without confusing the ice giants with rocky worlds", () => {
    mount(); topic("planet-profiles"); select("Пасош на планета", "mars");
    expect(fact()).toHaveTextContent(/Црвен|црвен/);
    choose("Состав"); expect(fact()).toHaveTextContent("карпеста планета со цврста површина");
    select("Пасош на планета", "jupiter"); expect(fact()).toHaveTextContent("гасовит џин");
    select("Пасош на планета", "neptune"); expect(fact()).toHaveTextContent("леден џин");
  });

  it("shows Mercury's short year and Neptune's longer year on a shared time scale", () => {
    mount(); topic("solar-system"); select("Следи планета", "mercury");
    expect(fact()).toHaveTextContent("88 дена");
    slide("Време во моделот", 50);
    expect(screen.getByRole("slider", { name: "Време во моделот" })).toHaveAttribute("aria-valuetext", "1000 земјини дена");
    select("Следи планета", "neptune"); expect(fact()).toHaveTextContent(/164[.,]8 години/);
  });

  it("renders planet diameters in one shared scale instead of assigning arbitrary visual sizes", () => {
    mount(); topic("planet-sizes"); select("Прва планета", "mercury"); select("Втора планета", "jupiter");
    const mercury = Number(scene().querySelector('[data-body="mercury"] > circle')!.getAttribute("r"));
    const jupiter = Number(scene().querySelector('[data-body="jupiter"] > circle')!.getAttribute("r"));
    expect(mercury / jupiter).toBeCloseTo(4879 / 142984, 8);
    expect(fact()).toHaveTextContent("Меркур"); expect(fact()).toHaveTextContent("Јупитер");
  });

  it("draws the visible comet tail away from the Sun throughout the screen-space orbit", () => {
    mount(); topic("comet");
    for (const value of [0, 12, 30, 50, 68, 88, 100]) {
      slide("Патување на кометата", value);
      const transform = scene().querySelector('[data-comet-x] g[transform]')!.getAttribute("transform")!;
      const match = transform.match(/translate\(([^)]+)\) rotate\(([^)]+)\)/)!;
      const position = match[1].split(/[ ,]+/).map(Number);
      const sun = [...scene().children].find(element => element.tagName.toLowerCase() === "g" && element.hasAttribute("transform"))!;
      const sunPosition = sun.getAttribute("transform")!.match(/translate\(([^)]+)\)/)![1].split(/[ ,]+/).map(Number);
      const dx = position[0] - sunPosition[0], dy = position[1] - sunPosition[1], angle = Number(match[2]) * Math.PI / 180;
      const length = Math.hypot(dx, dy);
      expect(Math.cos(angle) * dx / length + Math.sin(angle) * dy / length).toBeCloseTo(1, 8);
    }
  });

  it("permits experimenting with a wrong planet order and correcting it before saving", () => {
    mount(); topic("planet-order"); select("Постави планета", "mars"); click("Додај на патеката");
    expect(fact()).toHaveTextContent("Врати чекор"); click("Врати еден чекор");
    for (const id of ["mercury", "venus", "earth", "mars", "jupiter", "saturn", "uranus", "neptune"]) {
      select("Постави планета", id); click("Додај на патеката");
    }
    expect(fact()).toHaveTextContent("Сите осум се по ред");
    expect(fact()).toHaveTextContent("Плутон е џуџеста планета");
    expect(saved().completed).toEqual([]); click("Зачувај откритие");
    expect(saved().completed).toEqual(["planet-order"]);
    topic("meteor"); expect(activity()).toHaveAttribute("data-topic", "meteor");
  });

  it("changes natural and artificial satellites through both diagram and radio controls", () => {
    mount(); topic("satellites"); choose("Вештачки");
    expect(fact()).toHaveTextContent("Луѓето прават и испраќаат");
    expect(screen.getByRole("button", { name: "На моделот: Вештачки" })).toHaveAttribute("aria-pressed", "true");
    click("На моделот: Природен");
    expect(screen.getByRole("radio", { name: "Природен" })).toBeChecked();
    expect(fact()).toHaveTextContent("Меркур и Венера немаат месечини");
  });

  it("links Moon phase presets to the orbital slider and keeps eclipses a separate model", () => {
    mount(); topic("moon-phases"); choose("Полна");
    expect(screen.getByRole("slider", { name: "Патека низ фазите" })).toHaveValue("50");
    expect(fact()).toHaveTextContent("Фазите не се сенката на Земјата");
    slide("Патека низ фазите", 25);
    expect(screen.getByRole("radio", { name: "Прва четврт" })).toBeChecked();
    topic("lunar-eclipse"); slide("Порамни ги трите тела", 50);
    expect(fact()).toHaveTextContent("Земјата е меѓу Сонцето и Месечината");
    slide("Порамни ги трите тела", 70);
    expect(fact()).toHaveTextContent("Дел од Месечината е во Земјината сенка");
    expect(screen.getByRole("slider", { name: "Порамни ги трите тела" })).toHaveAttribute("aria-valuetext", "Делумно во сенката");
    slide("Порамни ги трите тела", 0);
    expect(fact()).toHaveTextContent("Нема затемнување секој месец");
  });

  it("shows the Moon orbiting Earth and accompanying Earth around the Sun as independent views", () => {
    mount(); topic("moon-motion"); slide("Круг на Месечината", 100);
    expect(fact()).toHaveTextContent("истата страна е свртена кон нас");
    expect(screen.getByRole("slider", { name: "Круг на Месечината" })).toHaveAttribute("aria-valuetext", "27.3 од 27,3 дена");
    choose("Околу Сонцето");
    expect(fact()).toHaveTextContent("Месечината ја придружува");
    expect(screen.getByRole("slider", { name: "Круг на Месечината" })).toHaveAttribute("aria-valuetext", "365.3 земјини дена");
    expect(scene()).toHaveAccessibleName(/Сонцето|Сонце/);
    choose("Околу Земјата");
    expect(screen.getByRole("slider", { name: "Круг на Месечината" })).toHaveValue("100");
    expect(saved().completed).toEqual([]);
  });

  it("distinguishes a meteoroid, a luminous meteor and a surviving meteorite", () => {
    mount(); topic("meteor"); slide("Пат низ атмосферата", 0);
    expect(fact()).toHaveTextContent("метеороид");
    slide("Пат низ атмосферата", 50); expect(fact()).toHaveTextContent("Светлосната појава во атмосферата е метеор");
    choose("Метеорски дожд"); expect(screen.getByRole("radio", { name: "Метеорски дожд" })).toBeChecked();
    slide("Пат низ атмосферата", 100); expect(fact()).toHaveTextContent("метеорит");
    expect(fact()).toHaveTextContent("Многу тела исчезнуваат");
  });

  it("starts the meteor glow inside the drawn atmosphere and places the surviving fragment on the surface", () => {
    mount(); topic("meteor");
    const positions: number[][] = [];
    for (const value of [0, 34, 35, 50, 79, 80, 100]) {
      slide("Пат низ атмосферата", value);
      const body = scene().querySelector<SVGGElement>("[data-meteor-stage]")!;
      const x = Number(body.dataset.meteorX), y = Number(body.dataset.meteorY), scale = Number(body.dataset.meteorScale);
      const t = (x + 10) / 500, drawnSurface = 295 - 360 * t * (1 - t), atmosphereTop = drawnSurface - 40;
      const actualRock = body.querySelector("g[transform]")!.getAttribute("transform")!.match(/translate\(([^)]+)\)/)![1].split(/[ ,]+/).map(Number);
      expect(actualRock).toEqual([x, y]);
      expect(Number(body.dataset.meteorSurfaceY)).toBeCloseTo(drawnSurface, 8);
      if (value < 35) expect(y).toBeLessThan(atmosphereTop);
      else {
        expect(y).toBeGreaterThanOrEqual(atmosphereTop);
        expect(y + 12 * scale).toBeLessThanOrEqual(drawnSurface + .000001);
        if (value >= 80) { expect(y + 12 * scale).toBeCloseTo(drawnSurface, 8); positions.push([x, y]); }
      }
    }
    expect(positions[0]).toEqual(positions[1]);
  });

  it("makes the requested glossary terms reachable without recording automatic completion", () => {
    mount(); topic("space-words");
    const words = screen.getByRole("combobox", { name: "Вселенски збор" });
    expect(words.querySelectorAll("option")).toHaveLength(11);
    for (const option of words.querySelectorAll("option")) {
      select("Вселенски збор", option.value);
      expect(fact()).toHaveTextContent(option.textContent!);
    }
    expect(saved().completed).toEqual([]);
  });

  it("retains earned progress and unrelated games when resetting a model", () => {
    localStorage.setItem("edu-ida-force-park-v1", "unrelated progress");
    localStorage.setItem(SPACE_PROGRESS_KEY, JSON.stringify({ active: "comet", completed: ["starlight", "comet"] }));
    render(<MemoryRouter><SpaceObservatory /></MemoryRouter>);
    fireEvent.click(screen.getByRole("button", { name: /Започни|Продолжи/ })); topic("moon-phases");
    fireEvent.change(within(activity()).getByRole("slider"), { target: { value: "75" } });
    topic("comet"); fireEvent.change(within(activity()).getByRole("slider"), { target: { value: "60" } });
    click("Ресетирај модел");
    expect(saved().completed).toEqual(["starlight", "comet"]);
    topic("moon-phases"); expect(within(activity()).getByRole("slider")).toHaveValue("75");
    expect(Object.keys(saved()).sort()).toEqual(["active", "completed"]);
    expect(localStorage.getItem("edu-ida-force-park-v1")).toBe("unrelated progress");
  });

  it("keeps all models usable when storage is unavailable", () => {
    vi.spyOn(Storage.prototype, "getItem").mockImplementation(() => { throw new Error("blocked"); });
    vi.spyOn(Storage.prototype, "setItem").mockImplementation(() => { throw new Error("blocked"); });
    mount(); topic("moon-phases");
    fireEvent.change(within(activity()).getByRole("slider"), { target: { value: "50" } });
    expect(within(activity()).getByRole("slider")).toHaveValue("50");
    topic("space-words"); expect(activity()).toHaveAttribute("data-topic", "space-words");
    expect(document.body).toHaveTextContent(/Зачувувањето не е достапно/);
  });

  it("honours reduced motion while allowing direct manual model changes", () => {
    vi.spyOn(window, "matchMedia").mockImplementation(query => ({ matches: true, media: query, onchange: null, addListener: vi.fn(), removeListener: vi.fn(), addEventListener: vi.fn(), removeEventListener: vi.fn(), dispatchEvent: vi.fn() }));
    mount(); topic("moon-phases");
    expect(document.querySelector(".so-page")).toHaveAttribute("data-motion", "paused");
    const before = scene().innerHTML;
    fireEvent.change(within(activity()).getByRole("slider"), { target: { value: "50" } });
    expect(scene().innerHTML).not.toBe(before);
    expect(document.querySelector(".so-page")).toHaveAttribute("data-motion", "paused");
    expect(saved().completed).toEqual([]);
  });
});

describe("space observatory public integration", () => {
  it("registers grade three, its own route, independent progress and sharing metadata", () => {
    const game = educationalGames.find(item => item.id === "space-observatory")!;
    expect(game.gradeLevels).toEqual([3]); expect(game.path).toBe(PATH);
    expect(getStaticPaths()).toContain(PATH); expect(getIndexablePaths()).toContain(PATH);
    expect(getPageMetadata(PATH).title).toContain(game.name);
    expect(getPageMetadata(PATH).imagePath).toContain("game-space-observatory.png");
    localStorage.setItem(SPACE_PROGRESS_KEY, JSON.stringify({ completed: ["moon-phases"], active: "comet" }));
    expect(readCatalogGameProgress(game)).toEqual({ active: true, completed: false });
    localStorage.setItem(SPACE_PROGRESS_KEY, JSON.stringify({ completed: spaceTopics.map(item => item.id), active: "space-words" }));
    expect(readCatalogGameProgress(game)).toEqual({ active: false, completed: true });
  });

  it("loads the observatory from the shared lazy game route", async () => {
    render(<MemoryRouter initialEntries={[PATH]}><Routes><Route path="/games/:slug/" element={<EducationalGame />} /></Routes></MemoryRouter>);
    expect(await screen.findByRole("button", { name: "Започни истражување" })).toBeVisible();
  });
});
