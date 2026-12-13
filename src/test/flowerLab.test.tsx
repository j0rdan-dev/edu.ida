import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, waitFor, within } from "@testing-library/react";
import FlowerActivity from "@/components/games/flower-lab/FlowerActivities";
import { dispersalDistance, flowerParts, germinationReady, germinationStages, growthAtStep, innerParts, resourceShare, type GerminationConditions } from "@/data/flowerLab";

const favorable: GerminationConditions = { water: true, oxygen: true, warmth: true };
afterEach(() => cleanup());

function choose(name: string | RegExp) {
  const radio = screen.queryByRole("radio", { name });
  if (radio) return fireEvent.click(radio);
  const button = screen.queryByRole("button", { name });
  if (button) return fireEvent.click(button);
  const option = screen.getByRole("option", { name }) as HTMLOptionElement;
  fireEvent.change(option.closest("select")!, { target: { value: option.value } });
}
const slider = (name: string, value: number) => fireEvent.change(screen.getByRole("slider", { name }), { target: { value: String(value) } });
const record = () => screen.getByRole("button", { name: "Зачувај откритие" });
const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));

describe("flower laboratory models", () => {
  it("requires water, oxygen and suitable warmth in every combination", () => {
    for (const water of [false, true]) {
      for (const oxygen of [false, true]) {
        for (const warmth of [false, true]) {
          const conditions = { water, oxygen, warmth };
          const ready = water && oxygen && warmth;
          expect(germinationReady(conditions)).toBe(ready);
          expect(growthAtStep(7, conditions)).toBe(ready ? 7 : 0);
        }
      }
    }
  });

  it("limits the bean growth model to its eight stages without skipping fractions", () => {
    expect(growthAtStep(-4, favorable)).toBe(0);
    expect(growthAtStep(3.8, favorable)).toBe(3);
    expect(growthAtStep(7, favorable)).toBe(7);
    expect(growthAtStep(999, favorable)).toBe(7);
    expect(growthAtStep(Number.NaN, favorable)).toBe(0);
    expect(growthAtStep(Number.POSITIVE_INFINITY, favorable)).toBe(0);
    for (let step = 0; step <= 7; step++) expect(growthAtStep(step, favorable)).toBe(step);
  });

  it("compares the same number of crowded and dispersed seedlings", () => {
    expect(resourceShare(1, false)).toBe(100);
    expect(resourceShare(1, true)).toBe(100);
    for (let count = 2; count <= 20; count++) {
      const crowded = resourceShare(count, false);
      const dispersed = resourceShare(count, true);
      expect(dispersed).toBeGreaterThan(crowded);
      expect(crowded).toBeLessThanOrEqual(resourceShare(count - 1, false));
      expect(dispersed).toBeLessThanOrEqual(resourceShare(count - 1, true));
      expect(crowded).toBeGreaterThan(0);
      expect(dispersed).toBeLessThanOrEqual(100);
    }
    expect(resourceShare(40, true)).toBe(resourceShare(20, true));
    expect(resourceShare(-3, false)).toBe(resourceShare(0, false));
    expect(resourceShare(Number.NaN, false)).toBe(100);
  });

  it("keeps each transport illustration bounded and responsive to its own force", () => {
    for (const mode of ["wind", "water", "burst"] as const) {
      expect(dispersalDistance(mode, -1)).toBe(0);
      expect(dispersalDistance(mode, 0)).toBe(0);
      expect(dispersalDistance(mode, Number.NaN)).toBe(0);
      expect(dispersalDistance(mode, Number.POSITIVE_INFINITY)).toBe(0);
      expect(dispersalDistance(mode, 50)).toBeGreaterThan(dispersalDistance(mode, 20));
      expect(dispersalDistance(mode, 101)).toBe(dispersalDistance(mode, 100));
      expect(dispersalDistance(mode, 100)).toBeGreaterThan(0);
      expect(dispersalDistance(mode, 100)).toBeLessThanOrEqual(100);
    }
  });
});

