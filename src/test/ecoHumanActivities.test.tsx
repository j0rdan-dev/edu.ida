import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, describe, expect, it, vi } from "vitest";
import EcoHumanActivity from "@/components/games/eco-island/EcoHumanActivities";
import type { EcoTopicId } from "@/data/ecoIsland";

afterEach(cleanup);
const click = (name: string) => {
  const matches = screen.getAllByRole("button", { name });
  fireEvent.click(matches.find(element => element.closest(".eco-controls")) ?? matches[0]);
};
const choose = (name: string) => fireEvent.click(screen.getByRole("radio", { name }));
const slide = (name: string, value: number) => fireEvent.change(screen.getByRole("slider", { name }), { target: { value: String(value) } });
const save = () => screen.getByRole("button", { name: "Зачувај откритие" });
function activity(topic: EcoTopicId) {
  const discover = vi.fn();
  const view = render(<EcoHumanActivity topic={topic} onDiscover={discover} />);
  return { ...view, discover, feedback: () => view.container.querySelector(".eco-feedback>p")! };
}

describe("eco island human impact explorations", () => {
  it("requires time as well as planting when comparing forest recovery", () => {
    const { discover, feedback } = activity("habitat-change");
    expect(save()).toBeDisabled();
    choose("Сеча"); slide("Исечени дрвја во моделот", 8);
    expect(feedback()).toHaveTextContent("без дом");
    choose("Обновување");
    expect(save()).toBeDisabled();
    expect(feedback()).toHaveTextContent("За нова шума требаат време");
    choose("По многу години");
    expect(feedback()).toHaveTextContent("долг процес");
    click("Зачувај откритие"); expect(discover).toHaveBeenCalledOnce();
  });

  it("compares greenhouse gas amounts and keeps outgoing heat in the explanation", () => {
    const { feedback } = activity("greenhouse");
    choose("Земја"); expect(feedback()).toHaveTextContent("топлинско зрачење");
    choose("Гасови");
    expect(feedback()).toHaveTextContent("Дел заминува во вселената");
    slide("Количество стакленички гасови", 100); expect(save()).toBeDisabled();
    slide("Количество стакленички гасови", 0); expect(save()).toBeEnabled();
  });

  it("counts waste separately from reused objects and preserves it through reading", () => {
    const { discover, feedback } = activity("waste");
    click("Додај во табелата"); click("Додај во табелата");
    choose("Тегла"); click("Додај во табелата");
    expect(save()).toBeDisabled();
    click("Употреби го предметот повторно"); click("Запиши повторна употреба");
    expect(feedback()).toHaveTextContent("не влегува во денешниот отпад");
    expect(save()).toBeEnabled();
    click("Дознај повеќе");
    const dialog = screen.getByRole("dialog", { name: "Откриј ја поврзаноста" });
    expect(within(dialog).getByText(/3 отпад · 1 повторно/)).toBeVisible();
    expect(discover).not.toHaveBeenCalled();
    click("Затвори");
    expect(screen.getByRole("radio", { name: "Тегла" })).toBeChecked();
    expect(screen.getByRole("button", { name: "Употреби го предметот повторно" })).toHaveAttribute("aria-pressed", "true");
    click("Зачувај откритие"); expect(discover).toHaveBeenCalledOnce();
  });

  it("distinguishes unavailable renewable output from an exhausted fossil reserve", () => {
    const { feedback } = activity("energy");
    click("Поволни услови");
    expect(screen.getByRole("button", { name: "Користи енергија" })).toBeDisabled();
    expect(feedback()).toHaveTextContent("нема поволни услови");
    click("Поволни услови"); click("Користи енергија");
    choose("Јаглен");
    for (let use = 0; use < 5; use++) click("Користи енергија");
    expect(screen.getByRole("button", { name: "Користи енергија" })).toBeDisabled();
    expect(feedback()).toHaveTextContent("не се обновува за неколку години");
    choose("Нафта"); expect(screen.getByRole("button", { name: "Користи енергија" })).toBeEnabled();
    choose("Јаглен"); expect(screen.getByRole("button", { name: "Користи енергија" })).toBeDisabled();
    expect(save()).toBeEnabled();
  });

  it("retains separate water and energy saving choices while switching resources", () => {
    activity("saving");
    for (const name of ["Поправи ја чешмата", "Пократко туширање", "Собирај дождовница"]) click(name);
    expect(save()).toBeDisabled();
    choose("Енергија");
    for (const name of ["Исклучи непотребно светло", "Ефикасна светилка", "Пешачи или вози велосипед"]) click(name);
    expect(save()).toBeEnabled();
    choose("Вода");
    expect(screen.getByRole("button", { name: "Поправи ја чешмата" })).toHaveAttribute("aria-pressed", "true");
    click("Поправи ја чешмата"); expect(save()).toBeDisabled();
    choose("Енергија");
    expect(screen.getByRole("button", { name: "Ефикасна светилка" })).toHaveAttribute("aria-pressed", "true");
  });

  it("compares pollution sources and effects on both people and plants", () => {
    const { feedback } = activity("air");
    expect(feedback()).toHaveTextContent("органите за дишење");
    choose("Растенија"); expect(feedback()).toHaveTextContent("листовите");
    choose("Фабрика"); expect(save()).toBeDisabled();
    click("Почиста технологија");
    expect(feedback()).toHaveTextContent("и луѓето и растенијата"); expect(save()).toBeEnabled();
  });

  it("does not instantly erase existing runoff pollution when its source stops", () => {
    const { feedback } = activity("runoff");
    for (let step = 0; step < 3; step++) click("Следи го патот");
    expect(feedback()).toHaveTextContent("во храната на животните");
    click("Спречи нов отпад");
    expect(feedback()).toHaveTextContent("Постојното загадување бара чистење и време");
    expect(save()).toBeDisabled();
    for (let step = 0; step < 3; step++) click("Чистење и време");
    expect(feedback()).toHaveTextContent("постепено да се обновува");
    expect(save()).toBeEnabled();
    expect(screen.getByRole("button", { name: "Чистење и време" })).toBeDisabled();
  });

  it("distinguishes same-species cooperation from other ecological links", () => {
    const { feedback } = activity("connections");
    choose("Опрашување"); expect(feedback()).toHaveTextContent("пренесе полен");
    choose("Разградување"); expect(feedback()).toHaveTextContent("Растенијата сами создаваат храна");
    choose("Соработка"); expect(feedback()).toHaveTextContent("мравки од ист вид");
    expect(save()).toBeEnabled();
  });

  it("builds all food chains from food toward consumer, including a two-organism chain", () => {
    const { discover, feedback } = activity("food-chains");
    for (const [name, organisms] of [["Во градината", ["Спанаќ", "Гасеница", "Птица"]], ["На ливадата", ["Трева", "Овца"]], ["На полето", ["Жито", "Глушец", "Був"]]] as const) {
      choose(name);
      for (const [index, organism] of organisms.entries()) { choose(["Прво", "Второ", "Трето"][index]); choose(organism); }
      expect(feedback()).toHaveTextContent("од храната кон организмот што ја јаде");
      if (name === "На ливадата") expect(screen.queryByRole("radio", { name: "Трето" })).not.toBeInTheDocument();
    }
    click("Зачувај откритие"); expect(discover).toHaveBeenCalledOnce();
  });

  it("keeps a food-chain organism in one slot and provides useful feedback for reverse order", () => {
    const { feedback } = activity("food-chains");
    choose("Птица"); choose("Второ"); choose("Гасеница"); choose("Трето"); choose("Спанаќ");
    expect(feedback()).toHaveTextContent("Почни со растението");
    expect(save()).toBeDisabled();
    choose("Прво"); choose("Спанаќ");
    choose("Трето");
    expect(screen.getByRole("radio", { name: "Спанаќ" })).not.toBeChecked();
    expect(feedback()).toHaveTextContent("Допрете место");
  });
});
