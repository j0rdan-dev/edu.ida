import { afterEach, describe, expect, it, vi } from "vitest";
import { cleanup, fireEvent, render, screen, within } from "@testing-library/react";
import EcoNatureActivity from "@/components/games/eco-island/EcoNatureActivities";

afterEach(() => cleanup());
const choose = (name: string) => fireEvent.click(screen.getByRole("radio", { name }));
const click = (name: string) => fireEvent.click(screen.getByRole("button", { name }));
const slider = (name: string, value: number) => fireEvent.change(screen.getByRole("slider", { name }), { target: { value: String(value) } });
const save = () => screen.getByRole("button", { name: "Зачувај откритие" });

describe("eco island nature exploration", () => {
  it("changes the drawn population and food, and records a comparison of scarcity and abundance", () => {
    const onDiscover = vi.fn();
    const { container } = render(<EcoNatureActivity topic="competition" onDiscover={onDiscover} />);
    expect(container.querySelectorAll('[data-organism="caterpillar"]')).toHaveLength(3);
    expect(container.querySelectorAll('[data-resource="leaf"]')).toHaveLength(12);
    expect(save()).toBeDisabled();
    slider("Број гасеници", 6);
    slider("Достапни листови", 4);
    expect(container.querySelectorAll('[data-organism="caterpillar"]')).toHaveLength(6);
    expect(container.querySelectorAll('[data-resource="leaf"]')).toHaveLength(4);
    expect(screen.getByRole("img")).toHaveAccessibleName(/по 0 цели листови/);
    expect(screen.getByText(/конкуренцијата за ограничената храна е посилна/)).toBeVisible();
    slider("Достапни листови", 24);
    expect(container.querySelectorAll('[data-resource="leaf"]')).toHaveLength(24);
    expect(screen.getByRole("img")).toHaveAccessibleName(/по 4 цели листови/);
    expect(save()).toBeEnabled();
    click("Зачувај откритие");
    expect(onDiscover).toHaveBeenCalledOnce();
  });

  it("distinguishes winter and summer dormancy while keeping the animals alive", () => {
    render(<EcoNatureActivity topic="dormancy" onDiscover={vi.fn()} />);
    expect(within(screen.getByRole("img")).getByText("Се движи и бара храна")).toBeVisible();
    click("Студ и недостиг од храна");
    expect(within(screen.getByRole("img")).getByText(/Студ \+ малку храна → хибернација/)).toBeVisible();
    expect(within(screen.getByRole("img")).getByText(/Живо е · животните процеси се забавени/)).toBeVisible();
    expect(save()).toBeDisabled();
    choose("Полжав · летен сон");
    expect(within(screen.getByRole("img")).getByText(/Жештина \+ суша → естивација/)).toBeVisible();
    expect(screen.getByRole("img")).toHaveAccessibleName(/Полжав/);
    click("Жештина и суша");
    expect(within(screen.getByRole("img")).getByText("Се движи и бара храна")).toBeVisible();
    expect(save()).toBeEnabled();
  });

  it("synchronizes a hare tap with coat radios and compares contrast across both backgrounds", () => {
    const { container } = render(<EcoNatureActivity topic="camouflage" onDiscover={vi.fn()} />);
    const scene = () => screen.getByRole("group", { name: /Планински зајак:/ });
    expect(container.querySelector('g[fill="#aa927b"]')).not.toBeNull();
    click("Допри го зајакот за споредба на крзното");
    expect(screen.getByRole("radio", { name: "Бело" })).toBeChecked();
    expect(container.querySelector('g[fill="#f5f6ef"]')).not.toBeNull();
    expect(within(scene()).getByText("Поголем контраст со подлогата")).toBeVisible();
    choose("Зимски снег");
    expect(within(scene()).getByText("Помал контраст со подлогата")).toBeVisible();
    expect(save()).toBeDisabled();
    choose("Кафеаво");
    expect(within(scene()).getByText("Поголем контраст со подлогата")).toBeVisible();
    expect(save()).toBeEnabled();
  });

  it("selects water zones by diagram and radio without confusing salt and fresh water", () => {
    render(<EcoNatureActivity topic="aquatic" onDiscover={vi.fn()} />);
    click("Избери водно дно");
    expect(screen.getByRole("radio", { name: "Дно" })).toBeChecked();
    expect(screen.getByRole("button", { name: "Избери водно дно" })).toHaveAttribute("aria-pressed", "true");
    choose("Река");
    const scene = screen.getByRole("group", { name: /Речно живеалиште/ });
    expect(within(scene).getByText("Река · слатка, проточна вода")).toBeVisible();
    choose("Отворена вода");
    expect(screen.getByRole("button", { name: "Избери отворена вода" })).toHaveAttribute("aria-pressed", "true");
    expect(screen.getByRole("button", { name: "Избери водно дно" })).toHaveAttribute("aria-pressed", "false");
    expect(screen.getByText(/организми што пливаат или лебдат/)).toBeVisible();
    expect(save()).toBeDisabled();
    choose("Езеро");
    expect(save()).toBeEnabled();
  });
});