describe("flower laboratory exploration", () => {
  it("selects illustrated flower parts by touch and keeps the visible radios synchronized", () => {
    const { container } = render(<FlowerActivity topic="inside" onDiscover={vi.fn()} />);
    const ovule = container.querySelector('[data-flower-part="ovule"]')!;
    fireEvent.click(ovule);
    expect(screen.getByRole("radio", { name: "Семенов зачеток" })).toBeChecked();
    expect(screen.getByText(/Содржи јајце-клетка и по оплодување/)).toBeVisible();
    choose("Прашничка кеса");
    expect(container.querySelector('svg[aria-label^="Внатрешност на цвет"]')).toHaveAttribute("aria-label", expect.stringContaining("Прашничка кеса"));
    expect(container.querySelector('.fl-controls select')).toBeNull();
    expect(screen.getByRole("button", { name: "Дознај повеќе" })).toHaveTextContent("Дознај повеќе");
  });

  it("shows that inconspicuous flowers and inflorescences also produce seeds", () => {
    const onDiscover = vi.fn();
    render(<FlowerActivity topic="purpose" onDiscover={onDiscover} />);
    expect(record()).toBeDisabled();
    choose("Трева");
    expect(screen.getByText("И тревите имаат цветови. Цветот не мора да е голем и шарен.")).toBeVisible();
    choose("Соцветие");
    expect(screen.getByText(/Соцветие е група од многу ситни цветови/)).toBeVisible();
    choose("Лале");
    expect(record()).toBeDisabled();
    slider("Од пупка до плод", 2);
    expect(screen.getByRole("img", { name: /По оплодувањето се развиваат семиња/ })).toBeVisible();
    expect(record()).toBeEnabled();
    fireEvent.click(record());
    expect(onDiscover).toHaveBeenCalledOnce();
  });

  it.each(["parts", "inside"] as const)("connects each %s selection with the highlighted part and its function", topic => {
    render(<FlowerActivity topic={topic} onDiscover={vi.fn()} />);
    const parts = topic === "parts" ? flowerParts : innerParts;
    for (const part of parts) {
      choose(part.name);
      expect(screen.getByRole("img", { name: new RegExp(part.name) })).toBeVisible();
      expect(screen.getByText(`${part.name}: ${part.role}`)).toBeVisible();
    }
    expect(record()).toBeEnabled();
  });

  it("transfers pollen to a stigma and names that process pollination", () => {
    render(<FlowerActivity topic="insects" onDiscover={vi.fn()} />);
    expect(record()).toBeDisabled();
    click("Земи полен");
    expect(screen.getByRole("img", { name: /Пренос 35 проценти/ })).toBeVisible();
    click("Посети го другиот цвет");
    expect(screen.getByRole("img", { name: /Пренос 100 проценти/ })).toBeVisible();
    expect(screen.getByText(/Тоа е опрашување!/)).toBeVisible();
    expect(record()).toBeEnabled();
  });

  it("stops wind transport in calm air and requires a wind comparison", () => {
    render(<FlowerActivity topic="wind" onDiscover={vi.fn()} />);
    slider("Јачина на ветерот", 0);
    expect(screen.getByRole("slider", { name: "Следи едно поленово зрно" })).toBeDisabled();
    expect(screen.getByRole("img", { name: /Пренос 0 проценти; јачина 0/ })).toBeVisible();
    slider("Јачина на ветерот", 70);
    expect(screen.getByRole("slider", { name: "Следи едно поленово зрно" })).toBeEnabled();
    slider("Следи едно поленово зрно", 100);
    expect(screen.getByText(/Многу други зрна не стигнуваат до цвет/)).toBeVisible();
    expect(record()).toBeEnabled();
  });

  it("distinguishes same-flower, same-species and incompatible pollen routes", () => {
    render(<FlowerActivity topic="routes" onDiscover={vi.fn()} />);
    slider("Пренеси полен", 100);
    expect(screen.getByText(/Самоопрашување: поленот стигна/)).toBeVisible();
    choose("Друг цвет · ист вид");
    expect(screen.getByRole("slider", { name: "Пренеси полен" })).toHaveValue("0");
    slider("Пренеси полен", 100);
    expect(screen.getByText(/Вкрстено опрашување: поленот стигна на друго растение од истиот вид/)).toBeVisible();
    expect(record()).toBeDisabled();
    choose("Друг вид растение");
    slider("Пренеси полен", 100);
    expect(screen.getByRole("img", { name: /Полен од друг вид: некомпатибилен/ })).toBeVisible();
    expect(screen.getByText(/некомпатибилен и не води до оплодување/)).toBeVisible();
    expect(record()).toBeEnabled();
  });

  it("records simulated visits separately for day and night and preserves the prediction", () => {
    render(<FlowerActivity topic="observation" onDiscover={vi.fn()} />);
    choose("Цвет 2");
    click("Набљудувај 1 минута");
    expect(screen.getByRole("img", { name: /Дневно набљудување.*3, 4, 1/ })).toBeVisible();
    expect(screen.getByText(/Претпоставката беше: цвет 2/)).toBeVisible();
    choose("Ноќе");
    expect(screen.getByRole("img", { name: /Ноќно набљудување.*0, 0, 0/ })).toBeVisible();
    click("Набљудувај 1 минута");
    expect(screen.getByRole("img", { name: /Ноќно набљудување.*1, 1, 4/ })).toBeVisible();
    expect(record()).toBeEnabled();
    click("Дознај повеќе");
    expect(within(screen.getByRole("dialog")).getByText(/не се вистински теренски податоци/)).toBeVisible();
  });

  it("separates pollen arrival, tube growth, cell fusion and seed formation", () => {
    render(<FlowerActivity topic="fertilization" onDiscover={vi.fn()} />);
    expect(screen.getByText(/Ова е опрашување, а не оплодување/)).toBeVisible();
    click("Следен чекор");
    expect(screen.getByText(/Поленовата цевка расте низ столпчето/)).toBeVisible();
    expect(record()).toBeDisabled();
    click("Следен чекор");
    expect(screen.getByText(/Во семеновиот зачеток, машка полова клетка се спојува со јајце-клетката/)).toBeVisible();
    click("Следен чекор");
    expect(screen.getByText(/Оплодениот семенов зачеток се развива во семе. Плодницата се развива во плод/)).toBeVisible();
    expect(record()).toBeEnabled();
  });

  it("compares ripe tomato, pepper and pea fruits with visible seeds", () => {
    render(<FlowerActivity topic="fruit" onDiscover={vi.fn()} />);
    for (const fruit of ["Домат", "Пиперка", "Грашок"]) {
      choose(fruit);
      expect(screen.getByRole("slider", { name: "Созревање на плодот" })).toHaveValue("0");
      slider("Созревање на плодот", 3);
      expect(screen.getByRole("img", { name: /плод со семиња, видливи семиња/ })).toBeVisible();
    }
    expect(screen.getByText(/Плодница → плод. Семенови зачетоци → семиња/)).toBeVisible();
    expect(record()).toBeEnabled();
  });

  it("keeps internal seed discoveries unearned until the seed is open", () => {
    render(<FlowerActivity topic="seed" onDiscover={vi.fn()} />);
    choose("Ембрион");
    choose("Резервна храна");
    expect(record()).toBeDisabled();
    expect(screen.getByRole("img", { name: /заштитено со семена обвивка/ })).toBeVisible();
    click("Отвори го семето");
    expect(screen.getByText(/Во двата семени листа на гравот има резервна храна/)).toBeVisible();
    choose("Ембрион");
    expect(screen.getByText(/почетоци на коренче, стебленце и ливчиња/)).toBeVisible();
    choose("Обвивка");
    expect(record()).toBeEnabled();
  });

  it("changes distribution while retaining the same number of seedlings", () => {
    render(<FlowerActivity topic="space" onDiscover={vi.fn()} />);
    slider("Број на млади растенија", 9);
    expect(screen.getByRole("img", { name: new RegExp(`9 млади растенија, збиени.*ресурси ${resourceShare(9, false)}`) })).toBeVisible();
    choose("Распространети");
    expect(screen.getByRole("slider", { name: "Број на млади растенија" })).toHaveValue("9");
    expect(screen.getByRole("img", { name: new RegExp(`9 млади растенија, распространети.*ресурси ${resourceShare(9, true)}`) })).toBeVisible();
    expect(record()).toBeEnabled();
  });

  it("follows three animal dispersal mechanisms through deposition away from the parent", () => {
    render(<FlowerActivity topic="animals" onDiscover={vi.fn()} />);
    for (const method of ["Изеден плод", "Кукички", "Закопување"]) {
      choose(method);
      expect(screen.getByRole("slider", { name: "Патувањето на семето" })).toHaveValue("0");
      slider("Патувањето на семето", 3);
      expect(screen.getByRole("img", { name: /Расејување со животни:.*чекор 4/ })).toBeVisible();
    }
    expect(screen.getByText(/Ако остане неизедено, во добри услови може да изрти/)).toBeVisible();
    expect(record()).toBeEnabled();
  });

  it("only releases a dry mature pod and a moving wind or water model", () => {
    render(<FlowerActivity topic="travel" onDiscover={vi.fn()} />);
    slider("Јачина на ветерот", 0);
    expect(screen.getByRole("button", { name: "Пушти го семето" })).toBeDisabled();
    slider("Јачина на ветерот", 50);
    click("Пушти го семето");
    choose("Вода");
    click("Пушти го семето");
    expect(screen.getByRole("img", { name: /кокосов плод на вода.*семето патува/ })).toBeVisible();
    choose("Мешунка");
    expect(screen.getByRole("button", { name: "Распукни ја мешунката" })).toBeDisabled();
    slider("Сушење на зрелата мешунка", 75);
    click("Распукни ја мешунката");
    expect(screen.getByRole("img", { name: /распукување зрела мешунка.*семето патува/ })).toBeVisible();
    expect(record()).toBeEnabled();
  });

  it("compares missing warmth with favorable conditions and germinates in darkness", () => {
    render(<FlowerActivity topic="conditions" onDiscover={vi.fn()} />);
    click("Набљудувај раст");
    expect(screen.getByText(/Семето не започна да ’рти. Недостига соодветна топлина/)).toBeVisible();
    expect(screen.getByRole("img", { name: /Семето мирува.*студено/ })).toBeVisible();
    click("Соодветна топлина");
    for (const [label, missing] of [["Вода", "вода"], ["Кислород", "кислород"]]) {
      click(label);
      click("Набљудувај раст");
      expect(screen.getByText(new RegExp(`Недостига ${missing}`))).toBeVisible();
      expect(screen.getByRole("img", { name: /Семето мирува/ })).toBeVisible();
      click(label);
    }
    click("Светлина");
    for (let i = 0; i < 3; i++) click("Набљудувај раст");
    expect(screen.getByRole("img", { name: /Се појавува коренче.*темно/ })).toBeVisible();
    expect(screen.getByText(/може да почне да ’рти и во темно/)).toBeVisible();
    expect(record()).toBeEnabled();
  });

  it("exposes the root before the shoot and permits revisiting all eight stages", () => {
    const { container } = render(<FlowerActivity topic="germination" onDiscover={vi.fn()} />);
    slider("Чекор на ’ртење", 3);
    expect(screen.getByText("Првиот корен излегува од семето и расте надолу.")).toBeVisible();
    expect(container.querySelector("[data-growing-root]")).toBeInTheDocument();
    expect(container.querySelector("[data-growing-shoot]")).not.toBeInTheDocument();
    slider("Чекор на ’ртење", 5);
    expect(container.querySelector("[data-growing-shoot]")).toBeInTheDocument();
    for (let stage = 0; stage < germinationStages.length; stage++) slider("Чекор на ’ртење", stage);
    expect(record()).toBeEnabled();
    click("Претходен чекор");
    expect(screen.getByRole("slider", { name: "Чекор на ’ртење" })).toHaveValue("6");
  });

  it("distinguishes a new annual generation from a surviving tree and herbaceous perennial", () => {
    render(<FlowerActivity topic="cycle" onDiscover={vi.fn()} />);
    for (let step = 1; step <= 5; step++) slider("Фаза на животниот циклус", step);
    click("Крај на сезоната");
    expect(screen.getByText(/Едногодишниот грав го заврши животот/)).toBeVisible();
    click("Следна пролет");
    expect(screen.getByText(/Од семе расте НОВО растение. Старото едногодишно растение не оживеа/)).toBeVisible();
    choose("Дрво · повеќе години");
    click("Крај на сезоната");
    expect(screen.getByText(/дрво останува живо и во сезоната на мирување/)).toBeVisible();
    click("Следна пролет");
    expect(screen.getByRole("img", { name: /Повеќегодишно дрво: Истото растение расте повторно/ })).toBeVisible();
    choose("Лале · повеќе години");
    click("Крај на сезоната");
    expect(screen.getByText(/луковицата останува жива/)).toBeVisible();
    click("Следна пролет");
    expect(screen.getByRole("img", { name: /Повеќегодишно лале: Истото растение расте повторно/ })).toBeVisible();
    expect(record()).toBeEnabled();
  });

  it("preserves the experiment and unearned discovery when reading or enlarging", async () => {
    const onDiscover = vi.fn();
    render(<FlowerActivity topic="fertilization" onDiscover={onDiscover} />);
    slider("Чекори до оплодување", 2);
    const opener = screen.getByRole("button", { name: "Дознај повеќе" });
    opener.focus();
    fireEvent.click(opener);
    const dialog = screen.getByRole("dialog", { name: "Што открива моделот?" });
    expect(within(dialog).getByText(/Машка полова клетка патува низ цевката и се спојува со јајце-клетката/)).toBeVisible();
    fireEvent.keyDown(dialog, { key: "Escape" });
    await waitFor(() => expect(screen.queryByRole("dialog")).not.toBeInTheDocument());
    await waitFor(() => expect(opener).toHaveFocus());
    expect(screen.getByRole("slider", { name: "Чекори до оплодување" })).toHaveValue("2");
    expect(record()).toBeDisabled();
    click("Зголеми приказ");
    expect(screen.getByRole("region", { name: "Зголемен приказ со лизгање" })).toBeVisible();
    click("Намали приказ");
    expect(screen.getByRole("slider", { name: "Чекори до оплодување" })).toHaveValue("2");
    expect(onDiscover).not.toHaveBeenCalled();
  });
});
